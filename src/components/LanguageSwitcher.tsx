import React from 'react';
import { Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LanguageSwitcherProps {
  theme?: 'light' | 'dark';
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  theme = 'light',
  compact = false,
}) => {
  const { language, setLanguage } = useApp();

  const containerClass =
    theme === 'dark'
      ? 'bg-[#111E32] border border-white/10 text-white'
      : 'bg-slate-100 border border-slate-200 text-[#080F1D]';

  const activeClass =
    theme === 'dark'
      ? 'bg-[#1677FF] text-white'
      : 'bg-white text-[#080F1D] shadow-xs';

  const inactiveClass =
    theme === 'dark'
      ? 'text-[#8292A8] hover:text-white'
      : 'text-slate-600 hover:text-[#080F1D]';

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-lg p-0.5 shrink-0 ${containerClass}`}
      role="group"
      aria-label="Language switcher"
    >
      {!compact && <Globe className="w-3.5 h-3.5 mx-1.5 text-[#8292A8]" aria-hidden="true" />}
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          language === 'en' ? activeClass : inactiveClass
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('tr')}
        aria-pressed={language === 'tr'}
        className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          language === 'tr' ? activeClass : inactiveClass
        }`}
      >
        TR
      </button>
    </div>
  );
};
