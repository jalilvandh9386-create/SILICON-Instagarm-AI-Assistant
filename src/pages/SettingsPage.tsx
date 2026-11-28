import React, { useEffect, useState } from 'react';
import {
  ArrowUpLeft,
  BookOpen,
  Instagram,
  LogOut,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/Feedback';
import { Input } from '../components/ui/Input';
import { StatusIndicator } from '../components/ui/StatusIndicator';
import { Toggle } from '../components/ui/Toggle';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const {
    session,
    instagram,
    settings,
    personality,
    business,
    navigate,
    updateProfile,
    updateSettings,
    resetDemoWorkspace,
    logout,
  } = useApp();

  const [fullName, setFullName] = useState(session?.user.fullName ?? '');
  const [roleTitle, setRoleTitle] = useState(session?.user.roleTitle ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  useEffect(() => {
    setFullName(session?.user.fullName ?? '');
    setRoleTitle(session?.user.roleTitle ?? '');
  }, [session?.user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setSavingProfile(true);
    try {
      await updateProfile({ fullName, roleTitle });
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Header */}
      <div className="pb-3 border-b border-white/45 space-y-1">
        <h1 className="text-2xl font-bold text-[#181E34]">تنظیمات حساب و دستیار</h1>
        <p className="text-sm text-[#4A516B]">
          مدیریت اطلاعات حساب کاربری، وضعیت فعال‌سازی دستیار و دسترسی سریع به پیکربندی‌ها
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Start Column: Account Profile & Assistant Activation */}
        <div className="lg:col-span-7 space-y-5">
          {/* Account Info */}
          <form onSubmit={handleSaveProfile} className="glass-panel rounded-3xl p-6 space-y-5">
            <div className="flex items-center gap-4">
              <Avatar
                src={session?.user.avatarUrl}
                alt={session?.user.fullName ?? 'مدیر'}
                fallbackText={session?.user.fullName ?? 'س'}
                size="lg"
              />
              <div>
                <h2 className="text-base font-bold text-[#181E34]">اطلاعات حساب کاربری</h2>
                <p dir="ltr" className="text-xs font-mono text-[#4A516B] text-right mt-0.5 tabular-nums">
                  {session?.user.phoneNumber}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="نام و نام خانوادگی"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="نام مدیر"
              />
              <Input
                label="سمت یا نقش در کسب‌وکار"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="مثلاً مدیر برند"
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                icon={<Save size={14} />}
                isLoading={savingProfile}
                disabled={
                  !fullName.trim() ||
                  (fullName === session?.user.fullName && roleTitle === session?.user.roleTitle)
                }
              >
                ذخیره مشخصات حساب
              </Button>
            </div>
          </form>

          {/* Assistant Activation & Channels */}
          <div className="glass-panel rounded-3xl p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#181E34]">کنترل پاسخ‌گویی دستیار</h2>
              <p className="text-xs text-[#4A516B]">
                وضعیت فعال بودن دستیار «{personality.assistantName}» و کانال‌های دریافت پیام
              </p>
            </div>

            <div className="divide-y divide-white/55 space-y-4">
              <div className="pt-1">
                <Toggle
                  label="فعال‌سازی دستیار هوشمند"
                  description={
                    instagram.status === 'connected'
                      ? 'دستیار آماده دریافت و پاسخ‌گویی به پیام‌های ورودی است.'
                      : 'برای فعال‌سازی نهایی، ابتدا اتصال اینستاگرام باید از سوی متا تایید شود.'
                  }
                  checked={settings.isActive}
                  onChange={(next) => updateSettings({ isActive: next })}
                />
              </div>

              <div className="pt-4">
                <Toggle
                  label="پاسخ‌گویی به پیام‌های دایرکت (DM)"
                  description="ارسال پاسخ هوشمند برای پیام‌های مستقیم مشتریان"
                  checked={settings.respondToDms}
                  onChange={(next) => updateSettings({ respondToDms: next })}
                />
              </div>

              <div className="pt-4">
                <Toggle
                  label="پاسخ به ریپلای استوری‌ها"
                  description="هدایت گفتگوهایی که از طریق واکنش به استوری آغاز می‌شوند"
                  checked={settings.respondToStoryReplies}
                  onChange={(next) => updateSettings({ respondToStoryReplies: next })}
                />
              </div>

              <div className="pt-4">
                <Toggle
                  label="اطلاع‌رسانی خودکار خارج از ساعات کاری"
                  description="یادآوری زمان پاسخ‌گویی پشتیبانی انسانی در ساعات غیراداری"
                  checked={settings.offHoursAutoNotice}
                  onChange={(next) => updateSettings({ offHoursAutoNotice: next })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* End Column: Instagram Summary, Quick Links, Reset & Logout */}
        <div className="lg:col-span-5 space-y-5">
          {/* Instagram Connection Status Card */}
          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[#181E34]">وضعیت اتصال اینستاگرام</h2>
              <Instagram size={18} className="text-[#181E34]" />
            </div>

            <div className="glass-panel-subtle rounded-2xl p-4 space-y-2">
              <StatusIndicator status={instagram.status} />
              <p className="text-xs text-[#4A516B]">
                {instagram.username
                  ? `صفحه ثبت‌شده: @${instagram.username}`
                  : 'هنوز صفحه اینستاگرامی ثبت نشده است.'}
              </p>
            </div>

            <Button
              variant="secondary"
              size="md"
              className="w-full"
              icon={<ArrowUpLeft size={15} />}
              onClick={() => navigate('instagram')}
            >
              مدیریت اتصال اینستاگرام
            </Button>
          </div>

          {/* Quick Configuration Links */}
          <div className="glass-panel rounded-3xl p-6 space-y-3">
            <h2 className="text-base font-bold text-[#181E34]">دسترسی سریع به پیکربندی</h2>
            <button
              type="button"
              onClick={() => navigate('personality')}
              className="w-full glass-panel-subtle rounded-2xl p-3.5 flex items-center justify-between gap-3 hover:bg-white/65 transition-colors cursor-pointer text-right"
            >
              <div className="flex items-center gap-3">
                <Sparkles size={17} className="text-[#3B6B70]" />
                <div>
                  <div className="text-sm font-semibold text-[#181E34]">شخصیت و لحن دستیار</div>
                  <div className="text-xs text-[#4A516B]">دستیار «{personality.assistantName}»</div>
                </div>
              </div>
              <ArrowUpLeft size={15} className="text-[#4A516B]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('business')}
              className="w-full glass-panel-subtle rounded-2xl p-3.5 flex items-center justify-between gap-3 hover:bg-white/65 transition-colors cursor-pointer text-right"
            >
              <div className="flex items-center gap-3">
                <BookOpen size={17} className="text-[#C5A467]" />
                <div>
                  <div className="text-sm font-semibold text-[#181E34]">اطلاعات کسب‌وکار</div>
                  <div className="text-xs text-[#4A516B]">{business.businessName}</div>
                </div>
              </div>
              <ArrowUpLeft size={15} className="text-[#4A516B]" />
            </button>
          </div>

          {/* Session & Workspace Actions */}
          <div className="glass-panel rounded-3xl p-6 space-y-3">
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              icon={<RotateCcw size={15} />}
              onClick={() => setConfirmResetOpen(true)}
            >
              بازنشانی تنظیمات نمایشی به پیش‌فرض
            </Button>
            <Button
              variant="danger"
              size="md"
              className="w-full"
              icon={<LogOut size={15} />}
              onClick={() => setConfirmLogoutOpen(true)}
            >
              خروج از حساب کاربری
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="بازنشانی داده‌های نمایشی"
        description="تمام تنظیمات شخصیت، محصولات، قوانین کسب‌وکار و وضعیت اتصال اینستاگرام به حالت اولیه بازمی‌گردد. آیا ادامه می‌دهید؟"
        confirmLabel="بازنشانی تنظیمات"
        variant="danger"
        onConfirm={() => {
          resetDemoWorkspace();
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <ConfirmDialog
        open={confirmLogoutOpen}
        title="خروج از حساب کاربری"
        description="آیا مایل به خروج از پنل دستیار هوشمند سیلیکون هستید؟"
        confirmLabel="خروج از حساب"
        variant="danger"
        onConfirm={async () => {
          await logout();
          setConfirmLogoutOpen(false);
        }}
        onCancel={() => setConfirmLogoutOpen(false)}
      />
    </div>
  );
};
