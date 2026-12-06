interface RuntimeEnvConfig {
  apiBaseUrl: string;
  backendUrl: string;
  useMockApi: boolean;
  requestTimeoutMs: number;
}

const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const rawBackendUrl = (import.meta.env.VITE_BACKEND_URL as string | undefined)?.trim() ?? '';
const rawUseMock = (import.meta.env.VITE_USE_MOCK_API as string | undefined)?.trim();

export const envConfig: RuntimeEnvConfig = {
  apiBaseUrl: rawApiBaseUrl,
  backendUrl: rawBackendUrl,
  // Automatically runs in clean local simulation mode when no backend API URL is provided
  useMockApi: rawUseMock ? rawUseMock === 'true' : rawApiBaseUrl.length === 0,
  requestTimeoutMs: 12000,
};
