import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { formatUsdt } from '../utils/roi';

interface BalanceCardProps {
  label: string;
  amountUsdt: number;
  description: string;
  icon: LucideIcon;
  accent?: 'blue' | 'turquoise' | 'success';
  decimals?: number;
  badgeText?: string;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  label,
  amountUsdt,
  description,
  icon: Icon,
  accent = 'blue',
  decimals = 2,
  badgeText,
}) => {
  const iconColors =
    accent === 'turquoise'
      ? 'bg-[#20D6C5]/15 text-[#20D6C5]'
      : accent === 'success'
      ? 'bg-[#22C55E]/15 text-[#22C55E]'
      : 'bg-[#1677FF]/15 text-[#1677FF]';

  return (
    <div className="rounded-xl bg-[#111E32] border border-white/10 p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#8292A8]">{label}</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums tracking-tight">
            {formatUsdt(amountUsdt, decimals)}{' '}
            <span className="text-sm font-semibold text-[#8292A8]">USDT</span>
          </p>
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconColors}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs text-[#8292A8]">
        <span>{description}</span>
        {badgeText && (
          <span className="font-mono tabular-nums text-[#20D6C5] whitespace-nowrap shrink-0">
            {badgeText}
          </span>
        )}
      </div>
    </div>
  );
};
