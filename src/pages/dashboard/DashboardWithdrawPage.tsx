import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { WithdrawalRecord } from '../../types';
import { formatUsdt, validateWithdrawalRequest } from '../../utils/roi';
import { Button } from '../../components/Button';
import { DataTable, type ColumnDef } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';

export const DashboardWithdrawPage: React.FC = () => {
  const { currentUser, state, t, submitWithdrawal, addToast } = useApp();
  const [address, setAddress] = useState(currentUser?.trc20PayoutAddress || '');
  const [amount, setAmount] = useState('50');
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const fee = state.settings.withdrawalFeeUsdt;
  const minWdr = state.settings.minWithdrawalUsdt;
  const parsedAmount = Number(amount) || 0;
  const netEstimated = Math.max(0, parsedAmount - fee);

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!currentUser) return;

    const check = validateWithdrawalRequest({
      amountUsdt: parsedAmount,
      availableBalance: currentUser.availableBalance,
      destinationAddress: address,
      minWithdrawalUsdt: minWdr,
      feeUsdt: fee,
      emergencyPause: state.settings.emergencyPause,
    });

    if (!check.valid && check.errorCode) {
      setError(t.dashboard.withdraw.errors[check.errorCode]);
      return;
    }

    setConfirmOpen(true);
  };

  const handleConfirmSubmit = async () => {
    const res = await submitWithdrawal({ amountUsdt: parsedAmount, destinationAddress: address });
    if (!res.ok) {
      setError(res.error || 'Withdrawal failed');
      return;
    }
    addToast({ type: 'success', title: t.dashboard.withdraw.submittedToast });
  };

  const userWithdrawals = useMemo(
    () => state.withdrawals.filter((w) => w.userId === currentUser?.id),
    [state.withdrawals, currentUser?.id]
  );

  const columns: ColumnDef<WithdrawalRecord>[] = [
    {
      key: 'id',
      header: t.payments.cols.id,
      render: (r) => <span className="font-mono text-xs font-semibold text-white">{r.id}</span>,
    },
    {
      key: 'destination',
      header: t.dashboard.withdraw.addressLabel,
      render: (r) => (
        <span className="font-mono text-xs text-[#8292A8]">
          {r.destinationAddress.slice(0, 10)}...{r.destinationAddress.slice(-6)}
        </span>
      ),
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
      key: 'netAmount',
      header: t.dashboard.withdraw.netLabel,
      align: 'right',
      render: (r) => (
        <span className="font-mono text-[#20D6C5] tabular-nums">
          {formatUsdt(r.netAmountUsdt, 2)} USDT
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
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white">{t.dashboard.withdraw.title}</h2>
        <p className="text-sm text-[#8292A8] mt-1">{t.dashboard.withdraw.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl bg-[#111E32] border border-white/10 p-6">
          <form onSubmit={handleReview} className="space-y-4" noValidate>
            {error && (
              <div className="rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 px-4 py-3 text-sm text-[#F87171]" role="alert">
                {error}
              </div>
            )}

            <div className="rounded-lg bg-[#080F1D] border border-white/10 p-4 flex items-center justify-between">
              <span className="text-xs text-[#8292A8]">{t.dashboard.balances.available}</span>
              <span className="text-lg font-bold font-mono tabular-nums text-white">
                {formatUsdt(currentUser.availableBalance, 2)} USDT
              </span>
            </div>

            <div>
              <label htmlFor="wdr-address" className="block text-sm font-medium text-slate-300 mb-1.5">
                {t.dashboard.withdraw.addressLabel}
              </label>
              <input
                id="wdr-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="T..."
                required
                className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#1677FF] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="wdr-amount" className="block text-sm font-medium text-slate-300">
                  {t.dashboard.withdraw.amountLabel}
                </label>
                <button
                  type="button"
                  onClick={() => setAmount(String(currentUser.availableBalance))}
                  className="text-xs font-semibold text-[#20D6C5] hover:underline cursor-pointer"
                >
                  MAX
                </button>
              </div>
              <input
                id="wdr-amount"
                type="number"
                min={minWdr}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#1677FF] focus:outline-none"
              />
            </div>

            <div className="rounded-lg bg-[#080F1D] border border-white/10 p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#8292A8]">
                <span>{t.dashboard.withdraw.feeLabel}</span>
                <span className="font-mono tabular-nums">{formatUsdt(fee, 2)} USDT</span>
              </div>
              <div className="flex items-center justify-between text-white font-semibold pt-2 border-t border-white/10">
                <span>{t.dashboard.withdraw.netLabel}</span>
                <span className="font-mono tabular-nums text-[#20D6C5]">
                  {formatUsdt(netEstimated, 2)} USDT
                </span>
              </div>
            </div>

            <Button type="submit" variant="turquoise" size="lg" fullWidth>
              {t.dashboard.withdraw.submitBtn}
            </Button>
          </form>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-[#111E32] border border-white/10 p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#20D6C5]">
            <Info className="w-5 h-5" />
            <h3 className="text-sm font-semibold">{t.common.trc20} Settlement Rules</h3>
          </div>
          <p className="text-sm text-[#8292A8] leading-relaxed">{t.dashboard.withdraw.minNotice}</p>
          <p className="text-xs text-[#8292A8] leading-relaxed">
            {t.dashboard.withdraw.confirmBody}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-white">{t.dashboard.withdraw.historyTitle}</h3>
        <DataTable columns={columns} data={userWithdrawals} rowKey={(w) => w.id} theme="dark" />
      </div>

      <ConfirmationDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmSubmit}
        theme="dark"
        title={t.dashboard.withdraw.confirmTitle}
        message={`${t.dashboard.withdraw.confirmBody} (${formatUsdt(parsedAmount, 2)} USDT → ${formatUsdt(
          netEstimated,
          2
        )} USDT net to ${address})`}
        confirmLabel={t.common.confirm}
        cancelLabel={t.common.cancel}
      />
    </div>
  );
};
