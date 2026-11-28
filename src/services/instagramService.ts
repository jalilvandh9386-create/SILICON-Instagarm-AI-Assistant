import { envConfig } from '../config/env';
import type { InstagramConnectionState, InstagramConnectionStatus } from '../types';
import { apiClient } from './apiClient';
import { delay, loadWorkspaceState, saveWorkspaceState } from './mockDatabase';

export function sanitizeInstagramUsername(raw: string): string {
  return raw.trim().replace(/^@+/, '').toLowerCase();
}

export function isValidInstagramUsername(raw: string): boolean {
  const clean = sanitizeInstagramUsername(raw);
  return /^[a-z0-9._]{3,30}$/.test(clean) && !clean.includes('..');
}

export const instagramService = {
  async getStatus(): Promise<InstagramConnectionState> {
    if (!envConfig.useMockApi) {
      return apiClient.get<InstagramConnectionState>('/api/instagram/connection');
    }
    await delay(180);
    return loadWorkspaceState().instagram;
  },

  /**
   * Submits a connection request to the backend.
   * Important: Entering a username NEVER marks the account as connected on its own;
   * it transitions to 'pending' until backend Meta OAuth & webhook verification completes.
   */
  async requestConnection(rawUsername: string): Promise<InstagramConnectionState> {
    const cleanUsername = sanitizeInstagramUsername(rawUsername);
    if (!isValidInstagramUsername(cleanUsername)) {
      throw new Error(
        'نام کاربری اینستاگرام معتبر نیست. از حروف انگلیسی، اعداد، نقطه و زیرخط (حداقل ۳ کاراکتر) استفاده کنید.'
      );
    }

    if (!envConfig.useMockApi) {
      return apiClient.post<InstagramConnectionState>('/api/instagram/connect-request', {
        username: cleanUsername,
      });
    }

    await delay(450);
    const state = loadWorkspaceState();
    const nextConnection: InstagramConnectionState = {
      username: cleanUsername,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      errorMessage: undefined,
      isSimulated: true,
    };
    saveWorkspaceState({ ...state, instagram: nextConnection });
    return nextConnection;
  },

  async disconnect(): Promise<InstagramConnectionState> {
    if (!envConfig.useMockApi) {
      return apiClient.post<InstagramConnectionState>('/api/instagram/disconnect');
    }

    await delay(350);
    const state = loadWorkspaceState();
    const nextConnection: InstagramConnectionState = {
      username: state.instagram.username,
      status: 'disconnected',
      isSimulated: true,
    };
    saveWorkspaceState({
      ...state,
      instagram: nextConnection,
      settings: { ...state.settings, isActive: false },
    });
    return nextConnection;
  },

  /**
   * Development-only simulation helper allowing UI verification of backend Meta webhook states.
   */
  async simulateBackendCallbackState(
    status: InstagramConnectionStatus,
    usernameOverride?: string
  ): Promise<InstagramConnectionState> {
    await delay(300);
    const state = loadWorkspaceState();
    const username = sanitizeInstagramUsername(
      usernameOverride ?? (state.instagram.username || 'iris.atelier')
    );

    let next: InstagramConnectionState;
    if (status === 'connected') {
      next = {
        username,
        status: 'connected',
        metaPageName: state.business.businessName || 'صفحه تجاری متا',
        connectedAt: new Date().toISOString(),
        isSimulated: true,
      };
    } else if (status === 'pending') {
      next = {
        username,
        status: 'pending',
        requestedAt: new Date().toISOString(),
        isSimulated: true,
      };
    } else if (status === 'error') {
      next = {
        username,
        status: 'error',
        errorMessage:
          'مجوز دسترسی به پیام‌های دایرکت (instagram_manage_messages) از سوی متا تایید نشد یا نشست OAuth منقضی شده است.',
        isSimulated: true,
      };
    } else {
      next = {
        username,
        status: 'disconnected',
        isSimulated: true,
      };
    }

    saveWorkspaceState({
      ...state,
      instagram: next,
      settings:
        status === 'connected'
          ? state.settings
          : { ...state.settings, isActive: false },
    });
    return next;
  },
};
