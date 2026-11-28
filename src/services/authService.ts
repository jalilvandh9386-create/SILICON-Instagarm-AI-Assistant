import { envConfig } from '../config/env';
import type { AuthSession, OtpRequestResult, UserAccount } from '../types';
import { apiClient } from './apiClient';
import {
  OWNER_AVATAR_URL,
  delay,
  loadWorkspaceState,
  saveWorkspaceState,
} from './mockDatabase';

const DEMO_OTP_CODE = '12345';

export function normalizeDigitsToEnglish(input: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  return input
    .replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)));
}

export function isValidIranianMobile(phone: string): boolean {
  const normalized = normalizeDigitsToEnglish(phone).replace(/\s|-/g, '');
  return /^09\d{9}$/.test(normalized);
}

export const authService = {
  async requestOtp(phoneNumber: string): Promise<OtpRequestResult> {
    const normalized = normalizeDigitsToEnglish(phoneNumber).replace(/\s|-/g, '');

    if (!isValidIranianMobile(normalized)) {
      throw new Error('شماره موبایل معتبر نیست. لطفا شماره را با ۰۹ و در ۱۱ رقم وارد کنید.');
    }

    if (!envConfig.useMockApi) {
      return apiClient.post<OtpRequestResult>('/api/auth/otp/request', {
        phoneNumber: normalized,
      });
    }

    await delay(450);
    return {
      phoneNumber: normalized,
      expiresInSeconds: 60,
      demoOtpCode: DEMO_OTP_CODE,
      isSimulated: true,
    };
  },

  async verifyOtp(phoneNumber: string, code: string): Promise<AuthSession> {
    const normalizedPhone = normalizeDigitsToEnglish(phoneNumber).replace(/\s|-/g, '');
    const normalizedCode = normalizeDigitsToEnglish(code).trim();

    if (!/^\d{5}$/.test(normalizedCode)) {
      throw new Error('کد تایید باید ۵ رقم باشد.');
    }

    if (!envConfig.useMockApi) {
      return apiClient.post<AuthSession>('/api/auth/otp/verify', {
        phoneNumber: normalizedPhone,
        code: normalizedCode,
      });
    }

    await delay(500);
    if (normalizedCode !== DEMO_OTP_CODE) {
      throw new Error('کد تایید وارد شده نادرست است. کد آزمایشی: ۱۲۳۴۵');
    }

    const existing = loadWorkspaceState();
    const user: UserAccount = existing.session?.user ?? {
      id: 'usr-silicon-01',
      fullName: 'سارا رادمنش',
      phoneNumber: normalizedPhone,
      roleTitle: 'مدیر و صاحب برند',
      avatarUrl: OWNER_AVATAR_URL,
      createdAt: new Date().toISOString(),
    };

    const session: AuthSession = {
      token: `sim_jwt_${Date.now()}`,
      user: { ...user, phoneNumber: normalizedPhone },
      isSimulated: true,
    };

    saveWorkspaceState({ ...existing, session });
    return session;
  },

  async updateProfile(patch: Pick<UserAccount, 'fullName' | 'roleTitle'>): Promise<UserAccount> {
    if (!envConfig.useMockApi) {
      return apiClient.patch<UserAccount>('/api/account/profile', patch);
    }

    await delay(300);
    const state = loadWorkspaceState();
    if (!state.session) {
      throw new Error('نشست کاربری فعال نیست.');
    }
    const updatedUser: UserAccount = {
      ...state.session.user,
      fullName: patch.fullName.trim(),
      roleTitle: patch.roleTitle.trim(),
    };
    saveWorkspaceState({
      ...state,
      session: { ...state.session, user: updatedUser },
    });
    return updatedUser;
  },

  async logout(): Promise<void> {
    if (!envConfig.useMockApi) {
      try {
        await apiClient.post('/api/auth/logout');
      } catch {
        // Clear local session regardless of network failure
      }
    } else {
      await delay(180);
    }

    const state = loadWorkspaceState();
    saveWorkspaceState({ ...state, session: null });
  },
};
