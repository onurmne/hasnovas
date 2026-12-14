import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  theme?: 'light' | 'dark';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-lg',
  theme = 'light',
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const panelClass =
    theme === 'dark'
      ? 'bg-[#111E32] border border-white/10 text-white'
      : 'bg-white border border-slate-200 text-[#080F1D]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080F1D]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`w-full ${maxWidthClass} rounded-xl shadow-2xl overflow-hidden ${panelClass}`}>
        <div
          className={`flex items-start justify-between gap-4 px-6 py-4 border-b ${
            theme === 'dark' ? 'border-white/10' : 'border-slate-200'
          }`}
        >
          <div>
            <h3 id="modal-title" className="text-lg font-semibold leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-[#8292A8]' : 'text-slate-500'}`}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'text-[#8292A8] hover:text-white hover:bg-white/10'
                : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
            }`}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
