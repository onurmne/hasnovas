import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';

export const HowItWorksPage: React.FC = () => {
  const { t, state } = useApp();
  const navigate = useNavigate();

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080F1D]">
            {t.howItWorks.heading}
          </h1>
          <p className="mt-3 text-base text-slate-600">{t.howItWorks.subheading}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t.howItWorks.steps.map((step) => (
            <div key={step.number} className="rounded-xl bg-white border border-slate-200 p-6">
              <span className="font-mono text-sm font-bold text-[#1677FF]">{step.number}.</span>
              <h2 className="mt-3 text-lg font-semibold text-[#080F1D]">{step.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-[#080F1D] text-white p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl font-bold">{t.packages.heading}</h2>
            <p className="text-sm text-[#8292A8] leading-relaxed">
              {t.packages.modalDisclaimer}
            </p>
            <div className="flex items-center gap-2 text-xs text-[#20D6C5] font-mono">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{state.settings.depositAddressTrc20}</span>
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <Button variant="primary" size="lg" onClick={() => navigate('/packages')}>
              <span>{t.hero.primaryCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/register')}
              className="border border-white/15"
            >
              {t.nav.register}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
