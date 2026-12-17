import { Wrench, Zap, Clock, CheckCircle2, AlertCircle, Loader2, Cog, Hand, Bot } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';
import StatusBadge from '@/components/ui/StatusBadge';
import { mitigationActions } from '@/data/demoData';
import { useAnalysisContext } from '@/context/AnalysisContext';

const automationConfig = {
  'fully-automated': { icon: Bot, text: 'Fully Automated', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  'semi-automated': { icon: Cog, text: 'Semi-Automated', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  manual: { icon: Hand, text: 'Manual', color: 'text-slate-400', bg: 'bg-slate-500/10' },
};

const statusIcon: Record<string, { icon: typeof Clock; color: string; spin?: boolean }> = {
  pending: { icon: Clock, color: 'text-slate-400' },
  'in-progress': { icon: Loader2, color: 'text-yellow-400', spin: true },
  completed: { icon: CheckCircle2, color: 'text-emerald-400' },
  failed: { icon: AlertCircle, color: 'text-red-400' },
};

export default function MitigationCenter() {
  const { lastResult, lastInput, mlResult } = useAnalysisContext();
  const stats = {
    total: mitigationActions.length,
    active: mitigationActions.filter((a) => a.status === 'in-progress').length,
    completed: mitigationActions.filter((a) => a.status === 'completed').length,
    pending: mitigationActions.filter((a) => a.status === 'pending').length,
    avgEffectiveness: Math.round(
      mitigationActions.filter((a) => a.effectiveness > 0).reduce((sum, a) => sum + a.effectiveness, 0) /
      mitigationActions.filter((a) => a.effectiveness > 0).length
    ),
    automated: mitigationActions.filter((a) => a.automationLevel === 'fully-automated').length,
  };

  return (
    <div className="space-y-5">
      {lastResult && lastInput && (
  <Card>
    <CardHeader
      title="Current Threat Response"
      subtitle="Decision-support recommendations for the latest analyzed event"
    />
    <div className="px-5 pb-5">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
        <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800">
          <p className="text-xs text-slate-500 mb-1">Threat</p>
          <p className="text-sm text-white font-semibold">
            {lastResult.threatCategory}
          </p>
        </div>

        <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800">
          <p className="text-xs text-slate-500 mb-1">Risk Score</p>
          <p className="text-sm text-orange-400 font-bold">
            {lastResult.riskScore}/100
          </p>
        </div>

        <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800">
          <p className="text-xs text-slate-500 mb-1">ML Classification</p>
          <p className={`text-sm font-bold ${
            mlResult?.isAnomalous ? 'text-orange-400' : 'text-emerald-400'
          }`}>
            {mlResult
              ? mlResult.isAnomalous
                ? 'ANOMALOUS'
                : 'NORMAL'
              : 'NOT AVAILABLE'}
          </p>
        </div>

        <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800">
          <p className="text-xs text-slate-500 mb-1">Asset Criticality</p>
          <p className="text-sm text-white font-semibold uppercase">
            {lastInput.assetCriticality}
          </p>
        </div>
      </div>

      <div className="mt-4 p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/15">
        <p className="text-xs text-slate-500 mb-1">Simulation Notice</p>
        <p className="text-sm text-slate-300">
          Recommended mitigation actions are presented for defensive
          decision support only. No real network or system changes are
          performed.
        </p>
      </div>
    </div>
  </Card>
)}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Mitigations', value: stats.active, icon: Loader2, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', spin: true },
          { label: 'Completed Today', value: stats.completed, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
          { label: 'Pending Actions', value: stats.pending, icon: Clock, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
          { label: 'Avg Effectiveness', value: `${stats.avgEffectiveness}%`, icon: Zap, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={`rounded-xl p-4 border ${stat.bg} ${stat.border}`}>
              <div className="flex items-center justify-between">
                <span className={`text-2xl font-bold tabular-nums ${stat.color}`}>{stat.value}</span>
                <Icon className={`w-5 h-5 ${stat.color} ${stat.spin ? 'animate-spin' : ''}`} />
              </div>
              <p className="text-xs text-slate-400 mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <Card>
        <CardHeader
          title="Mitigation Playbook"
          subtitle="Active and completed automated response actions"
          action={
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Wrench className="w-4 h-4" />
              {stats.automated} of {stats.total} fully automated
            </div>
          }
        />
        <div className="px-5 pb-5 space-y-3">
          {mitigationActions.map((action) => {
            const auto = automationConfig[action.automationLevel];
            const AutoIcon = auto.icon;
            const stIcon = statusIcon[action.status];
            const StIcon = stIcon.icon;

            return (
              <div
                key={action.id}
                className="p-4 rounded-lg bg-slate-800/30 border border-slate-800 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-lg ${auto.bg} flex items-center justify-center flex-shrink-0`}>
                    <AutoIcon className={`w-5 h-5 ${auto.color}`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <p className="text-sm text-white font-medium">{action.action}</p>
                      <StatusBadge status={action.status} />
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500 flex-wrap">
                      <span className="font-mono">{action.threatId}</span>
                      <span>{action.threatName}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Started {action.initiatedAt}
                        {action.completedAt && ` → Done ${action.completedAt}`}
                      </span>
                    </div>

                    {action.status === 'completed' && action.effectiveness > 0 && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-slate-500">Effectiveness</span>
                          <span className="text-emerald-400 font-medium">{action.effectiveness}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${action.effectiveness}%` }} />
                        </div>
                      </div>
                    )}

                    {action.status === 'in-progress' && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-slate-500">Progress</span>
                          <span className="text-yellow-400 font-medium">{action.effectiveness}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full rounded-full bg-yellow-500 animate-pulse transition-all duration-500" style={{ width: `${Math.max(action.effectiveness, 15)}%` }} />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <StIcon className={`w-5 h-5 ${stIcon.color} ${stIcon.spin ? 'animate-spin' : ''}`} />
                    <span className={`text-[10px] ${auto.color} font-medium`}>{auto.text}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card>
          <CardHeader title="Automation Rate" subtitle="Response actions by type" />
          <div className="px-5 pb-5 space-y-3">
            {Object.entries(automationConfig).map(([key, config]) => {
              const count = mitigationActions.filter((a) => a.automationLevel === key).length;
              const pct = Math.round((count / mitigationActions.length) * 100);
              return (
                <div key={key}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-slate-300">{config.text}</span>
                    <span className="text-slate-500">{count} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${config.bg.replace('/10', '')} transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader title="Response Time Metrics" subtitle="Average time from detection to mitigation" />
          <div className="px-5 pb-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Detection', value: '1.2s', color: 'text-cyan-400' },
                { label: 'Triage', value: '4.8s', color: 'text-yellow-400' },
                { label: 'Decision', value: '2.1s', color: 'text-orange-400' },
                { label: 'Execution', value: '8.5s', color: 'text-emerald-400' },
              ].map((metric) => (
                <div key={metric.label} className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                  <p className={`text-xl font-bold tabular-nums ${metric.color}`}>{metric.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{metric.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/15">
              <span className="text-sm text-slate-400">Total mean time to mitigate (MTTM)</span>
              <span className="text-lg font-bold text-cyan-400 tabular-nums">16.6s</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
