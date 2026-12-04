import type { z } from 'zod';

import { apiErrorSchema } from '@/api/schemas';
import { getEnv } from '@/lib/env';

/**
 * An API failure the screens can act on. `code` is the API's error code, or one of:
 * - `network`: no connection or the server could not be reached;
 * - `invalid_response`: the server answered with something this app version does not understand.
 */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status: number,
    readonly fields?: Record<string, string[] | undefined>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type RequestOptions<T> = {
  schema: z.ZodType<T>;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Supabase access token of the signed-in user. */
  token?: string | null;
  signal?: AbortSignal;
  /** Injected in tests. */
  fetchImpl?: typeof fetch;
  baseUrl?: string;
};

/** Calls the Aurora Booking REST API and validates the answer with `schema`. */
export async function apiRequest<T>(path: string, options: RequestOptions<T>): Promise<T> {
  const { schema, method = 'GET', body, token, signal } = options;
  const fetchImpl = options.fetchImpl ?? fetch;
  const baseUrl = options.baseUrl ?? getEnv().apiUrl;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetchImpl(`${baseUrl}/api/v1${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('No connection. Check your internet and try again.', 'network', 0);
  }

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      const { code, message, fields } = parsed.data.error;
      throw new ApiError(message, code, response.status, fields);
    }
    throw new ApiError('Something went wrong. Please try again.', 'internal', response.status);
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(
      'The server sent an unexpected answer. Please update the app.',
      'invalid_response',
      response.status,
    );
  }
  return parsed.data;
}
