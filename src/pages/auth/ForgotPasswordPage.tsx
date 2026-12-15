import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/Button';

export const ForgotPasswordPage: React.FC = () => {
  const { t, requestPasswordReset } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError(t.auth.errors.requiredEmail);
      return;
    }
    setLoading(true);
    try {
      const result = await requestPasswordReset(email);
      if (!result.ok) {
        setError(result.error || 'Unable to send the password reset email. Please try again.');
        return;
      }
      setSent(true);
    } catch (err) {
      console.error('[Hashnova] Password reset request crashed:', err);
      setError(err instanceof Error ? err.message : 'Unable to send the password reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-16 px-4">
      <div className="max-w-md mx-auto rounded-xl bg-white border border-slate-200 p-8 shadow-xs">
        <h1 className="text-2xl font-bold tracking-tight text-[#080F1D]">{t.auth.forgotTitle}</h1>
        <p className="mt-2 text-sm text-slate-600">{t.auth.forgotSubtitle}</p>
        {sent ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-sm text-emerald-800" role="status">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{t.auth.success.resetSent}</span>
            </div>
            <p className="text-sm text-slate-600">Check your inbox and spam folder. The reset link will return you to this site.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {error && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert">{error}</div>}
            <div>
              <label htmlFor="forgot-email" className="block text-sm font-medium text-slate-700 mb-1.5">{t.auth.emailLabel}</label>
              <input id="forgot-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none" />
            </div>
            <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
              {loading ? 'Sending…' : t.auth.sendResetBtn}
            </Button>
          </form>
        )}
        <p className="mt-6 text-center text-xs text-slate-600">
          <Link to="/login" className="font-semibold text-[#1677FF] hover:underline">{t.nav.login}</Link>
        </p>
      </div>
    </div>
  );
};
