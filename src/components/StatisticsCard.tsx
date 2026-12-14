import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface StatisticsCardProps {
  label: string;
  value: string;
  sublabel?: string;
  icon: LucideIcon;
  status?: string;
  theme?: 'light' | 'dark';
}

export const StatisticsCard: React.FC<StatisticsCardProps> = ({
  label,
  value,
  sublabel,
  icon: Icon,
  status,
  theme = 'light',
}) => {
  const cardClass =
    theme === 'dark'
      ? 'bg-[#111E32] border-white/10 text-white'
      : 'bg-white border-slate-200 text-[#080F1D]';

  const muted = theme === 'dark' ? 'text-[#8292A8]' : 'text-slate-500';
  const iconBox =
    theme === 'dark'
      ? 'bg-[#1677FF]/15 text-[#20D6C5]'
      : 'bg-[#F5F8FC] text-[#1677FF] border border-slate-200';

  return (
    <div className={`rounded-xl border p-5 flex flex-col justify-between ${cardClass}`}>
      <div className="flex items-start justify-between gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconBox}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        {status && <StatusBadge status={status} theme={theme} />}
      </div>
      <div className="mt-4">
        <p className={`text-xs font-medium ${muted}`}>{label}</p>
        <p className="mt-1 text-2xl font-bold font-mono tabular-nums tracking-tight">{value}</p>
        {sublabel && <p className={`mt-1.5 text-xs ${muted}`}>{sublabel}</p>}
      </div>
    </div>
  );
};
