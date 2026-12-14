import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/Button';

export const LoginPage: React.FC = () => {
  const { t, login, addToast } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedPackage = searchParams.get('package');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError(t.auth.errors.requiredEmail);
      return;
    }
    if (!password) {
      setError(t.auth.errors.passwordMin);
      return;
    }

    setSubmitting(true);
    let res: Awaited<ReturnType<typeof login>>;
    try {
      res = await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.errors.invalidCredentials);
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
    if (!res.ok || !res.user) {
      setError(res.error || t.auth.errors.invalidCredentials);
      return;
    }

    addToast({ type: 'success', title: `${t.dashboard.overview.welcome}, ${res.user.name}` });

    if (res.user.role === 'admin') {
      navigate('/admin');
    } else if (selectedPackage) {
      navigate(`/dashboard/deposit?package=${selectedPackage}`);
    } else {
      navigate('/dashboard');
    }
  };

  const handleDemoUserLogin = async () => {
    const res = await login('alex.mercer@hashnova.io', 'HashNova2026!');
    if (res.ok) {
      addToast({ type: 'success', title: `${t.dashboard.overview.welcome}, Alex Mercer` });
      navigate(selectedPackage ? `/dashboard/deposit?package=${selectedPackage}` : '/dashboard');
    }
  };

  return (
    <div className="py-14 lg:py-20 px-4">
      <div className="max-w-md mx-auto rounded-xl bg-white border border-slate-200 p-8 shadow-xs">
        <h1 className="text-2xl font-bold tracking-tight text-[#080F1D]">{t.auth.loginTitle}</h1>
        <p className="mt-2 text-sm text-slate-600">{t.auth.loginSubtitle}</p>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.auth.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
                placeholder="name@company.com"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">
                {t.auth.passwordLabel}
              </label>
              <Link to="/forgot-password" className="text-xs font-medium text-[#1677FF] hover:underline">
                {t.auth.forgotLink}
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 pl-10 pr-10 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-300 text-[#1677FF] focus:ring-[#1677FF]"
            />
            <span>{t.auth.rememberMe}</span>
          </label>

          <Button type="submit" variant="primary" size="lg" fullWidth>
            {t.auth.loginBtn}
          </Button>
        </form>

        <div className="mt-5 pt-5 border-t border-slate-200 space-y-3">
          <Button type="button" variant="outline" size="sm" fullWidth onClick={handleDemoUserLogin}>
            {t.auth.demoFillUser}
          </Button>
          <p className="text-center text-xs text-slate-600">
            {t.auth.noAccount}{' '}
            <Link to="/register" className="font-semibold text-[#1677FF] hover:underline">
              {t.nav.register}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
