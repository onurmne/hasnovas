import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  PauseCircle,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export type KnownStatus =
  | 'active'
  | 'pending'
  | 'approved'
  | 'completed'
  | 'rejected'
  | 'paused'
  | 'cancelled'
  | 'suspended'
  | 'pending_verification'
  | 'operational'
  | 'degraded'
  | 'maintenance'
  | 'connected'
  | 'standby'
  | 'open'
  | 'in_progress'
  | 'resolved'
  | 'closed';

interface StatusBadgeProps {
  status: string;
  theme?: 'light' | 'dark';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, theme = 'light' }) => {
  const { t } = useApp();
  const normalized = status as KnownStatus;
  const label =
    (t.statusLabels as Record<string, string>)[normalized] || status;

  const isSuccess = ['active', 'approved', 'completed', 'operational', 'connected', 'resolved'].includes(normalized);
  const isWarning = ['pending', 'pending_verification', 'degraded', 'standby', 'open', 'in_progress', 'paused'].includes(normalized);
  const isDanger = ['rejected', 'cancelled', 'suspended'].includes(normalized);
  const isMaintenance = ['maintenance', 'closed'].includes(normalized);

  let style = '';
  let Icon = CheckCircle2;

  if (isSuccess) {
    style =
      theme === 'dark'
        ? 'bg-[#22C55E]/15 text-[#4ADE80] border-[#22C55E]/30'
        : 'bg-emerald-50 text-emerald-700 border-emerald-200';
    Icon = CheckCircle2;
  } else if (isWarning) {
    style =
      theme === 'dark'
        ? 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/30'
        : 'bg-amber-50 text-amber-800 border-amber-200';
    Icon = normalized === 'paused' ? PauseCircle : normalized === 'degraded' ? AlertTriangle : Clock;
  } else if (isDanger) {
    style =
      theme === 'dark'
        ? 'bg-[#EF4444]/15 text-[#F87171] border-[#EF4444]/30'
        : 'bg-red-50 text-red-700 border-red-200';
    Icon = XCircle;
  } else if (isMaintenance) {
    style =
      theme === 'dark'
        ? 'bg-slate-700/40 text-slate-300 border-slate-600'
        : 'bg-slate-100 text-slate-700 border-slate-200';
    Icon = Wrench;
  } else {
    style =
      theme === 'dark'
        ? 'bg-slate-800 text-slate-300 border-slate-700'
        : 'bg-slate-100 text-slate-700 border-slate-200';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${style}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
