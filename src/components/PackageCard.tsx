import React from 'react';
import { Cpu, ArrowRight, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MiningPackage } from '../types';
import { calculatePackageBreakdown, formatHashrate, formatUsdt } from '../utils/roi';
import { Button } from './Button';

interface PackageCardProps {
  pkg: MiningPackage;
  onViewDetails: (pkg: MiningPackage) => void;
  onSelect: (pkg: MiningPackage) => void;
  theme?: 'light' | 'dark';
}

export const PackageCard: React.FC<PackageCardProps> = ({
  pkg,
  onViewDetails,
  onSelect,
  theme = 'light',
}) => {
  const { t } = useApp();
  const breakdown = calculatePackageBreakdown(pkg);

  const isFeatured = Boolean(pkg.featured);
  const cardClass =
    theme === 'dark'
      ? isFeatured
        ? 'bg-[#111E32] border-[#1677FF] text-white'
        : 'bg-[#111E32] border-white/10 text-white'
      : isFeatured
      ? 'bg-[#080F1D] border-[#1677FF] text-white'
      : 'bg-white border-slate-200 text-[#080F1D]';

  const isDarkCard = theme === 'dark' || isFeatured;
  const mutedText = isDarkCard ? 'text-[#8292A8]' : 'text-slate-500';
  const dividerClass = isDarkCard ? 'border-white/10' : 'border-slate-100';

  return (
    <div
      className={`rounded-xl border p-6 flex flex-col justify-between transition-colors ${cardClass}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu
              className={`w-4 h-4 ${isFeatured ? 'text-[#20D6C5]' : 'text-[#1677FF]'}`}
              aria-hidden="true"
            />
            <span className={`text-xs font-medium ${mutedText}`}>
              {pkg.algorithm} · {pkg.network}
            </span>
          </div>
          {isFeatured && (
            <span className="text-xs font-semibold text-[#20D6C5]">
              {t.common.featured}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-xl font-bold tracking-tight">{pkg.name}</h3>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-3xl font-bold font-mono tabular-nums tracking-tight">
            {formatUsdt(pkg.priceUsdt, 0)}
          </span>
          <span className={`text-sm font-semibold ${mutedText}`}>{t.common.usdt}</span>
        </div>

        <dl className={`mt-5 pt-4 border-t space-y-2.5 text-sm ${dividerClass}`}>
          <div className="flex items-center justify-between gap-2">
            <dt className={mutedText}>{t.packages.fields.hashrate}</dt>
            <dd className="font-mono font-semibold tabular-nums">
              {formatHashrate(pkg.hashrateMhs)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className={mutedText}>{t.packages.fields.duration}</dt>
            <dd className="font-mono font-semibold tabular-nums">
              {pkg.durationDays} {t.common.days}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className={mutedText}>{t.packages.fields.dailyRoi}</dt>
            <dd className="font-mono font-semibold tabular-nums text-[#20D6C5]">
              {pkg.dailyRatePercent.toFixed(2)}%
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className={mutedText}>{t.packages.fields.dailyReward}</dt>
            <dd className="font-mono font-semibold tabular-nums">
              {formatUsdt(breakdown.dailyRewardUsdt, 2)} USDT
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className={mutedText}>{t.packages.fields.projectedReward}</dt>
            <dd className="font-mono font-semibold tabular-nums text-[#22C55E]">
              +{formatUsdt(breakdown.totalProjectedRewardUsdt, 2)} USDT
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className={mutedText}>{t.packages.fields.totalReturn}</dt>
            <dd className="font-mono font-bold tabular-nums">
              {formatUsdt(breakdown.totalReturnUsdt, 2)} USDT
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex items-center gap-2.5">
        <Button
          variant={isDarkCard ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => onViewDetails(pkg)}
          className={isDarkCard ? 'border border-white/15' : ''}
        >
          <Info className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.common.viewDetails}</span>
        </Button>
        <Button
          variant={isFeatured ? 'turquoise' : 'primary'}
          size="sm"
          className="flex-1 min-w-0"
          onClick={() => onSelect(pkg)}
        >
          <span>{t.common.selectPackage}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
};
