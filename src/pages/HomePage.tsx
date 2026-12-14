import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ChevronDown,
  Cpu,
  HardDrive,
  Lock,
  Server,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MiningPackage } from '../types';
import { formatHashrate, formatUsdt } from '../utils/roi';
import { Button } from '../components/Button';
import { PackageCard } from '../components/PackageCard';
import { PackageDetailsModal } from '../components/PackageDetailsModal';
import { StatisticsCard } from '../components/StatisticsCard';
import { StatusBadge } from '../components/StatusBadge';
import { DataTable, type ColumnDef } from '../components/DataTable';
import type { PublicPaymentEntry } from '../types';

export const HomePage: React.FC = () => {
  const { t, state, currentUser } = useApp();
  const navigate = useNavigate();
  const [selectedPkg, setSelectedPkg] = useState<MiningPackage | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgError, setHeroImgError] = useState(false);

  const handleSelectPackage = (pkg: MiningPackage) => {
    if (currentUser) {
      navigate(`/dashboard/deposit?package=${pkg.id}`);
    } else {
      navigate(`/register?package=${pkg.id}`);
    }
  };

  const highlightIcons = [Cpu, Wallet, Activity, Lock];

  const totalHashrateMhs = state.infrastructure.reduce((acc, n) => acc + n.totalHashrateMhs, 0);
  const activeWorkers = state.infrastructure.reduce((acc, n) => acc + n.activeWorkers, 0);
  const totalWorkers = state.infrastructure.reduce((acc, n) => acc + n.totalWorkers, 0);
  const avgRejectRate =
    state.pools.reduce((acc, p) => acc + p.rejectRatePercent, 0) / Math.max(state.pools.length, 1);

  const paymentCols: ColumnDef<PublicPaymentEntry>[] = [
    {
      key: 'id',
      header: t.payments.cols.id,
      render: (row) => <span className="font-mono text-xs font-semibold">{row.id}</span>,
    },
    {
      key: 'type',
      header: t.payments.cols.type,
      render: (row) => (
        <span className="text-sm font-medium">
          {row.type === 'deposit' ? t.payments.types.deposit : t.payments.types.withdrawal}
        </span>
      ),
    },
    {
      key: 'maskedUser',
      header: t.payments.cols.account,
      render: (row) => <span className="text-sm text-slate-600 font-mono">{row.maskedUser}</span>,
    },
    {
      key: 'amountUsdt',
      header: t.payments.cols.amount,
      align: 'right',
      render: (row) => (
        <span className="font-mono font-semibold tabular-nums">
          {formatUsdt(row.amountUsdt, 2)} USDT
        </span>
      ),
    },
    {
      key: 'txHash',
      header: t.payments.cols.txHash,
      render: (row) => <span className="font-mono text-xs text-slate-500">{row.txHash}</span>,
    },
    {
      key: 'status',
      header: t.payments.cols.status,
      render: (row) => <StatusBadge status={row.status} theme="light" />,
    },
  ];

  const sortedPackages = [...state.packages].sort((a, b) => a.tierOrder - b.tierOrder);

  return (
    <div>
      {/* B. Hero Section */}
      <section className="bg-[#080F1D] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wide text-[#20D6C5]">
                {t.hero.eyebrow}
              </p>
              <h1
                className="mt-4 font-bold tracking-tight text-white leading-[1.12] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                {t.hero.title}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#8292A8] leading-relaxed max-w-xl">
                {t.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button variant="primary" size="lg" onClick={() => navigate('/packages')}>
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/how-it-works')}
                  className="border border-white/15"
                >
                  {t.hero.secondaryCta}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-xl overflow-hidden border border-white/10 bg-[#111E32]">
                {!heroImgError ? (
                  <img
                    src="/images/hashnova-datacenter-hero.jpg"
                    alt={t.hero.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#080F1D] to-[#111E32]">
                    <Server className="w-12 h-12 text-[#20D6C5] mb-3" aria-hidden="true" />
                    <p className="text-sm font-semibold text-white">HASHNOVA Scrypt Cluster</p>
                    <p className="text-xs text-[#8292A8] mt-1">{formatHashrate(totalHashrateMhs)}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column telemetry strip below hero split */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-8 border-t border-white/10">
            <div>
              <p className="text-xs text-[#8292A8]">{t.hero.metrics.totalHashrateLabel}</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tabular-nums text-white">
                {formatHashrate(totalHashrateMhs)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8292A8]">{t.hero.metrics.activeWorkersLabel}</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tabular-nums text-white">
                {activeWorkers} / {totalWorkers}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8292A8]">{t.hero.metrics.uptimeLabel}</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#22C55E]">
                {t.hero.metrics.uptime}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8292A8]">{t.hero.metrics.settlementLabel}</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#20D6C5]">
                {t.hero.metrics.settlement}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* C. 4 Highlights */}
      <section className="py-16 lg:py-20 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#080F1D]">
              {t.highlights.heading}
            </h2>
            <p className="mt-3 text-base text-slate-600">{t.highlights.subheading}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.highlights.items.map((item, idx) => {
              const Icon = highlightIcons[idx] || ShieldCheck;
              return (
                <div
                  key={item.title}
                  className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#F5F8FC] border border-slate-200 text-[#1677FF] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[#080F1D]">{item.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. 4 Mining Package Cards */}
      <section className="py-16 lg:py-20 bg-white border-y border-slate-200" id="packages">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#080F1D]">
                {t.packages.heading}
              </h2>
              <p className="mt-3 text-base text-slate-600">{t.packages.subheading}</p>
            </div>
            <Link
              to="/packages"
              className="text-sm font-semibold text-[#1677FF] hover:underline whitespace-nowrap shrink-0"
            >
              {t.packages.calculatorTitle} →
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {sortedPackages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                onViewDetails={setSelectedPkg}
                onSelect={handleSelectPackage}
              />
            ))}
          </div>
        </div>
      </section>

      {/* E. 5-step How It Works */}
      <section className="py-16 lg:py-20 bg-[#080F1D] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {t.howItWorks.heading}
            </h2>
            <p className="mt-3 text-base text-[#8292A8]">{t.howItWorks.subheading}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {t.howItWorks.steps.map((step) => (
              <div
                key={step.number}
                className="rounded-xl bg-[#111E32] border border-white/10 p-5 flex flex-col"
              >
                <span className="font-mono text-sm font-bold text-[#20D6C5]">{step.number}.</span>
                <h3 className="mt-3 text-base font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm text-[#8292A8] leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. Mining Statistics */}
      <section className="py-16 lg:py-20 bg-[#F5F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#080F1D]">
                {t.statistics.heading}
              </h2>
              <p className="mt-3 text-base text-slate-600">{t.statistics.subheading}</p>
            </div>
            <Link
              to="/statistics"
              className="text-sm font-semibold text-[#1677FF] hover:underline whitespace-nowrap shrink-0"
            >
              {t.common.learnMore} →
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatisticsCard
              label={t.statistics.cards.totalHashrate}
              value={formatHashrate(totalHashrateMhs)}
              sublabel="Scrypt · AuxPoW"
              icon={Cpu}
              status="operational"
            />
            <StatisticsCard
              label={t.statistics.cards.activeWorkers}
              value={`${activeWorkers} / ${totalWorkers}`}
              sublabel="99.0% Fleet Utilization"
              icon={Activity}
              status="operational"
            />
            <StatisticsCard
              label={t.statistics.cards.miningDevices}
              value={`${state.infrastructure.length} Clusters`}
              sublabel="IS · CH · NO"
              icon={HardDrive}
              status="operational"
            />
            <StatisticsCard
              label={t.statistics.cards.poolPerformance}
              value={`${(100 - avgRejectRate).toFixed(2)}%`}
              sublabel={`Reject Rate ${avgRejectRate.toFixed(2)}%`}
              icon={Server}
              status="connected"
            />
          </div>
        </div>
      </section>

      {/* G. Recent Payments */}
      <section className="py-16 lg:py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#080F1D]">
                {t.payments.heading}
              </h2>
              <p className="mt-3 text-base text-slate-600">{t.payments.subheading}</p>
            </div>
            <Link
              to="/payments"
              className="text-sm font-semibold text-[#1677FF] hover:underline whitespace-nowrap shrink-0"
            >
              {t.nav.payments} →
            </Link>
          </div>

          <DataTable
            columns={paymentCols}
            data={state.publicPayments.slice(0, 6)}
            rowKey={(r) => r.id}
          />
        </div>
      </section>

      {/* H. System Status */}
      <section className="py-16 lg:py-20 bg-[#F5F8FC] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#080F1D]">
                {t.status.heading}
              </h2>
              <p className="mt-3 text-base text-slate-600">{t.status.subheading}</p>
            </div>
            <Link
              to="/status"
              className="text-sm font-semibold text-[#1677FF] hover:underline whitespace-nowrap shrink-0"
            >
              {t.nav.status} →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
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
                  className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#080F1D]">{serviceName}</p>
                    <p className="mt-1 text-xs font-mono tabular-nums text-slate-500">
                      {svc.uptimePercent.toFixed(2)}% · {svc.latencyMs} ms
                    </p>
                  </div>
                  <div>
                    <StatusBadge status={svc.status} theme="light" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* I. Expandable FAQ */}
      <section className="py-16 lg:py-20 bg-white border-t border-slate-200" id="faq">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#080F1D]">
              {t.faq.heading}
            </h2>
            <p className="mt-3 text-base text-slate-600">{t.faq.subheading}</p>
          </div>

          <div className="space-y-3">
            {t.faq.items.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q} className="rounded-xl border border-slate-200 bg-[#F5F8FC]/60 overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#080F1D]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-200/60 pt-3 bg-white">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PackageDetailsModal
        pkg={selectedPkg}
        onClose={() => setSelectedPkg(null)}
        onSelect={handleSelectPackage}
      />
    </div>
  );
};
