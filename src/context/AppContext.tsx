import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { assistantService } from '../services/assistantService';
import { registerAuthTokenProvider } from '../services/apiClient';
import { authService } from '../services/authService';
import { businessService } from '../services/businessService';
import { computeSetupReadiness } from '../services/dashboardService';
import { instagramService } from '../services/instagramService';
import { loadWorkspaceState, resetWorkspaceKeepingSession } from '../services/mockDatabase';
import type {
  AppRoute,
  AssistantPersonality,
  AssistantRuntimeSettings,
  AuthSession,
  BusinessProfile,
  InstagramConnectionState,
  InstagramConnectionStatus,
  SetupReadinessSummary,
  ToastNotification,
  UserAccount,
  WorkspaceState,
} from '../types';

interface AppContextValue {
  session: AuthSession | null;
  instagram: InstagramConnectionState;
  personality: AssistantPersonality;
  business: BusinessProfile;
  settings: AssistantRuntimeSettings;
  readiness: SetupReadinessSummary;
  currentRoute: AppRoute;
  toasts: ToastNotification[];
  navigate: (route: AppRoute) => void;
  loginWithSession: (session: AuthSession) => void;
  logout: () => Promise<void>;
  updateProfile: (patch: Pick<UserAccount, 'fullName' | 'roleTitle'>) => Promise<void>;
  requestInstagramConnection: (username: string) => Promise<InstagramConnectionState>;
  disconnectInstagram: () => Promise<void>;
  simulateInstagramStatus: (
    status: InstagramConnectionStatus,
    usernameOverride?: string
  ) => Promise<void>;
  savePersonality: (next: AssistantPersonality) => Promise<void>;
  saveBusiness: (next: BusinessProfile) => Promise<void>;
  updateSettings: (patch: Partial<AssistantRuntimeSettings>) => Promise<void>;
  resetDemoWorkspace: () => void;
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadWorkspaceState());
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('dashboard');
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  useEffect(() => {
    registerAuthTokenProvider(() => workspace.session?.token ?? null);
  }, [workspace.session]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastNotification, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4600);
    },
    [dismissToast]
  );

  const navigate = useCallback((route: AppRoute) => {
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loginWithSession = useCallback(
    (session: AuthSession) => {
      setWorkspace((prev) => ({ ...prev, session }));
      setCurrentRoute('dashboard');
      addToast({
        type: 'success',
        title: `خوش آمدید، ${session.user.fullName}`,
        description: 'محیط مدیریت دستیار هوشمند سیلیکون آماده است.',
      });
    },
    [addToast]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setWorkspace((prev) => ({ ...prev, session: null }));
    setCurrentRoute('dashboard');
    addToast({
      type: 'info',
      title: 'از حساب کاربری خارج شدید',
      description: 'تنظیمات ذخیره‌شده شما برای ورود بعدی حفظ می‌شود.',
    });
  }, [addToast]);

  const updateProfile = useCallback(
    async (patch: Pick<UserAccount, 'fullName' | 'roleTitle'>) => {
      const updatedUser = await authService.updateProfile(patch);
      setWorkspace((prev) =>
        prev.session
          ? { ...prev, session: { ...prev.session, user: updatedUser } }
          : prev
      );
      addToast({
        type: 'success',
        title: 'اطلاعات حساب به‌روزرسانی شد',
      });
    },
    [addToast]
  );

  const requestInstagramConnection = useCallback(
    async (username: string) => {
      const next = await instagramService.requestConnection(username);
      setWorkspace((prev) => ({ ...prev, instagram: next }));
      addToast({
        type: 'info',
        title: 'درخواست اتصال ثبت شد',
        description: 'اتصال نهایی پس از تایید مجوز متا در سرور برقرار می‌شود.',
      });
      return next;
    },
    [addToast]
  );

  const disconnectInstagram = useCallback(async () => {
    const next = await instagramService.disconnect();
    setWorkspace((prev) => ({
      ...prev,
      instagram: next,
      settings: { ...prev.settings, isActive: false },
    }));
    addToast({
      type: 'info',
      title: 'اتصال اینستاگرام قطع شد',
      description: 'پاسخ‌گویی خودکار دستیار نیز به صورت ایمن متوقف گردید.',
    });
  }, [addToast]);

  const simulateInstagramStatus = useCallback(
    async (status: InstagramConnectionStatus, usernameOverride?: string) => {
      const next = await instagramService.simulateBackendCallbackState(status, usernameOverride);
      setWorkspace((prev) => ({
        ...prev,
        instagram: next,
        settings:
          status === 'connected'
            ? prev.settings
            : { ...prev.settings, isActive: false },
      }));

      const messages: Record<InstagramConnectionStatus, { type: ToastNotification['type']; title: string }> = {
        connected: { type: 'success', title: 'شبیه‌سازی: تاییدیه اتصال متا دریافت شد' },
        pending: { type: 'info', title: 'شبیه‌سازی: وضعیت در انتظار تایید متا' },
        error: { type: 'error', title: 'شبیه‌سازی: خطا در تایید مجوز متا' },
        disconnected: { type: 'info', title: 'شبیه‌سازی: حساب در وضعیت قطع‌شده است' },
      };
      addToast(messages[status]);
    },
    [addToast]
  );

  const savePersonality = useCallback(
    async (next: AssistantPersonality) => {
      const saved = await assistantService.savePersonality(next);
      setWorkspace((prev) => ({ ...prev, personality: saved }));
      addToast({
        type: 'success',
        title: 'شخصیت دستیار ذخیره شد',
        description: `سبک گفتگوی «${saved.assistantName}» در پیش‌نمایش و تنظیمات اعمال شد.`,
      });
    },
    [addToast]
  );

  const saveBusiness = useCallback(
    async (next: BusinessProfile) => {
      const saved = await businessService.saveProfile(next);
      setWorkspace((prev) => ({ ...prev, business: saved }));
      addToast({
        type: 'success',
        title: 'دانش کسب‌وکار ذخیره شد',
        description: 'اطلاعات محصولات، قوانین و سوالات متداول به‌روزرسانی گردید.',
      });
    },
    [addToast]
  );

  const updateSettings = useCallback(
    async (patch: Partial<AssistantRuntimeSettings>) => {
      if (patch.isActive === true && workspace.instagram.status !== 'connected') {
        addToast({
          type: 'warning',
          title: 'پیش از فعال‌سازی، اتصال اینستاگرام را تکمیل کنید',
          description: 'فعال‌سازی پاسخ‌گویی خودکار نیازمند تاییدیه متا از سمت سرور است.',
        });
        return;
      }

      const nextSettings: AssistantRuntimeSettings = { ...workspace.settings, ...patch };
      const saved = await assistantService.updateSettings(nextSettings);
      setWorkspace((prev) => ({ ...prev, settings: saved }));
      addToast({
        type: 'success',
        title: 'تنظیمات دستیار به‌روزرسانی شد',
      });
    },
    [workspace.instagram.status, workspace.settings, addToast]
  );

  const resetDemoWorkspace = useCallback(() => {
    const fresh = resetWorkspaceKeepingSession(workspace.session);
    setWorkspace(fresh);
    addToast({
      type: 'info',
      title: 'داده‌های نمایشی بازنشانی شدند',
      description: 'تنظیمات دستیار و دانش کسب‌وکار به حالت اولیه بازگشت.',
    });
  }, [workspace.session, addToast]);

  const readiness = useMemo(
    () =>
      computeSetupReadiness({
        isAuthenticated: Boolean(workspace.session),
        instagram: workspace.instagram,
        personality: workspace.personality,
        business: workspace.business,
        settings: workspace.settings,
      }),
    [workspace]
  );

  const value: AppContextValue = {
    session: workspace.session,
    instagram: workspace.instagram,
    personality: workspace.personality,
    business: workspace.business,
    settings: workspace.settings,
    readiness,
    currentRoute,
    toasts,
    navigate,
    loginWithSession,
    logout,
    updateProfile,
    requestInstagramConnection,
    disconnectInstagram,
    simulateInstagramStatus,
    savePersonality,
    saveBusiness,
    updateSettings,
    resetDemoWorkspace,
    addToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
