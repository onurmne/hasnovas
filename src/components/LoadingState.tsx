import React from 'react';
import { useApp } from '../context/AppContext';

interface LoadingStateProps {
  rows?: number;
  theme?: 'light' | 'dark';
  label?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  rows = 4,
  theme = 'light',
  label,
}) => {
  const { t } = useApp();
  const surface = theme === 'dark' ? 'bg-[#111E32] border-white/10' : 'bg-white border-slate-200';
  const pulse = theme === 'dark' ? 'bg-white/10' : 'bg-slate-200';

  return (
    <div
      className={`rounded-xl border p-6 space-y-4 ${surface}`}
      role="status"
      aria-label={label || t.common.loading}
    >
      <div className={`h-4 w-40 rounded animate-pulse ${pulse}`} />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className={`h-10 w-full rounded-lg animate-pulse ${pulse}`} />
        ))}
      </div>
    </div>
  );
};
