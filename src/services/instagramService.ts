import { envConfig } from '../config/env';
import type { BotConfigPage, InstagramConnectionState, InstagramConnectionStatus } from '../types';
import { apiClient } from './apiClient';
import { delay, loadWorkspaceState, saveWorkspaceState } from './mockDatabase';

export function sanitizeInstagramUsername(raw: string): string {
  return raw.trim().replace(/^@+/, '').toLowerCase();
}

export function isValidInstagramUsername(raw: string): boolean {
  const clean = sanitizeInstagramUsername(raw);
  return /^[a-z0-9._]{3,30}$/.test(clean) && !clean.includes('..');
}

export interface MetaPage {
  id: string;
  name: string;
  accessToken: string;
  instagramAccountId?: string;
}

export const instagramService = {
  async getBotConfigPages(): Promise<BotConfigPage[]> {
    const data = await apiClient.get<{ pages: BotConfigPage[] }>('/api/pages');
    return data.pages;
  },

  async getStatus(): Promise<InstagramConnectionState> {
    if (!envConfig.useMockApi) {
      return apiClient.get<InstagramConnectionState>('/api/instagram/connection');
    }
    await delay(180);
    return loadWorkspaceState().instagram;
  },

  /**
   * Initiate Facebook OAuth flow. Redirects the browser to the backend auth endpoint,
   * which then redirects to Facebook login. After success, the backend redirects back
   * to the frontend with a state token to retrieve the user's pages.
   */
  initiateOAuth(redirectTo?: string): void {
    const redirectUri = redirectTo || window.location.pathname;
    const backendUrl = envConfig.backendUrl.replace(/\/$/, '');
    window.location.href = `${backendUrl}/auth/meta?redirect_to=${encodeURIComponent(redirectUri)}`;
  },

  /**
   * Retrieve pages stored by backend after OAuth callback.
   * Call this after the backend redirects back to the frontend with ?state=xxx.
   */
  async getOAuthPages(state: string): Promise<MetaPage[]> {
    if (!envConfig.useMockApi) {
      const data = await apiClient.get<{ pages: MetaPage[] }>(`/auth/meta/pages?state=${encodeURIComponent(state)}`);
      return data.pages;
    }
    return [];
  },

  /**
   * Save a selected page connection via backend. The backend will subscribe the page
   * to the webhook automatically.
   */
  async connectPage(page: {
    pageId: string;
    pageAccessToken: string;
    instagramAccountId?: string;
    instagramUsername?: string;
    projectId?: string;
  }): Promise<{ ok: boolean; page: any }> {
    if (!envConfig.useMockApi) {
      return apiClient.post<{ ok: boolean; page: any }>('/api/pages', page);
    }
    await delay(450);
    const state = loadWorkspaceState();
    const nextConnection: InstagramConnectionState = {
      username: page.instagramUsername || page.pageId,
      status: 'connected',
      metaPageName: page.instagramUsername || page.pageId,
      connectedAt: new Date().toISOString(),
      isSimulated: true,
    };
    saveWorkspaceState({ ...state, instagram: nextConnection, settings: { ...state.settings, isActive: true } });
    return { ok: true, page };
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
