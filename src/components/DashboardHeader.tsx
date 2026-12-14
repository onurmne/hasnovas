import React from 'react';
import { Menu, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  onOpenMobileMenu: () => void;
  rightSlot?: React.ReactNode;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  subtitle,
  onOpenMobileMenu,
  rightSlot,
}) => {
  const { currentUser, state, t } = useApp();

  return (
    <div className="shrink-0">
      {state.settings.emergencyPause && (
        <div className="bg-[#EF4444]/15 border-b border-[#EF4444]/30 px-4 sm:px-6 py-2.5 flex items-center gap-2 text-xs font-medium text-[#F87171]">
          <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.admin.emergencyActiveBanner}</span>
        </div>
      )}
      <header className="h-16 bg-[#080F1D] border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-semibold text-white truncate">{title}</h1>
            {subtitle && (
              <p className="hidden sm:block text-xs text-[#8292A8] truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {rightSlot}
          <LanguageSwitcher theme="dark" compact />
          {currentUser && (
            <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-white/10">
              <div className="w-8 h-8 rounded-lg bg-[#1677FF]/20 border border-[#1677FF]/40 flex items-center justify-center text-xs font-bold text-[#20D6C5]">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-white leading-tight">{currentUser.name}</p>
                <p className="text-[11px] text-[#8292A8] leading-tight">{currentUser.email}</p>
              </div>
            </div>
          )}
        </div>
      </header>
    </div>
  );
};
