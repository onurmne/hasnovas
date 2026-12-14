import React, { useMemo } from 'react';
import { TrendingUp, Wallet, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatUsdt } from '../../utils/roi';
import { BalanceCard } from '../../components/BalanceCard';
import { DataTable, type ColumnDef } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import type { LedgerTransaction } from '../../types';

export const DashboardEarningsPage: React.FC = () => {
  const { currentUser, state, t } = useApp();

  const rewardTransactions = useMemo(
    () =>
      state.transactions.filter(
        (tx) =>
          tx.userId === currentUser?.id &&
          (tx.type === 'mining_reward' || tx.type === 'referral_bonus')
      ),
    [state.transactions, currentUser?.id]
  );

  const activeContracts = useMemo(
    () =>
      state.contracts.filter(
        (c) => c.userId === currentUser?.id && c.status === 'active'
      ),
    [state.contracts, currentUser?.id]
  );

  const dailyTotal = activeContracts.reduce((s, c) => s + c.dailyRewardUsdt, 0);
  const projectedTotal = activeContracts.reduce((s, c) => s + c.totalProjectedRewardUsdt, 0);

  const columns: ColumnDef<LedgerTransaction>[] = [
    {
      key: 'id',
      header: t.payments.cols.id,
      render: (r) => <span className="font-mono text-xs text-white">{r.id}</span>,
    },
    {
      key: 'type',
      header: t.payments.cols.type,
      render: (r) => <span className="text-sm text-white">{t.dashboard.transactions.types[r.type]}</span>,
    },
    {
      key: 'reference',
      header: t.common.actions,
      render: (r) => <span className="text-xs text-[#8292A8] font-mono">{r.reference}</span>,
    },
    {
      key: 'amountUsdt',
      header: t.common.amount,
      align: 'right',
      render: (r) => (
        <span className="font-mono font-semibold text-[#22C55E] tabular-nums">
          +{formatUsdt(r.amountUsdt, 2)} USDT
        </span>
      ),
    },
    {
      key: 'status',
      header: t.common.statusLabel,
      render: (r) => <StatusBadge status={r.status} theme="dark" />,
    },
  ];

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">{t.dashboard.earnings.title}</h2>
        <p className="text-sm text-[#8292A8] mt-1">{t.dashboard.earnings.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <BalanceCard
          label={t.dashboard.earnings.dailyAvg}
          amountUsdt={dailyTotal}
          description={t.dashboard.overview.dailyOutput}
          icon={TrendingUp}
          accent="turquoise"
        />
        <BalanceCard
          label={t.dashboard.earnings.projectedTotal}
          amountUsdt={projectedTotal}
          description={t.dashboard.balances.contractDesc}
          icon={Lock}
          accent="blue"
        />
        <BalanceCard
          label={t.dashboard.balances.realized}
          amountUsdt={currentUser.realizedRewards}
          description={t.dashboard.balances.realizedDesc}
          icon={Wallet}
          accent="success"
        />
      </div>

      <DataTable
        columns={columns}
        data={rewardTransactions}
        rowKey={(r) => r.id}
        theme="dark"
      />
    </div>
  );
};
