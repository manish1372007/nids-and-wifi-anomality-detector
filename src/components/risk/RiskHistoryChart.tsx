import type { RiskHistoryEntry } from '@/types';

interface Props {
  entries: RiskHistoryEntry[];
}

function getScoreColor(score: number): string {
  if (score >= 81) return '#ef4444';
  if (score >= 61) return '#f97316';
  if (score >= 41) return '#eab308';
  if (score >= 21) return '#3b82f6';
  return '#22c55e';
}

export default function RiskHistoryChart({ entries }: Props) {
  const data = entries.map((e) => e.score);
  const width = 240;
  const height = 70;
  const max = 100;

  const points = data.map((val, i) => {
    const x = data.length === 1 ? width / 2 : (i / (data.length - 1)) * width;
    const y = height - (val / max) * (height - 8) - 4;
    return { x, y };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${width} ${height} L 0 ${height} Z`;
  const color = data.length > 0 ? getScoreColor(data[data.length - 1]) : '#06b6d4';
  const gradientId = 'risk-history-gradient';

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }} preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[20, 40, 60, 80].map((line) => {
          const y = height - (line / max) * (height - 8) - 4;
          return <line key={line} x1="0" y1={y} x2={width} y2={y} stroke="#1e293b" strokeWidth="0.5" strokeDasharray="2 4" />;
        })}
        {data.length > 1 && <path d={areaD} fill={`url(#${gradientId})`} />}
        {data.length > 1 && (
          <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="2.5" fill={color} stroke="#0f172a" strokeWidth="1" />
        ))}
      </svg>
      <div className="flex items-center justify-between mt-2 text-[10px] text-slate-600">
        {entries.map((e, i) => (
          <span key={i} className="truncate">{e.label}</span>
        ))}
      </div>
    </div>
  );
}
