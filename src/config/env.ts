interface RuntimeEnvConfig {
  apiBaseUrl: string;
  backendUrl: string;
  useMockApi: boolean;
  useBotConfigApi: boolean;
  requestTimeoutMs: number;
}

const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const rawBackendUrl = (import.meta.env.VITE_BACKEND_URL as string | undefined)?.trim() ?? '';
const rawUseMock = (import.meta.env.VITE_USE_MOCK_API as string | undefined)?.trim();
const rawUseBotConfigApi = (import.meta.env.VITE_USE_BOT_CONFIG_API as string | undefined)?.trim();
const useMockApi = rawUseMock ? rawUseMock === 'true' : rawApiBaseUrl.length === 0;

export const envConfig: RuntimeEnvConfig = {
  apiBaseUrl: rawApiBaseUrl,
  backendUrl: rawBackendUrl,
  useMockApi,
  useBotConfigApi: rawUseBotConfigApi ? rawUseBotConfigApi === 'true' : !useMockApi,
  requestTimeoutMs: 12000,
};
