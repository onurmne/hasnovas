import React, { useMemo, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Cpu,
  History,
  LayoutDashboard,
  Lock,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Sidebar, type SidebarNavItem } from '../components/Sidebar';
import { DashboardHeader } from '../components/DashboardHeader';

export const DashboardLayout: React.FC = () => {
  const { currentUser, t, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems: SidebarNavItem[] = useMemo(
    () => [
      { id: 'overview', label: t.dashboard.nav.overview, icon: LayoutDashboard, to: '/dashboard' },
      { id: 'contracts', label: t.dashboard.nav.contracts, icon: Cpu, to: '/dashboard/contracts' },
      { id: 'mining', label: t.dashboard.nav.mining, icon: Activity, to: '/dashboard/mining' },
      { id: 'earnings', label: t.dashboard.nav.earnings, icon: TrendingUp, to: '/dashboard/earnings' },
      { id: 'deposit', label: t.dashboard.nav.deposit, icon: ArrowDownLeft, to: '/dashboard/deposit' },
      { id: 'withdraw', label: t.dashboard.nav.withdraw, icon: ArrowUpRight, to: '/dashboard/withdraw' },
      { id: 'transactions', label: t.dashboard.nav.transactions, icon: History, to: '/dashboard/transactions' },
      { id: 'referrals', label: t.dashboard.nav.referrals, icon: Users, to: '/dashboard/referrals' },
      { id: 'profile', label: t.dashboard.nav.profile, icon: User, to: '/dashboard/profile' },
      { id: 'security', label: t.dashboard.nav.security, icon: Lock, to: '/dashboard/security' },
    ],
    [t]
  );

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const activeItem =
    navItems.find((item) => item.to === location.pathname) || navItems[0];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#080F1D] text-white">
      <Sidebar
        items={navItems}
        activeId={activeItem.id}
        onSelect={(item) => item.to && navigate(item.to)}
        onLogout={handleLogout}
        logoutLabel={t.nav.logout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        sectionLabel={t.dashboard.title}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader
          title={activeItem.label}
          subtitle={`${t.dashboard.overview.welcome}, ${currentUser.name}`}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
