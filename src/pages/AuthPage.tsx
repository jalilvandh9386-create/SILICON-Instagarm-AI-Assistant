import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { SiliconAICore } from '../components/artwork/SiliconAICore';
import { BrandMark } from '../components/ui/BrandMark';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useApp } from '../context/AppContext';
import { authService, isValidIranianMobile, normalizeDigitsToEnglish } from '../services/authService';

function toPersianDigits(val: string | number): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(val).replace(/\d/g, (d) => map[Number(d)]);
}

export const AuthPage: React.FC = () => {
  const { loginWithSession, addToast } = useApp();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('09123456789');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '']);
  const [demoHintCode, setDemoHintCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const handleRequestOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    const cleaned = normalizeDigitsToEnglish(phone).replace(/\s|-/g, '');
    if (!isValidIranianMobile(cleaned)) {
      setError('شماره موبایل را با ۰۹ و در ۱۱ رقم وارد کنید (مثلا ۰۹۱۲۳۴۵۶۷۸۹).');
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.requestOtp(cleaned);
      setPhone(result.phoneNumber);
      setStep('otp');
      setOtpDigits(['', '', '', '', '']);
      setCountdown(result.expiresInSeconds);
      setDemoHintCode(result.demoOtpCode ?? null);
      addToast({
        type: 'info',
        title: 'کد تایید ارسال شد',
        description: result.demoOtpCode
          ? `حالت نمایشی فعال است · کد آزمایشی: ${toPersianDigits(result.demoOtpCode)}`
          : 'کد ۵ رقمی به شماره شما پیامک شد.',
      });
      window.setTimeout(() => otpInputRefs.current[0]?.focus(), 80);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ارسال کد تایید با خطا مواجه شد.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index: number, rawValue: string) => {
    setError(null);
    const normalized = normalizeDigitsToEnglish(rawValue).replace(/\D/g, '');

    if (normalized.length > 1) {
      // Handle pasted 5-digit OTP
      const slice = normalized.slice(0, 5).split('');
      const next = ['', '', '', '', ''];
      slice.forEach((char, idx) => {
        next[idx] = char;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(4, slice.length);
      otpInputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = normalized;
    setOtpDigits(next);

    if (normalized && index < 4) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    const code = otpDigits.join('');
    if (code.length < 5) {
      setError('لطفا هر ۵ رقم کد تایید را وارد کنید.');
      return;
    }

    setIsLoading(true);
    try {
      const session = await authService.verifyOtp(phone, code);
      loginWithSession(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تایید کد با خطا مواجه شد.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoCode = () => {
    if (!demoHintCode) return;
    setError(null);
    setOtpDigits(demoHintCode.split('').slice(0, 5));
  };

  return (
    <div className="min-h-screen w-full p-3 sm:p-6 lg:p-10 flex items-center justify-center">
      <div className="w-full max-w-[1140px] glass-shell rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Start Column: Authentication Form */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandMark size={34} />
              <div>
                <h1 className="text-lg font-bold text-[#181E34]">دستیار هوشمند سیلیکون</h1>
                <p className="text-xs text-[#4A516B]">مدیریت هوشمند گفتگوهای اینستاگرام</p>
              </div>
            </div>
          </div>

          <div className="space-y-6 my-auto">
            {step === 'phone' ? (
              <form onSubmit={handleRequestOtp} className="space-y-5 animate-page-enter">
                <div className="space-y-2">
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#181E34] leading-tight [text-wrap:balance]">
                    ورود به پنل مدیریت دستیار برند شما
                  </h2>
                  <p className="text-sm text-[#4A516B] leading-relaxed">
                    برای دسترسی به داشبورد، اتصال اینستاگرام و تنظیم شخصیت دستیار، شماره موبایل خود را وارد کنید.
                  </p>
                </div>

                <Input
                  label="شماره موبایل"
                  type="tel"
                  inputMode="numeric"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => {
                    setError(null);
                    setPhone(e.target.value);
                  }}
                  placeholder="09123456789"
                  error={error ?? undefined}
                  prefixNode={<Smartphone size={17} />}
                  className="text-left font-mono tracking-wider tabular-nums"
                />

                <div className="glass-panel-subtle rounded-2xl p-3.5 flex items-start gap-3">
                  <ShieldCheck size={18} className="text-[#3B6B70] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#4A516B] leading-relaxed">
                    در نبود سرور پیامکی متصل، ورود از طریق <strong className="text-[#181E34]">شبیه‌سازی امن OTP</strong> انجام می‌شود تا تمام امکانات پنل قابل بررسی باشند.
                  </p>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isLoading}
                  className="w-full"
                >
                  دریافت کد تایید
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-5 animate-page-enter">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A516B] hover:text-[#181E34] transition-colors cursor-pointer"
                >
                  <ArrowRight size={15} />
                  <span>تغییر شماره موبایل</span>
                </button>

                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-[#181E34]">تایید شماره موبایل</h2>
                  <p className="text-sm text-[#4A516B] leading-relaxed">
                    کد ۵ رقمی ارسال‌شده به شماره{' '}
                    <span dir="ltr" className="font-semibold text-[#181E34] tabular-nums">
                      {toPersianDigits(phone)}
                    </span>{' '}
                    را وارد کنید.
                  </p>
                </div>

                {/* 5-Digit OTP Input Boxes (always LTR order) */}
                <div className="space-y-2">
                  <div dir="ltr" className="grid grid-cols-5 gap-2.5 sm:gap-3">
                    {otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          otpInputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        aria-label={`رقم ${index + 1} کد تایید`}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className={`h-14 rounded-2xl text-center font-mono text-xl font-bold tabular-nums text-[#181E34] bg-[#FFFDFA]/75 backdrop-blur-md border transition-all duration-150 focus:outline-none ${
                          error
                            ? 'border-[#A83E4C] ring-2 ring-[#A83E4C]/15'
                            : 'border-[#103B2E]/12 bg-white focus:bg-white focus:border-[#239477]/55 focus:ring-2 focus:ring-[#65C6A0]/20'
                        }`}
                      />
                    ))}
                  </div>
                  {error && <p className="text-xs font-medium text-[#8F2E3B]">{error}</p>}
                </div>

                {/* Explicit Demo OTP Helper */}
                {demoHintCode && (
                  <div className="glass-panel-subtle rounded-2xl p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <KeyRound size={16} className="text-[#C5A467] shrink-0" />
                      <div className="text-xs text-[#4A516B]">
                        کد آزمایشی ورود:{' '}
                        <span className="font-bold text-[#181E34] tabular-nums">
                          {toPersianDigits(demoHintCode)}
                        </span>
                      </div>
                    </div>
                    <Button type="button" variant="secondary" size="sm" onClick={fillDemoCode}>
                      درج خودکار
                    </Button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 text-xs">
                  {countdown > 0 ? (
                    <span className="text-[#4A516B] tabular-nums">
                      امکان ارسال مجدد تا {toPersianDigits(countdown)} ثانیه دیگر
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRequestOtp()}
                      className="font-semibold text-[#181E34] hover:underline cursor-pointer"
                    >
                      ارسال مجدد کد تایید
                    </button>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isLoading}
                  className="w-full"
                >
                  تایید و ورود به داشبورد
                </Button>
              </form>
            )}
          </div>

          <p className="text-xs text-[#656C83]">
            سیلیکون · زیرساخت امن اتصال به API رسمی متا و مدیریت هوشمند برند
          </p>
        </div>

        {/* End Column: Interactive AI Core Preview Stage */}
        <div
          className="lg:col-span-6 p-6 sm:p-10 flex flex-col items-center justify-center gap-6 border-t lg:border-t-0 lg:border-r border-white/55"
          style={{
            background:
              'linear-gradient(155deg, rgba(183, 231, 208, 0.42) 0%, rgba(237, 245, 239, 0.82) 52%, rgba(101, 198, 160, 0.22) 100%)',
          }}
        >
          <SiliconAICore
            readinessPercent={88}
            assistantName="آوا"
            isAssistantActive={false}
            instagramStatus="disconnected"
            compact
          />

          <div className="max-w-sm text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B6B70]">
              <Sparkles size={14} />
              <span>هوش مصنوعی اختصاصی کسب‌وکار</span>
            </div>
            <p className="text-sm font-semibold text-[#181E34] leading-relaxed">
              یک دستیار هماهنگ با لحن برند شما، آماده پاسخ‌گویی به مشتریان در اینستاگرام
            </p>
            <p className="text-xs text-[#4A516B] leading-relaxed">
              اتصال رسمی · شخصیت قابل تنظیم · حافظه محصولات و قوانین
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
