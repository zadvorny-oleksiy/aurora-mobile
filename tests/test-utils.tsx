import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderRouter } from 'expo-router/testing-library';
import type { ReactNode } from 'react';

import { AuthProvider } from '@/auth/auth-provider';

type Routes = Parameters<typeof renderRouter>[0];

/** Renders routes the way the app does: inside a fresh QueryClient, with no retries. */
export function renderApp(routes: Routes, initialUrl = '/') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
  return renderRouter(routes, { initialUrl, wrapper });
}

type Handler = (request: { method: string; path: string; body: unknown }) => {
  status?: number;
  body: unknown;
};

/** Replaces fetch with a fake Aurora API. Unknown paths answer 404 in the API's error format. */
export function mockApi(handlers: Record<string, Handler>) {
  const calls: { method: string; path: string; body: unknown }[] = [];
  globalThis.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    const path = url.pathname.replace(/^\/api\/v1/, '');
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path: `${path}${url.search}`, body });
    const handler = handlers[`${method} ${path}`];
    const result = handler
      ? handler({ method, path, body })
      : { status: 404, body: { error: { code: 'not_found', message: 'Not found' } } };
    return new Response(JSON.stringify(result.body), { status: result.status ?? 200 });
  }) as typeof fetch;
  return calls;
}
