import React from 'react';
import { Link } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Logo } from './Logo';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  to?: string;
  badgeCount?: number;
}

interface SidebarProps {
  items: SidebarNavItem[];
  activeId: string;
  onSelect: (item: SidebarNavItem) => void;
  onLogout: () => void;
  logoutLabel: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  sectionLabel: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  items,
  activeId,
  onSelect,
  onLogout,
  logoutLabel,
  mobileOpen,
  onCloseMobile,
  sectionLabel,
}) => {
  const renderContent = () => (
    <div className="flex flex-col h-full bg-[#080F1D] text-white border-r border-white/10 w-64">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link to="/" className="focus-visible:outline-none">
          <Logo variant="full" theme="light" size="sm" />
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-[#8292A8] hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 pt-5 pb-2">
        <p className="text-xs font-medium text-[#8292A8]">{sectionLabel}</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1" aria-label={sectionLabel}>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#1677FF] text-white'
                  : 'text-slate-300 hover:bg-[#111E32] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[11px] font-mono tabular-nums rounded ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[#F59E0B]/20 text-[#FBBF24]'
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-[#EF4444]/15 hover:text-[#F87171] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{logoutLabel}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{renderContent()}</aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-[#080F1D]/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{renderContent()}</div>
        </div>
      )}
    </>
  );
};
