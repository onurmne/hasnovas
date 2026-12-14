import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MiningPackage, PackageTierId } from '../types';
import { calculatePackageBreakdown, formatHashrate, formatUsdt } from '../utils/roi';
import { PackageCard } from '../components/PackageCard';
import { PackageDetailsModal } from '../components/PackageDetailsModal';

export const PackagesPage: React.FC = () => {
  const { t, state, currentUser } = useApp();
  const navigate = useNavigate();
  const [selectedPkg, setSelectedPkg] = useState<MiningPackage | null>(null);
  const [calcTier, setCalcTier] = useState<PackageTierId>('pro');

  const sortedPackages = useMemo(
    () => [...state.packages].sort((a, b) => a.tierOrder - b.tierOrder),
    [state.packages]
  );

  const activeCalcPkg = sortedPackages.find((p) => p.id === calcTier) || sortedPackages[0];
  const breakdown = calculatePackageBreakdown(activeCalcPkg);

  const handleSelectPackage = (pkg: MiningPackage) => {
    if (currentUser) {
      navigate(`/dashboard/deposit?package=${pkg.id}`);
    } else {
      navigate(`/register?package=${pkg.id}`);
    }
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080F1D]">
            {t.packages.heading}
          </h1>
          <p className="mt-3 text-base text-slate-600">{t.packages.subheading}</p>
        </div>

        {/* 4 Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {sortedPackages.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              onViewDetails={setSelectedPkg}
              onSelect={handleSelectPackage}
            />
          ))}
        </div>

        {/* Interactive ROI Calculator */}
        <section className="rounded-xl bg-[#080F1D] text-white border border-white/10 p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/10">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#1677FF]/20 text-[#20D6C5] flex items-center justify-center shrink-0">
                <Calculator className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{t.packages.calculatorTitle}</h2>
                <p className="text-sm text-[#8292A8] mt-1">{t.packages.calculatorSubtitle}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Select package tier">
              {sortedPackages.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setCalcTier(pkg.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    calcTier === pkg.id
                      ? 'bg-[#1677FF] text-white'
                      : 'bg-[#111E32] text-[#8292A8] hover:text-white border border-white/10'
                  }`}
                >
                  {pkg.name} · {formatUsdt(pkg.priceUsdt, 0)} USDT
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="rounded-lg bg-[#111E32] border border-white/10 p-4">
              <p className="text-xs text-[#8292A8]">{t.packages.fields.principal}</p>
              <p className="mt-1.5 text-lg font-bold font-mono tabular-nums">
                {formatUsdt(activeCalcPkg.priceUsdt, 2)} USDT
              </p>
            </div>
            <div className="rounded-lg bg-[#111E32] border border-white/10 p-4">
              <p className="text-xs text-[#8292A8]">{t.packages.fields.hashrate}</p>
              <p className="mt-1.5 text-lg font-bold font-mono tabular-nums">
                {formatHashrate(activeCalcPkg.hashrateMhs)}
              </p>
            </div>
            <div className="rounded-lg bg-[#111E32] border border-white/10 p-4">
              <p className="text-xs text-[#8292A8]">{t.packages.fields.dailyReward}</p>
              <p className="mt-1.5 text-lg font-bold font-mono tabular-nums text-[#20D6C5]">
                {formatUsdt(breakdown.dailyRewardUsdt, 2)} USDT
              </p>
            </div>
            <div className="rounded-lg bg-[#111E32] border border-white/10 p-4">
              <p className="text-xs text-[#8292A8]">{t.packages.fields.projectedReward}</p>
              <p className="mt-1.5 text-lg font-bold font-mono tabular-nums text-[#22C55E]">
                +{formatUsdt(breakdown.totalProjectedRewardUsdt, 2)} USDT
              </p>
            </div>
            <div className="rounded-lg bg-[#111E32] border border-white/10 p-4">
              <p className="text-xs text-[#8292A8]">{t.packages.fields.totalRoi}</p>
              <p className="mt-1.5 text-lg font-bold font-mono tabular-nums">
                {breakdown.totalRoiPercent.toFixed(2)}%
              </p>
            </div>
            <div className="rounded-lg bg-[#111E32] border border-white/10 p-4">
              <p className="text-xs text-[#8292A8]">{t.packages.fields.totalReturn}</p>
              <p className="mt-1.5 text-lg font-bold font-mono tabular-nums text-white">
                {formatUsdt(breakdown.totalReturnUsdt, 2)} USDT
              </p>
            </div>
          </div>
        </section>
      </div>

      <PackageDetailsModal
        pkg={selectedPkg}
        onClose={() => setSelectedPkg(null)}
        onSelect={handleSelectPackage}
      />
    </div>
  );
};
