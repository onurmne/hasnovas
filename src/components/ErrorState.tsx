import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from './Button';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  theme?: 'light' | 'dark';
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title,
  message,
  onRetry,
  theme = 'light',
}) => {
  const { t } = useApp();

  return (
    <div
      className={`rounded-xl border px-6 py-10 text-center ${
        theme === 'dark'
          ? 'bg-[#111E32] border-[#EF4444]/30 text-white'
          : 'bg-white border-red-200 text-[#080F1D]'
      }`}
      role="alert"
    >
      <div className="mx-auto w-10 h-10 rounded-xl bg-[#EF4444]/15 text-[#EF4444] flex items-center justify-center mb-3">
        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      </div>
      <h4 className="text-sm font-semibold">{title || t.common.errorTitle}</h4>
      {message && (
        <p className={`text-xs mt-1 max-w-md mx-auto ${theme === 'dark' ? 'text-[#8292A8]' : 'text-slate-500'}`}>
          {message}
        </p>
      )}
      {onRetry && (
        <div className="mt-4">
          <Button size="sm" variant="outline" onClick={onRetry}>
            {t.common.errorRetry}
          </Button>
        </div>
      )}
    </div>
  );
};
