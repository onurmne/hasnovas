import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/Button';

export const RegisterPage: React.FC = () => {
  const { t, register, addToast } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedPackage = searchParams.get('package');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState(searchParams.get('ref') || '');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (name.trim().length < 2) {
      setError(t.auth.errors.requiredName);
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.auth.errors.requiredEmail);
      return;
    }
    if (password.length < 8) {
      setError(t.auth.errors.passwordMin);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.auth.errors.passwordMismatch);
      return;
    }
    if (!acceptTerms) {
      setError(t.auth.errors.termsRequired);
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({ name, email, password, referralCode });
      if (!res.ok) {
        setError(res.error || t.auth.errors.emailExists);
        return;
      }

      addToast({ type: 'success', title: t.auth.registerTitle });
      navigate(selectedPackage ? `/verify-email?package=${selectedPackage}` : '/verify-email');
    } catch (err) {
      setError(err instanceof Error ? err.message : t.auth.errors.emailExists);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-12 lg:py-16 px-4">
      <div className="max-w-md mx-auto rounded-xl bg-white border border-slate-200 p-8 shadow-xs">
        <h1 className="text-2xl font-bold tracking-tight text-[#080F1D]">{t.auth.registerTitle}</h1>
        <p className="mt-2 text-sm text-slate-600">{t.auth.registerSubtitle}</p>

        {error && (
          <div className="mt-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.auth.fullNameLabel}
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.auth.emailLabel}
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.auth.passwordLabel}
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 pr-10 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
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

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.auth.confirmPasswordLabel}
            </label>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-ref" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t.auth.referralLabel}
            </label>
            <input
              id="reg-ref"
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-[#1677FF] focus:outline-none"
              placeholder="HN-XXXXX"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#1677FF] focus:ring-[#1677FF]"
            />
            <span>
              {t.auth.acceptTerms}{' '}
              <Link to="/terms" className="text-[#1677FF] underline">
                {t.footer.links.terms}
              </Link>
            </span>
          </label>

          <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
            {t.auth.registerBtn}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-600">
          {t.auth.hasAccount}{' '}
          <Link to="/login" className="font-semibold text-[#1677FF] hover:underline">
            {t.nav.login}
          </Link>
        </p>
      </div>
    </div>
  );
};
