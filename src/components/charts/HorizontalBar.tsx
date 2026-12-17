interface Props {
  label: string;
  score: number;
  max?: number;
}

function getBarColor(score: number, max: number): string {
  const ratio = score / max;
  if (ratio >= 0.8) return 'bg-red-500';
  if (ratio >= 0.6) return 'bg-orange-500';
  if (ratio >= 0.4) return 'bg-yellow-500';
  if (ratio >= 0.2) return 'bg-blue-500';
  return 'bg-emerald-500';
}

export default function HorizontalBar({ label, score, max = 100 }: Props) {
  const width = Math.min((score / max) * 100, 100);
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-slate-300 w-36 flex-shrink-0 truncate">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ease-out ${getBarColor(score, max)}`} style={{ width: `${width}%` }} />
      </div>
      <span className="text-sm text-slate-400 tabular-nums w-8 text-right font-medium">{score}</span>
    </div>
  );
}
