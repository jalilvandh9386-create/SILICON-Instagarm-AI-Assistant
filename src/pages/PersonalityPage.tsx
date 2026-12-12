import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Save, Send, Smartphone, Sparkles } from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { BotProjectSelector } from '../components/BotProjectSelector';
import { useApp } from '../context/AppContext';
import { assistantService } from '../services/assistantService';
import { ApiError } from '../services/apiClient';
import { CUSTOMER_PREVIEW_AVATAR_URL } from '../services/mockDatabase';
import type {
  AssistantPersonality,
  CommunicationTone,
  ComplaintHandling,
  EmojiUsage,
  ResponseLength,
  UnknownQuestionHandling,
} from '../types';

type PreviewScenario = 'inquiry' | 'complaint' | 'unknown';
type PreviewMessage = { role: 'user' | 'assistant'; text: string };

const TONE_OPTIONS: Array<{ value: CommunicationTone; label: string; hint: string }> = [
  { value: 'warm_friendly', label: 'صمیمی و گرم', hint: 'نزدیک، خودمانی و دلنشین' },
  { value: 'professional_respectful', label: 'حرفه‌ای و محترمانه', hint: 'دقیق، منظم و مطمئن' },
  { value: 'luxury_refined', label: 'لوکس و ظریف', hint: 'شیک، آرام و سطح‌بالا' },
  { value: 'energetic_creative', label: 'پرانرژی و خلاق', hint: 'پویا، شاداب و الهام‌بخش' },
];

const FORMALITY_LABELS = ['بسیار خودمانی', 'خودمانی', 'متعادل', 'رسمی', 'کاملاً رسمی'];
const FRIENDLINESS_LABELS = ['رسمی و جدی', 'متین', 'خوش‌برخورد', 'صمیمی', 'بسیار گرم'];

const LENGTH_OPTIONS: Array<{ value: ResponseLength; label: string }> = [
  { value: 'concise', label: 'کوتاه و چکیده' },
  { value: 'balanced', label: 'متعادل و شفاف' },
  { value: 'detailed', label: 'کامل و تشریحی' },
];

const EMOJI_OPTIONS: Array<{ value: EmojiUsage; label: string }> = [
  { value: 'none', label: 'بدون ایموجی' },
  { value: 'subtle', label: 'محدود و ظریف' },
  { value: 'moderate', label: 'متعادل' },
];

const GREETING_PRESETS = [
  'سلام و درود؛ خوش آمدید. چطور می‌تونم راهنمایی‌تون کنم؟',
  'سلام وقت بخیر؛ خوشحالیم که به ما پیام دادید. در چه موردی می‌تونم کمکتون کنم؟',
];

