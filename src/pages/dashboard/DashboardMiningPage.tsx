import React, { useMemo } from 'react';
import { Activity, Cpu, Server, Thermometer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatHashrate } from '../../utils/roi';
import { StatisticsCard } from '../../components/StatisticsCard';
import { ChartCard } from '../../components/ChartCard';
import { DataTable, type ColumnDef } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import type { MiningContract } from '../../types';

export const DashboardMiningPage: React.FC = () => {
  const { currentUser, state, t } = useApp();

  const activeContracts = useMemo(
    () =>
      state.contracts.filter(
        (c) => c.userId === currentUser?.id && c.status === 'active'
      ),
    [state.contracts, currentUser?.id]
  );

  const userHashrate = activeContracts.reduce((acc, c) => acc + c.hashrateMhs, 0);

  const hashrateSeries = [
    { label: '00:00', value: Number((userHashrate * 0.99 || 100).toFixed(0)) },
    { label: '04:00', value: Number((userHashrate * 1.01 || 102).toFixed(0)) },
    { label: '08:00', value: Number((userHashrate * 1.0 || 100).toFixed(0)) },
    { label: '12:00', value: Number((userHashrate * 1.02 || 103).toFixed(0)) },
    { label: '16:00', value: Number((userHashrate * 1.0 || 101).toFixed(0)) },
    { label: '20:00', value: Number((userHashrate * 1.01 || 102).toFixed(0)) },
    { label: 'Now', value: Number((userHashrate || 100).toFixed(0)) },
  ];

  const workerColumns: ColumnDef<MiningContract>[] = [
    {
      key: 'workerId',
      header: t.dashboard.contracts.workerId,
      render: (c) => <span className="font-mono text-xs font-semibold text-white">{c.workerId}</span>,
    },
    {
      key: 'packageName',
      header: t.nav.packages,
      render: (c) => <span className="text-sm text-white">{c.packageName}</span>,
    },
    {
      key: 'hashrateMhs',
      header: t.common.hashrate,
      align: 'right',
      render: (c) => (
        <span className="font-mono font-semibold text-[#20D6C5] tabular-nums">
          {formatHashrate(c.hashrateMhs)}
        </span>
      ),
    },
    {
      key: 'status',
      header: t.common.statusLabel,
      render: (c) => <StatusBadge status={c.status} theme="dark" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">{t.dashboard.mining.title}</h2>
        <p className="text-sm text-[#8292A8] mt-1">{t.dashboard.mining.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatisticsCard
          theme="dark"
          label={t.dashboard.overview.totalHashrate}
          value={formatHashrate(userHashrate)}
          sublabel="Scrypt ASIC"
          icon={Cpu}
          status={userHashrate > 0 ? 'active' : 'standby'}
        />
        <StatisticsCard
          theme="dark"
          label={t.dashboard.mining.efficiency}
          value="99.84%"
          sublabel="0.16% Stale Shares"
          icon={Activity}
          status="operational"
        />
        <StatisticsCard
          theme="dark"
          label={t.dashboard.mining.avgTemp}
          value="39°C"
          sublabel="Hydro-Cooled"
          icon={Thermometer}
          status="operational"
        />
        <StatisticsCard
          theme="dark"
          label={t.dashboard.mining.assignedWorkers}
          value={`${activeContracts.length}`}
          sublabel="Stratum V2 TLS"
          icon={Server}
          status="connected"
        />
      </div>

      <ChartCard
        title={t.dashboard.overview.totalHashrate}
        subtitle="24-Hour Worker Telemetry"
        metricValue={formatHashrate(userHashrate)}
        data={hashrateSeries}
        theme="dark"
        accentColor="#20D6C5"
      />

      <DataTable
        columns={workerColumns}
        data={activeContracts}
        rowKey={(c) => c.id}
        theme="dark"
      />
    </div>
  );
};
