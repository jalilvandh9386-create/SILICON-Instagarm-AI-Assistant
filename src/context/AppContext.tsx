import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { assistantService } from '../services/assistantService';
import { registerAuthTokenProvider, registerBotApiTokenProvider } from '../services/apiClient';
import { authService } from '../services/authService';
import { businessService } from '../services/businessService';
import { computeSetupReadiness } from '../services/dashboardService';
import { instagramService } from '../services/instagramService';
import { loadWorkspaceState, resetWorkspaceKeepingSession } from '../services/mockDatabase';
import { envConfig } from '../config/env';
import type {
  AppRoute,
  AssistantPersonality,
  AssistantRuntimeSettings,
  AuthSession,
  BotConfigPage,
  BusinessProfile,
  InstagramConnectionState,
  InstagramConnectionStatus,
  MetaPage,
  SetupReadinessSummary,
  ToastNotification,
  UserAccount,
  WorkspaceState,
} from '../types';

interface AppContextValue {
  session: AuthSession | null;
  isBotApiConnected: boolean;
  setBotApiToken: (token: string) => void;
  botConfigPages: BotConfigPage[];
  selectedBotProjectId: string;
  refreshBotConfigPages: () => Promise<BotConfigPage[]>;
  selectBotProject: (projectId: string) => Promise<void>;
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
  getStatus: () => Promise<InstagramConnectionState | undefined>;
  initiateOAuth: (redirectTo?: string) => void;
  getOAuthPages: (state: string) => Promise<MetaPage[]>;
  connectPage: (page: {
    pageId: string;
    pageAccessToken: string;
    instagramAccountId?: string;
    instagramUsername?: string;
    projectId?: string;
  }) => Promise<{ ok: boolean; page: any }>;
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
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => {
    // When not using mock API, start empty and load from backend
    if (!envConfig.useMockApi) {
      return {
        session: null,
        instagram: {
          username: '',
          status: 'disconnected',
          isSimulated: false,
        },
        personality: {
          assistantName: '',
          tone: 'warm_friendly',
          formality: 3,
          friendliness: 4,
          responseLength: 'balanced',
          greetingBehavior: '',
          emojiUsage: 'moderate',
          complaintHandling: 'empathetic_escalate',
          unknownQuestionHandling: 'state_limitation_politely',
          customInstructions: '',
        },
        business: {
          businessName: '',
          category: '',
          description: '',
          products: [],
          targetAudience: '',
          contactPhone: '',
          websiteOrAddress: '',
          workingHours: '',
          shippingPolicy: '',
          returnPolicy: '',
          faqs: [],
        },
        settings: {
          isActive: false,
          respondToDms: true,
          respondToStoryReplies: true,
          offHoursAutoNotice: false,
        },
      };
    }
    return loadWorkspaceState();
  });
  const [botApiToken, setBotApiTokenState] = useState('');
  const botApiTokenRef = useRef('');
  const [botConfigPages, setBotConfigPages] = useState<BotConfigPage[]>([]);
  const [selectedBotProjectId, setSelectedBotProjectId] = useState('');

  const setBotApiToken = useCallback((token: string) => {
    const normalizedToken = token.trim();
    botApiTokenRef.current = normalizedToken;
    setBotApiTokenState(normalizedToken);
  }, []);

  const refreshBotConfigPages = useCallback(async () => {
    const pages = await instagramService.getBotConfigPages();
    setBotConfigPages(pages);
    const projectId = pages.find((page) => page.projectId === selectedBotProjectId)?.projectId
      ?? pages[0]?.projectId
      ?? '';
    setSelectedBotProjectId(projectId);
    const [personality, business] = await Promise.all([
      assistantService.getPersonality(projectId || undefined),
      businessService.getProfile(projectId || undefined),
    ]);
    setWorkspace((prev) => ({ ...prev, personality, business }));
    return pages;
  }, [selectedBotProjectId]);

  const selectBotProject = useCallback(async (projectId: string) => {
    if (!botConfigPages.some((page) => page.projectId === projectId)) return;
    setSelectedBotProjectId(projectId);
    const [personality, business] = await Promise.all([
      assistantService.getPersonality(projectId),
      businessService.getProfile(projectId),
    ]);
    setWorkspace((prev) => ({ ...prev, personality, business }));
  }, [botConfigPages]);

  useEffect(() => {
    registerAuthTokenProvider(() => workspace.session?.token ?? null);
    registerBotApiTokenProvider(() => botApiTokenRef.current || null);
  }, [workspace.session]);

  // Load data from backend when not using mock API
  useEffect(() => {
    if (envConfig.useMockApi && !envConfig.useBotConfigApi) return;

    let mounted = true;

    async function loadInitialData() {
      try {
        // Load Instagram connection status
        try {
          const instagram = await instagramService.getStatus();
          if (mounted) setWorkspace((prev) => ({ ...prev, instagram }));
        } catch {
          // Ignore, will show disconnected
        }

        let projectId: string | undefined;
        try {
          const pages = await instagramService.getBotConfigPages();
          if (mounted) {
            setBotConfigPages(pages);
            projectId = pages[0]?.projectId;
            setSelectedBotProjectId(projectId ?? '');
          }
        } catch {
          // The page list is available only when the bot config API is connected.
        }

        // Load personality
        try {
          const personality = await assistantService.getPersonality(projectId);
          if (mounted) setWorkspace((prev) => ({ ...prev, personality }));
        } catch {
          // Ignore, will show empty
        }

        // Load settings
        try {
          const settings = await assistantService.getSettings();
          if (mounted) setWorkspace((prev) => ({ ...prev, settings }));
        } catch {
          // Ignore, will show defaults
        }

        // Load business profile
        try {
          const business = await businessService.getProfile(projectId);
          if (mounted) setWorkspace((prev) => ({ ...prev, business }));
        } catch {
          // Ignore, will show empty
        }
      } catch {
        // Silently fail — individual try/catches handle errors
      }
    }

    loadInitialData();
    return () => {
      mounted = false;
    };
  }, []);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('dashboard');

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
    botApiTokenRef.current = '';
    setBotApiTokenState('');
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

  const initiateOAuth = useCallback(
    (redirectTo?: string) => {
      instagramService.initiateOAuth(redirectTo);
    },
    []
  );

  const getOAuthPages = useCallback(
    async (state: string): Promise<MetaPage[]> => {
      return instagramService.getOAuthPages(state);
    },
    []
  );

  const getStatus = useCallback(async () => {
    try {
      const instagram = await instagramService.getStatus();
      setWorkspace((prev) => ({ ...prev, instagram }));
      return instagram;
    } catch {
      // Ignore errors
    }
  }, []);

  const connectPage = useCallback(
    async (page: {
      pageId: string;
      pageAccessToken: string;
      instagramAccountId?: string;
      instagramUsername?: string;
      projectId?: string;
    }): Promise<{ ok: boolean; page: any }> => {
      const result = await instagramService.connectPage(page);
      if (result.ok) {
        await getStatus();
        addToast({
          type: 'success',
          title: 'صفحه اینستاگرام متصل شد',
          description: `صفحه ${result.page.instagramUsername || result.page.pageId} با موفقیت به سیستم وصل شد.`,
        });
      }
      return result;
    },
    [addToast, getStatus]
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
      const saved = await assistantService.savePersonality(next, selectedBotProjectId || undefined);
      setWorkspace((prev) => ({ ...prev, personality: saved }));
      addToast({
        type: 'success',
        title: 'شخصیت دستیار ذخیره شد',
        description: `سبک گفتگوی «${saved.assistantName}» در پیش‌نمایش و تنظیمات اعمال شد.`,
      });
    },
    [addToast, selectedBotProjectId]
  );

  const saveBusiness = useCallback(
    async (next: BusinessProfile) => {
      const saved = await businessService.saveProfile(next, selectedBotProjectId || undefined);
      setWorkspace((prev) => ({ ...prev, business: saved }));
      addToast({
        type: 'success',
        title: 'دانش کسب‌وکار ذخیره شد',
        description: 'اطلاعات محصولات، قوانین و سوالات متداول به‌روزرسانی گردید.',
      });
    },
    [addToast, selectedBotProjectId]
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
    isBotApiConnected: Boolean(botApiToken),
    setBotApiToken,
    botConfigPages,
    selectedBotProjectId,
    refreshBotConfigPages,
    selectBotProject,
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
    getStatus,
    initiateOAuth,
    getOAuthPages,
    connectPage,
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
