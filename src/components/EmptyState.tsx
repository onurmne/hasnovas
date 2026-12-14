import React from 'react';
import { Inbox } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from './Button';

interface EmptyStateProps {
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  theme?: 'light' | 'dark';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  subtitle,
  actionLabel,
  onAction,
  theme = 'light',
}) => {
  const { t } = useApp();

  return (
    <div
      className={`rounded-xl border px-6 py-12 text-center ${
        theme === 'dark'
          ? 'bg-[#111E32] border-white/10 text-white'
          : 'bg-white border-slate-200 text-[#080F1D]'
      }`}
    >
      <div
        className={`mx-auto w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${
          theme === 'dark' ? 'bg-white/5 text-[#8292A8]' : 'bg-slate-100 text-slate-500'
        }`}
      >
        <Inbox className="w-5 h-5" aria-hidden="true" />
      </div>
      <h4 className="text-sm font-semibold">{title || t.common.emptyTitle}</h4>
      <p
        className={`text-xs mt-1.5 max-w-sm mx-auto ${
          theme === 'dark' ? 'text-[#8292A8]' : 'text-slate-500'
        }`}
      >
        {subtitle || t.common.emptySubtitle}
      </p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button size="sm" variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
