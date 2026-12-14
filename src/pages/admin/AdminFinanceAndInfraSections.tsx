import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  AuditLogEntry,
  InfrastructureNode,
  MiningPackage,
  MiningPool,
  PlatformNotification,
  SupportTicket,
} from '../../types';
import { formatHashrate, formatUsdt } from '../../utils/roi';
import { DataTable, type ColumnDef } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { Button } from '../../components/Button';
import { StatisticsCard } from '../../components/StatisticsCard';
import { Modal } from '../../components/Modal';

export const AdminPackagesSection: React.FC = () => {
  const { state, t, adminUpdatePackage, addToast } = useApp();
  const [editing, setEditing] = useState<MiningPackage | null>(null);
  const [rate, setRate] = useState('');
  const [duration, setDuration] = useState('');

  const openEdit = (pkg: MiningPackage) => {
    setEditing(pkg);
    setRate(String(pkg.dailyRatePercent));
    setDuration(String(pkg.durationDays));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    adminUpdatePackage(editing.id, {
      dailyRatePercent: Number(rate) || editing.dailyRatePercent,
      durationDays: Number(duration) || editing.durationDays,
    });
    addToast({ type: 'success', title: `Updated ${editing.name} tier` });
    setEditing(null);
  };

  const cols: ColumnDef<MiningPackage>[] = [
    {
      key: 'name',
      header: t.nav.packages,
      render: (p) => <span className="font-semibold text-white">{p.name}</span>,
    },
    {
      key: 'price',
      header: t.packages.fields.principal,
      align: 'right',
      render: (p) => <span className="font-mono tabular-nums">{formatUsdt(p.priceUsdt, 0)} USDT</span>,
    },
    {
      key: 'hashrate',
      header: t.common.hashrate,
      align: 'right',
      render: (p) => <span className="font-mono tabular-nums">{formatHashrate(p.hashrateMhs)}</span>,
    },
    {
      key: 'duration',
      header: t.common.duration,
      align: 'right',
      render: (p) => <span className="font-mono tabular-nums">{p.durationDays} {t.common.days}</span>,
    },
    {
      key: 'roi',
      header: t.packages.fields.dailyRoi,
      align: 'right',
      render: (p) => <span className="font-mono text-[#20D6C5] tabular-nums">{p.dailyRatePercent.toFixed(2)}%</span>,
    },
    {
      key: 'actions',
      header: t.common.actions,
      align: 'right',
      render: (p) => (
        <Button size="sm" variant="secondary" onClick={() => openEdit(p)}>
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <DataTable columns={cols} data={state.packages} rowKey={(p) => p.id} theme="dark" />
      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit ${editing.name}` : ''}
        theme="dark"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="pkg-rate" className="block text-sm font-medium text-slate-300 mb-1.5">
              {t.packages.fields.dailyRoi} (%)
            </label>
            <input
              id="pkg-rate"
              type="number"
              step="0.05"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2 text-sm font-mono text-white"
            />
          </div>
          <div>
            <label htmlFor="pkg-dur" className="block text-sm font-medium text-slate-300 mb-1.5">
              {t.packages.fields.duration} ({t.common.days})
            </label>
            <input
              id="pkg-dur"
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2 text-sm font-mono text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setEditing(null)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary">
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const AdminInfrastructureSection: React.FC = () => {
  const { state, t } = useApp();
  const cols: ColumnDef<InfrastructureNode>[] = [
    { key: 'name', header: t.statistics.cols.facility, render: (n) => <span className="font-semibold text-white">{n.name}</span> },
    { key: 'region', header: t.statistics.cols.region, render: (n) => <span className="text-xs text-[#8292A8]">{n.region}</span> },
    { key: 'hashrate', header: t.common.hashrate, align: 'right', render: (n) => <span className="font-mono tabular-nums">{formatHashrate(n.totalHashrateMhs)}</span> },
    { key: 'workers', header: t.statistics.cols.workers, align: 'right', render: (n) => <span className="font-mono tabular-nums">{n.activeWorkers}/{n.totalWorkers}</span> },
    { key: 'power', header: 'Power', align: 'right', render: (n) => <span className="font-mono tabular-nums">{n.powerDrawKw} kW</span> },
    { key: 'status', header: t.common.statusLabel, render: (n) => <StatusBadge status={n.status} theme="dark" /> },
  ];
  return <DataTable columns={cols} data={state.infrastructure} rowKey={(n) => n.id} theme="dark" />;
};

export const AdminPoolsSection: React.FC = () => {
  const { state, t } = useApp();
  const cols: ColumnDef<MiningPool>[] = [
    { key: 'name', header: t.statistics.cols.pool, render: (p) => <div><p className="font-semibold text-white">{p.name}</p><p className="text-xs font-mono text-[#8292A8]">{p.endpoint}</p></div> },
    { key: 'protocol', header: t.statistics.cols.protocol, render: (p) => <span className="text-xs text-slate-300">{p.protocol}</span> },
    { key: 'share', header: t.statistics.cols.share, align: 'right', render: (p) => <span className="font-mono tabular-nums">{p.hashrateSharePercent}%</span> },
    { key: 'reject', header: t.statistics.cols.rejectRate, align: 'right', render: (p) => <span className="font-mono tabular-nums">{p.rejectRatePercent}%</span> },
    { key: 'status', header: t.common.statusLabel, render: (p) => <StatusBadge status={p.status} theme="dark" /> },
  ];
  return <DataTable columns={cols} data={state.pools} rowKey={(p) => p.id} theme="dark" />;
};

export const AdminFinanceSection: React.FC = () => {
  const { state } = useApp();
  const approvedDeposits = state.deposits.filter((d) => d.status === 'approved').reduce((s, d) => s + d.amountUsdt, 0);
  const completedWithdrawals = state.withdrawals.filter((w) => w.status === 'completed').reduce((s, w) => s + w.netAmountUsdt, 0);
  const activePrincipal = state.contracts.filter((c) => c.status === 'active').reduce((s, c) => s + c.principalUsdt, 0);
  const pendingOutflow = state.withdrawals.filter((w) => w.status === 'pending').reduce((s, w) => s + w.amountUsdt, 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatisticsCard theme="dark" label="Approved Deposits" value={`${formatUsdt(approvedDeposits, 2)} USDT`} icon={ShieldAlert} status="approved" />
      <StatisticsCard theme="dark" label="Completed Withdrawals" value={`${formatUsdt(completedWithdrawals, 2)} USDT`} icon={ShieldAlert} status="completed" />
      <StatisticsCard theme="dark" label="Active Contract Principal" value={`${formatUsdt(activePrincipal, 2)} USDT`} icon={ShieldAlert} status="active" />
      <StatisticsCard theme="dark" label="Pending Payout Queue" value={`${formatUsdt(pendingOutflow, 2)} USDT`} icon={ShieldAlert} status="pending" />
    </div>
  );
};

export const AdminTicketsSection: React.FC = () => {
  const { state, t, adminUpdateTicketStatus, addToast } = useApp();
  const [selected, setSelected] = useState<SupportTicket | null>(null);
  const [reply, setReply] = useState('');

  const handleResolve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    adminUpdateTicketStatus(selected.id, 'resolved', reply || 'Resolved by HASHNOVA Operations.');
    addToast({ type: 'success', title: `Ticket ${selected.id} resolved` });
    setSelected(null);
    setReply('');
  };

  const cols: ColumnDef<SupportTicket>[] = [
    { key: 'id', header: 'ID', render: (tk) => <span className="font-mono text-xs text-white">{tk.id}</span> },
    { key: 'email', header: t.auth.emailLabel, render: (tk) => <span className="text-xs text-[#8292A8]">{tk.email}</span> },
    { key: 'subject', header: t.support.subjectLabel, render: (tk) => <span className="text-sm font-medium text-white">{tk.subject}</span> },
    { key: 'status', header: t.common.statusLabel, render: (tk) => <StatusBadge status={tk.status} theme="dark" /> },
    {
      key: 'actions',
      header: t.common.actions,
      align: 'right',
      render: (tk) => (
        <Button size="sm" variant="secondary" onClick={() => { setSelected(tk); setReply(tk.adminReply || ''); }}>
          {t.common.viewDetails}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <DataTable columns={cols} data={state.tickets} rowKey={(tk) => tk.id} theme="dark" />
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.id} · ${selected.subject}` : ''}
        theme="dark"
      >
        {selected && (
          <form onSubmit={handleResolve} className="space-y-4">
            <p className="text-xs text-[#8292A8]">{selected.name} ({selected.email})</p>
            <div className="rounded-lg bg-[#080F1D] border border-white/10 p-3 text-sm text-slate-200">
              {selected.message}
            </div>
            <div>
              <label htmlFor="tkt-reply" className="block text-sm font-medium text-slate-300 mb-1.5">
                Admin Response
              </label>
              <textarea
                id="tkt-reply"
                rows={3}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelected(null)}>{t.common.close}</Button>
              <Button type="submit" variant="primary">{t.admin.actions.resolveTicket}</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export const AdminNotificationsSection: React.FC = () => {
  const { state, t, adminPublishNotification, addToast } = useApp();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<PlatformNotification['severity']>('info');

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    adminPublishNotification({ title, message, audience: 'all', severity });
    setTitle('');
    setMessage('');
    addToast({ type: 'success', title: 'Platform notification published' });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handlePublish} className="rounded-xl bg-[#111E32] border border-white/10 p-6 space-y-4">
        <h3 className="text-base font-semibold text-white">{t.admin.actions.publishNotification}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="sm:col-span-2 rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2 text-sm text-white"
          />
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value as PlatformNotification['severity'])}
            className="rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2 text-sm text-white"
          >
            <option value="info">Info</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
          </select>
        </div>
        <textarea
          rows={2}
          placeholder="Message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2 text-sm text-white"
        />
        <Button type="submit" variant="primary" size="sm">
          {t.admin.actions.publishNotification}
        </Button>
      </form>

      <div className="space-y-3">
        {state.notifications.map((n) => (
          <div key={n.id} className="rounded-xl bg-[#111E32] border border-white/10 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-white">{n.title}</p>
              <span className="text-xs font-mono text-[#8292A8]">{new Date(n.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="text-xs text-slate-300 mt-1">{n.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminAuditLogsSection: React.FC = () => {
  const { state, t } = useApp();
  const cols: ColumnDef<AuditLogEntry>[] = [
    { key: 'id', header: 'ID', render: (a) => <span className="font-mono text-xs text-white">{a.id}</span> },
    { key: 'action', header: 'Action', render: (a) => <span className="font-mono text-xs font-semibold text-[#20D6C5]">{a.action}</span> },
    { key: 'actor', header: 'Actor', render: (a) => <span className="text-xs text-[#8292A8]">{a.actorEmail}</span> },
    { key: 'details', header: 'Details', render: (a) => <span className="text-xs text-slate-200">{a.details}</span> },
    { key: 'date', header: t.common.date, render: (a) => <span className="text-xs font-mono text-[#8292A8]">{new Date(a.createdAt).toLocaleString()}</span> },
  ];
  return <DataTable columns={cols} data={state.auditLogs} rowKey={(a) => a.id} theme="dark" />;
};

export const AdminSettingsSection: React.FC = () => {
  const { state, t, adminToggleEmergencyPause, adminUpdateSettings, addToast } = useApp();
  const [minWdr, setMinWdr] = useState(String(state.settings.minWithdrawalUsdt));
  const [fee, setFee] = useState(String(state.settings.withdrawalFeeUsdt));
  const [wallet, setWallet] = useState(state.settings.depositAddressTrc20);
  const [refPct, setRefPct] = useState(String(state.settings.referralCommissionPercent));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    adminUpdateSettings({
      minWithdrawalUsdt: Number(minWdr) || 25,
      withdrawalFeeUsdt: Number(fee) || 1,
      depositAddressTrc20: wallet.trim() || state.settings.depositAddressTrc20,
      referralCommissionPercent: Number(refPct) || 5,
    });
    addToast({ type: 'success', title: t.admin.actions.saveSettings });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-xl bg-[#111E32] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-white">Emergency Operations Pause</h3>
          <p className="text-xs text-[#8292A8] mt-1">
            Immediately halt withdrawals and new contract activations platform-wide.
          </p>
        </div>
        <Button
          variant={state.settings.emergencyPause ? 'danger' : 'secondary'}
          onClick={() => {
            adminToggleEmergencyPause();
            addToast({
              type: state.settings.emergencyPause ? 'success' : 'warning',
              title: state.settings.emergencyPause ? 'Emergency Pause Disabled' : 'Emergency Pause Enabled',
            });
          }}
        >
          {state.settings.emergencyPause ? 'Disable Emergency Pause' : 'Enable Emergency Pause'}
        </Button>
      </div>

      <form onSubmit={handleSave} className="rounded-xl bg-[#111E32] border border-white/10 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-min" className="block text-xs font-medium text-slate-300 mb-1.5">
              Min Withdrawal (USDT)
            </label>
            <input
              id="set-min"
              type="number"
              value={minWdr}
              onChange={(e) => setMinWdr(e.target.value)}
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3 py-2 text-sm font-mono text-white"
            />
          </div>
          <div>
            <label htmlFor="set-fee" className="block text-xs font-medium text-slate-300 mb-1.5">
              Network Fee (USDT)
            </label>
            <input
              id="set-fee"
              type="number"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3 py-2 text-sm font-mono text-white"
            />
          </div>
          <div>
            <label htmlFor="set-ref" className="block text-xs font-medium text-slate-300 mb-1.5">
              Referral %
            </label>
            <input
              id="set-ref"
              type="number"
              value={refPct}
              onChange={(e) => setRefPct(e.target.value)}
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3 py-2 text-sm font-mono text-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="set-wallet" className="block text-xs font-medium text-slate-300 mb-1.5">
            Official Deposit Wallet (USDT TRC20)
          </label>
          <input
            id="set-wallet"
            type="text"
            value={wallet}
            onChange={(e) => setWallet(e.target.value)}
            className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3 py-2 text-sm font-mono text-white"
          />
        </div>

        <Button type="submit" variant="primary">
          {t.admin.actions.saveSettings}
        </Button>
      </form>
    </div>
  );
};
