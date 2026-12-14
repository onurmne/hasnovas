import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';

export const Footer: React.FC = () => {
  const { t, state } = useApp();

  return (
    <footer className="bg-[#080F1D] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <Logo variant="full" theme="light" size="md" />
            </Link>
            <p className="text-sm text-[#8292A8] leading-relaxed">
              {t.footer.description}
            </p>
            <div className="pt-1">
              <LanguageSwitcher theme="dark" />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">{t.footer.platformCol}</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/how-it-works" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.nav.howItWorks}
                </Link>
              </li>
              <li>
                <Link to="/packages" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.nav.packages}
                </Link>
              </li>
              <li>
                <Link to="/statistics" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.nav.statistics}
                </Link>
              </li>
              <li>
                <Link to="/payments" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.nav.payments}
                </Link>
              </li>
              <li>
                <Link to="/status" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.nav.status}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">{t.footer.legalCol}</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/terms" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.footer.links.terms}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.footer.links.privacy}
                </Link>
              </li>
              <li>
                <Link to="/risk-disclosure" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.footer.links.risk}
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.footer.links.cookies}
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.footer.links.refund}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">{t.footer.supportCol}</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/faq" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.nav.faq}
                </Link>
              </li>
              <li>
                <Link to="/help" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.nav.help}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-[#8292A8] hover:text-white transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
            <div className="mt-5 pt-4 border-t border-white/10">
              <p className="text-xs text-[#8292A8]">{t.footer.settlementNote}</p>
              <p className="mt-1 text-xs font-mono text-[#20D6C5] break-all select-all">
                {state.settings.depositAddressTrc20}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8292A8]">
          <p>{t.brand.copyright}</p>
          <p>{t.brand.tagline}</p>
        </div>
      </div>
    </footer>
  );
};
