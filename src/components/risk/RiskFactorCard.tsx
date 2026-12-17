import type { RiskFactorContribution } from '@/types';

interface Props {
  factor: RiskFactorContribution;
}

function getBarColor(score: number, max: number): string {
  const ratio = score / max;
  if (ratio >= 0.75) return 'bg-red-500';
  if (ratio >= 0.5) return 'bg-orange-500';
  if (ratio >= 0.3) return 'bg-yellow-500';
  if (ratio > 0) return 'bg-cyan-500';
  return 'bg-slate-700';
}

export default function RiskFactorCard({ factor }: Props) {
  const pct = Math.round((factor.score / factor.max) * 100);

  return (
    <div className="p-4 rounded-lg bg-slate-800/30 border border-slate-800">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-white font-medium">{factor.label}</p>
        <span className="text-xs text-slate-500 tabular-nums flex-shrink-0">
          {factor.score}/{factor.max}
        </span>
      </div>
      <p className="text-xs text-slate-500 mt-2 leading-relaxed">{factor.detail}</p>
      <div className="mt-3 flex items-center gap-2">
        <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${getBarColor(factor.score, factor.max)}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-xs text-slate-400 tabular-nums w-9 text-right font-medium">{pct}%</span>
      </div>
    </div>
  );
}
