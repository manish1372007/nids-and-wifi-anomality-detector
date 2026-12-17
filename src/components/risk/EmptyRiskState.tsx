import { ShieldQuestion, ArrowRight } from 'lucide-react';
import type { PageId } from '@/components/layout/Sidebar';

interface Props {
  onNavigate: (page: PageId) => void;
}

export default function EmptyRiskState({ onNavigate }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="relative mb-5">
        <div className="absolute inset-0 bg-slate-500/10 blur-2xl rounded-full" />
        <div className="relative w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center">
          <ShieldQuestion className="w-8 h-8 text-slate-500" />
        </div>
      </div>
      <h3 className="text-white font-semibold text-lg mb-2">No Threat Analysis Available</h3>
      <p className="text-sm text-slate-500 text-center max-w-md mb-6 leading-relaxed">
        No threat analysis has been generated yet. Analyze an event from the Threat Detection page first, and the results will appear here with a full risk assessment.
      </p>
      <button
        onClick={() => onNavigate('threats')}
        className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors"
      >
        Go to Threat Detection <ArrowRight className="w-4 h-4" />
      </button>

      <div className="mt-10 w-full max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Overall Risk Score', desc: 'A 0-100 gauge with risk level' },
            { label: 'Risk Factors', desc: 'Contributing factors with indicators' },
            { label: 'Recommended Response', desc: 'Defensive actions by risk level' },
          ].map((item) => (
            <div key={item.label} className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 text-center">
              <p className="text-xs text-slate-400 font-medium">{item.label}</p>
              <p className="text-[11px] text-slate-600 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
