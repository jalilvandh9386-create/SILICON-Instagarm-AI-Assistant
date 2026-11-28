import React, { useState } from 'react';
import {
  ArrowUpLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Instagram,
  Sparkles,
} from 'lucide-react';
import { SiliconAICore } from '../components/artwork/SiliconAICore';
import { Button } from '../components/ui/Button';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { Toggle } from '../components/ui/Toggle';
import { useApp } from '../context/AppContext';

function toPersianDigits(num: number): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

const TONE_LABELS: Record<string, string> = {
  warm_friendly: 'صمیمی و گرم',
  professional_respectful: 'حرفه‌ای و محترمانه',
  luxury_refined: 'لوکس و ظریف',
  energetic_creative: 'پرانرژی و خلاق',
};

const LENGTH_LABELS: Record<string, string> = {
  concise: 'کوتاه و چکیده',
  balanced: 'متعادل و شفاف',
  detailed: 'کامل و تشریحی',
};

export const DashboardPage: React.FC = () => {
  const {
    session,
    instagram,
    personality,
    business,
    settings,
    readiness,
    navigate,
    updateSettings,
  } = useApp();

  const [togglingActive, setTogglingActive] = useState(false);

  const handleToggleActive = async (next: boolean) => {
    setTogglingActive(true);
    try {
      await updateSettings({ isActive: next });
    } finally {
      setTogglingActive(false);
    }
  };

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Greeting & Quiet Contextual Metadata Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#181E34] tracking-tight">
            سلام، {session?.user.fullName ?? 'مدیر گرامی'}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A516B]">
            <span className="font-medium text-[#181E34]/85">{business.businessName}</span>
            <span aria-hidden="true">·</span>
            <StatusIndicator status={instagram.status} compact />
            {instagram.username && (
              <>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="font-mono text-[#181E34]/80">
                  @{instagram.username}
                </span>
              </>
            )}
          </div>
        </div>

      </div>

      {/* Asymmetric Main Composition Inspired by Reference Image */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Dominant Focal Zone: Interactive Central AI Artwork + AI Suggested Insight */}
        <section
          aria-label="هسته هوشمند دستیار سیلیکون"
          className="xl:col-span-5 flex flex-col items-center xl:items-start justify-between gap-6 py-2"
        >
          <div className="w-full flex justify-center">
            <SiliconAICore
              readinessPercent={readiness.totalPercent}
              assistantName={personality.assistantName}
              isAssistantActive={settings.isActive}
              instagramStatus={instagram.status}
              onNavigate={navigate}
            />
          </div>

          {/* Insight & Primary Contextual Action (echoing reference bottom-left recommendation block) */}
          <div className="w-full space-y-3 pt-1 text-center xl:text-right">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B6B70]">
              <Sparkles size={14} aria-hidden="true" />
              <span>وضعیت هوشمند دستیار</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#181E34] leading-snug [text-wrap:balance]">
              {readiness.insightHeadline}
            </h2>
            <p className="text-sm text-[#4A516B] leading-relaxed max-w-xl mx-auto xl:mx-0">
              {readiness.insightSubtext}
            </p>
            <div className="pt-1 flex justify-center xl:justify-start">
              <Button
                variant="secondary"
                size="md"
                onClick={() => navigate(readiness.recommendedRoute)}
                icon={<ArrowUpLeft size={16} />}
              >
                {readiness.recommendedActionLabel}
              </Button>
            </div>
          </div>
        </section>

        {/* End Zone: Non-identical Translucent Information Panels (2x2 Bento Composition) */}
        <section
          aria-label="نمای کلی وضعیت سرویس"
          className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5"
        >
          {/* Panel 1: Assistant Activation & Communication Rhythm */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#4A516B]">فعال‌سازی دستیار</p>
                <h3 className="text-lg font-bold text-[#181E34]">
                  {settings.isActive ? 'پاسخ‌گویی فعال' : 'در حالت آماده'}
                </h3>
              </div>
              <Toggle
                checked={settings.isActive}
                disabled={togglingActive}
                onChange={handleToggleActive}
              />
            </div>

            {/* Subtle SVG Harmonic Rhythm Line */}
            <div className="py-1" aria-hidden="true">
              <svg viewBox="0 0 260 54" className="w-full h-12 overflow-visible">
                <defs>
                  <linearGradient id="dash-wave" x1="0" y1="0" x2="260" y2="0">
                    <stop offset="0%" stopColor="rgba(24,30,52,0.18)" />
                    <stop offset="55%" stopColor={settings.isActive ? '#3B6B70' : '#C5A467'} />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.9)" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 32 C 28 32, 34 14, 58 24 C 82 34, 92 10, 118 22 C 144 34, 158 18, 186 26 C 214 34, 228 16, 252 24"
                  fill="none"
                  stroke="url(#dash-wave)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle
                  cx="252"
                  cy="24"
                  r="4.5"
                  fill="#FAF7F2"
                  stroke={settings.isActive ? '#3B6B70' : '#181E34'}
                  strokeWidth="2"
                />
              </svg>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/55 text-xs">
              <span className="text-[#4A516B]">
                دستیار «{personality.assistantName}» · {TONE_LABELS[personality.tone]}
              </span>
              <button
                type="button"
                onClick={() => navigate('personality')}
                className="font-semibold text-[#181E34] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                ویرایش لحن
              </button>
            </div>
          </div>

          {/* Panel 2: Instagram Connection Status (echoing reference sculptural object card) */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#4A516B]">اتصال اینستاگرام</p>
                <StatusIndicator status={instagram.status} />
              </div>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FFFDFA]/85 to-[#EBD0D5]/75 border border-white flex items-center justify-center shadow-sm">
                <Instagram size={20} className="text-[#181E34]" />
              </div>
            </div>

            <div className="space-y-1.5">
              {instagram.username ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#4A516B]">صفحه ثبت‌شده</span>
                  <span dir="ltr" className="font-mono text-sm font-semibold text-[#181E34]">
                    @{instagram.username}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-[#4A516B] leading-relaxed">
                  هنوز نام کاربری صفحه حرفه‌ای اینستاگرام ثبت نشده است.
                </p>
              )}
              <p className="text-[11px] text-[#656C83] leading-relaxed">
                {instagram.status === 'connected'
                  ? 'تاییدیه متا و وب‌هوک پیام‌های دایرکت متصل است.'
                  : 'اتصال نهایی نیازمند تایید مجوز متا در سرور مرکزی است.'}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/55 text-xs">
              <span className="text-[#4A516B]">
                {LENGTH_LABELS[personality.responseLength]}
              </span>
              <button
                type="button"
                onClick={() => navigate('instagram')}
                className="font-semibold text-[#181E34] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                مدیریت اتصال
              </button>
            </div>
          </div>

          {/* Panel 3: Setup Completion Spline & Milestones */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#4A516B]">پیشرفت راه‌اندازی</p>
                <div className="text-3xl font-bold text-[#181E34] tabular-nums mt-0.5">
                  {toPersianDigits(readiness.totalPercent)}٪
                </div>
              </div>
              <span className="text-xs text-[#4A516B] tabular-nums">
                {toPersianDigits(readiness.milestones.filter((m) => m.completed).length)} از{' '}
                {toPersianDigits(readiness.milestones.length)} مرحله
              </span>
            </div>

            {/* Smooth Spline Progress Arc */}
            <svg viewBox="0 0 260 44" className="w-full h-10" aria-hidden="true">
              <defs>
                <linearGradient id="setup-curve-grad" x1="0" y1="0" x2="260" y2="0">
                  <stop offset="0%" stopColor="rgba(24,30,52,0.16)" />
                  <stop offset="60%" stopColor="rgba(197,164,103,0.75)" />
                  <stop offset="100%" stopColor="#181E34" />
                </linearGradient>
              </defs>
              <path
                d="M8 38 C 70 38, 92 8, 145 12 C 195 16, 215 36, 252 36"
                fill="none"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="2"
              />
              <path
                d="M8 38 C 70 38, 92 8, 145 12 C 195 16, 215 36, 252 36"
                fill="none"
                stroke="url(#setup-curve-grad)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="280"
                strokeDashoffset={280 - (280 * readiness.totalPercent) / 100}
              />
            </svg>

            <ul className="space-y-1.5">
              {readiness.milestones.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => navigate(m.route)}
                    className="w-full flex items-center justify-between gap-2 text-xs py-1 px-1.5 rounded-xl hover:bg-white/55 transition-colors cursor-pointer text-right"
                  >
                    <span className="flex items-center gap-2 text-[#181E34] font-medium truncate">
                      {m.completed ? (
                        <CheckCircle2 size={14} className="text-[#245A52] shrink-0" />
                      ) : (
                        <Circle size={14} className="text-[#656C83] shrink-0" />
                      )}
                      <span className="truncate">{m.title}</span>
                    </span>
                    <span className="text-[11px] text-[#4A516B] shrink-0">
                      {m.completed ? 'تکمیل' : 'مشاهده'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Panel 4: Business Profile Completion & Knowledge Density */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#4A516B]">تکمیل پروفایل کسب‌وکار</p>
                <div className="text-3xl font-bold text-[#181E34] tabular-nums mt-0.5">
                  {toPersianDigits(readiness.businessCompletionPercent)}٪
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FFFDFA]/85 to-[#DCD5EC]/80 border border-white flex items-center justify-center shadow-sm">
                <BookOpen size={19} className="text-[#181E34]" />
              </div>
            </div>

            {/* Clean Segmented Knowledge Bars */}
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#4A516B]">محصولات و خدمات ثبت‌شده</span>
                <span className="font-semibold text-[#181E34] tabular-nums">
                  {toPersianDigits(business.products.length)} مورد
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#4A516B]">سوالات متداول پاسخ‌داده‌شده</span>
                <span className="font-semibold text-[#181E34] tabular-nums">
                  {toPersianDigits(business.faqs.length)} مورد
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#181E34]/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#103B2E] via-[#239477] to-[#65C6A0] transition-all duration-500"
                  style={{ width: `${readiness.businessCompletionPercent}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/55 text-xs">
              <span className="text-[#4A516B] truncate max-w-[160px]">{business.category}</span>
              <button
                type="button"
                onClick={() => navigate('business')}
                className="font-semibold text-[#181E34] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                به‌روزرسانی دانش
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
