import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Instagram,
  Link2Off,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/Feedback';
import { Input } from '../components/ui/Input';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { useApp } from '../context/AppContext';
import { isValidInstagramUsername, sanitizeInstagramUsername } from '../services/instagramService';
import type { InstagramConnectionStatus } from '../types';

export const InstagramPage: React.FC = () => {
  const {
    instagram,
    requestInstagramConnection,
    disconnectInstagram,
    simulateInstagramStatus,
  } = useApp();

  const [usernameInput, setUsernameInput] = useState(instagram.username);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDisconnectOpen, setConfirmDisconnectOpen] = useState(false);
  const [simLoading, setSimLoading] = useState<InstagramConnectionStatus | null>(null);

  useEffect(() => {
    setUsernameInput(instagram.username);
  }, [instagram.username]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = sanitizeInstagramUsername(usernameInput);
    if (!isValidInstagramUsername(cleaned)) {
      setError('نام کاربری معتبر نیست (حداقل ۳ کاراکتر انگلیسی، عدد، نقطه یا زیرخط).');
      return;
    }

    setIsSubmitting(true);
    try {
      await requestInstagramConnection(cleaned);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت درخواست اتصال ناموفق بود.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDisconnect = async () => {
    setIsSubmitting(true);
    try {
      await disconnectInstagram();
    } finally {
      setIsSubmitting(false);
      setConfirmDisconnectOpen(false);
    }
  };

  const handleSimulate = async (status: InstagramConnectionStatus) => {
    setSimLoading(status);
    try {
      const cleaned = sanitizeInstagramUsername(usernameInput);
      await simulateInstagramStatus(status, cleaned || undefined);
    } finally {
      setSimLoading(null);
    }
  };

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-white/45">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#181E34]">اتصال حساب اینستاگرام</h1>
          <p className="text-sm text-[#4A516B] leading-relaxed">
            ثبت صفحه حرفه‌ای اینستاگرام و پایش وضعیت تاییدیه متا از سمت سرور مرکزی
          </p>
        </div>
        <StatusIndicator status={instagram.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Start Column: Connection Form & Current State Card */}
        <div className="lg:col-span-7 space-y-5">
          <form onSubmit={handleRequestSubmit} className="glass-panel rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#181E34] text-[#FAF7F2] flex items-center justify-center shrink-0">
                <Instagram size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#181E34]">ثبت درخواست اتصال صفحه</h2>
                <p className="text-xs text-[#4A516B]">
                  نام کاربری حساب Business یا Creator خود را وارد کنید
                </p>
              </div>
            </div>

            <Input
              label="نام کاربری اینستاگرام (Username)"
              dir="ltr"
              value={usernameInput}
              onChange={(e) => {
                setError(null);
                setUsernameInput(e.target.value);
              }}
              placeholder="iris.atelier"
              error={error ?? undefined}
              prefixNode={<span className="font-mono text-sm font-semibold">@</span>}
              className="text-left font-mono"
              helperText="نام کاربری بدون علامت @ نیز پذیرفته می‌شود."
            />

            {/* Explicit Honesty Notice regarding Backend & Meta OAuth */}
            <div className="glass-panel-subtle rounded-2xl p-4 flex items-start gap-3">
              <ShieldAlert size={18} className="text-[#8F6018] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs text-[#4A516B] leading-relaxed">
                <p className="font-semibold text-[#181E34]">
                  تایید اتصال منوط به مجوز رسمی متا و سرور مرکزی است
                </p>
                <p>
                  وارد کردن نام کاربری به تنهایی اتصال واقعی برقرار نمی‌کند. پس از ثبت درخواست، وضعیت در حالت «در انتظار تایید متا» قرار می‌گیرد و اتصال رسمی تنها پس از تکمیل احراز هویت OAuth در سرور بک‌اند تایید خواهد شد.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                disabled={instagram.status === 'connected'}
              >
                {instagram.status === 'pending'
                  ? 'به‌روزرسانی درخواست اتصال'
                  : 'ثبت درخواست اتصال به سرور'}
              </Button>

              {(instagram.status === 'connected' || instagram.status === 'pending') && (
                <Button
                  type="button"
                  variant="danger"
                  size="md"
                  icon={<Link2Off size={15} />}
                  onClick={() => setConfirmDisconnectOpen(true)}
                >
                  قطع اتصال حساب
                </Button>
              )}
            </div>
          </form>

          {/* Status-Specific Feedback Banner */}
          {instagram.status === 'pending' && (
            <div className="glass-panel rounded-3xl p-5 flex items-start gap-3.5">
              <Clock3 size={20} className="text-[#8F6018] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#181E34]">
                  در انتظار تکمیل تایید متا برای{' '}
                  <span dir="ltr" className="font-mono">
                    @{instagram.username}
                  </span>
                </h3>
                <p className="text-xs text-[#4A516B] leading-relaxed">
                  درخواست شما ثبت شده است. به محض دریافت تاییدیه توکن دسترسی و وب‌هوک از سرویس متا در سرور، وضعیت به صورت خودکار به «متصل و تاییدشده» تغییر می‌یابد.
                </p>
              </div>
            </div>
          )}

          {instagram.status === 'connected' && (
            <div className="glass-panel rounded-3xl p-5 flex items-start gap-3.5">
              <CheckCircle2 size={20} className="text-[#245A52] shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-[#181E34]">
                  حساب{' '}
                  <span dir="ltr" className="font-mono">
                    @{instagram.username}
                  </span>{' '}
                  با موفقیت متصل است
                </h3>
                <p className="text-xs text-[#4A516B] leading-relaxed">
                  صفحه متصل متا: <strong className="text-[#181E34]">{instagram.metaPageName}</strong> · اکنون می‌توانید از بخش تنظیمات یا داشبورد، پاسخ‌گویی هوشمند دستیار را روشن کنید.
                </p>
              </div>
            </div>
          )}

          {instagram.status === 'error' && (
            <div className="glass-panel rounded-3xl p-5 flex items-start gap-3.5 border-[#A84452]/40">
              <AlertCircle size={20} className="text-[#8F2E3B] shrink-0 mt-0.5" />
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#8F2E3B]">خطا در تاییدیه اتصال اینستاگرام</h3>
                <p className="text-xs text-[#4A516B] leading-relaxed">
                  {instagram.errorMessage ??
                    'ارتباط با درگاه متا کامل نشد. لطفاً دسترسی‌های صفحه فیسبوک متصل به اینستاگرام را بررسی و مجدداً درخواست دهید.'}
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={<RefreshCw size={14} />}
                  onClick={() => handleRequestSubmit({ preventDefault: () => {} } as React.FormEvent)}
                >
                  تلاش مجدد
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* End Column: Instructions & Backend State Simulator */}
        <div className="lg:col-span-5 space-y-5">
          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#181E34]">مراحل آماده‌سازی حساب اینستاگرام</h2>
            <ol className="space-y-4 text-xs text-[#4A516B] leading-relaxed">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#181E34] text-[#FAF7F2] font-bold flex items-center justify-center shrink-0 tabular-nums">
                  ۱
                </span>
                <div>
                  <p className="font-semibold text-[#181E34] mb-0.5">حساب حرفه‌ای (Professional)</p>
                  <p>مطمئن شوید حساب اینستاگرام شما به Business یا Creator تغییر یافته باشد.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#181E34] text-[#FAF7F2] font-bold flex items-center justify-center shrink-0 tabular-nums">
                  ۲
                </span>
                <div>
                  <p className="font-semibold text-[#181E34] mb-0.5">اتصال به صفحه متا</p>
                  <p>حساب اینستاگرام باید از طریق تنظیمات متا به یک Facebook Page معتبر متصل باشد.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#181E34] text-[#FAF7F2] font-bold flex items-center justify-center shrink-0 tabular-nums">
                  ۳
                </span>
                <div>
                  <p className="font-semibold text-[#181E34] mb-0.5">فعال‌سازی دسترسی پیام‌ها</p>
                  <p>
                    در تنظیمات حریم خصوصی پیام‌های اینستاگرام، گزینه «Allow Access to Messages» را فعال کنید تا وب‌هوک سرور پاسخ‌ها را ارسال کند.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          {/* Transparent Backend State Simulator for Frontend QA / Demo */}
          <div className="glass-panel-subtle rounded-3xl p-5 space-y-3">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-[#181E34]">
                شبیه‌ساز وضعیت پاسخ سرور (محیط توسعه فرانت‌اند)
              </h3>
              <p className="text-[11px] text-[#4A516B] leading-relaxed">
                این بخش صرفاً برای بررسی چهار وضعیت رابط کاربری پیش از اتصال به سرور متا طراحی شده است.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={instagram.status === 'disconnected' ? 'primary' : 'secondary'}
                size="sm"
                isLoading={simLoading === 'disconnected'}
                onClick={() => handleSimulate('disconnected')}
              >
                حالت قطع‌شده
              </Button>
              <Button
                variant={instagram.status === 'pending' ? 'primary' : 'secondary'}
                size="sm"
                isLoading={simLoading === 'pending'}
                onClick={() => handleSimulate('pending')}
              >
                در انتظار متا
              </Button>
              <Button
                variant={instagram.status === 'connected' ? 'primary' : 'secondary'}
                size="sm"
                isLoading={simLoading === 'connected'}
                onClick={() => handleSimulate('connected')}
              >
                شبیه‌سازی تایید متا
              </Button>
              <Button
                variant={instagram.status === 'error' ? 'danger' : 'secondary'}
                size="sm"
                isLoading={simLoading === 'error'}
                onClick={() => handleSimulate('error')}
              >
                شبیه‌سازی خطا
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDisconnectOpen}
        title="قطع اتصال حساب اینستاگرام"
        description="با قطع اتصال، دریافت پیام‌های دایرکت و پاسخ‌گویی خودکار دستیار هوشمند فوراً متوقف می‌شود. آیا مطمئن هستید؟"
        confirmLabel="قطع اتصال"
        variant="danger"
        isLoading={isSubmitting}
        onConfirm={handleConfirmDisconnect}
        onCancel={() => setConfirmDisconnectOpen(false)}
      />
    </div>
  );
};
