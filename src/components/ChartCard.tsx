import React from 'react';

export interface ChartPoint {
  label: string;
  value: number;
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  metricValue: string;
  unit?: string;
  data: ChartPoint[];
  accentColor?: string;
  theme?: 'light' | 'dark';
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  metricValue,
  unit = '',
  data,
  accentColor = '#20D6C5',
  theme = 'dark',
}) => {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const minVal = Math.min(...data.map((d) => d.value), 0);
  const range = Math.max(maxVal - minVal, 1);

  const width = 520;
  const height = 140;
  const padX = 12;
  const padY = 14;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((d.value - minVal) / range) * (height - padY * 2);
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    points.length > 0
      ? `M ${points[0].x},${height - padY} L ${points
          .map((p) => `${p.x},${p.y}`)
          .join(' L ')} L ${points[points.length - 1].x},${height - padY} Z`
      : '';

  const cardClass =
    theme === 'dark'
      ? 'bg-[#111E32] border-white/10 text-white'
      : 'bg-white border-slate-200 text-[#080F1D]';

  const muted = theme === 'dark' ? 'text-[#8292A8]' : 'text-slate-500';
  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
  const gradId = `chart-grad-${title.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)}`;

  return (
    <div className={`rounded-xl border p-5 ${cardClass}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {subtitle && <p className={`text-xs mt-0.5 ${muted}`}>{subtitle}</p>}
        </div>
        <div className="text-right">
          <span className="text-xl font-bold font-mono tabular-nums">{metricValue}</span>
          {unit && <span className={`ml-1 text-xs ${muted}`}>{unit}</span>}
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36" role="img" aria-label={title}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={padY + ratio * (height - padY * 2)}
              y2={padY + ratio * (height - padY * 2)}
              stroke={gridStroke}
              strokeWidth="1"
            />
          ))}
          {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
          {polyline && (
            <polyline
              fill="none"
              stroke={accentColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polyline}
            />
          )}
          {points.map((p, idx) => (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r="3"
              fill={accentColor}
            />
          ))}
        </svg>
      </div>

      <div className={`mt-2 flex items-center justify-between text-[11px] font-mono tabular-nums ${muted}`}>
        {data.map((d, i) => (
          <span key={i}>{d.label}</span>
        ))}
      </div>
    </div>
  );
};
