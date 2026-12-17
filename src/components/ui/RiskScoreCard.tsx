interface Props {
  score: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

function getRiskColor(score: number): string {
  if (score >= 80) return '#ef4444';
  if (score >= 60) return '#f97316';
  if (score >= 40) return '#eab308';
  if (score >= 20) return '#3b82f6';
  return '#22c55e';
}

function getRiskLevel(score: number): string {
  if (score >= 80) return 'Critical Risk';
  if (score >= 60) return 'High Risk';
  if (score >= 40) return 'Moderate Risk';
  if (score >= 20) return 'Low Risk';
  return 'Minimal Risk';
}

export default function RiskScoreCard({ score, label = 'Overall Risk Score', size = 'lg' }: Props) {
  const color = getRiskColor(score);
  const level = getRiskLevel(score);

  const dims = {
    sm: { box: 120, stroke: 8 },
    md: { box: 160, stroke: 10 },
    lg: { box: 200, stroke: 12 },
  }[size];

  const radius = (dims.box - dims.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const center = dims.box / 2;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: dims.box, height: dims.box }}>
        <svg width={dims.box} height={dims.box} className="-rotate-90">
          <circle cx={center} cy={center} r={radius} fill="none" stroke="currentColor" strokeWidth={dims.stroke} className="text-slate-800" />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={dims.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white tabular-nums">{score}</span>
          <span className="text-xs text-slate-500">/ 100</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm text-slate-400">{label}</p>
        <p className="text-sm font-semibold mt-0.5" style={{ color }}>{level}</p>
      </div>
    </div>
  );
}
