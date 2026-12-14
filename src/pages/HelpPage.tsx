import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Cpu, ShieldCheck, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';

export const HelpPage: React.FC = () => {
  const { t, language, state } = useApp();

  const guides =
    language === 'tr'
      ? [
          {
            icon: Wallet,
            title: 'USDT TRC20 Yatırım Rehberi',
            body: `Yalnızca TRON (TRC20) ağını kullanarak ${state.settings.depositAddressTrc20} adresine USDT gönderin. İşlem onaylandıktan sonra Kullanıcı Paneli → Para Yatır sayfasından işlem kodunuzu (TxHash) iletin.`,
          },
          {
            icon: Cpu,
            title: 'Scrypt Sözleşme Aktivasyonu',
            body: 'Yatırımınız hazine ekibi tarafından onaylandığında Kullanılabilir Bakiyenize işlenir veya seçtiğiniz paket (Starter, Pro, Advanced, Ultimate) otomatik olarak başlatılır.',
          },
          {
            icon: ShieldCheck,
            title: 'Çekim Kuralları ve Güvenlik',
            body: 'Minimum çekim tutarı 25.00 USDT ve ağ ücreti 1.00 USDT dir. Güvenlik ayarlarından 2FA etkinleştirmeniz önerilir.',
          },
          {
            icon: BookOpen,
            title: 'Saniye Bazlı Kazanç Hesabı',
            body: 'Aktif sözleşmeler günlük ROI oranını 86.400 saniyeye bölerek anlık kazanç biriktirir. Vade sonunda toplam getiri gerçekleşmiş olur.',
          },
        ]
      : [
          {
            icon: Wallet,
            title: 'Funding via USDT (TRC20)',
            body: `Send USDT exclusively on the TRON (TRC20) network to ${state.settings.depositAddressTrc20}. Once broadcast, submit your TxHash in Dashboard → Deposit.`,
          },
          {
            icon: Cpu,
            title: 'Activating Scrypt Contracts',
            body: 'Once your deposit is verified, funds credit to Available Balance or activate your selected tier (Starter, Pro, Advanced, or Ultimate) directly.',
          },
          {
            icon: ShieldCheck,
            title: 'Withdrawals & Account Protection',
            body: 'Withdrawals require a 25.00 USDT minimum and carry a flat 1.00 USDT TRC20 network fee. Enable 2FA in Dashboard → Security for extra protection.',
          },
          {
            icon: BookOpen,
            title: 'How Real-Time Accrual Works',
            body: 'Active contracts accrue linearly per second (Daily Reward / 86,400) while keeping Contract Balance separated from Available Balance.',
          },
        ];

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080F1D]">
            {t.support.helpTitle}
          </h1>
          <p className="mt-3 text-base text-slate-600">{t.support.helpSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guides.map((g) => {
            const Icon = g.icon;
            return (
              <div key={g.title} className="rounded-xl bg-white border border-slate-200 p-6">
                <div className="w-10 h-10 rounded-lg bg-[#F5F8FC] border border-slate-200 text-[#1677FF] flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-lg font-semibold text-[#080F1D]">{g.title}</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{g.body}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/contact">
            <Button variant="primary">{t.nav.contact}</Button>
          </Link>
          <Link to="/faq">
            <Button variant="outline">{t.nav.faq}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
