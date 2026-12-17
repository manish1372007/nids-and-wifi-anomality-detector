import { BarChart3, TrendingDown, TrendingUp, Globe, Server, Users } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';
import BarChart from '@/components/charts/BarChart';
import DonutChart from '@/components/charts/DonutChart';
import AreaChart from '@/components/charts/AreaChart';
import { threatTrendData, attackTypeData } from '@/data/demoData';

export default function SecurityAnalytics() {
  const trafficData = [3200, 4100, 3800, 5200, 6800, 7200, 5900, 8400, 6100, 4500, 3800, 4200];
  const blockedData = [2800, 3600, 3300, 4700, 6200, 6800, 5400, 7900, 5600, 4000, 3300, 3700];

  const topAssets = [
    { asset: 'VPN-GW-03', attacks: 412, trend: 15 },
    { asset: 'WEB-PORTAL-02', attacks: 287, trend: 8 },
    { asset: 'EDGE-RT-01', attacks: 256, trend: -3 },
    { asset: 'FIN-DB-01', attacks: 198, trend: 22 },
    { asset: 'FS-04', attacks: 145, trend: -8 },
    { asset: 'MAIL-SRV-01', attacks: 132, trend: 5 },
  ];

  const geoData = [
    { region: 'North America', attacks: 3842, pct: 31 },
    { region: 'Europe', attacks: 2901, pct: 23 },
    { region: 'Asia Pacific', attacks: 2456, pct: 20 },
    { region: 'South America', attacks: 1203, pct: 10 },
    { region: 'Africa', attacks: 987, pct: 8 },
    { region: 'Other', attacks: 857, pct: 8 },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader
            title="Threat Detection Trends"
            subtitle="Weekly stacked detections by severity"
            action={<span className="text-xs text-emerald-400 flex items-center gap-1"><TrendingDown className="w-3.5 h-3.5" /> -7% vs last week</span>}
          />
          <div className="px-5 pb-5">
            <BarChart data={threatTrendData} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Attack Type Distribution" subtitle="Threats categorized by vector (24h)" />
          <div className="px-5 pb-5">
            <DonutChart data={attackTypeData} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Network Traffic Analysis"
            subtitle="Total vs blocked traffic (last 12 hours)"
            action={<span className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-cyan-400"><span className="w-2.5 h-2.5 rounded-sm bg-cyan-500" /> Total</span>
              <span className="flex items-center gap-1.5 text-emerald-400"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Blocked</span>
            </span>}
          />
          <div className="px-5 pb-5">
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">Total Traffic (requests/sec)</p>
                <AreaChart data={trafficData} color="#06b6d4" height={80} />
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Blocked Traffic (requests/sec)</p>
                <AreaChart data={blockedData} color="#22c55e" height={80} />
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Geographic Distribution" subtitle="Attack sources by region" />
          <div className="px-5 pb-5 space-y-3">
            {geoData.map((geo) => (
              <div key={geo.region}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Globe className="w-3.5 h-3.5 text-slate-500" />
                    {geo.region}
                  </span>
                  <span className="text-slate-500 tabular-nums">{geo.attacks.toLocaleString()}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-cyan-500 transition-all duration-500" style={{ width: `${geo.pct * 3}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="Most Targeted Assets" subtitle="Top 6 assets under attack (24h)" />
          <div className="px-5 pb-5 space-y-2">
            {topAssets.map((asset, idx) => (
              <div key={asset.asset} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/30 border border-slate-800">
                <span className="text-xs text-slate-600 font-mono w-5">#{idx + 1}</span>
                <Server className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span className="text-sm text-slate-300 font-mono flex-1">{asset.asset}</span>
                <span className="text-sm text-white font-bold tabular-nums">{asset.attacks}</span>
                <span className={`text-xs flex items-center gap-0.5 ${asset.trend > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {asset.trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {Math.abs(asset.trend)}%
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Security Posture KPIs" subtitle="Key performance indicators" />
          <div className="px-5 pb-5">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Mean Time to Detect', value: '1.2s', icon: BarChart3, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
                { label: 'Mean Time to Respond', value: '16.6s', icon: TrendingDown, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                { label: 'False Positive Rate', value: '2.3%', icon: BarChart3, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
                { label: 'Threat Coverage', value: '98.7%', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                { label: 'Auto-Mitigation Rate', value: '73%', icon: TrendingUp, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
                { label: 'Endpoint Compliance', value: '96%', icon: Server, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div key={kpi.label} className={`p-4 rounded-lg border border-slate-800 ${kpi.bg}`}>
                    <Icon className={`w-5 h-5 ${kpi.color} mb-2`} />
                    <p className={`text-xl font-bold tabular-nums ${kpi.color}`}>{kpi.value}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{kpi.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
