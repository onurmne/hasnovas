import React from 'react';
import { ArrowRight, Cpu, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MiningPackage } from '../types';
import { calculatePackageBreakdown, formatHashrate, formatUsdt } from '../utils/roi';
import { Modal } from './Modal';
import { Button } from './Button';

interface PackageDetailsModalProps {
  pkg: MiningPackage | null;
  onClose: () => void;
  onSelect: (pkg: MiningPackage) => void;
  theme?: 'light' | 'dark';
}

export const PackageDetailsModal: React.FC<PackageDetailsModalProps> = ({
  pkg,
  onClose,
  onSelect,
  theme = 'light',
}) => {
  const { t } = useApp();
  if (!pkg) return null;

  const breakdown = calculatePackageBreakdown(pkg);
  const muted = theme === 'dark' ? 'text-[#8292A8]' : 'text-slate-500';
  const rowBorder = theme === 'dark' ? 'border-white/10' : 'border-slate-100';

  return (
    <Modal
      isOpen={Boolean(pkg)}
      onClose={onClose}
      title={`${pkg.name} — ${t.packages.modalTitle}`}
      subtitle={`${pkg.algorithm} · ${pkg.settlementCurrency} (${pkg.network})`}
      theme={theme}
    >
      <div className="space-y-5">
        <div
          className={`rounded-xl p-4 flex items-center justify-between ${
            theme === 'dark' ? 'bg-[#080F1D]' : 'bg-[#F5F8FC]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1677FF]/15 text-[#1677FF] flex items-center justify-center">
              <Cpu className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className={`text-xs ${muted}`}>{t.packages.fields.hardware}</p>
              <p className="text-sm font-semibold">{pkg.hardwareClass}</p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-xs ${muted}`}>{t.packages.fields.uptime}</p>
            <p className="text-sm font-mono font-semibold text-[#22C55E]">
              {pkg.uptimeGuarantee.toFixed(2)}%
            </p>
          </div>
        </div>

        <dl className="divide-y divide-transparent text-sm">
          {[
            [t.packages.fields.principal, `${formatUsdt(pkg.priceUsdt, 2)} USDT`],
            [t.packages.fields.hashrate, formatHashrate(pkg.hashrateMhs)],
            [t.packages.fields.duration, `${pkg.durationDays} ${t.common.days}`],
            [t.packages.fields.dailyRoi, `${pkg.dailyRatePercent.toFixed(2)}%`],
            [t.packages.fields.dailyReward, `${formatUsdt(breakdown.dailyRewardUsdt, 2)} USDT`],
            [t.packages.fields.projectedReward, `+${formatUsdt(breakdown.totalProjectedRewardUsdt, 2)} USDT`],
            [t.packages.fields.totalRoi, `${breakdown.totalRoiPercent.toFixed(2)}%`],
            [t.packages.fields.totalReturn, `${formatUsdt(breakdown.totalReturnUsdt, 2)} USDT`],
          ].map(([label, val]) => (
            <div key={label} className={`py-2.5 flex items-center justify-between border-b ${rowBorder}`}>
              <dt className={muted}>{label}</dt>
              <dd className="font-mono font-semibold tabular-nums">{val}</dd>
            </div>
          ))}
        </dl>

        <div className={`flex items-start gap-2.5 text-xs ${muted}`}>
          <ShieldCheck className="w-4 h-4 text-[#20D6C5] shrink-0 mt-0.5" aria-hidden="true" />
          <p>{t.packages.modalDisclaimer}</p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant={theme === 'dark' ? 'secondary' : 'outline'} onClick={onClose}>
            {t.common.close}
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              onSelect(pkg);
            }}
          >
            <span>{t.common.selectPackage}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Modal>
  );
};
