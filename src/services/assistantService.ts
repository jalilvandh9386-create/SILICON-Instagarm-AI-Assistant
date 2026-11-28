import { envConfig } from '../config/env';
import type { AssistantPersonality, AssistantRuntimeSettings } from '../types';
import { apiClient } from './apiClient';
import { delay, loadWorkspaceState, saveWorkspaceState } from './mockDatabase';

export const assistantService = {
  async getPersonality(): Promise<AssistantPersonality> {
    if (!envConfig.useMockApi) {
      return apiClient.get<AssistantPersonality>('/api/assistant/personality');
    }
    await delay(160);
    return loadWorkspaceState().personality;
  },

  async savePersonality(personality: AssistantPersonality): Promise<AssistantPersonality> {
    if (!personality.assistantName.trim()) {
      throw new Error('وارد کردن نام دستیار الزامی است.');
    }

    if (!envConfig.useMockApi) {
      return apiClient.put<AssistantPersonality>('/api/assistant/personality', personality);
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
