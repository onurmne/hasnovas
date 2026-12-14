import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Button } from './Button';

export const Header: React.FC = () => {
  const { t, currentUser, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/how-it-works', label: t.nav.howItWorks },
    { to: '/packages', label: t.nav.packages },
    { to: '/statistics', label: t.nav.statistics },
    { to: '/faq', label: t.nav.faq },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#080F1D]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1677FF] rounded-lg">
          <Logo variant="full" theme="light" size="md" />
        </Link>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#20D6C5]'
                    : 'text-slate-300 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <LanguageSwitcher theme="dark" compact />
          {currentUser ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(currentUser.role === 'admin' ? '/admin' : '/dashboard')}
                className="border border-white/15"
              >
                {currentUser.role === 'admin' ? t.nav.admin : t.nav.dashboard}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-300 hover:text-white hover:bg-white/10">
                {t.nav.logout}
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 text-sm font-medium text-slate-200 hover:text-white whitespace-nowrap shrink-0 transition-colors"
              >
                {t.nav.login}
              </Link>
              <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                {t.nav.register}
              </Button>
            </>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <LanguageSwitcher theme="dark" compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#080F1D] border-t border-white/10 px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#111E32] text-[#20D6C5]'
                      : 'text-slate-300 hover:bg-[#111E32] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            {currentUser ? (
              <>
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    setMobileOpen(false);
                    navigate(currentUser.role === 'admin' ? '/admin' : '/dashboard');
                  }}
                >
                  {currentUser.role === 'admin' ? t.nav.admin : t.nav.dashboard}
                </Button>
                <Button variant="secondary" fullWidth onClick={handleLogout}>
                  {t.nav.logout}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => {
                    setMobileOpen(false);
                    navigate('/login');
                  }}
                >
                  {t.nav.login}
                </Button>
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => {
                    setMobileOpen(false);
                    navigate('/register');
                  }}
                >
                  {t.nav.register}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
