import React from 'react';
import { LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AppRoute } from '../../types';
import { Avatar } from '../ui/Avatar';
import { BrandMark } from '../ui/BrandMark';

interface NavTab {
  route: AppRoute;
  label: string;
}

const NAV_TABS: NavTab[] = [
  { route: 'dashboard', label: 'داشبورد' },
  { route: 'instagram', label: 'اتصال اینستاگرام' },
  { route: 'personality', label: 'شخصیت دستیار' },
  { route: 'business', label: 'دانش کسب‌وکار' },
  { route: 'settings', label: 'تنظیمات' },
];

interface TopBarProps {
  onRequestLogout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onRequestLogout }) => {
  const { session, currentRoute, navigate } = useApp();

  return (
    <header className="w-full flex items-center justify-between gap-6 px-4 sm:px-7 py-4 border-b border-[#103B2E]/10">
      {/* Zone 1: Single-line Brand Title */}
      <button
        type="button"
        onClick={() => navigate('dashboard')}
        className="flex items-center gap-2.5 text-[#222D28] whitespace-nowrap shrink-0 cursor-pointer group"
      >
        <BrandMark size={30} className="transition-transform duration-200 group-hover:scale-105" />
        <span className="text-base sm:text-lg font-bold tracking-tight">سیلیکون</span>
      </button>

      {/* Zone 2: Clean typographic navigation links with subtle active underline (no pill clutter) */}
      <nav
        aria-label="ناوبری اصلی"
        className="hidden lg:flex items-center gap-7 text-sm font-medium"
      >
        {NAV_TABS.map((tab) => {
          const isActive = currentRoute === tab.route;
          return (
            <button
              key={tab.route}
              type="button"
              onClick={() => navigate(tab.route)}
              className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                isActive
                  ? 'text-[#103B2E] font-semibold'
                  : 'text-[#66796F] hover:text-[#176B50]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#239477] transition-opacity duration-200 ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Translucent Profile & Logout Capsule (echoing reference top-right capsule) */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-2 p-1 pr-3 rounded-full glass-panel-subtle">
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="flex items-center gap-2.5 cursor-pointer group"
            title="مشاهده حساب و تنظیمات"
          >
            <span className="hidden sm:inline text-xs font-semibold text-[#181E34] whitespace-nowrap max-w-[130px] truncate">
              {session?.user.fullName ?? 'مدیر کسب‌وکار'}
            </span>
            <Avatar
              src={session?.user.avatarUrl}
              alt={session?.user.fullName ?? 'تصویر مدیر'}
              fallbackText={session?.user.fullName ?? 'س'}
              size="sm"
            />
          </button>
          <button
            type="button"
            onClick={onRequestLogout}
            aria-label="خروج از حساب"
            title="خروج از حساب"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#66796F] hover:text-[#A83E4C] hover:bg-[#EDF5EF] transition-colors cursor-pointer"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </header>
  );
};
