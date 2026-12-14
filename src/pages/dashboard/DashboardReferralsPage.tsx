import React, { useMemo, useState } from 'react';
import { Check, Copy, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatUsdt } from '../../utils/roi';
import { Button } from '../../components/Button';
import { StatisticsCard } from '../../components/StatisticsCard';
import { DataTable, type ColumnDef } from '../../components/DataTable';
import type { UserAccount } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';

export const DashboardReferralsPage: React.FC = () => {
  const { currentUser, state, t } = useApp();
  const [copied, setCopied] = useState(false);

  const referredUsers = useMemo(
    () => state.users.filter((u) => u.referredBy === currentUser?.referralCode),
    [state.users, currentUser?.referralCode]
  );

  const referralEarnings = useMemo(
    () =>
      state.transactions
        .filter((tx) => tx.userId === currentUser?.id && tx.type === 'referral_bonus')
        .reduce((sum, tx) => sum + tx.amountUsdt, 0),
    [state.transactions, currentUser?.id]
  );

  if (!currentUser) return null;

  const inviteUrl = `${window.location.origin}/register?ref=${currentUser.referralCode}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const cols: ColumnDef<UserAccount>[] = [
    {
      key: 'name',
      header: t.auth.fullNameLabel,
      render: (u) => <span className="text-sm font-medium text-white">{u.name}</span>,
    },
    {
      key: 'joined',
      header: t.common.date,
      render: (u) => (
        <span className="text-xs font-mono text-[#8292A8]">
          {new Date(u.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'contractBalance',
      header: t.dashboard.balances.contract,
      align: 'right',
      render: (u) => (
        <span className="font-mono text-white tabular-nums">
          {formatUsdt(u.contractBalance, 2)} USDT
        </span>
      ),
    },
    {
      key: 'status',
      header: t.common.statusLabel,
      render: (u) => <StatusBadge status={u.status} theme="dark" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">{t.dashboard.referrals.title}</h2>
        <p className="text-sm text-[#8292A8] mt-1">{t.dashboard.referrals.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatisticsCard
          theme="dark"
          label={t.dashboard.referrals.commissionRate}
          value={`${state.settings.referralCommissionPercent}%`}
          icon={Users}
        />
        <StatisticsCard
          theme="dark"
          label={t.dashboard.referrals.referredUsers}
          value={`${referredUsers.length}`}
          icon={Users}
        />
        <StatisticsCard
          theme="dark"
          label={t.dashboard.referrals.totalEarned}
          value={`${formatUsdt(referralEarnings, 2)} USDT`}
          icon={Users}
        />
      </div>

      <div className="rounded-xl bg-[#111E32] border border-white/10 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#8292A8]">{t.dashboard.referrals.yourCode}</p>
            <p className="mt-1 text-lg font-bold font-mono text-[#20D6C5]">
              {currentUser.referralCode}
            </p>
          </div>
          <div className="flex-1 max-w-xl flex items-center gap-2 rounded-lg bg-[#080F1D] border border-white/10 p-2.5">
            <span className="text-xs font-mono text-slate-300 truncate flex-1">{inviteUrl}</span>
            <Button variant="primary" size="sm" onClick={copyLink}>
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t.common.copied : t.common.copy}</span>
            </Button>
          </div>
        </div>
      </div>

      <DataTable columns={cols} data={referredUsers} rowKey={(u) => u.id} theme="dark" />
    </div>
  );
};
