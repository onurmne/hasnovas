import React, { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  ClipboardList,
  Cpu,
  DollarSign,
  LayoutDashboard,
  MessageSquare,
  Package,
  Search,
  Server,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  DepositRecord,
  MiningContract,
  UserAccount,
  WithdrawalRecord,
} from '../../types';
import { formatHashrate, formatUsdt } from '../../utils/roi';
import { Sidebar, type SidebarNavItem } from '../../components/Sidebar';
import { DashboardHeader } from '../../components/DashboardHeader';
import { StatisticsCard } from '../../components/StatisticsCard';
import { DataTable, type ColumnDef } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import {
  AdminAuditLogsSection,
  AdminFinanceSection,
  AdminInfrastructureSection,
  AdminNotificationsSection,
  AdminPackagesSection,
  AdminPoolsSection,
  AdminSettingsSection,
  AdminTicketsSection,
} from './AdminFinanceAndInfraSections';

type AdminSectionId =
  | 'overview'
  | 'users'
  | 'packages'
  | 'deposits'
  | 'withdrawals'
  | 'contracts'
  | 'infrastructure'
  | 'pools'
  | 'finance'
  | 'tickets'
  | 'notifications'
  | 'auditLogs'
  | 'settings';

export const AdminConsolePage: React.FC = () => {
  const {
    currentUser,
    state,
    t,
    logout,
    adminApproveDeposit,
    adminRejectDeposit,
    adminApproveWithdrawal,
    adminRejectWithdrawal,
    adminActivateContract,
    adminToggleContractPause,
    adminToggleUserStatus,
    adminToggleEmergencyPause,
    addToast,
  } = useApp();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [detailDeposit, setDetailDeposit] = useState<DepositRecord | null>(null);
  const [detailWithdrawal, setDetailWithdrawal] = useState<WithdrawalRecord | null>(null);
  const [detailUser, setDetailUser] = useState<UserAccount | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    variant: 'primary' | 'danger';
    onConfirm: () => void;
  } | null>(null);

  const pendingDepositsCount = state.deposits.filter((d) => d.status === 'pending').length;
  const pendingWithdrawalsCount = state.withdrawals.filter((w) => w.status === 'pending').length;
  const pendingContractsCount = state.contracts.filter((c) => c.status === 'pending').length;
  const openTicketsCount = state.tickets.filter((tk) => tk.status === 'open').length;

  const navItems: SidebarNavItem[] = useMemo(
    () => [
      { id: 'overview', label: t.admin.nav.overview, icon: LayoutDashboard },
      { id: 'users', label: t.admin.nav.users, icon: Users },
      { id: 'packages', label: t.admin.nav.packages, icon: Package },
      { id: 'deposits', label: t.admin.nav.deposits, icon: ArrowDownLeft, badgeCount: pendingDepositsCount },
      { id: 'withdrawals', label: t.admin.nav.withdrawals, icon: ArrowUpRight, badgeCount: pendingWithdrawalsCount },
      { id: 'contracts', label: t.admin.nav.contracts, icon: Cpu, badgeCount: pendingContractsCount },
      { id: 'infrastructure', label: t.admin.nav.infrastructure, icon: Server },
      { id: 'pools', label: t.admin.nav.pools, icon: Activity },
      { id: 'finance', label: t.admin.nav.finance, icon: DollarSign },
      { id: 'tickets', label: t.admin.nav.tickets, icon: MessageSquare, badgeCount: openTicketsCount },
      { id: 'notifications', label: t.admin.nav.notifications, icon: Bell },
      { id: 'auditLogs', label: t.admin.nav.auditLogs, icon: ClipboardList },
      { id: 'settings', label: t.admin.nav.settings, icon: Settings },
    ],
    [t, pendingDepositsCount, pendingWithdrawalsCount, pendingContractsCount, openTicketsCount]
  );

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSelectSection = (item: SidebarNavItem) => {
    setActiveSection(item.id as AdminSectionId);
    setSearch('');
    setStatusFilter('all');
  };

  const activeLabel = navItems.find((n) => n.id === activeSection)?.label || t.admin.title;

  const q = search.trim().toLowerCase();

  const filteredUsers = state.users.filter((u) => {
    if (statusFilter !== 'all' && u.status !== statusFilter) return false;
    if (q) return u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q);
    return true;
  });

  const filteredDeposits = state.deposits.filter((d) => {
    if (statusFilter !== 'all' && d.status !== statusFilter) return false;
    if (q) return d.userEmail.toLowerCase().includes(q) || d.txHash.toLowerCase().includes(q) || d.id.toLowerCase().includes(q);
    return true;
  });

  const filteredWithdrawals = state.withdrawals.filter((w) => {
    if (statusFilter !== 'all' && w.status !== statusFilter) return false;
    if (q) return w.userEmail.toLowerCase().includes(q) || w.destinationAddress.toLowerCase().includes(q) || w.id.toLowerCase().includes(q);
    return true;
  });

  const filteredContracts = state.contracts.filter((c) => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    if (q) return c.userEmail.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.packageName.toLowerCase().includes(q);
    return true;
  });

  const depositCols: ColumnDef<DepositRecord>[] = [
    { key: 'id', header: 'ID', render: (d) => <span className="font-mono text-xs text-white">{d.id}</span> },
    { key: 'email', header: t.auth.emailLabel, render: (d) => <span className="text-xs text-slate-300">{d.userEmail}</span> },
    { key: 'amount', header: t.common.amount, align: 'right', render: (d) => <span className="font-mono font-semibold text-white tabular-nums">{formatUsdt(d.amountUsdt, 2)} USDT</span> },
    { key: 'pkg', header: t.nav.packages, render: (d) => <span className="text-xs font-mono text-[#20D6C5] uppercase">{d.targetPackageId || 'Balance'}</span> },
    { key: 'status', header: t.common.statusLabel, render: (d) => <StatusBadge status={d.status} theme="dark" /> },
    {
      key: 'actions',
      header: t.common.actions,
      align: 'right',
      render: (d) => (
        <div className="flex items-center justify-end gap-2">
          <Button size="sm" variant="secondary" onClick={() => setDetailDeposit(d)}>
            {t.common.viewDetails}
          </Button>
          {d.status === 'pending' && (
            <>
              <Button
                size="sm"
                variant="primary"
                onClick={() =>
                  setConfirmAction({
                    title: `${t.admin.actions.approve} ${d.id}`,
                    message: d.targetPackageId
                      ? `Approve ${formatUsdt(d.amountUsdt, 2)} USDT and activate ${d.targetPackageId.toUpperCase()} contract for ${d.userEmail}?`
                      : `Approve ${formatUsdt(d.amountUsdt, 2)} USDT to Available Balance for ${d.userEmail}?`,
                    variant: 'primary',
                    onConfirm: () => {
                      adminApproveDeposit(d.id, Boolean(d.targetPackageId));
                      addToast({ type: 'success', title: `Deposit ${d.id} approved` });
                    },
                  })
                }
              >
                {d.targetPackageId ? t.admin.actions.approveActivate : t.admin.actions.approve}
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() =>
                  setConfirmAction({
                    title: `${t.admin.actions.reject} ${d.id}`,
                    message: `Reject deposit ${d.id} from ${d.userEmail}?`,
                    variant: 'danger',
                    onConfirm: () => {
                      adminRejectDeposit(d.id, 'Rejected by admin review');
                      addToast({ type: 'warning', title: `Deposit ${d.id} rejected` });
                    },
                  })
                }
              >
                {t.admin.actions.reject}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const withdrawalCols: ColumnDef<WithdrawalRecord>[] = [
    { key: 'id', header: 'ID', render: (w) => <span className="font-mono text-xs text-white">{w.id}</span> },
    { key: 'email', header: t.auth.emailLabel, render: (w) => <span className="text-xs text-slate-300">{w.userEmail}</span> },
    { key: 'net', header: t.dashboard.withdraw.netLabel, align: 'right', render: (w) => <span className="font-mono font-semibold text-white tabular-nums">{formatUsdt(w.netAmountUsdt, 2)} USDT</span> },
    { key: 'dest', header: 'TRC20', render: (w) => <span className="font-mono text-xs text-[#8292A8]">{w.destinationAddress.slice(0, 10)}...{w.destinationAddress.slice(-5)}</span> },
    { key: 'status', header: t.common.statusLabel, render: (w) => <StatusBadge status={w.status} theme="dark" /> },
    {
      key: 'actions',
      header: t.common.actions,
      align: 'right',
      render: (w) => (
        <div className="flex items-center justify-end gap-2">
          <Button size="sm" variant="secondary" onClick={() => setDetailWithdrawal(w)}>
            {t.common.viewDetails}
          </Button>
          {w.status === 'pending' && (
            <>
              <Button
                size="sm"
                variant="turquoise"
                onClick={() =>
                  setConfirmAction({
                    title: `${t.admin.actions.approve} ${w.id}`,
                    message: `Confirm TRC20 disbursement of ${formatUsdt(w.netAmountUsdt, 2)} USDT to ${w.destinationAddress}?`,
                    variant: 'primary',
                    onConfirm: () => {
                      const txHash = window.prompt('Enter the confirmed TRC20 transaction hash:');
                      if (!txHash) return;
                      void adminApproveWithdrawal(w.id, txHash);
                    },
                  })
                }
              >
                {t.admin.actions.approve}
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() =>
                  setConfirmAction({
                    title: `${t.admin.actions.reject} ${w.id}`,
                    message: `Reject withdrawal ${w.id} and refund ${formatUsdt(w.amountUsdt, 2)} USDT back to ${w.userEmail}?`,
                    variant: 'danger',
                    onConfirm: () => {
                      adminRejectWithdrawal(w.id, 'Rejected & refunded');
                      addToast({ type: 'warning', title: `Withdrawal ${w.id} rejected & refunded` });
                    },
                  })
                }
              >
                {t.admin.actions.reject}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const contractCols: ColumnDef<MiningContract>[] = [
    { key: 'id', header: 'ID', render: (c) => <span className="font-mono text-xs text-white">{c.id}</span> },
    { key: 'email', header: t.auth.emailLabel, render: (c) => <span className="text-xs text-slate-300">{c.userEmail}</span> },
    { key: 'pkg', header: t.nav.packages, render: (c) => <span className="text-sm font-medium text-white">{c.packageName} · {formatHashrate(c.hashrateMhs)}</span> },
    { key: 'principal', header: t.packages.fields.principal, align: 'right', render: (c) => <span className="font-mono tabular-nums">{formatUsdt(c.principalUsdt, 2)} USDT</span> },
    { key: 'status', header: t.common.statusLabel, render: (c) => <StatusBadge status={c.status} theme="dark" /> },
    {
      key: 'actions',
      header: t.common.actions,
      align: 'right',
      render: (c) => (
        <div className="flex items-center justify-end gap-2">
          {c.status === 'pending' && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                adminActivateContract(c.id);
                addToast({ type: 'success', title: `Contract ${c.id} activated` });
              }}
            >
              {t.admin.actions.activate}
            </Button>
          )}
          {(c.status === 'active' || c.status === 'paused') && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                adminToggleContractPause(c.id);
                addToast({ type: 'info', title: `Updated contract ${c.id}` });
              }}
            >
              {c.status === 'active' ? t.admin.actions.pauseContract : t.admin.actions.resumeContract}
            </Button>
          )}
        </div>
      ),
    },
  ];

  const userCols: ColumnDef<UserAccount>[] = [
    { key: 'name', header: t.auth.fullNameLabel, render: (u) => <div><p className="text-sm font-semibold text-white">{u.name}</p><p className="text-xs text-[#8292A8]">{u.email}</p></div> },
    { key: 'role', header: 'Role', render: (u) => <span className="text-xs font-mono uppercase text-[#20D6C5]">{u.role}</span> },
    { key: 'avail', header: t.dashboard.balances.available, align: 'right', render: (u) => <span className="font-mono tabular-nums">{formatUsdt(u.availableBalance, 2)} USDT</span> },
    { key: 'contract', header: t.dashboard.balances.contract, align: 'right', render: (u) => <span className="font-mono tabular-nums">{formatUsdt(u.contractBalance, 2)} USDT</span> },
    { key: 'status', header: t.common.statusLabel, render: (u) => <StatusBadge status={u.status} theme="dark" /> },
    {
      key: 'actions',
      header: t.common.actions,
      align: 'right',
      render: (u) => (
        <div className="flex items-center justify-end gap-2">
          <Button size="sm" variant="secondary" onClick={() => setDetailUser(u)}>
            {t.common.viewDetails}
          </Button>
          {u.role !== 'admin' && (
            <Button
              size="sm"
              variant={u.status === 'active' ? 'danger' : 'primary'}
              onClick={() => {
                adminToggleUserStatus(u.id);
                addToast({ type: 'info', title: `Updated ${u.email}` });
              }}
            >
              {u.status === 'active' ? t.admin.actions.suspendUser : t.admin.actions.unsuspendUser}
            </Button>
          )}
        </div>
      ),
    },
  ];

  const showFilterBar = ['users', 'deposits', 'withdrawals', 'contracts'].includes(activeSection);

  return (
    <div className="min-h-screen flex bg-[#080F1D] text-white">
      <Sidebar
        items={navItems}
        activeId={activeSection}
        onSelect={handleSelectSection}
        onLogout={() => {
          logout();
          navigate('/login');
        }}
        logoutLabel={t.nav.logout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        sectionLabel={t.admin.title}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader
          title={`${t.admin.title} · ${activeLabel}`}
          subtitle={t.admin.subtitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
          rightSlot={
            <Button
              variant={state.settings.emergencyPause ? 'danger' : 'secondary'}
              size="sm"
              onClick={() =>
                setConfirmAction({
                  title: t.admin.actions.toggleEmergency,
                  message: state.settings.emergencyPause
                    ? 'Resume normal withdrawals and contract activations?'
                    : 'Activate Emergency Pause to halt withdrawals and activations?',
                  variant: state.settings.emergencyPause ? 'primary' : 'danger',
                  onConfirm: () => {
                    adminToggleEmergencyPause();
                    addToast({
                      type: state.settings.emergencyPause ? 'success' : 'warning',
                      title: 'Updated Emergency Pause status',
                    });
                  },
                })
              }
              className="border border-white/15"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {state.settings.emergencyPause ? 'Paused' : 'Emergency Pause'}
              </span>
            </Button>
          }
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {showFilterBar && (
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
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label={t.common.filterByStatus}
                  className="rounded-lg bg-[#111E32] border border-white/10 px-3.5 py-2 text-sm text-white focus:border-[#1677FF] focus:outline-none"
                >
                  <option value="all">{t.common.all}</option>
                  <option value="pending">{t.statusLabels.pending}</option>
                  <option value="active">{t.statusLabels.active}</option>
                  <option value="approved">{t.statusLabels.approved}</option>
                  <option value="completed">{t.statusLabels.completed}</option>
                  <option value="rejected">{t.statusLabels.rejected}</option>
                  <option value="suspended">{t.statusLabels.suspended}</option>
                </select>
              </div>
            )}

            {activeSection === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatisticsCard theme="dark" label={t.admin.nav.users} value={`${state.users.length}`} icon={Users} status="active" />
                  <StatisticsCard theme="dark" label="Pending Deposits" value={`${pendingDepositsCount}`} icon={ArrowDownLeft} status={pendingDepositsCount > 0 ? 'pending' : 'operational'} />
                  <StatisticsCard theme="dark" label="Pending Withdrawals" value={`${pendingWithdrawalsCount}`} icon={ArrowUpRight} status={pendingWithdrawalsCount > 0 ? 'pending' : 'operational'} />
                  <StatisticsCard theme="dark" label="Active Contracts" value={`${state.contracts.filter((c) => c.status === 'active').length}`} icon={Cpu} status="active" />
                </div>

                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-white">Pending Deposits Queue</h2>
                  <DataTable columns={depositCols} data={state.deposits.filter((d) => d.status === 'pending')} rowKey={(d) => d.id} theme="dark" />
                </div>

                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-white">Pending Withdrawals Queue</h2>
                  <DataTable columns={withdrawalCols} data={state.withdrawals.filter((w) => w.status === 'pending')} rowKey={(w) => w.id} theme="dark" />
                </div>
              </div>
            )}

            {activeSection === 'users' && <DataTable columns={userCols} data={filteredUsers} rowKey={(u) => u.id} theme="dark" />}
            {activeSection === 'packages' && <AdminPackagesSection />}
            {activeSection === 'deposits' && <DataTable columns={depositCols} data={filteredDeposits} rowKey={(d) => d.id} theme="dark" />}
            {activeSection === 'withdrawals' && <DataTable columns={withdrawalCols} data={filteredWithdrawals} rowKey={(w) => w.id} theme="dark" />}
            {activeSection === 'contracts' && <DataTable columns={contractCols} data={filteredContracts} rowKey={(c) => c.id} theme="dark" />}
            {activeSection === 'infrastructure' && <AdminInfrastructureSection />}
            {activeSection === 'pools' && <AdminPoolsSection />}
            {activeSection === 'finance' && <AdminFinanceSection />}
            {activeSection === 'tickets' && <AdminTicketsSection />}
            {activeSection === 'notifications' && <AdminNotificationsSection />}
            {activeSection === 'auditLogs' && <AdminAuditLogsSection />}
            {activeSection === 'settings' && <AdminSettingsSection />}
          </div>
        </main>
      </div>

      {/* Deposit Detail Modal */}
      <Modal
        isOpen={Boolean(detailDeposit)}
        onClose={() => setDetailDeposit(null)}
        title={detailDeposit ? `Deposit ${detailDeposit.id}` : ''}
        theme="dark"
      >
        {detailDeposit && (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-[#8292A8]">User</dt><dd>{detailDeposit.userEmail}</dd></div>
            <div className="flex justify-between"><dt className="text-[#8292A8]">Amount</dt><dd className="font-mono">{formatUsdt(detailDeposit.amountUsdt, 2)} USDT</dd></div>
            <div><dt className="text-[#8292A8] mb-1">TxHash (TRC20)</dt><dd className="font-mono text-xs break-all bg-[#080F1D] p-2.5 rounded-lg">{detailDeposit.txHash}</dd></div>
            <div className="flex justify-between"><dt className="text-[#8292A8]">Status</dt><dd><StatusBadge status={detailDeposit.status} theme="dark" /></dd></div>
          </dl>
        )}
      </Modal>

      {/* Withdrawal Detail Modal */}
      <Modal
        isOpen={Boolean(detailWithdrawal)}
        onClose={() => setDetailWithdrawal(null)}
        title={detailWithdrawal ? `Withdrawal ${detailWithdrawal.id}` : ''}
        theme="dark"
      >
        {detailWithdrawal && (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-[#8292A8]">User</dt><dd>{detailWithdrawal.userEmail}</dd></div>
            <div className="flex justify-between"><dt className="text-[#8292A8]">Gross / Net</dt><dd className="font-mono">{formatUsdt(detailWithdrawal.amountUsdt, 2)} / {formatUsdt(detailWithdrawal.netAmountUsdt, 2)} USDT</dd></div>
            <div><dt className="text-[#8292A8] mb-1">Destination TRC20</dt><dd className="font-mono text-xs break-all bg-[#080F1D] p-2.5 rounded-lg">{detailWithdrawal.destinationAddress}</dd></div>
            <div className="flex justify-between"><dt className="text-[#8292A8]">Status</dt><dd><StatusBadge status={detailWithdrawal.status} theme="dark" /></dd></div>
          </dl>
        )}
      </Modal>

      {/* User Detail Modal */}
      <Modal
        isOpen={Boolean(detailUser)}
        onClose={() => setDetailUser(null)}
        title={detailUser ? detailUser.name : ''}
        theme="dark"
      >
        {detailUser && (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-[#8292A8]">Email</dt><dd>{detailUser.email}</dd></div>
            <div className="flex justify-between"><dt className="text-[#8292A8]">Available Balance</dt><dd className="font-mono">{formatUsdt(detailUser.availableBalance, 2)} USDT</dd></div>
            <div className="flex justify-between"><dt className="text-[#8292A8]">Contract Balance</dt><dd className="font-mono">{formatUsdt(detailUser.contractBalance, 2)} USDT</dd></div>
            <div className="flex justify-between"><dt className="text-[#8292A8]">Realized Rewards</dt><dd className="font-mono">{formatUsdt(detailUser.realizedRewards, 2)} USDT</dd></div>
            <div className="flex justify-between"><dt className="text-[#8292A8]">Referral Code</dt><dd className="font-mono text-[#20D6C5]">{detailUser.referralCode}</dd></div>
          </dl>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => confirmAction?.onConfirm()}
        title={confirmAction?.title || ''}
        message={confirmAction?.message || ''}
        variant={confirmAction?.variant || 'primary'}
        confirmLabel={t.common.confirm}
        cancelLabel={t.common.cancel}
        theme="dark"
      />
    </div>
  );
};
