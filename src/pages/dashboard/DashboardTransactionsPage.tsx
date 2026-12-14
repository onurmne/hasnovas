import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LedgerEntryType, LedgerTransaction } from '../../types';
import { formatUsdt } from '../../utils/roi';
import { DataTable, type ColumnDef } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';

export const DashboardTransactionsPage: React.FC = () => {
  const { currentUser, state, t } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<LedgerEntryType | 'all'>('all');

  const filtered = useMemo(() => {
    return state.transactions.filter((tx) => {
      if (tx.userId !== currentUser?.id) return false;
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          tx.id.toLowerCase().includes(q) ||
          tx.reference.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.transactions, currentUser?.id, typeFilter, search]);

  const columns: ColumnDef<LedgerTransaction>[] = [
    {
      key: 'id',
      header: t.payments.cols.id,
      render: (r) => <span className="font-mono text-xs font-semibold text-white">{r.id}</span>,
    },
    {
      key: 'type',
      header: t.payments.cols.type,
      render: (r) => (
        <span className="text-sm text-white">{t.dashboard.transactions.types[r.type]}</span>
      ),
    },
    {
      key: 'reference',
      header: t.common.actions,
      render: (r) => <span className="text-xs font-mono text-[#8292A8]">{r.reference}</span>,
    },
    {
      key: 'network',
      header: t.common.network,
      render: (r) => <span className="text-xs font-mono text-slate-300">{r.network}</span>,
    },
    {
      key: 'amount',
      header: t.common.amount,
      align: 'right',
      render: (r) => (
        <span className="font-mono font-semibold text-white tabular-nums">
          {formatUsdt(r.amountUsdt, 2)} USDT
        </span>
      ),
    },
    {
      key: 'date',
      header: t.common.date,
      render: (r) => (
        <span className="text-xs font-mono text-[#8292A8]">
          {new Date(r.createdAt).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: t.common.statusLabel,
      render: (r) => <StatusBadge status={r.status} theme="dark" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">{t.dashboard.transactions.title}</h2>
        <p className="text-sm text-[#8292A8] mt-1">{t.dashboard.transactions.subtitle}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8292A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.common.search}
            aria-label={t.common.search}
            className="w-full rounded-lg bg-[#111E32] border border-white/10 pl-10 pr-3.5 py-2 text-sm text-white focus:border-[#1677FF] focus:outline-none"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as LedgerEntryType | 'all')}
          aria-label={t.dashboard.transactions.filterType}
          className="rounded-lg bg-[#111E32] border border-white/10 px-3.5 py-2 text-sm text-white focus:border-[#1677FF] focus:outline-none"
        >
          <option value="all">{t.common.all}</option>
          <option value="deposit">{t.dashboard.transactions.types.deposit}</option>
          <option value="withdrawal">{t.dashboard.transactions.types.withdrawal}</option>
          <option value="contract_purchase">{t.dashboard.transactions.types.contract_purchase}</option>
          <option value="mining_reward">{t.dashboard.transactions.types.mining_reward}</option>
          <option value="referral_bonus">{t.dashboard.transactions.types.referral_bonus}</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} rowKey={(r) => r.id} theme="dark" />
    </div>
  );
};
