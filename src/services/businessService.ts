import { envConfig } from '../config/env';
import type { BusinessProfile } from '../types';
import { apiClient } from './apiClient';
import { delay, loadWorkspaceState, saveWorkspaceState } from './mockDatabase';

export const businessService = {
  async getProfile(projectId?: string): Promise<BusinessProfile> {
    if (!envConfig.useMockApi || envConfig.useBotConfigApi || apiClient.hasBotApiToken()) {
      return apiClient.get<BusinessProfile>(`/api/business/profile${projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''}`);
    }
    await delay(160);
    return loadWorkspaceState().business;
  },

  async saveProfile(profile: BusinessProfile, projectId?: string): Promise<BusinessProfile> {
    if (!profile.businessName.trim()) {
      throw new Error('نام کسب‌وکار نمی‌تواند خالی باشد.');
    }

    if (!envConfig.useMockApi || envConfig.useBotConfigApi || apiClient.hasBotApiToken()) {
      return apiClient.put<BusinessProfile>(`/api/business/profile${projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''}`, profile);
    }

    await delay(380);
    const state = loadWorkspaceState();
    const cleaned: BusinessProfile = {
      ...profile,
      businessName: profile.businessName.trim(),
      description: profile.description.trim(),
      targetAudience: profile.targetAudience.trim(),
      contactPhone: profile.contactPhone.trim(),
      websiteOrAddress: profile.websiteOrAddress.trim(),
      workingHours: profile.workingHours.trim(),
      shippingPolicy: profile.shippingPolicy.trim(),
      returnPolicy: profile.returnPolicy.trim(),
    };
    saveWorkspaceState({ ...state, business: cleaned });
    return cleaned;
  },
};
