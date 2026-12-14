import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastNotification: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const colors =
          toast.type === 'success'
            ? 'border-[#22C55E]/40 bg-[#080F1D] text-white'
            : toast.type === 'error'
            ? 'border-[#EF4444]/40 bg-[#080F1D] text-white'
            : toast.type === 'warning'
            ? 'border-[#F59E0B]/40 bg-[#080F1D] text-white'
            : 'border-[#1677FF]/40 bg-[#080F1D] text-white';

        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error' || toast.type === 'warning'
            ? AlertCircle
            : Info;

        const iconColor =
          toast.type === 'success'
            ? 'text-[#22C55E]'
            : toast.type === 'error'
            ? 'text-[#EF4444]'
            : toast.type === 'warning'
            ? 'text-[#F59E0B]'
            : 'text-[#1677FF]';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg ${colors}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{toast.title}</p>
              {toast.message && <p className="text-xs text-[#8292A8] mt-1">{toast.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#8292A8] hover:text-white transition-colors p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
