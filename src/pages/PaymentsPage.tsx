import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { PublicPaymentEntry } from '../types';
import { formatUsdt } from '../utils/roi';
import { DataTable, type ColumnDef } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';

export const PaymentsPage: React.FC = () => {
  const { t, state } = useApp();
  const [filterType, setFilterType] = useState<'all' | 'deposit' | 'withdrawal'>('all');

  const filtered = useMemo(() => {
    if (filterType === 'all') return state.publicPayments;
    return state.publicPayments.filter((p) => p.type === filterType);
  }, [filterType, state.publicPayments]);

  const columns: ColumnDef<PublicPaymentEntry>[] = [
    {
      key: 'id',
      header: t.payments.cols.id,
      render: (r) => <span className="font-mono text-xs font-semibold">{r.id}</span>,
    },
    {
      key: 'type',
      header: t.payments.cols.type,
      render: (r) => (
        <span className="text-sm font-medium">
          {r.type === 'deposit' ? t.payments.types.deposit : t.payments.types.withdrawal}
        </span>
      ),
    },
    {
      key: 'maskedUser',
      header: t.payments.cols.account,
      render: (r) => <span className="font-mono text-sm text-slate-600">{r.maskedUser}</span>,
    },
    {
      key: 'amountUsdt',
      header: t.payments.cols.amount,
      align: 'right',
      render: (r) => (
        <span className="font-mono font-semibold tabular-nums">
          {formatUsdt(r.amountUsdt, 2)} USDT
        </span>
      ),
    },
    {
      key: 'txHash',
      header: t.payments.cols.txHash,
      render: (r) => <span className="font-mono text-xs text-slate-500">{r.txHash}</span>,
    },
    {
      key: 'timestamp',
      header: t.payments.cols.timestamp,
      render: (r) => (
        <span className="text-xs font-mono text-slate-500">
          {new Date(r.timestamp).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: t.payments.cols.status,
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080F1D]">
              {t.payments.heading}
            </h1>
            <p className="mt-3 text-base text-slate-600">{t.payments.subheading}</p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-white border border-slate-200">
            {(['all', 'deposit', 'withdrawal'] as const).map((typeKey) => (
              <button
                key={typeKey}
                type="button"
                onClick={() => setFilterType(typeKey)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filterType === typeKey
                    ? 'bg-[#080F1D] text-white'
                    : 'text-slate-600 hover:text-[#080F1D]'
                }`}
              >
                {typeKey === 'all'
                  ? t.common.all
                  : typeKey === 'deposit'
                  ? t.payments.types.deposit
                  : t.payments.types.withdrawal}
              </button>
            ))}
          </div>
        </div>

        <DataTable columns={columns} data={filtered} rowKey={(r) => r.id} />
      </div>
    </div>
  );
};
