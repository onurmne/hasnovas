import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/Button';
import { StatusBadge } from '../../components/StatusBadge';

export const DashboardProfilePage: React.FC = () => {
  const { currentUser, t, updateProfile, addToast } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [country, setCountry] = useState(currentUser?.country || '');
  const [trc20Address, setTrc20Address] = useState(currentUser?.trc20PayoutAddress || '');

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, country, trc20PayoutAddress: trc20Address });
    addToast({ type: 'success', title: t.dashboard.profile.saveSuccess });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">{t.dashboard.profile.title}</h2>
        <p className="text-sm text-[#8292A8] mt-1">{t.dashboard.profile.subtitle}</p>
      </div>

      <div className="rounded-xl bg-[#111E32] border border-white/10 p-6 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <p className="text-sm font-semibold text-white">{currentUser.email}</p>
            <p className="text-xs text-[#8292A8] mt-0.5 font-mono">{currentUser.id}</p>
          </div>
          <StatusBadge status={currentUser.status} theme="dark" />
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-medium text-slate-300 mb-1.5">
              {t.auth.fullNameLabel}
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-country" className="block text-sm font-medium text-slate-300 mb-1.5">
              Country / Jurisdiction
            </label>
            <input
              id="prof-country"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-trc20" className="block text-sm font-medium text-slate-300 mb-1.5">
              Default {t.dashboard.withdraw.addressLabel}
            </label>
            <input
              id="prof-trc20"
              type="text"
              value={trc20Address}
              onChange={(e) => setTrc20Address(e.target.value)}
              placeholder="T..."
              className="w-full rounded-lg bg-[#080F1D] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary">
            {t.common.save}
          </Button>
        </form>
      </div>
    </div>
  );
};
