import type {
  AssistantPersonality,
  AssistantRuntimeSettings,
  BusinessProfile,
  InstagramConnectionState,
  SetupMilestone,
  SetupReadinessSummary,
} from '../types';

export function computeBusinessCompletionPercent(business: BusinessProfile): number {
  const checks = [
    business.businessName.trim().length > 1,
    business.category.trim().length > 1,
    business.description.trim().length > 15,
    business.products.length > 0,
    business.targetAudience.trim().length > 5,
    business.contactPhone.trim().length > 4 || business.websiteOrAddress.trim().length > 4,
    business.workingHours.trim().length > 3,
    business.shippingPolicy.trim().length > 8,
    business.returnPolicy.trim().length > 8,
    business.faqs.length > 0,
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
}

export function computeSetupReadiness(params: {
  isAuthenticated: boolean;
  instagram: InstagramConnectionState;
  personality: AssistantPersonality;
  business: BusinessProfile;
  settings: AssistantRuntimeSettings;
}): SetupReadinessSummary {
  const { isAuthenticated, instagram, personality, business, settings } = params;
  const businessCompletionPercent = computeBusinessCompletionPercent(business);
  const personalityConfigured =
    personality.assistantName.trim().length > 0 &&
    personality.greetingBehavior.trim().length > 5;
  const instagramConnected = instagram.status === 'connected';

  const milestones: SetupMilestone[] = [
    {
      id: 'account',
      title: 'احراز هویت حساب کاربری',
      description: 'ورود و تایید شماره موبایل مدیر کسب‌وکار',
      completed: isAuthenticated,
      route: 'settings',
    },
    {
      id: 'personality',
      title: 'شخصیت و لحن دستیار',
      description: `دستیار «${personality.assistantName || 'سیلیکون'}» تنظیم شده است`,
      completed: personalityConfigured,
      route: 'personality',
    },
    {
      id: 'business',
      title: 'دانش و اطلاعات کسب‌وکار',
      description: `${businessCompletionPercent}٪ اطلاعات محصولات و قوانین تکمیل شده`,
      completed: businessCompletionPercent >= 70,
      route: 'business',
    },
    {
      id: 'instagram',
      title: 'اتصال رسمی اینستاگرام',
      description:
        instagram.status === 'connected'
          ? `متصل به @${instagram.username}`
          : instagram.status === 'pending'
          ? `در انتظار تایید متا برای @${instagram.username}`
          : 'نیازمند اتصال حساب حرفه‌ای و تایید متا',
      completed: instagramConnected,
      route: 'instagram',
    },
  ];

  // Weighted readiness calculation
  let score = 0;
  if (isAuthenticated) score += 20;
  if (personalityConfigured) score += 25;
  score += Math.round((businessCompletionPercent / 100) * 25);
  if (instagramConnected) {
    score += 30;
  } else if (instagram.status === 'pending') {
    score += 12;
  }

  const totalPercent = Math.min(100, Math.max(0, score));

  let insightHeadline = 'هسته هوشمند آماده دریافت تنظیمات نهایی است';
  let insightSubtext =
    'با تکمیل اطلاعات پایه، دستیار سیلیکون پاسخ‌گویی دقیق و هم‌راستا با برند شما را آغاز می‌کند.';
  let recommendedActionLabel = 'تنظیم اتصال اینستاگرام';
  let recommendedRoute: SetupReadinessSummary['recommendedRoute'] = 'instagram';

  if (instagram.status === 'error') {
    insightHeadline = 'اتصال اینستاگرام نیازمند بررسی مجدد است';
    insightSubtext =
      instagram.errorMessage ??
      'تایید دسترسی متا با خطا مواجه شده است. لطفا درخواست اتصال را دوباره بررسی کنید.';
    recommendedActionLabel = 'بررسی خطای اتصال';
    recommendedRoute = 'instagram';
  } else if (instagram.status === 'pending') {
    insightHeadline = 'در انتظار تایید مجوز متا برای اتصال اینستاگرام';
    insightSubtext = `حساب @${instagram.username} ثبت شده است؛ تا زمان تایید نهایی سرور، می‌توانید شخصیت دستیار را بهینه‌سازی کنید.`;
    recommendedActionLabel = 'مشاهده وضعیت اتصال';
    recommendedRoute = 'instagram';
  } else if (instagram.status === 'disconnected') {
    insightHeadline = 'شخصیت و دانش آماده است؛ نوبت اتصال اینستاگرام است';
    insightSubtext =
      'برای فعال‌سازی پاسخ‌گویی خودکار دایرکت و استوری، حساب حرفه‌ای اینستاگرام خود را به سرور متصل کنید.';
    recommendedActionLabel = 'اتصال حساب اینستاگرام';
    recommendedRoute = 'instagram';
  } else if (businessCompletionPercent < 70) {
    insightHeadline = 'افزودن محصولات و قوانین، دقت پاسخ‌ها را بالا می‌برد';
    insightSubtext =
      'حساب اینستاگرام متصل است. دانش کسب‌وکار را کامل کنید تا دستیار به تمام سوالات مشتریان پاسخ دقیق دهد.';
    recommendedActionLabel = 'تکمیل دانش کسب‌وکار';
    recommendedRoute = 'business';
  } else if (!settings.isActive) {
    insightHeadline = 'تمامی پیش‌نیازها آماده است — دستیار را فعال کنید';
    insightSubtext =
      'اتصال اینستاگرام برقرار و دانش کسب‌وکار کامل است. می‌توانید همین حالا پاسخ‌گویی هوشمند را روشن کنید.';
    recommendedActionLabel = 'پیکربندی و فعال‌سازی';
    recommendedRoute = 'settings';
  } else {
    insightHeadline = `دستیار «${personality.assistantName}» فعال و در حال پاسخ‌گویی است`;
    insightSubtext = `لحن انتخابی و ${business.products.length} محصول ثبت‌شده در حال هدایت گفتگوهای @${instagram.username} هستند.`;
    recommendedActionLabel = 'آزمایش و تنظیم لحن';
    recommendedRoute = 'personality';
  }

  return {
    totalPercent,
    businessCompletionPercent,
    personalityConfigured,
    milestones,
    insightHeadline,
    insightSubtext,
    recommendedActionLabel,
    recommendedRoute,
  };
}
