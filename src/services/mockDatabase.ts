import type {
  AssistantPersonality,
  AssistantRuntimeSettings,
  BusinessProfile,
  InstagramConnectionState,
  WorkspaceState,
} from '../types';

const STORAGE_KEY = 'silicon_ai_assistant_workspace_v1';

export const OWNER_AVATAR_URL = '/src/assets/images/silicon_owner_avatar_1795194254190.jpg';
export const CUSTOMER_PREVIEW_AVATAR_URL = '/src/assets/images/silicon_customer_avatar_1795194254373.jpg';

export const DEFAULT_PERSONALITY: AssistantPersonality = {
  assistantName: 'آوا',
  tone: 'luxury_refined',
  formality: 3,
  friendliness: 4,
  responseLength: 'balanced',
  greetingBehavior: 'سلام و درود؛ خوش آمدید. چطور می‌تونم راهنمایی‌تون کنم؟',
  emojiUsage: 'subtle',
  complaintHandling: 'empathetic_escalate',
  unknownQuestionHandling: 'handoff_to_human',
  customInstructions:
    'در معرفی محصولات، لطفا به ضمانت اصالت و بسته‌بندی هدیه رایگان اشاره کن و هرگز قیمتی را بدون اطمینان اعلام نکن.',
};

export const DEFAULT_BUSINESS: BusinessProfile = {
  businessName: 'مزون و گالری آیریس',
  category: 'مد، پوشاک و اکسسوری',
  description:
    'طراحی و عرضه پوشاک کژوال لوکس، شال‌های ابریشمی دست‌دوز و اکسسوری‌های مینیمال با تمرکز بر پارچه‌های طبیعی و دوخت سفارشی.',
  products: [
    {
      id: 'prod-1',
      name: 'کت کتان تابستانه سری لونا',
      price: '۲٬۸۵۰٬۰۰۰ تومان',
      summary: 'در ۴ رنگ خنثی · سایزبندی S تا XL',
    },
    {
      id: 'prod-2',
      name: 'شال ابریشم دست‌چاپ آیریس',
      price: '۱٬۴۲۰٬۰۰۰ تومان',
      summary: 'بسته‌بندی کادویی اختصاصی',
    },
    {
      id: 'prod-3',
      name: 'دوخت سفارشی بر اساس سایز شخصی',
      price: '',
      summary: 'تحویل ۷ تا ۱۰ روز کاری پس از ثبت اندازه',
    },
  ],
  targetAudience: 'بانوان علاقه‌مند به استایل مینیمال، کیفیت پارچه طبیعی و خرید آنلاین مطمئن در سراسر ایران',
  contactPhone: '021-88451290',
  websiteOrAddress: 'تهران، خیابان فرشته · irisstudio.ir',
  workingHours: 'شنبه تا پنج‌شنبه، ساعت ۱۰:۰۰ تا ۲۰:۰۰',
  shippingPolicy:
    'ارسال در تهران با پیک اختصاصی طی ۲۴ ساعت و برای سایر شهرها با پست پیشتاز در ۲ تا ۴ روز کاری انجام می‌شود.',
  returnPolicy:
    'امکان تعویض سایز یا مرجوعی تا ۷ روز پس از تحویل در صورت حفظ اتیکت و سلامت فیزیکی کالا برقرار است.',
  faqs: [
    {
      id: 'faq-1',
      question: 'آیا امکان خرید حضوری هم وجود دارد؟',
      answer: 'بله، همه‌روزه به جز جمعه‌ها از ساعت ۱۰ تا ۲۰ با هماهنگی قبلی پذیرای شما در شوروم فرشته هستیم.',
    },
    {
      id: 'faq-2',
      question: 'هزینه ارسال چقدر است؟',
      answer: 'برای سفارش‌های بالای ۳ میلیون تومان ارسال کاملاً رایگان است و برای مبالغ کمتر طبق تعرفه پیک یا پست محاسبه می‌شود.',
    },
  ],
};

export const DEFAULT_INSTAGRAM: InstagramConnectionState = {
  username: '',
  status: 'disconnected',
  isSimulated: true,
};

export const DEFAULT_SETTINGS: AssistantRuntimeSettings = {
  isActive: false,
  respondToDms: true,
  respondToStoryReplies: true,
  offHoursAutoNotice: true,
};

export function createDefaultWorkspace(): WorkspaceState {
  return {
    session: null,
    instagram: { ...DEFAULT_INSTAGRAM },
    personality: { ...DEFAULT_PERSONALITY },
    business: {
      ...DEFAULT_BUSINESS,
      products: DEFAULT_BUSINESS.products.map((p) => ({ ...p })),
      faqs: DEFAULT_BUSINESS.faqs.map((f) => ({ ...f })),
    },
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadWorkspaceState(): WorkspaceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultWorkspace();
    }
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    const defaults = createDefaultWorkspace();
    return {
      session: parsed.session ?? null,
      instagram: { ...defaults.instagram, ...(parsed.instagram ?? {}) },
      personality: { ...defaults.personality, ...(parsed.personality ?? {}) },
      business: {
        ...defaults.business,
        ...(parsed.business ?? {}),
        products: Array.isArray(parsed.business?.products)
          ? parsed.business.products.map((product) => ({
              ...product,
              price: typeof product?.price === 'string'
                ? product.price
                : typeof product?.price === 'number' && Number.isFinite(product.price) ? String(product.price) : '',
            }))
          : defaults.business.products,
        faqs: Array.isArray(parsed.business?.faqs)
          ? parsed.business.faqs
          : defaults.business.faqs,
      },
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return createDefaultWorkspace();
  }
}

export function saveWorkspaceState(state: WorkspaceState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or storage restriction errors silently
  }
}

export function resetWorkspaceKeepingSession(currentSession: WorkspaceState['session']): WorkspaceState {
  const fresh = createDefaultWorkspace();
  fresh.session = currentSession;
  saveWorkspaceState(fresh);
  return fresh;
}

export function delay(ms = 320): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
