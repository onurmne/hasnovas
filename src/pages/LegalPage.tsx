import React from 'react';
import { useApp } from '../context/AppContext';

export type LegalDocType = 'terms' | 'privacy' | 'risk' | 'cookies' | 'refund';

interface LegalPageProps {
  docType: LegalDocType;
}

const LEGAL_CONTENT = {
  en: {
    terms: {
      title: 'Terms of Service',
      sections: [
        {
          heading: '1. Scope of Cloud Mining Services',
          body: 'HASHNOVA provides fixed-term Scrypt cloud mining hashrate allocation contracts denominated and settled in USDT on the TRON (TRC20) network. By registering an account, you agree to abide by these operational terms.',
        },
        {
          heading: '2. Contract Parameters & Settlement',
          body: 'Each package tier (Starter 30d at 2.20%/day, Pro 60d at 2.45%/day, Advanced 90d at 2.70%/day, Ultimate 120d at 3.00%/day) locks its principal allocation for the contract duration while accruing daily rewards to your Available Balance.',
        },
        {
          heading: '3. Account Responsibilities',
          body: 'Users are responsible for verifying destination TRC20 wallet addresses prior to requesting withdrawals and maintaining secure login credentials.',
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      sections: [
        {
          heading: '1. Data Collection',
          body: 'We collect only operational information required to maintain account access, verify TRC20 transactions, and respond to support requests—including email address, full name, and payout wallet preferences.',
        },
        {
          heading: '2. Data Security & Retention',
          body: 'Account telemetry and audit logs are protected with role-based access controls and are never sold to third-party advertisers.',
        },
      ],
    },
    risk: {
      title: 'Risk Disclosure',
      sections: [
        {
          heading: '1. Digital Asset & Network Risks',
          body: 'Cryptocurrency mining and stablecoin settlement involve operational, regulatory, and blockchain network risks. Always ensure you send USDT strictly over TRON (TRC20) to avoid permanent loss of funds.',
        },
        {
          heading: '2. Force Majeure & Emergency Pause',
          body: 'HASHNOVA reserves the right to temporarily pause contract activations or withdrawals during critical grid maintenance or security incidents.',
        },
      ],
    },
    cookies: {
      title: 'Cookie Policy',
      sections: [
        {
          heading: '1. Essential Storage',
          body: 'HASHNOVA uses essential browser storage solely to preserve your selected language (EN/TR), active authenticated session, and security preferences.',
        },
      ],
    },
    refund: {
      title: 'Refund Policy',
      sections: [
        {
          heading: '1. Contract Allocation Policy',
          body: 'Once a Scrypt mining contract is activated and hardware hashrate is provisioned to your worker ID, the contract allocation is non-refundable for the active term. Pending unapproved deposits with verifiable errors may be reviewed by Treasury Support.',
        },
      ],
    },
  },
  tr: {
    terms: {
      title: 'Kullanım Koşulları',
      sections: [
        {
          heading: '1. Bulut Madenciliği Hizmet Kapsamı',
          body: 'HASHNOVA, TRON (TRC20) ağı üzerinden USDT ile fiyatlanan ve ödenen sabit vadeli Scrypt bulut madenciliği kazım gücü sözleşmeleri sunar. Hesap oluşturarak bu koşulları kabul etmiş sayılırsınız.',
        },
        {
          heading: '2. Sözleşme Parametreleri ve Ödeme',
          body: 'Her paket (Starter 30g %2.20, Pro 60g %2.45, Advanced 90g %2.70, Ultimate 120g %3.00 günlük ROI) vade boyunca anaparasını tahsis ederken günlük kazançları Kullanılabilir Bakiyenize işler.',
        },
        {
          heading: '3. Kullanıcı Sorumlulukları',
          body: 'Kullanıcılar çekim talebinde bulunmadan önce hedef TRC20 cüzdan adresini doğrulamak ve hesap bilgilerini korumakla yükümlüdür.',
        },
      ],
    },
    privacy: {
      title: 'Gizlilik Politikası',
      sections: [
        {
          heading: '1. Veri Toplama',
          body: 'Yalnızca hesap erişimini sağlamak, TRC20 transferlerini doğrulamak ve destek taleplerini yanıtlamak için gerekli bilgiler (e-posta, ad soyad, ödeme adresi) işlenir.',
        },
        {
          heading: '2. Veri Güvenliği',
          body: 'Hesap kayıtları ve denetim günlükleri rol tabanlı erişim kontrolleriyle korunur ve üçüncü taraf reklam ağlarıyla paylaşılmaz.',
        },
      ],
    },
    risk: {
      title: 'Risk Bildirimi',
      sections: [
        {
          heading: '1. Dijital Varlık ve Ağ Riskleri',
          body: 'Kripto madenciliği ve blokzincir transferleri operasyonel ve ağ riskleri içerir. Fon kaybını önlemek için USDT transferlerini yalnızca TRON (TRC20) ağı üzerinden gerçekleştirin.',
        },
        {
          heading: '2. Acil Durum Duraklatması',
          body: 'HASHNOVA, kritik altyapı bakımı veya güvenlik olayları sırasında çekim ve aktivasyon işlemlerini geçici olarak durdurma hakkını saklı tutar.',
        },
      ],
    },
    cookies: {
      title: 'Çerez Politikası',
      sections: [
        {
          heading: '1. Zorunlu Depolama',
          body: 'HASHNOVA yalnızca seçili dil tercihinizi (EN/TR), aktif oturumunuzu ve güvenlik ayarlarınızı korumak amacıyla zorunlu tarayıcı depolaması kullanır.',
        },
      ],
    },
    refund: {
      title: 'İade Politikası',
      sections: [
        {
          heading: '1. Sözleşme Tahsis Kuralı',
          body: 'Bir Scrypt madencilik sözleşmesi aktif edilip donanım gücü işçi kimliğinize atandıktan sonra vade boyunca iade edilemez. Henüz onaylanmamış yatırım bildirimleri Hazine Destek ekibi tarafından incelenebilir.',
        },
      ],
    },
  },
};

export const LegalPage: React.FC<LegalPageProps> = ({ docType }) => {
  const { language, t } = useApp();
  const doc = LEGAL_CONTENT[language][docType];

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl bg-white border border-slate-200 p-8 sm:p-10 space-y-8">
          <div className="pb-6 border-b border-slate-200">
            <h1 className="text-3xl font-bold tracking-tight text-[#080F1D]">{doc.title}</h1>
            <p className="mt-2 text-xs font-mono text-slate-500">{t.legal.lastUpdated}</p>
          </div>

          <div className="space-y-6">
            {doc.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2">
                <h2 className="text-lg font-semibold text-[#080F1D]">{sec.heading}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
