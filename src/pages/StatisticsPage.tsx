import React from 'react';
import { Activity, Cpu, HardDrive, Server } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { InfrastructureNode, MiningPool } from '../types';
import { formatHashrate } from '../utils/roi';
import { StatisticsCard } from '../components/StatisticsCard';
import { DataTable, type ColumnDef } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { ChartCard } from '../components/ChartCard';

export const StatisticsPage: React.FC = () => {
  const { t, state } = useApp();

  const totalHashrateMhs = state.infrastructure.reduce((acc, n) => acc + n.totalHashrateMhs, 0);
  const activeWorkers = state.infrastructure.reduce((acc, n) => acc + n.activeWorkers, 0);
  const totalWorkers = state.infrastructure.reduce((acc, n) => acc + n.totalWorkers, 0);
  const avgRejectRate =
    state.pools.reduce((acc, p) => acc + p.rejectRatePercent, 0) / Math.max(state.pools.length, 1);

  const hashrateHistory = [
    { label: '00:00', value: 311.2 },
    { label: '04:00', value: 313.8 },
    { label: '08:00', value: 312.5 },
    { label: '12:00', value: 314.9 },
    { label: '16:00', value: 315.4 },
    { label: '20:00', value: 314.6 },
    { label: 'Now', value: Number((totalHashrateMhs / 1000).toFixed(1)) },
  ];

  const nodeColumns: ColumnDef<InfrastructureNode>[] = [
    {
      key: 'name',
      header: t.statistics.cols.facility,
      render: (n) => (
        <div>
          <p className="font-semibold text-[#080F1D]">{n.name}</p>
          <p className="text-xs text-slate-500 font-mono">{n.id}</p>
        </div>
      ),
    },
    {
      key: 'region',
      header: t.statistics.cols.region,
      render: (n) => <span className="text-sm text-slate-600">{n.region}</span>,
    },
    {
      key: 'hardwareModel',
      header: t.statistics.cols.hardware,
      render: (n) => <span className="text-sm text-slate-700">{n.hardwareModel}</span>,
    },
    {
      key: 'hashrate',
      header: t.statistics.cols.hashrate,
      align: 'right',
      render: (n) => (
        <span className="font-mono font-semibold tabular-nums">
          {formatHashrate(n.totalHashrateMhs)}
        </span>
      ),
    },
    {
      key: 'workers',
      header: t.statistics.cols.workers,
      align: 'right',
      render: (n) => (
        <span className="font-mono tabular-nums">
          {n.activeWorkers}/{n.totalWorkers}
        </span>
      ),
    },
    {
      key: 'temp',
      header: t.statistics.cols.temp,
      align: 'right',
      render: (n) => <span className="font-mono tabular-nums">{n.temperatureC}°C</span>,
    },
    {
      key: 'status',
      header: t.common.statusLabel,
      render: (n) => <StatusBadge status={n.status} />,
    },
  ];

  const poolColumns: ColumnDef<MiningPool>[] = [
    {
      key: 'name',
      header: t.statistics.cols.pool,
      render: (p) => (
        <div>
          <p className="font-semibold text-[#080F1D]">{p.name}</p>
          <p className="text-xs font-mono text-slate-500">{p.endpoint}</p>
        </div>
      ),
    },
    {
      key: 'protocol',
      header: t.statistics.cols.protocol,
      render: (p) => <span className="text-sm text-slate-600">{p.protocol}</span>,
    },
    {
      key: 'share',
      header: t.statistics.cols.share,
      align: 'right',
      render: (p) => (
        <span className="font-mono font-semibold tabular-nums">{p.hashrateSharePercent}%</span>
      ),
    },
    {
      key: 'rejectRate',
      header: t.statistics.cols.rejectRate,
      align: 'right',
      render: (p) => (
        <span className="font-mono tabular-nums">{p.rejectRatePercent.toFixed(2)}%</span>
      ),
    },
    {
      key: 'latency',
      header: t.statistics.cols.latency,
      align: 'right',
      render: (p) => <span className="font-mono tabular-nums">{p.latencyMs} ms</span>,
    },
    {
      key: 'status',
      header: t.common.statusLabel,
      render: (p) => <StatusBadge status={p.status} />,
    },
  ];

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080F1D]">
            {t.statistics.heading}
          </h1>
          <p className="mt-3 text-base text-slate-600">{t.statistics.subheading}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
            sublabel="Reykjavik · Zurich · Bergen"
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8">
            <ChartCard
              title="24-Hour Cluster Hashrate Output"
              subtitle="Aggregated Scrypt ASIC fleet output"
              metricValue={formatHashrate(totalHashrateMhs)}
              data={hashrateHistory}
              theme="light"
              accentColor="#1677FF"
            />
          </div>
          <div className="lg:col-span-4 rounded-xl overflow-hidden border border-slate-200 bg-[#080F1D]">
            <img
              src="/images/hashnova-asic-facility.jpg"
              alt="HASHNOVA liquid-cooled Scrypt ASIC hardware blades"
              referrerPolicy="no-referrer"
              className="w-full h-56 lg:h-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#080F1D]">{t.statistics.nodeTableTitle}</h2>
          <DataTable columns={nodeColumns} data={state.infrastructure} rowKey={(r) => r.id} />
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#080F1D]">{t.statistics.poolTableTitle}</h2>
          <DataTable columns={poolColumns} data={state.pools} rowKey={(r) => r.id} />
        </div>
      </div>
    </div>
  );
};
