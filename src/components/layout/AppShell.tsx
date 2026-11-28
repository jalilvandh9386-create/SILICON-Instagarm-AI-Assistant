import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ConfirmDialog } from '../ui/Feedback';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { logout } = useApp();
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
      setConfirmLogoutOpen(false);
    }
  };

  return (
    <div className="min-h-screen w-full p-2.5 sm:p-5 lg:p-7 pb-24 lg:pb-7 flex items-stretch justify-center">
      {/* Main Frosted Glass Application Frame */}
      <div className="w-full max-w-[1380px] glass-shell rounded-[28px] sm:rounded-[34px] flex flex-col overflow-hidden">
        <TopBar onRequestLogout={() => setConfirmLogoutOpen(true)} />

        <div className="flex-1 flex min-h-0">
          <Sidebar onRequestLogout={() => setConfirmLogoutOpen(true)} />

          <main className="flex-1 min-w-0 px-4 py-5 sm:px-7 sm:py-7 lg:pr-4 lg:pl-8">
            {children}
          </main>
        </div>
      </div>

      <ConfirmDialog
        open={confirmLogoutOpen}
        title="خروج از حساب کاربری"
        description="آیا مایل به خروج از پنل دستیار هوشمند سیلیکون هستید؟ تمامی تنظیمات ذخیره‌شده شما برای ورود مجدد محفوظ خواهد ماند."
        confirmLabel="خروج از حساب"
        variant="danger"
        isLoading={isLoggingOut}
        onConfirm={handleConfirmLogout}
        onCancel={() => setConfirmLogoutOpen(false)}
      />
    </div>
  );
};
