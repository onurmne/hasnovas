import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/Button';

export const DashboardSecurityPage: React.FC = () => {
  const { currentUser, t, toggleTwoFactor, changePassword, addToast } = useApp();
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [error, setError] = useState('');

  if (!currentUser) return null;

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPw !== confirmPw) {
      setError(t.auth.errors.passwordMismatch);
      return;
    }
    const res = await changePassword(currentPw, newPw);
    if (!res.ok) {
      setError(res.error || 'Error');
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    addToast({ type: 'success', title: t.dashboard.security.passwordUpdated });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">{t.dashboard.security.title}</h2>
        <p className="text-sm text-[#8292A8] mt-1">{t.dashboard.security.subtitle}</p>
      </div>

      <div className="rounded-xl bg-[#111E32] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#1677FF]/15 text-[#20D6C5] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">{t.dashboard.security.twoFactorTitle}</h3>
            <p className="text-xs text-[#8292A8] mt-1">{t.dashboard.security.twoFactorDesc}</p>
          </div>
        </div>
        <Button
          variant={currentUser.twoFactorEnabled ? 'secondary' : 'primary'}
          size="sm"
          onClick={() => {
            toggleTwoFactor();
            addToast({
              type: 'info',
              title: currentUser.twoFactorEnabled ? '2FA Disabled' : '2FA Enabled',
            });
          }}
        >
          {currentUser.twoFactorEnabled
            ? t.dashboard.security.disable2fa
            : t.dashboard.security.enable2fa}
        </Button>
      </div>

      <div className="rounded-xl bg-[#111E32] border border-white/10 p-6">
        <h3 className="text-base font-semibold text-white mb-4">
          {t.dashboard.security.passwordSection}
        </h3>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 px-4 py-3 text-sm text-[#F87171]" role="alert">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="sec-cur" className="block text-sm font-medium text-slate-300 mb-1.5">
              {t.dashboard.security.currentPassword}
            </label>
            <input
              id="sec-cur"
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              required
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#1677FF] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sec-new" className="block text-sm font-medium text-slate-300 mb-1.5">
              {t.dashboard.security.newPassword}
            </label>
            <input
              id="sec-new"
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              required
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#1677FF] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="sec-conf" className="block text-sm font-medium text-slate-300 mb-1.5">
              {t.dashboard.security.confirmNewPassword}
            </label>
            <input
              id="sec-conf"
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              required
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#1677FF] focus:outline-none"
            />
          </div>
          <Button type="submit" variant="primary">
            {t.auth.updatePasswordBtn}
          </Button>
        </form>
      </div>
    </div>
  );
};
