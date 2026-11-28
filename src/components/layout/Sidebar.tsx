import React from 'react';
import {
  BookOpen,
  Instagram,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AppRoute } from '../../types';

interface DockItem {
  route: AppRoute;
  label: string;
  Icon: React.FC<{ size?: number; className?: string }>;
}

const DOCK_ITEMS: DockItem[] = [
  { route: 'dashboard', label: 'داشبورد', Icon: LayoutDashboard },
  { route: 'instagram', label: 'اینستاگرام', Icon: Instagram },
  { route: 'personality', label: 'شخصیت', Icon: Sparkles },
  { route: 'business', label: 'دانش برند', Icon: BookOpen },
  { route: 'settings', label: 'تنظیمات', Icon: Settings },
];

interface SidebarProps {
  onRequestLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onRequestLogout }) => {
  const { currentRoute, navigate } = useApp();

  return (
    <>
      {/* Desktop Floating Glass Vertical Dock (echoing the reference image's signature side capsule dock) */}
      <aside
        aria-label="دسترسی سریع بخش‌ها"
        className="hidden lg:flex flex-col items-center justify-between py-6 pr-5 pl-1 shrink-0"
      >
        <div className="my-auto flex flex-col items-center gap-2 p-2 rounded-full glass-dock">
          {DOCK_ITEMS.map(({ route, label, Icon }) => {
            const isActive = currentRoute === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => navigate(route)}
                title={label}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#65C6A0] text-[#071F18] shadow-[0_8px_18px_-10px_rgba(7,31,24,0.50)]'
                    : 'text-[#B7E7D0] hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon size={18} />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onRequestLogout}
          title="خروج از حساب"
          aria-label="خروج از حساب"
          className="w-11 h-11 rounded-full glass-dock flex items-center justify-center text-[#B7E7D0] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut size={17} />
        </button>
      </aside>

      {/* Mobile Bottom Navigation Bar — strictly compact (64px <= 15% mobile viewport height) */}
      <nav
        aria-label="ناوبری موبایل"
        className="lg:hidden fixed bottom-3 inset-x-3 z-40 h-16 px-2 rounded-3xl glass-dock flex items-center justify-around shadow-[0_16px_34px_-10px_rgba(24,30,52,0.22)]"
      >
        {DOCK_ITEMS.map(({ route, label, Icon }) => {
          const isActive = currentRoute === route;
          return (
            <button
              key={route}
              type="button"
              onClick={() => navigate(route)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-2xl transition-colors cursor-pointer min-w-[54px] ${
                isActive
                  ? 'bg-[#65C6A0] text-[#071F18]'
                  : 'text-[#B7E7D0] hover:text-white'
              }`}
            >
              <Icon size={17} />
              <span className="text-[10px] font-medium whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
