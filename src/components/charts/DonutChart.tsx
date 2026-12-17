interface DataPoint {
  label: string;
  value: number;
  percent: number;
}

interface Props {
  data: DataPoint[];
}

const palette = ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#22c55e', '#06b6d4', '#8b5cf6'];

export default function DonutChart({ data }: Props) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const size = 180;
  const stroke = 28;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col md:flex-row items-center gap-6 w-full">
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={center} cy={center} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-slate-800" />
          {data.map((d, i) => {
            const dash = (d.value / total) * circumference;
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
          <span className="text-2xl font-bold text-white tabular-nums">{total.toLocaleString()}</span>
          <span className="text-xs text-slate-500">Total Threats</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 w-full">
        {data.map((d, i) => (
          <div key={d.label} className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: palette[i % palette.length] }} />
            <span className="text-sm text-slate-300 flex-1">{d.label}</span>
            <span className="text-sm text-slate-500 tabular-nums">{d.value}</span>
            <span className="text-xs text-slate-600 tabular-nums w-10 text-right">{d.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
