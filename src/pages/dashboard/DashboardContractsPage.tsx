import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { MiningPackage } from '../../types';
import {
  calculateAccruedContractReward,
  calculateContractProgressPercent,
  formatHashrate,
  formatUsdt,
} from '../../utils/roi';
import { PackageCard } from '../../components/PackageCard';
import { PackageDetailsModal } from '../../components/PackageDetailsModal';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';

export const DashboardContractsPage: React.FC = () => {
  const { currentUser, state, t, purchaseContractFromBalance, addToast } = useApp();
  const navigate = useNavigate();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [detailPkg, setDetailPkg] = useState<MiningPackage | null>(null);
  const [confirmPkg, setConfirmPkg] = useState<MiningPackage | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const userContracts = useMemo(
    () => state.contracts.filter((c) => c.userId === currentUser?.id),
    [state.contracts, currentUser?.id]
  );

  const sortedPackages = useMemo(
    () => [...state.packages].sort((a, b) => a.tierOrder - b.tierOrder),
    [state.packages]
  );

  const handleSelectPackage = (pkg: MiningPackage) => {
    if (currentUser && currentUser.availableBalance >= pkg.priceUsdt) {
      setConfirmPkg(pkg);
    } else {
      navigate(`/dashboard/deposit?package=${pkg.id}`);
    }
  };

  const handleConfirmPurchase = async () => {
    if (!confirmPkg) return;
    const res = await purchaseContractFromBalance(confirmPkg.id);
    if (!res.ok) {
      addToast({ type: 'error', title: res.error || 'Purchase failed' });
      return;
    }
    addToast({
      type: 'success',
      title: `${confirmPkg.name} Contract Activated`,
      message: `${formatUsdt(confirmPkg.priceUsdt, 2)} USDT moved from Available Balance to Contract Balance.`,
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white">{t.dashboard.contracts.title}</h2>
        <p className="text-sm text-[#8292A8] mt-1">{t.dashboard.contracts.subtitle}</p>
      </div>

      {userContracts.length === 0 ? (
        <EmptyState
          theme="dark"
          actionLabel={t.dashboard.contracts.depositToActivate}
          onAction={() => navigate('/dashboard/deposit')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {userContracts.map((c) => {
            const accrued = calculateAccruedContractReward(c, nowMs);
            const progress = calculateContractProgressPercent(c.startDate, c.endDate, nowMs);
            return (
              <div
                key={c.id}
                className="rounded-xl bg-[#111E32] border border-white/10 p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#1677FF]/15 text-[#20D6C5] flex items-center justify-center">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {c.packageName} · {formatHashrate(c.hashrateMhs)}
                      </h3>
                      <p className="text-xs font-mono text-[#8292A8]">
                        {c.id} · {t.dashboard.contracts.workerId}: {c.workerId}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={c.status} theme="dark" />
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10 text-xs">
                  <div>
                    <dt className="text-[#8292A8]">{t.packages.fields.principal}</dt>
                    <dd className="mt-1 font-mono font-semibold text-white tabular-nums">
                      {formatUsdt(c.principalUsdt, 2)} USDT
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8292A8]">{t.packages.fields.dailyRoi}</dt>
                    <dd className="mt-1 font-mono font-semibold text-[#20D6C5] tabular-nums">
                      {c.dailyRatePercent.toFixed(2)}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8292A8]">{t.dashboard.contracts.accruedLive}</dt>
                    <dd className="mt-1 font-mono font-semibold text-[#22C55E] tabular-nums">
                      +{formatUsdt(accrued, 5)} USDT
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8292A8]">{t.dashboard.contracts.maturity}</dt>
                    <dd className="mt-1 font-mono text-white tabular-nums">
                      {new Date(c.endDate).toLocaleDateString()}
                    </dd>
                  </div>
                </dl>

                <div>
                  <div className="flex items-center justify-between text-xs text-[#8292A8] mb-1.5">
                    <span>{t.dashboard.contracts.progress}</span>
                    <span className="font-mono tabular-nums">{progress.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#080F1D] overflow-hidden">
                    <div
                      className="h-full bg-[#20D6C5] rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-4 border-t border-white/10 space-y-5">
        <div>
          <h3 className="text-lg font-bold text-white">{t.dashboard.contracts.purchaseNew}</h3>
          <p className="text-xs text-[#8292A8] mt-1">
            {t.dashboard.balances.available}:{' '}
            <span className="font-mono font-semibold text-white">
              {formatUsdt(currentUser?.availableBalance || 0, 2)} USDT
            </span>
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {sortedPackages.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              theme="dark"
              onViewDetails={setDetailPkg}
              onSelect={handleSelectPackage}
            />
          ))}
        </div>
      </div>

      <PackageDetailsModal
        pkg={detailPkg}
        theme="dark"
        onClose={() => setDetailPkg(null)}
        onSelect={handleSelectPackage}
      />

      <ConfirmationDialog
        isOpen={Boolean(confirmPkg)}
        onClose={() => setConfirmPkg(null)}
        onConfirm={handleConfirmPurchase}
        theme="dark"
        title={t.dashboard.contracts.activateFromBalance}
        message={
          confirmPkg
            ? `Activate ${confirmPkg.name} (${formatHashrate(confirmPkg.hashrateMhs)}) for ${formatUsdt(
                confirmPkg.priceUsdt,
                2
              )} USDT from your Available Balance?`
            : ''
        }
        confirmLabel={t.common.confirm}
        cancelLabel={t.common.cancel}
      />
    </div>
  );
};
