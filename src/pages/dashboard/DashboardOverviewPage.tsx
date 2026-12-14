import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Cpu,
  Lock,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  calculateAccruedContractReward,
  calculateContractProgressPercent,
  formatHashrate,
  formatUsdt,
} from '../../utils/roi';
import { BalanceCard } from '../../components/BalanceCard';
import { Button } from '../../components/Button';
import { StatusBadge } from '../../components/StatusBadge';
import { ChartCard } from '../../components/ChartCard';
import { EmptyState } from '../../components/EmptyState';

export const DashboardOverviewPage: React.FC = () => {
  const { currentUser, state, t } = useApp();
  const navigate = useNavigate();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const userContracts = useMemo(
    () => state.contracts.filter((c) => c.userId === currentUser?.id),
    [state.contracts, currentUser?.id]
  );

  const activeContracts = useMemo(
    () => userContracts.filter((c) => c.status === 'active'),
    [userContracts]
  );

  const totalUserHashrate = activeContracts.reduce((sum, c) => sum + c.hashrateMhs, 0);
  const totalDailyReward = activeContracts.reduce((sum, c) => sum + c.dailyRewardUsdt, 0);

  const liveAccruedTotal = useMemo(() => {
    const startOfDayUtc = new Date(nowMs);
    startOfDayUtc.setUTCHours(0, 0, 0, 0);
    const elapsedTodaySeconds = Math.max(0, (nowMs - startOfDayUtc.getTime()) / 1000);
    return activeContracts.reduce((sum, c) => {
      const perSecond = c.dailyRewardUsdt / 86400;
      const totalAccrued = calculateAccruedContractReward(c, nowMs);
      const todayAccrued = Math.min(elapsedTodaySeconds * perSecond, c.dailyRewardUsdt, totalAccrued);
      return sum + todayAccrued;
    }, 0);
  }, [activeContracts, nowMs]);

  const userTransactions = useMemo(
    () => state.transactions.filter((tx) => tx.userId === currentUser?.id).slice(0, 5),
    [state.transactions, currentUser?.id]
  );

  const weeklyEarningsChart = [
    { label: 'D-6', value: Number((totalDailyReward * 0.96).toFixed(2)) || 12 },
    { label: 'D-5', value: Number((totalDailyReward * 0.99).toFixed(2)) || 14 },
    { label: 'D-4', value: Number(totalDailyReward.toFixed(2)) || 15 },
    { label: 'D-3', value: Number((totalDailyReward * 1.01).toFixed(2)) || 15 },
    { label: 'D-2', value: Number(totalDailyReward.toFixed(2)) || 16 },
    { label: 'D-1', value: Number(totalDailyReward.toFixed(2)) || 16 },
    { label: 'Today', value: Number(totalDailyReward.toFixed(2)) || 16 },
  ];

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      {/* Top 3 Separated Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <BalanceCard
          label={t.dashboard.balances.available}
          amountUsdt={currentUser.availableBalance}
          description={t.dashboard.balances.availableDesc}
          icon={Wallet}
          accent="blue"
        />
        <BalanceCard
          label={t.dashboard.balances.contract}
          amountUsdt={currentUser.contractBalance}
          description={t.dashboard.balances.contractDesc}
          icon={Lock}
          accent="turquoise"
          badgeText={`${activeContracts.length} ${t.statusLabels.active}`}
        />
        <BalanceCard
          label={t.dashboard.balances.realized}
          amountUsdt={currentUser.realizedRewards}
          description={t.dashboard.balances.realizedDesc}
          icon={TrendingUp}
          accent="success"
        />
      </div>

      {/* Live Ticking Daily Accrual Strip + Quick Actions */}
      <div className="rounded-xl bg-[#111E32] border border-white/10 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs text-[#8292A8]">{t.dashboard.balances.liveAccrual}</p>
            <p
              className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#20D6C5]"
              data-testid="live-accrual-counter"
            >
              +{formatUsdt(liveAccruedTotal, 6)} USDT
            </p>
          </div>
          <div className="h-8 w-px bg-white/10 hidden sm:block" />
          <div>
            <p className="text-xs text-[#8292A8]">{t.dashboard.overview.totalHashrate}</p>
            <p className="mt-1 text-lg font-bold font-mono tabular-nums text-white">
              {formatHashrate(totalUserHashrate)}
            </p>
          </div>
          <div className="h-8 w-px bg-white/10 hidden sm:block" />
          <div>
            <p className="text-xs text-[#8292A8]">{t.dashboard.overview.dailyOutput}</p>
            <p className="mt-1 text-lg font-bold font-mono tabular-nums text-[#22C55E]">
              +{formatUsdt(totalDailyReward, 2)} USDT / {t.common.daily}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="primary" size="sm" onClick={() => navigate('/dashboard/deposit')}>
            <ArrowDownLeft className="w-4 h-4" />
            <span>{t.dashboard.overview.quickDeposit}</span>
          </Button>
          <Button variant="turquoise" size="sm" onClick={() => navigate('/dashboard/withdraw')}>
            <ArrowUpRight className="w-4 h-4" />
            <span>{t.dashboard.overview.quickWithdraw}</span>
          </Button>
        </div>
      </div>

      {/* Chart + Active Contracts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <ChartCard
            title={t.dashboard.earnings.dailyAvg}
            subtitle={t.dashboard.balances.realizedDesc}
            metricValue={`+${formatUsdt(totalDailyReward, 2)}`}
            unit="USDT/day"
            data={weeklyEarningsChart}
            theme="dark"
          />
        </div>

        <div className="lg:col-span-6 rounded-xl bg-[#111E32] border border-white/10 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-sm font-semibold text-white">{t.dashboard.overview.recentTxTitle}</h2>
            <button
              type="button"
              onClick={() => navigate('/dashboard/transactions')}
              className="text-xs font-medium text-[#20D6C5] hover:underline cursor-pointer"
            >
              {t.dashboard.nav.transactions} →
            </button>
          </div>

          {userTransactions.length === 0 ? (
            <EmptyState theme="dark" />
          ) : (
            <div className="divide-y divide-white/10">
              {userTransactions.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-white truncate">
                      {t.dashboard.transactions.types[tx.type]}
                    </p>
                    <p className="text-xs text-[#8292A8] truncate font-mono">{tx.reference}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-semibold tabular-nums text-white">
                      {formatUsdt(tx.amountUsdt, 2)} USDT
                    </p>
                    <div className="mt-0.5">
                      <StatusBadge status={tx.status} theme="dark" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Active Contracts List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">{t.dashboard.overview.liveFeedTitle}</h2>
          <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/contracts')}>
            {t.dashboard.nav.contracts}
          </Button>
        </div>

        {activeContracts.length === 0 ? (
          <EmptyState
            theme="dark"
            actionLabel={t.dashboard.contracts.purchaseNew}
            onAction={() => navigate('/dashboard/contracts')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeContracts.map((contract) => {
              const accrued = calculateAccruedContractReward(contract, nowMs);
              const progress = calculateContractProgressPercent(contract.startDate, contract.endDate, nowMs);
              return (
                <div
                  key={contract.id}
                  className="rounded-xl bg-[#111E32] border border-white/10 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#1677FF]/15 text-[#20D6C5] flex items-center justify-center">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">{contract.packageName} · {formatHashrate(contract.hashrateMhs)}</p>
                        <p className="text-xs font-mono text-[#8292A8]">{contract.id} · {contract.workerId}</p>
                      </div>
                    </div>
                    <StatusBadge status={contract.status} theme="dark" />
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div>
                      <p className="text-[#8292A8]">{t.packages.fields.principal}</p>
                      <p className="mt-0.5 font-mono font-semibold text-white tabular-nums">
                        {formatUsdt(contract.principalUsdt, 2)} USDT
                      </p>
                    </div>
                    <div>
                      <p className="text-[#8292A8]">{t.packages.fields.dailyReward}</p>
                      <p className="mt-0.5 font-mono font-semibold text-[#22C55E] tabular-nums">
                        +{formatUsdt(contract.dailyRewardUsdt, 2)} USDT
                      </p>
                    </div>
                    <div>
                      <p className="text-[#8292A8]">{t.dashboard.contracts.accruedLive}</p>
                      <p className="mt-0.5 font-mono font-semibold text-[#20D6C5] tabular-nums">
                        +{formatUsdt(accrued, 5)} USDT
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-[#8292A8] mb-1.5">
                      <span>{t.dashboard.contracts.progress}</span>
                      <span className="font-mono tabular-nums">{progress.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#080F1D] overflow-hidden">
                      <div
                        className="h-full bg-[#1677FF] rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
