import { useAnalysisContext } from '@/context/AnalysisContext';
import { ShieldAlert, ShieldCheck, Activity, Zap, TrendingUp } from 'lucide-react';
import StatCard from '@/components/ui/StatCard';
import Card, { CardHeader } from '@/components/ui/Card';
import RiskScoreCard from '@/components/ui/RiskScoreCard';
import BarChart from '@/components/charts/BarChart';
import DonutChart from '@/components/charts/DonutChart';
import SeverityBadge from '@/components/ui/SeverityBadge';
import GlobalThreatMonitor from '@/components/threats/GlobalThreatMonitor';
import NidsMonitor from '@/components/threats/NidsMonitor';
import {
  threatStats,
  threats,
  securityEvents,
  threatTrendData,
  attackTypeData,
} from '@/data/demoData';

export default function Dashboard() {
  const { history } = useAnalysisContext();

  const topThreats = threats.slice(0, 5);
  const liveEvents = history.map((entry, index) => ({    id: `ANL-${index + 1}`,
    timestamp: new Date(entry.result.analyzedAt).toLocaleTimeString('en-US', {
      hour12: false,
    }),
    severity:
    entry.result.severity === 'moderate'
      ? 'medium'
      : entry.result.severity,    event: `${entry.result.threatCategory} detected — Risk Score ${entry.result.riskScore}/100`,
    source: entry.input.sourceIp || 'Threat Detection',
  }));
  
  const recentEvents = [
    ...[...liveEvents].reverse(),
    ...securityEvents,
  ].slice(0, 6);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Active Threats"
          value={threatStats.activeThreats}
          icon={ShieldAlert}
          iconColor="bg-red-500/80"
          trend={{ value: '+12%', up: false }}
          sparkData={[15, 22, 18, 28, 31, 35, 38]}
          sparkColor="#ef4444"
        />
        <StatCard
          label="Threats Blocked (24h)"
          value={threatStats.blockedAttacks.toLocaleString()}
          icon={ShieldCheck}
          iconColor="bg-emerald-500/80"
          trend={{ value: '+8%', up: true }}
          sparkData={[6200, 7100, 7500, 8000, 8400, 8700, 8932]}
          sparkColor="#22c55e"
        />
        <StatCard
          label="Avg Risk Score"
          value={threatStats.avgRiskScore}
          icon={Activity}
          iconColor="bg-orange-500/80"
          trend={{ value: '-5%', up: true }}
          sparkData={[72, 70, 74, 69, 71, 68, 67]}
          sparkColor="#f97316"
        />
        <StatCard
          label="Resolved Today"
          value={threatStats.resolvedToday}
          icon={Zap}
          iconColor="bg-cyan-500/80"
          trend={{ value: '+23%', up: true }}
          sparkData={[89, 102, 115, 128, 135, 140, 142]}
          sparkColor="#06b6d4"
        />
      </div>

      <GlobalThreatMonitor />
      <NidsMonitor />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Threat Activity — Past 7 Days"
            subtitle="Stacked threat detections by severity"
            action={
              <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
                <TrendingUp className="w-3.5 h-3.5" /> Trending down
              </span>
            }
          />
          <div className="px-5 pb-5">
            <BarChart data={threatTrendData} />
          </div>
        </Card>

        <Card className="flex flex-col">
          <CardHeader title="System Risk Score" subtitle="Real-time aggregate score" />
          <div className="flex-1 flex items-center justify-center px-5 pb-5">
            <RiskScoreCard score={threatStats.avgRiskScore} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card>
          <CardHeader title="Attack Distribution" subtitle="By threat type (24h)" />
          <div className="px-5 pb-5">
            <DonutChart data={attackTypeData} />
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title="Active Threat Feed"
            subtitle="Top priority threats requiring attention"
            action={<span className="text-xs text-slate-500">5 of {threatStats.activeThreats} shown</span>}
          />
          <div className="px-5 pb-5 space-y-2.5">
            {topThreats.map((threat) => (
              <div
                key={threat.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/40 border border-slate-800 hover:border-slate-700 transition-colors"
              >
                <SeverityBadge severity={threat.severity} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">{threat.name}</p>
                  <p className="text-xs text-slate-500 truncate">{threat.id} · {threat.targetAsset} · {threat.detectedAt.split(' ')[1]}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-lg font-bold tabular-nums ${
                    threat.riskScore >= 80 ? 'text-red-400' :
                    threat.riskScore >= 60 ? 'text-orange-400' : 'text-yellow-400'
                  }`}>{threat.riskScore}</p>
                  <p className="text-[10px] text-slate-600">risk</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Recent Security Events"
          subtitle="Live event stream from SIEM correlation engine"
          action={
            <span className="flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live
            </span>
          }
        />
        <div className="px-5 pb-5">
          <div className="space-y-0">
            {recentEvents.map((event, idx) => (
              <div
                key={event.id}
                className={`flex items-center gap-3 py-2.5 ${idx !== recentEvents.length - 1 ? 'border-b border-slate-800/50' : ''}`}
              >
                <span className="text-xs text-slate-600 tabular-nums w-16 flex-shrink-0">{event.timestamp}</span>
                <SeverityBadge severity={event.severity} />
                <span className="text-sm text-slate-300 flex-1 truncate">{event.event}</span>
                <span className="text-xs text-slate-600 hidden sm:block">{event.source}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