export const PersonalityPage: React.FC = () => {
  const {
    personality,
    business,
    instagram,
    savePersonality,
    isBotApiConnected,
    setBotApiToken,
    refreshBotConfigPages,
    selectedBotProjectId,
  } = useApp();

  const [draft, setDraft] = useState<AssistantPersonality>(personality);
  const [scenario, setScenario] = useState<PreviewScenario>('inquiry');
  const [customTestInput, setCustomTestInput] = useState('');
  const [activeCustomQuestion, setActiveCustomQuestion] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewNeedsToken, setPreviewNeedsToken] = useState(false);
  const [previewApiReady, setPreviewApiReady] = useState(false);
  const [apiTokenInput, setApiTokenInput] = useState('');
  const [previewTurnId, setPreviewTurnId] = useState(0);
  const [previewMessages, setPreviewMessages] = useState<PreviewMessage[]>([]);
  const previewMessagesRef = useRef<PreviewMessage[]>([]);
  const lastCompletedTurnId = useRef<number | null>(null);
  const previewStreamRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(personality);
  }, [personality]);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(personality),
    [draft, personality]
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await savePersonality(draft);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(personality);
  };

  const handleSendCustomTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTestInput.trim()) return;
    setScenario('inquiry');
    setActiveCustomQuestion(customTestInput.trim());
    setPreviewTurnId((turnId) => turnId + 1);
    setCustomTestInput('');
  };

  const handleConnectBotApi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiTokenInput.trim()) return;
    setBotApiToken(apiTokenInput);
    try {
      await refreshBotConfigPages();
      setApiTokenInput('');
      setPreviewApiReady(false);
    } catch {
      setBotApiToken('');
      setPreviewError('اتصال به بات ناموفق بود؛ توکن مدیریتی و آدرس سرور را بررسی کنید.');
    }
  };

  const sampleCustomerPrompt =
    scenario === 'complaint'
      ? 'سلام، سفارش من سه روزه ثبت شده ولی هنوز کد رهگیری برام ارسال نشده!'
      : scenario === 'unknown'
      ? 'آیا امکان همکاری عمده و نمایندگی فروش در شهر شیراز را دارید؟'
      : activeCustomQuestion ||
        `سلام وقت بخیر، درباره ${business.products[0]?.name ?? 'محصولات شما'} و زمان ارسال سوال داشتم.`;

  useEffect(() => {
    let current = true;
    setIsPreviewing(true);
    setPreviewError('');
    const timeout = window.setTimeout(async () => {
      try {
        const completedHistory = previewMessagesRef.current;
        const history = lastCompletedTurnId.current === previewTurnId
          ? completedHistory.slice(0, -2)
          : completedHistory;
        const reply = await assistantService.preview(
          draft,
          business,
          sampleCustomerPrompt,
          history.slice(-8),
          selectedBotProjectId || undefined
        );
        if (current) {
          setPreviewNeedsToken(false);
          setPreviewApiReady(true);
          const nextMessages = [
            ...history,
            { role: 'user' as const, text: sampleCustomerPrompt },
            { role: 'assistant' as const, text: reply },
          ].slice(-8);
          previewMessagesRef.current = nextMessages;
          lastCompletedTurnId.current = previewTurnId;
          setPreviewMessages(nextMessages);
        }
      } catch (error) {
        if (current) {
          setPreviewNeedsToken(error instanceof ApiError && error.status === 403);
          setPreviewApiReady(false);
          setPreviewError(
            error instanceof ApiError && error.status === 403
              ? 'برای دسترسی داشبورد به پاسخ هوش مصنوعی، توکن مدیریتی بات را وارد کنید.'
              : error instanceof ApiError && error.status === 404
              ? 'نسخه فعلی سرور بات API پیش‌نمایش را ندارد؛ سرور را با کد جدید راه‌اندازی کنید.'
              : error instanceof ApiError && error.status === 409
              ? 'صفحه انتخاب‌شده دیگر به بات متصل نیست؛ اتصال صفحات را بررسی کنید.'
              : error instanceof ApiError && error.status === 503
              ? 'کلید OPENAI_API_KEY روی سرور بات تنظیم نشده است.'
              : error instanceof ApiError && error.status === 408
              ? 'تولید پاسخ بیش از حد طول کشید؛ دوباره تلاش کنید.'
              : error instanceof ApiError && error.status === 429
              ? 'سقف آزمایش موقت پر شده است؛ کمی بعد دوباره تلاش کنید.'
              : error instanceof ApiError && error.status === 502
              ? 'اتصال به بات برقرار است اما سرویس هوش مصنوعی پاسخ نداد؛ پیکربندی OPENAI_API_KEY و مدل را بررسی کنید.'
              : 'پیش‌نمایش زنده به سرور بات وصل نشد؛ آدرس و در دسترس بودن سرور را بررسی کنید.'
          );
        }
      } finally {
        if (current) setIsPreviewing(false);
      }
    }, 650);
    return () => {
      current = false;
      window.clearTimeout(timeout);
    };
  }, [draft, business, sampleCustomerPrompt, previewTurnId, isBotApiConnected, selectedBotProjectId]);

  const currentTurnRecorded = lastCompletedTurnId.current === previewTurnId;

  useEffect(() => {
    const stream = previewStreamRef.current;
    if (stream) stream.scrollTop = stream.scrollHeight;
  }, [previewMessages, sampleCustomerPrompt, isPreviewing, previewError]);

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Header with Save/Cancel Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-white/45">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#181E34]">شخصیت و لحن دستیار</h1>
          <p className="text-sm text-[#4A516B]">
            هویت کلامی، سطح رسمیت و رفتار پاسخ‌گویی دستیار را تنظیم کنید و نتیجه را زنده ببینید
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isDirty && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={handleCancel}
            >
              لغو تغییرات
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<Save size={14} />}
            isLoading={isSaving}
            disabled={!isDirty}
            onClick={handleSave}
          >
            ذخیره تنظیمات
          </Button>
        </div>
      </div>

      <BotProjectSelector />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Start Column: Personality Configuration Controls */}
        <form onSubmit={handleSave} className="xl:col-span-7 space-y-5">
          {/* Identity & Tone */}
          <div className="glass-panel rounded-3xl p-6 space-y-5">
            <Input
              label="نام دستیار هوشمند"
              value={draft.assistantName}
              onChange={(e) => setDraft({ ...draft, assistantName: e.target.value })}
              placeholder="مثلاً آوا یا دستیار آیریس"
              helperText="این نام در معرفی اولیه به مشتریان و گزارش‌ها استفاده می‌شود."
            />

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#181E34]/90">لحن گفتگو</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TONE_OPTIONS.map((opt) => {
                  const selected = draft.tone === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDraft({ ...draft, tone: opt.value })}
                      className={`text-right p-3.5 rounded-2xl border transition-all duration-150 cursor-pointer ${
                        selected
                          ? 'bg-[#181E34] text-[#FAF7F2] border-[#181E34] shadow-md'
                          : 'bg-[#FFFDFA]/60 text-[#181E34] border-white/80 hover:bg-[#FFFDFA]/85'
                      }`}
                    >
                      <div className="text-sm font-semibold">{opt.label}</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          selected ? 'text-white' : 'text-[#66796F]'
                        }`}
                      >
                        {opt.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sliders: Formality & Friendliness */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#181E34]">میزان رسمیت</span>
                  <span className="font-semibold text-[#3B6B70]">
                    {FORMALITY_LABELS[draft.formality - 1]}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={draft.formality}
                  onChange={(e) => setDraft({ ...draft, formality: Number(e.target.value) })}
                  className="silicon-range"
                  aria-label="میزان رسمیت"
                />
                <div className="flex justify-between text-[11px] text-[#656C83]">
                  <span>خودمانی</span>
                  <span>کاملاً رسمی</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#181E34]">میزان صمیمیت</span>
                  <span className="font-semibold text-[#3B6B70]">
                    {FRIENDLINESS_LABELS[draft.friendliness - 1]}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={draft.friendliness}
                  onChange={(e) => setDraft({ ...draft, friendliness: Number(e.target.value) })}
                  className="silicon-range"
                  aria-label="میزان صمیمیت"
                />
                <div className="flex justify-between text-[11px] text-[#656C83]">
                  <span>متین</span>
                  <span>بسیار گرم</span>
                </div>
              </div>
            </div>
          </div>

          {/* Structure, Greeting & Emoji */}
          <div className="glass-panel rounded-3xl p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#181E34]/90">طول پاسخ‌ها</span>
                <div className="flex flex-col gap-2">
                  {LENGTH_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDraft({ ...draft, responseLength: opt.value })}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold text-right border transition-colors cursor-pointer ${
                        draft.responseLength === opt.value
                          ? 'bg-[#181E34] text-[#FAF7F2] border-[#181E34]'
                          : 'bg-[#FFFDFA]/60 text-[#181E34] border-white/80 hover:bg-[#FFFDFA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#181E34]/90">استفاده از ایموجی</span>
                <div className="flex flex-col gap-2">
                  {EMOJI_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDraft({ ...draft, emojiUsage: opt.value })}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold text-right border transition-colors cursor-pointer ${
                        draft.emojiUsage === opt.value
                          ? 'bg-[#181E34] text-[#FAF7F2] border-[#181E34]'
                          : 'bg-[#FFFDFA]/60 text-[#181E34] border-white/80 hover:bg-[#FFFDFA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Input
                label="الگوی خوش‌آمدگویی آغاز گفتگو"
                value={draft.greetingBehavior}
                onChange={(e) => setDraft({ ...draft, greetingBehavior: e.target.value })}
                placeholder="سلام و درود؛ خوش آمدید..."
              />
              <div className="flex flex-wrap gap-2">
                {GREETING_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDraft({ ...draft, greetingBehavior: preset })}
                    className="text-[11px] text-[#3B6B70] hover:text-[#181E34] underline underline-offset-4 cursor-pointer"
                  >
                    استفاده از نمونه {idx === 0 ? 'اول' : 'دوم'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Edge Cases & Custom Instructions */}
          <div className="glass-panel rounded-3xl p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="نحوه مدیریت شکایات و نارضایتی"
                value={draft.complaintHandling}
                onChange={(e) =>
                  setDraft({ ...draft, complaintHandling: e.target.value as ComplaintHandling })
                }
                options={[
                  { value: 'empathetic_escalate', label: 'همدلی و ارجاع فوری به پشتیبانی انسانی' },
                  { value: 'collect_order_details', label: 'عذرخواهی و دریافت شماره سفارش' },
                  { value: 'apologize_and_guide', label: 'عذرخواهی و ارائه راهنمای پیگیری' },
                ]}
              />

              <Select
                label="برخورد با سوالات نامشخص"
                value={draft.unknownQuestionHandling}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    unknownQuestionHandling: e.target.value as UnknownQuestionHandling,
                  })
                }
                options={[
                  { value: 'handoff_to_human', label: 'ارجاع محترمانه به کارشناس انسانی' },
                  { value: 'request_phone_number', label: 'دریافت شماره تماس برای پیگیری' },
                  { value: 'state_limitation_politely', label: 'اعلام محترمانه محدودیت اطلاعات' },
                ]}
              />
            </div>

            <Textarea
              label="دستورالعمل‌های اختصاصی دستیار"
              rows={3}
              value={draft.customInstructions}
              onChange={(e) => setDraft({ ...draft, customInstructions: e.target.value })}
              placeholder="نکات کلیدی، خطوط قرمز یا تاکیدات برند خود را بنویسید..."
            />

            <div className="flex items-center justify-end gap-3 pt-1">
              {isDirty && (
                <Button type="button" variant="secondary" size="md" onClick={handleCancel}>
                  بازگردانی
                </Button>
              )}
              <Button type="submit" variant="primary" size="md" isLoading={isSaving} icon={<Save size={15} />}>
                ذخیره شخصیت دستیار
              </Button>
            </div>
          </div>
        </form>

        {/* End Column: Sticky Live Interactive Conversation Preview */}
        <aside className="xl:col-span-5 xl:sticky xl:top-6">
          <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(220px,0.72fr)] sm:items-center xl:grid-cols-[minmax(0,1fr)_minmax(155px,0.58fr)]">
            <div className="relative mx-auto w-full max-w-[360px] sm:order-1 sm:mx-0">
              <div
                aria-hidden="true"
                className="absolute inset-[12%] rounded-full bg-[#65C6A0]/25 blur-3xl"
              />
              <div className="relative rounded-[2.9rem] bg-gradient-to-br from-[#D8E2DC] via-[#87968E] to-[#E9F0EB] p-[7px] shadow-[0_36px_80px_-28px_rgba(7,31,24,0.48),0_12px_30px_-18px_rgba(23,107,80,0.38)] sm:[transform:perspective(1000px)_rotateY(14deg)_rotateX(1deg)] sm:[transform-style:preserve-3d] sm:transition-transform sm:duration-500 sm:hover:[transform:perspective(1000px)_rotateY(6deg)_rotateX(0deg)]">
                <div className="relative overflow-hidden rounded-[2.55rem] border border-[#071F18]/30 bg-[#071F18] p-[5px]">
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 top-[11px] z-20 h-[19px] w-[82px] -translate-x-1/2 rounded-full bg-[#071F18] shadow-[inset_0_1px_2px_rgba(255,255,255,0.12)]"
                  />
                  <div dir="rtl" className="relative flex h-[min(620px,74vh)] min-h-[580px] min-w-0 flex-col overflow-hidden rounded-[2.15rem] bg-[#F8FAF8] pt-[25px]">
                    <div className="pointer-events-none absolute inset-x-5 top-7 z-10 h-24 rounded-full bg-gradient-to-b from-white/45 to-transparent" />
                    <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                      <div dir="rtl" className="glass-panel flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-none border-x-0 border-t-0">
            {/* Preview Top Header */}
            <div className="px-4 py-4 border-b border-white/55 flex items-center justify-between gap-3 bg-white/30 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  src={CUSTOMER_PREVIEW_AVATAR_URL}
                  alt="مشتری نمونه"
                  fallbackText="م"
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#181E34] truncate">
                      پیش‌نمایش زنده دایرکت
                    </span>
                  </div>
                  <p className="text-xs text-[#4A516B] truncate">
                    پاسخ‌گو: {draft.assistantName || 'سیلیکون'}
                    {' · '}
                    <span dir="ltr" className="font-mono">
                      @{instagram.username || 'iris.atelier'}
                    </span>
                  </p>
                </div>
              </div>
              <Sparkles size={17} className="text-[#C5A467] shrink-0" />
            </div>

            {/* Scenario Tabs */}
            <div className="grid w-full shrink-0 grid-cols-3 items-stretch gap-2 px-3 pt-3">
              {(
                [
                  { id: 'inquiry', label: 'پرسش محصول' },
                  { id: 'complaint', label: 'شکایت مشتری' },
                  { id: 'unknown', label: 'سوال نامشخص' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setScenario(item.id);
                    if (item.id !== 'inquiry') setActiveCustomQuestion('');
                    setPreviewTurnId((turnId) => turnId + 1);
                  }}
                  className={`flex min-w-0 w-full items-center justify-center rounded-xl px-1.5 py-2 text-center text-[10px] font-medium leading-4 whitespace-normal transition-colors cursor-pointer ${
                    scenario === item.id
                      ? 'bg-[#103B2E] text-white'
                      : 'bg-[#EDF5EF] text-[#66796F] hover:bg-[#B7E7D0]/70 hover:text-[#103B2E]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Conversation Stream */}
            <div ref={previewStreamRef} dir="rtl" className="min-h-0 min-w-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto overscroll-contain p-4 [overflow-wrap:anywhere]">
              <div className="space-y-4">
                {previewMessages.map((message, index) => (
                  <div key={`${index}-${message.role}`} className={`flex ${message.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`silicon-phone-chat-content w-fit max-w-full rounded-2xl px-3 py-3 text-xs leading-relaxed shadow-sm whitespace-pre-line ${message.role === 'user' ? 'rounded-tr-sm border border-white bg-white/80 text-[#181E34]' : 'rounded-tl-sm bg-[#103B2E] text-white'}`}>
                      {message.text}
                    </div>
                  </div>
                ))}
                {!currentTurnRecorded && (
                  <div className="flex justify-start">
                    <div className="silicon-phone-chat-content w-fit max-w-full rounded-2xl rounded-tr-sm border border-white bg-white/80 px-3 py-3 text-xs leading-relaxed text-[#181E34] shadow-sm">
                      {sampleCustomerPrompt}
                    </div>
                  </div>
                )}
                {(isPreviewing || previewError) && (
                  <div className="flex justify-end">
                    <div className={`silicon-phone-chat-content w-fit max-w-full rounded-2xl rounded-tl-sm px-3 py-3 text-xs leading-relaxed shadow-sm whitespace-pre-line ${previewError ? 'bg-[#8F2E3B] text-white' : 'bg-[#103B2E] text-white'}`}>
                      {isPreviewing ? 'در حال دریافت پاسخ واقعی از هوش مصنوعی…' : previewError}
                    </div>
                  </div>
                )}
                {previewNeedsToken && (
                  <form onSubmit={handleConnectBotApi} className="space-y-3 rounded-2xl border border-white/70 bg-white/75 p-3">
                    <Input
                      label="توکن مدیریتی بات (ADMIN_TOKEN)"
                      type="password"
                      autoComplete="current-password"
                      value={apiTokenInput}
                      onChange={(event) => setApiTokenInput(event.target.value)}
                      placeholder="توکن سرور را وارد کنید"
                      helperText="این توکن با OPENAI_API_KEY فرق دارد. فقط در حافظه نشست می‌ماند و با خروج یا تازه‌سازی پاک می‌شود؛ کلید OpenAI باید فقط روی سرور بات باشد."
                    />
                    <Button type="submit" size="sm" disabled={!apiTokenInput.trim()}>
                      اتصال و دریافت پاسخ زنده
                    </Button>
                  </form>
                )}
                {isBotApiConnected && (
                  <div className="flex items-center justify-between gap-3 text-[11px] text-[#4A516B]">
                    <span>{previewApiReady ? 'پاسخ زنده از هوش مصنوعی متصل است.' : 'توکن فقط برای این نشست وارد شده است.'}</span>
                    <button
                      type="button"
                      className="font-semibold text-[#8F2E3B] hover:underline"
                      onClick={() => {
                        setBotApiToken('');
                        setPreviewNeedsToken(true);
                        setPreviewApiReady(false);
                      }}
                    >
                      قطع اتصال
                    </button>
                  </div>
                )}
              </div>

              {/* Active Personality Metadata Summary */}
              {draft.customInstructions.trim() && (
                <div className="silicon-phone-chat-content border-t border-white/50 pt-3 text-[11px] leading-relaxed text-[#4A516B]">
                  <span className="font-semibold text-[#181E34]">قانون فعال: </span>
                  {draft.customInstructions}
                </div>
              )}
            </div>

            {/* Interactive Test Prompt Input */}
            <form
              onSubmit={handleSendCustomTest}
              dir="rtl"
              className="flex shrink-0 items-center gap-2 overflow-hidden border-t border-white/55 bg-white/30 p-3"
            >
              <input
                type="text"
                value={customTestInput}
                onChange={(e) => setCustomTestInput(e.target.value)}
                placeholder="پیام مشتری را بنویسید و لحن را امتحان کنید..."
                className="min-w-0 flex-1 rounded-xl border border-white/85 bg-[#FFFDFA]/75 px-3 py-2.5 text-[11px] text-[#181E34] placeholder:text-[#656C83] focus:border-[#181E34]/40 focus:outline-none"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                aria-label="ارسال پیام آزمایشی"
                icon={<Send size={14} />}
              >
                آزمایش
              </Button>
            </form>
          </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="space-y-3 text-center sm:order-2 sm:text-right">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-[#65C6A0]/30 bg-[#B7E7D0]/45 text-[#176B50] sm:mx-0">
                <Smartphone size={20} />
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176B50]">
                <Sparkles size={14} aria-hidden="true" />
                <span>تجربه گفتگوی واقعی</span>
              </div>
              <h2 className="text-lg font-bold leading-relaxed text-[#222D28] sm:text-xl">
                دایرکت برند شما، در یک نگاه
              </h2>
              <p className="text-sm leading-7 text-[#52665C]">
                لحن دستیار را تغییر دهید و پاسخ را همان‌جا در پیش‌نمایش زنده ببینید.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
