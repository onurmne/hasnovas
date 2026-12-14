import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Check, Copy } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../../context/AppContext';
import type { DepositRecord, PackageTierId } from '../../types';
import { formatUsdt } from '../../utils/roi';
import { Button } from '../../components/Button';
import { DataTable, type ColumnDef } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';

export const DashboardDepositPage: React.FC = () => {
  const { currentUser, state, t, submitDeposit, addToast } = useApp();
  const [searchParams] = useSearchParams();
  const initialPkgParam = searchParams.get('package') as PackageTierId | null;

  const [targetPackageId, setTargetPackageId] = useState<PackageTierId | ''>(
    initialPkgParam && state.packages.some((p) => p.id === initialPkgParam) ? initialPkgParam : ''
  );
  const [amount, setAmount] = useState(() => {
    const matched = state.packages.find((p) => p.id === initialPkgParam);
    return matched ? String(matched.priceUsdt) : '500';
  });
  const [txHash, setTxHash] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (targetPackageId) {
      const matched = state.packages.find((p) => p.id === targetPackageId);
      if (matched) setAmount(String(matched.priceUsdt));
    }
  }, [targetPackageId, state.packages]);

  const depositAddress = state.settings.depositAddressTrc20;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(depositAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const numAmount = Number(amount);
    const res = await submitDeposit({
      amountUsdt: numAmount,
      txHash,
      targetPackageId: targetPackageId || undefined,
    });
    if (!res.ok) {
      setError(res.error || t.dashboard.deposit.validationError);
      return;
    }
    setTxHash('');
    addToast({ type: 'success', title: t.dashboard.deposit.submittedToast });
  };

  const userDeposits = useMemo(
    () => state.deposits.filter((d) => d.userId === currentUser?.id),
    [state.deposits, currentUser?.id]
  );

  const columns: ColumnDef<DepositRecord>[] = [
    {
      key: 'id',
      header: t.payments.cols.id,
      render: (r) => <span className="font-mono text-xs font-semibold text-white">{r.id}</span>,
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
      key: 'txHash',
      header: t.payments.cols.txHash,
      render: (r) => (
        <span className="font-mono text-xs text-[#8292A8]">
          {r.txHash.slice(0, 14)}...{r.txHash.slice(-6)}
        </span>
      ),
    },
    {
      key: 'targetPackageId',
      header: t.nav.packages,
      render: (r) => (
        <span className="text-xs text-slate-300 uppercase">{r.targetPackageId || 'Balance'}</span>
      ),
    },
    {
      key: 'status',
      header: t.common.statusLabel,
      render: (r) => <StatusBadge status={r.status} theme="dark" />,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white">{t.dashboard.deposit.title}</h2>
        <p className="text-sm text-[#8292A8] mt-1">{t.dashboard.deposit.subtitle}</p>
      </div>

      <div className="rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 p-4 flex items-start gap-3 text-sm text-[#FBBF24]">
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t.dashboard.deposit.networkWarning}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Wallet Address + QR */}
        <div className="lg:col-span-5 rounded-xl bg-[#111E32] border border-white/10 p-6 flex flex-col items-center text-center space-y-5">
          <div className="bg-white p-4 rounded-xl">
            <QRCodeSVG value={depositAddress} size={168} level="M" />
          </div>
          <div className="w-full space-y-2">
            <p className="text-xs font-medium text-[#8292A8]">
              {t.dashboard.deposit.officialAddressLabel}
            </p>
            <div className="rounded-lg bg-[#080F1D] border border-white/10 p-3 flex items-center justify-between gap-2">
              <code
                className="text-xs font-mono text-[#20D6C5] break-all select-all text-left"
                data-testid="trc20-deposit-address"
              >
                {depositAddress}
              </code>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCopy}
                className="border border-white/15 shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.common.copied : t.common.copy}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Submission Form */}
        <div className="lg:col-span-7 rounded-xl bg-[#111E32] border border-white/10 p-6">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div className="rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 px-4 py-3 text-sm text-[#F87171]" role="alert">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="deposit-pkg" className="block text-sm font-medium text-slate-300 mb-1.5">
                {t.dashboard.deposit.packageLabel}
              </label>
              <select
                id="deposit-pkg"
                value={targetPackageId}
                onChange={(e) => setTargetPackageId(e.target.value as PackageTierId | '')}
                className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#1677FF] focus:outline-none"
              >
                <option value="">{t.dashboard.deposit.packageNone}</option>
                {state.packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} — {formatUsdt(pkg.priceUsdt, 0)} USDT ({pkg.durationDays}d · {pkg.dailyRatePercent}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="deposit-amount" className="block text-sm font-medium text-slate-300 mb-1.5">
                {t.dashboard.deposit.amountLabel}
              </label>
              <input
                id="deposit-amount"
                type="number"
                min="10"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#1677FF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="deposit-txhash" className="block text-sm font-medium text-slate-300 mb-1.5">
                {t.dashboard.deposit.txHashLabel}
              </label>
              <input
                id="deposit-txhash"
                type="text"
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                placeholder="e.g. 9f4c2a1b8e7d6c5a4f3e2d1c0b9a8f7e6d5c4b3a..."
                required
                className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#1677FF] focus:outline-none"
              />
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth>
              {t.dashboard.deposit.submitBtn}
            </Button>
          </form>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-white">{t.dashboard.deposit.historyTitle}</h3>
        <DataTable columns={columns} data={userDeposits} rowKey={(d) => d.id} theme="dark" />
      </div>
    </div>
  );
};
