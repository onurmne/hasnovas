import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, MailCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/Button';

export const VerifyEmailPage: React.FC = () => {
  const { t, currentUser, verifyEmail, addToast } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedPackage = searchParams.get('package');

  const [code, setCode] = useState('482910');
  const [verified, setVerified] = useState(Boolean(currentUser?.emailVerified));

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 4) return;
    verifyEmail(currentUser?.email);
    setVerified(true);
    addToast({ type: 'success', title: t.auth.success.verified });
  };

  return (
    <div className="py-16 px-4">
      <div className="max-w-md mx-auto rounded-xl bg-white border border-slate-200 p-8 shadow-xs text-center">
        <div className="mx-auto w-12 h-12 rounded-xl bg-[#1677FF]/10 text-[#1677FF] flex items-center justify-center mb-4">
          <MailCheck className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[#080F1D]">{t.auth.verifyTitle}</h1>
        <p className="mt-2 text-sm text-slate-600">{t.auth.verifySubtitle}</p>

        {verified ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-center gap-2 text-sm text-emerald-800" role="status">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>{t.auth.success.verified}</span>
            </div>
            <Button
              variant="primary"
              fullWidth
              size="lg"
              onClick={() =>
                navigate(
                  currentUser
                    ? selectedPackage
                      ? `/dashboard/deposit?package=${selectedPackage}`
                      : '/dashboard'
                    : '/login'
                )
              }
            >
              {currentUser ? t.nav.dashboard : t.nav.login}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleVerify} className="mt-6 space-y-4 text-left">
            <div>
              <label htmlFor="verify-code" className="block text-sm font-medium text-slate-700 mb-1.5">
                Verification Code
              </label>
              <input
                id="verify-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-center font-mono text-lg tracking-widest focus:border-[#1677FF] focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" fullWidth>
              {t.auth.verifyBtn}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
