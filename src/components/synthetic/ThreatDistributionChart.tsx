import type { ThreatTypeDistribution } from '@/services/syntheticGenerator';

interface Props {
  data: ThreatTypeDistribution[];
}

const palette = ['#ef4444', '#f97316', '#eab308', '#06b6d4', '#22c55e', '#3b82f6', '#8b5cf6'];

export default function ThreatDistributionChart({ data }: Props) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const size = 160;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 w-full">
      {total > 0 ? (
        <>
          <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
              <circle cx={center} cy={center} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-slate-800" />
              {data.map((d, i) => {
                const dash = (d.count / total) * circumference;
                const gap = circumference - dash;
                const dashArray = `${dash} ${gap}`;
                const dashOffset = -cumulativeOffset;
                cumulativeOffset += dash;
                return (
                  <circle
                    key={d.label}
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke={palette[i % palette.length]}
                    strokeWidth={stroke}
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-700 ease-out"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold text-white tabular-nums">{total}</span>
              <span className="text-[10px] text-slate-500">Events</span>
            </div>
          </div>
          <div className="flex flex-col gap-2 w-full">
            {data.map((d, i) => (
              <div key={d.label} className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: palette[i % palette.length] }} />
                <span className="text-sm text-slate-300 flex-1">{d.label}</span>
                <span className="text-sm text-slate-500 tabular-nums">{d.count}</span>
                <span className="text-xs text-slate-600 tabular-nums w-10 text-right">
                  {Math.round((d.count / total) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-32 text-sm text-slate-600 w-full">
          No events generated yet
        </div>
      )}
    </div>
  );
}
