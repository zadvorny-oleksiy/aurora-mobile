import { z } from 'zod';

import { ApiError, apiRequest } from '@/api/client';
import { shouldRetry } from '@/api/query-client';

const schema = z.object({ value: z.number() });

function respond(status: number, body: unknown) {
  return jest.fn(
    async () => new Response(JSON.stringify(body), { status }),
  ) as unknown as typeof fetch;
}

const base = { baseUrl: 'https://api.test', schema };

describe('apiRequest', () => {
  it('returns the validated body and sends JSON with the token', async () => {
    const fetchImpl = respond(200, { value: 1 });
    const data = await apiRequest('/x', {
      ...base,
      fetchImpl,
      method: 'POST',
      body: { a: 1 },
      token: 't0k',
    });
    expect(data).toEqual({ value: 1 });
    expect(fetchImpl).toHaveBeenCalledWith('https://api.test/api/v1/x', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'en',
        'Content-Type': 'application/json',
        Authorization: 'Bearer t0k',
      },
      body: '{"a":1}',
      signal: undefined,
    });
  });

  it('turns the API error format into an ApiError with field messages', async () => {
    const fetchImpl = respond(400, {
      error: {
        code: 'validation_failed',
        message: 'Invalid',
        fields: { customerName: ['Required'] },
      },
    });
    const error = await apiRequest('/x', { ...base, fetchImpl }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      code: 'validation_failed',
      status: 400,
      message: 'Invalid',
      fields: { customerName: ['Required'] },
    });
  });

  it('reports a lost connection as a network error', async () => {
    const fetchImpl = jest.fn(async () => {
      throw new TypeError('Network request failed');
    }) as unknown as typeof fetch;
    await expect(apiRequest('/x', { ...base, fetchImpl })).rejects.toMatchObject({
      code: 'network',
      status: 0,
    });
  });

  it('rejects an answer that does not match the schema', async () => {
    const fetchImpl = respond(200, { value: 'one' });
    await expect(apiRequest('/x', { ...base, fetchImpl })).rejects.toMatchObject({
      code: 'invalid_response',
    });
  });

  it('handles an error page that is not JSON', async () => {
    const fetchImpl = jest.fn(
      async () => new Response('<html>502</html>', { status: 502 }),
    ) as unknown as typeof fetch;
    await expect(apiRequest('/x', { ...base, fetchImpl })).rejects.toMatchObject({
      code: 'internal',
      status: 502,
    });
  });
});

describe('shouldRetry', () => {
  it('retries lost connections and server errors, twice at most', () => {
    expect(shouldRetry(0, new ApiError('x', 'network', 0))).toBe(true);
    expect(shouldRetry(1, new ApiError('x', 'internal', 503))).toBe(true);
    expect(shouldRetry(2, new ApiError('x', 'network', 0))).toBe(false);
  });

  it('never retries client errors', () => {
    expect(shouldRetry(0, new ApiError('x', 'not_found', 404))).toBe(false);
    expect(shouldRetry(0, new ApiError('x', 'slot_unavailable', 409))).toBe(false);
  });
});

describe('notificationPath', () => {
  // Imported here so the native notifications module is only loaded by this test.
  const { notificationPath } = jest.requireActual('@/notifications/push');

  it('opens only booking screens inside the app', () => {
    const id = '11111111-1111-4111-8111-111111111111';
    expect(notificationPath({ url: `/bookings/${id}` })).toBe(`/bookings/${id}`);
    expect(notificationPath({ url: 'https://evil.example' })).toBeNull();
    expect(notificationPath({ url: '/profile' })).toBeNull();
    expect(notificationPath(null)).toBeNull();
  });
});
