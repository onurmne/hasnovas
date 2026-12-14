import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/Button';

export const ResetPasswordPage: React.FC = () => {
  const { t, resetUserPassword } = useApp();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError(t.auth.errors.requiredEmail);
      return;
    }
    if (password.length < 8) {
      setError(t.auth.errors.passwordMin);
      return;
    }
    if (password !== confirm) {
      setError(t.auth.errors.passwordMismatch);
      return;
    }
    resetUserPassword(email, password);
    setDone(true);
  };

  return (
    <div className="py-16 px-4">
      <div className="max-w-md mx-auto rounded-xl bg-white border border-slate-200 p-8 shadow-xs">
        <h1 className="text-2xl font-bold tracking-tight text-[#080F1D]">{t.auth.resetTitle}</h1>
        <p className="mt-2 text-sm text-slate-600">{t.auth.resetSubtitle}</p>

        {done ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-sm text-emerald-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{t.auth.success.passwordUpdated}</span>
            </div>
            <Link to="/login">
              <Button variant="primary" fullWidth>
                {t.nav.login}
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.auth.emailLabel}
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="reset-pass" className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.auth.passwordLabel}
              </label>
              <input
                id="reset-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="reset-confirm" className="block text-sm font-medium text-slate-700 mb-1.5">
                {t.auth.confirmPasswordLabel}
              </label>
              <input
                id="reset-confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" fullWidth>
              {t.auth.updatePasswordBtn}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
