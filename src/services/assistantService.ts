import { envConfig } from '../config/env';
import type { AssistantPersonality, AssistantRuntimeSettings, BusinessProfile } from '../types';
import { apiClient } from './apiClient';
import { delay, loadWorkspaceState, saveWorkspaceState } from './mockDatabase';

export const assistantService = {
  async getPersonality(projectId?: string): Promise<AssistantPersonality> {
    if (!envConfig.useMockApi || envConfig.useBotConfigApi || apiClient.hasBotApiToken()) {
      return apiClient.get<AssistantPersonality>(`/api/assistant/personality${projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''}`);
    }
    await delay(160);
    return loadWorkspaceState().personality;
  },

  async savePersonality(personality: AssistantPersonality, projectId?: string): Promise<AssistantPersonality> {
    if (!personality.assistantName.trim()) {
      throw new Error('وارد کردن نام دستیار الزامی است.');
    }

    if (!envConfig.useMockApi || envConfig.useBotConfigApi || apiClient.hasBotApiToken()) {
      return apiClient.put<AssistantPersonality>(`/api/assistant/personality${projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''}`, personality);
    }

    await delay(380);
    const state = loadWorkspaceState();
    const cleaned: AssistantPersonality = {
      ...personality,
      assistantName: personality.assistantName.trim(),
      greetingBehavior: personality.greetingBehavior.trim(),
      customInstructions: personality.customInstructions.trim(),
    };
    saveWorkspaceState({ ...state, personality: cleaned });
    return cleaned;
  },

  async preview(
    personality: AssistantPersonality,
    business: BusinessProfile,
    question: string,
    history: { role: 'user' | 'assistant'; text: string }[] = [],
    projectId?: string
  ): Promise<string> {
    const result = await apiClient.post<{ reply: string }>(`/api/assistant/preview${projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''}`, {
      personality,
      business,
      question,
      history,
    }, 35000);
    return result.reply;
  },

  async getSettings(): Promise<AssistantRuntimeSettings> {
    if (!envConfig.useMockApi) {
      return apiClient.get<AssistantRuntimeSettings>('/api/assistant/settings');
    }
    await delay(140);
    return loadWorkspaceState().settings;
  },

  async updateSettings(settings: AssistantRuntimeSettings): Promise<AssistantRuntimeSettings> {
    if (!envConfig.useMockApi) {
      return apiClient.put<AssistantRuntimeSettings>('/api/assistant/settings', settings);
    }

    await delay(280);
    const state = loadWorkspaceState();
    saveWorkspaceState({ ...state, settings });
    return settings;
  },
};
