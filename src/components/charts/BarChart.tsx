interface DataPoint {
  label: string;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

interface Props {
  data: DataPoint[];
}

export default function BarChart({ data }: Props) {
  const maxValue = Math.max(
    ...data.map((d) => d.critical + d.high + d.medium + d.low)
  );

  const segments: Array<{ key: keyof DataPoint; color: string }> = [
    { key: 'critical', color: '#ef4444' },
    { key: 'high', color: '#f97316' },
    { key: 'medium', color: '#eab308' },
    { key: 'low', color: '#3b82f6' },
  ];

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-3 h-44">
        {data.map((d) => {
          return (
            <div
              key={d.label}
              className="flex flex-col items-center gap-2 flex-1 group"
            >
              <div className="relative w-full max-w-[48px] h-full rounded-md bg-slate-800/40 overflow-hidden">
              <div className="absolute inset-0 flex flex-col-reverse justify-end">
                  {segments.map((seg) => {
                    const val = d[seg.key] as number;

                    if (val === 0) return null;

                    const height = (val / maxValue) * 100;

                    return (
                      <div
                        key={seg.key}
                        className="w-full flex-shrink-0 transition-all duration-500 ease-out group-hover:opacity-80"
                        style={{
                          height: `${height}%`,
                          backgroundColor: seg.color,
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              <span className="text-xs text-slate-500 font-medium">
                {d.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-4 mt-4">
        {segments.map((seg) => (
          <div key={seg.key} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm"
              style={{ backgroundColor: seg.color }}
            />
            <span className="text-xs text-slate-400 capitalize">
              {seg.key}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}