import { envConfig } from '../config/env';

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

type TokenProvider = () => string | null;

let tokenProvider: TokenProvider = () => null;
let botTokenProvider: TokenProvider = () => null;

export function registerAuthTokenProvider(provider: TokenProvider): void {
  tokenProvider = provider;
}

export function registerBotApiTokenProvider(provider: TokenProvider): void {
  botTokenProvider = provider;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = envConfig.requestTimeoutMs
): Promise<T> {
  const base = envConfig.apiBaseUrl?.replace(/\/$/, '') ?? '';

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  const token = botTokenProvider() || tokenProvider();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${base}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const payload = isJson ? await response.json() : null;

    if (!response.ok) {
      throw new ApiError(
        payload?.message ?? payload?.error ?? 'خطایی در ارتباط با سرور رخ داد.',
        response.status,
        payload?.code ?? payload?.error
      );
    }

    return payload as T;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('زمان انتظار برای پاسخ سرور به پایان رسید.', 408, 'TIMEOUT');
    }
    throw new ApiError('برقراری ارتباط با سرور امکان‌پذیر نیست.', 0, 'NETWORK_ERROR');
  } finally {
    window.clearTimeout(timeout);
  }
}

export const apiClient = {
  hasBotApiToken: () => Boolean(botTokenProvider()),
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown, timeoutMs?: number) =>
    request<T>(path, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined }, timeoutMs),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body !== undefined ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
