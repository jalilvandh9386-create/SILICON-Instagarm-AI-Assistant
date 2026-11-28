import { envConfig } from '../config/env';
import type { BusinessProfile } from '../types';
import { apiClient } from './apiClient';
import { delay, loadWorkspaceState, saveWorkspaceState } from './mockDatabase';

export const businessService = {
  async getProfile(): Promise<BusinessProfile> {
    if (!envConfig.useMockApi) {
      return apiClient.get<BusinessProfile>('/api/business/profile');
    }
    await delay(160);
    return loadWorkspaceState().business;
  },

  async saveProfile(profile: BusinessProfile): Promise<BusinessProfile> {
    if (!profile.businessName.trim()) {
      throw new Error('نام کسب‌وکار نمی‌تواند خالی باشد.');
    }

    if (!envConfig.useMockApi) {
      return apiClient.put<BusinessProfile>('/api/business/profile', profile);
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
