import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';

export const StatusPage: React.FC = () => {
  const { t, state } = useApp();

  const allOperational =
    !state.settings.emergencyPause &&
    state.serviceStatuses.every((s) => s.status === 'operational');

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080F1D]">
            {t.status.heading}
          </h1>
          <p className="mt-3 text-base text-slate-600">{t.status.subheading}</p>
        </div>

        <div
          className={`rounded-xl border p-5 flex items-center gap-3 ${
            allOperational
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {allOperational ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
          )}
          <span className="text-sm font-semibold">
            {state.settings.emergencyPause ? t.status.pausedNotice : t.status.allOperational}
          </span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 divide-y divide-slate-100">
          {state.serviceStatuses.map((svc) => {
            const serviceName =
              svc.id === 'website'
                ? t.status.services.website
                : svc.id === 'auth'
                ? t.status.services.auth
                : svc.id === 'payments'
                ? t.status.services.payments
                : svc.id === 'provider'
                ? t.status.services.provider
                : t.status.services.pool;

            return (
              <div
                key={svc.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h2 className="text-base font-semibold text-[#080F1D]">{serviceName}</h2>
                  <p className="mt-1 text-xs font-mono tabular-nums text-slate-500">
                    {t.status.uptimeLabel}: {svc.uptimePercent.toFixed(2)}% · {t.status.latencyLabel}:{' '}
                    {svc.latencyMs} ms
                  </p>
                </div>
                <StatusBadge status={svc.status} />
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-bold text-[#080F1D]">
            {t.admin.nav.notifications}
          </h2>
          {state.notifications
            .filter((n) => n.active)
            .map((note) => (
              <div key={note.id} className="rounded-xl bg-white border border-slate-200 p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#080F1D]">{note.title}</h3>
                  <span className="text-xs font-mono text-slate-500">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{note.message}</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
