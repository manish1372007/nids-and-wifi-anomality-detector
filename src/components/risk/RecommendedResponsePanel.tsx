import { Shield, Eye, Search, AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import type { RecommendedResponse } from '@/services/riskAssessment';

interface Props {
  response: RecommendedResponse;
}

const iconMap = {
  shield: Shield,
  eye: Eye,
  search: Search,
  'alert-triangle': AlertTriangle,
  'shield-alert': ShieldAlert,
};

export default function RecommendedResponsePanel({ response }: Props) {
  const Icon = iconMap[response.icon as keyof typeof iconMap] ?? Shield;

  return (
    <div className={`rounded-xl border ${response.bgColor} ${response.borderColor} p-5`}>
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-lg ${response.bgColor} border ${response.borderColor} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-5 h-5 ${response.color}`} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-white tracking-wide">RECOMMENDED RESPONSE</h4>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${response.bgColor} ${response.color} ${response.borderColor}`}>
              {response.level}
            </span>
          </div>
          <p className={`text-xs mt-0.5 ${response.color}`}>{response.summary}</p>
        </div>
      </div>

      <div className="space-y-2 pl-1">
        {response.actions.map((action, idx) => (
          <div key={idx} className="flex items-start gap-2.5">
            <CheckCircle2 className={`w-4 h-4 ${response.color} mt-0.5 flex-shrink-0`} />
            <span className="text-sm text-slate-300">{action}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-700/30">
        <p className="text-xs text-slate-500 italic">
          These are recommendations only. No real IP blocking, network scanning, or offensive actions are performed.
        </p>
      </div>
    </div>
  );
}
