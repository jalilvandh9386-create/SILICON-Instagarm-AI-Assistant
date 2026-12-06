import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Facebook,
  Instagram,
  Link2Off,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/Feedback';
import { Input } from '../components/ui/Input';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { useApp } from '../context/AppContext';
import type { InstagramConnectionStatus, MetaPage } from '../types';

export const InstagramPage: React.FC = () => {
  const {
    instagram,
    initiateOAuth,
    connectPage,
    getOAuthPages,
    getStatus,
    disconnectInstagram,
    simulateInstagramStatus,
  } = useApp();

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmDisconnectOpen, setConfirmDisconnectOpen] = useState(false);
  const [simLoading, setSimLoading] = useState<InstagramConnectionStatus | null>(null);
  const [oauthPages, setOAuthPages] = useState<MetaPage[]>([]);
  const [selectingPage, setSelectingPage] = useState(false);

  // Handle OAuth callback from backend: ?state=xxx&oauth=success
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const state = params.get('state');
    const oauth = params.get('oauth');

    if (state && oauth === 'success') {
      setSelectingPage(true);
      setError(null);
      getOAuthPages(state)
        .then((pages) => {
          setOAuthPages(pages);
          if (pages.length === 0) {
            setError('هیچ صفحه اینستاگرامی یافت نشد. لطفاً ابتدا صفحه را در متا به حساب فیسبوک خود وصل کنید.');
          }
        })
        .catch(() => {
          setError('در بازیابی صفحات از متا خطا رخ داد.');
          setSelectingPage(false);
        });

      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [getOAuthPages]);

  useEffect(() => {
    setError(null);
  }, [instagram.status]);

  const handleConnectFacebook = async () => {
    setError(null);
    initiateOAuth(window.location.pathname);
  };

  const handleSelectPage = async (page: MetaPage) => {
    setIsSubmitting(true);
    setError(null);
    try {
      await connectPage({
        pageId: page.id,
        pageAccessToken: page.accessToken,
        instagramAccountId: page.instagramAccountId,
        instagramUsername: page.name,
        projectId: 'p1',
      });
      setSelectingPage(false);
      setOAuthPages([]);
      await getStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت صفحه ناموفق بود.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDisconnect = async () => {
    setIsSubmitting(true);
    try {
      await disconnectInstagram();
    } finally {
      setConfirmDisconnectOpen(false);
      setIsSubmitting(false);
    }
  };

  const handleSimulate = async (status: InstagramConnectionStatus) => {
    setSimLoading(status);
    try {
      await simulateInstagramStatus(status);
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
            ثبت صفحه حرفه‌ای اینستاگرام و پایش وضعیت تاییدیه متا از طریق OAuth
          </p>
        </div>
        <StatusIndicator status={instagram.status} />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Connection Form (only when not connected) */}
        <div className="lg:col-span-7 space-y-5">
          {instagram.status !== 'connected' && (
            <>
              {/* OAuth Connect Card */}
              <div className="glass-panel rounded-3xl p-6 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#181E34] text-[#FAF7F2] flex items-center justify-center shrink-0">
                    <Facebook size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#181E34]">اتصال با فیسبوک (Meta OAuth)</h2>
                    <p className="text-xs text-[#4A516B]">
                      به صورت امن از طریق نام пользовател فیسبوک وارد شوید و صفحه اینستاگرام خود را انتخاب کنید
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={handleConnectFacebook}
                  isLoading={isSubmitting}
                  className="w-full"
                >
                  <Facebook size={18} className="mr-2" />
                  اتصال با حساب فیسبوک و انتخاب صفحه اینستاگرام
                </Button>

                <div className="glass-panel-subtle rounded-2xl p-4 flex items-start gap-3">
                  <ShieldAlert size={18} className="text-[#8F6018] shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs text-[#4A516B] leading-relaxed">
                    <p className="font-semibold text-[#181E34]">
                      چگونه کار می‌کند؟
                    </p>
                    <p>
                      ۱. دکمه بالا را بزنید → به صفحه ورود فیسبوک می‌روید<br />
                      ۲. بعد از تایید مجوزها، به این صفحه باز می‌گردید<br />
                      ۳. صفحه اینستاگرام خود را از لیست انتخاب کنید و وصل کنید
                    </p>
                  </div>
                </div>
              </div>

              {/* Page Selection (shown after OAuth callback) */}
              {selectingPage && oauthPages.length > 0 && (
                <div className="glass-panel rounded-3xl p-6 space-y-5">
                  <h2 className="text-base font-bold text-[#181E34]">انتخاب صفحه اینستاگرام</h2>
                  <p className="text-xs text-[#4A516B]">
                    یکی از صفحات متصل به حساب فیسبوک خود را انتخاب کنید:
                  </p>
                  <div className="space-y-3">
                    {oauthPages.map((page) => (
                      <Button
                        key={page.id}
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleSelectPage(page)}
                        className="w-full justify-start text-left"
                        isLoading={isSubmitting}
                      >
                        <div className="flex items-center gap-3">
                          <Instagram size={16} className="text-[#181E34]" />
                          <span>{page.name}</span>
                          <span className="ml-auto text-xs text-[#4A516B] font-mono">
                            {page.id}
                          </span>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {selectingPage && oauthPages.length === 0 && (
                <div className="glass-panel rounded-3xl p-6 border-[#8F2E3B]/40">
                  <h2 className="text-base font-bold text-[#8F2E3B]">هیچ صفحه یافت نشد</h2>
                  <p className="text-xs text-[#4A516B]">
                    هیچ صفحه اینستاگرامی در حساب فیسبوک شما یافت نشد. لطفاً ابتدا یک صفحه اینستاگرام
                    حرفه‌ای (Business/Creator) را در متا به حساب فیسبوک خود وصل کنید.
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleConnectFacebook}
                  >
                    تلاش مجدد
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Column: Status Feedback */}
        <div className="lg:col-span-5 space-y-5">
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
                  صفحه متصل متا: <strong className="text-[#181E34]">{instagram.metaPageName}</strong> ·
                  اکنون می‌توانید از بخش تنظیمات، پاسخ‌گویی هوشمند دستیار را روشن کنید.
                </p>
              </div>
            </div>
          )}
          {instagram.status === 'connected' && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              icon={<Link2Off size={15} />}
              onClick={() => setConfirmDisconnectOpen(true)}
            >
              قطع اتصال حساب
            </Button>
          )}

          {instagram.status === 'pending' && (
            <div className="glass-panel rounded-3xl p-5 flex items-start gap-3.5">
              <Clock3 size={20} className="text-[#8F6018] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#181E34]">
                  در انتظار تکمیل تایید متا
                </h3>
                <p className="text-xs text-[#4A516B] leading-relaxed">
                  درخواست شما در دست بررسی است. به محض دریافت تاییدیه توکن دسترسی
                  و وب‌هوک از سرویس متا، وضعیت به «متصل» تغییر می‌یابد.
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
                    'ارتباط با درگاه متا کامل نشد.'}
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={<Instagram size={14} />}
                  onClick={handleConnectFacebook}
                >
                  تلاش مجدد
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* End Column: Instructions & Simulator */}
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

          <div className="glass-panel-subtle rounded-3xl p-5 space-y-3">
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-[#181E34]">
                شبیه‌ساز وضعیت پاسخ سرور (محیط توسعه)
              </h3>
              <p className="text-[11px] text-[#4A516B] leading-relaxed">
                این بخش صرفاً برای بررسی四 وضعیت رابط کاربری پیش از اتصال به سرور متا طراحی شده است.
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

      {/* Connected: Simple Status */}
      {instagram.status === 'connected' && instagram.username && (
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#181E34]">وضعیت اتصال</h2>
              <p className="text-sm text-[#4A516B]">
                حساب <span className="font-mono">@{instagram.username}</span> متصل است و پاسخ‌گویی خودکار آماده است.
              </p>
            </div>
            <StatusIndicator status="connected" />
          </div>
        </div>
      )}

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
