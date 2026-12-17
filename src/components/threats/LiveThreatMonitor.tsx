import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, CheckCircle2, Clock3, Radio, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAnalysisContext } from '@/context/AnalysisContext';

interface SimulatedThreat {
  id: string;
  name: string;
  type: string;
  severity: 'high' | 'critical' | 'medium';
  source: string;
  target: string;
  detectedAt: string;
  status: 'detected' | 'blocked';
}

interface ThreatAlert {
  id: string;
  message: string;
  timestamp: string;
}

const scenarios = [
  { name: 'Credential-stuffing pattern', type: 'Brute force', severity: 'high' as const, source: '198.51.100.24', target: 'DEMO-VPN-01' },
  { name: 'Suspicious outbound beacon', type: 'Network activity', severity: 'critical' as const, source: '203.0.113.17', target: 'DEMO-WS-04' },
  { name: 'Malicious attachment signature', type: 'Malware', severity: 'medium' as const, source: '192.0.2.42', target: 'DEMO-MAIL-02' },
];

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function LiveThreatMonitor() {
  const { publishThreatAlert } = useAnalysisContext();
  const [monitoring, setMonitoring] = useState(false);
  const [autoBlock, setAutoBlock] = useState(true);
  const [events, setEvents] = useState<SimulatedThreat[]>([]);
  const [alerts, setAlerts] = useState<ThreatAlert[]>([]);
  const nextScenario = useRef(0);

  const detectThreat = useCallback(() => {
    const scenario = scenarios[nextScenario.current % scenarios.length];
    nextScenario.current += 1;
    const timestamp = new Date();
    const id = `SIM-${String(nextScenario.current).padStart(4, '0')}`;
    const status = autoBlock ? 'blocked' : 'detected';
    const event: SimulatedThreat = { ...scenario, id, detectedAt: formatTime(timestamp), status };
    const alert: ThreatAlert = {
      id,
      message: autoBlock
        ? `${scenario.name} detected and automatically blocked (simulation).`
        : `${scenario.name} detected; automatic blocking is off.`,
      timestamp: formatTime(timestamp),
    };

    setEvents((current) => [event, ...current].slice(0, 12));
    setAlerts((current) => [alert, ...current].slice(0, 8));
    publishThreatAlert({
      id,
      name: scenario.name,
      severity: scenario.severity,
      source: scenario.source,
      target: scenario.target,
      status,
      timestamp: formatTime(timestamp),
    });
  }, [autoBlock, publishThreatAlert]);

  useEffect(() => {
    if (!monitoring) return undefined;
    const interval = window.setInterval(detectThreat, 10000);
    return () => window.clearInterval(interval);
  }, [monitoring, detectThreat]);

  const startMonitoring = () => {
    detectThreat();
    setMonitoring(true);
  };

  const blockedCount = events.filter((event) => event.status === 'blocked').length;

  return (
    <div className="space-y-5">
      <section className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 lg:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 shrink-0 rounded-lg flex items-center justify-center ${monitoring ? 'bg-emerald-500/10 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-white font-semibold">Live threat monitor</h2>
                <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded border border-amber-500/25 text-amber-300 bg-amber-500/5">Simulation only</span>
              </div>
              <p className="text-sm text-slate-400 mt-1">Stream sample detections and record the simulated response in the alert feed.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={autoBlock}
                onChange={(event) => setAutoBlock(event.target.checked)}
                className="accent-emerald-400 w-4 h-4"
              />
              Auto-block (simulation)
            </label>
            <button
              onClick={monitoring ? () => setMonitoring(false) : startMonitoring}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold ${monitoring ? 'bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700' : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'}`}
            >
              {monitoring ? <Activity className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
              {monitoring ? 'Pause monitor' : 'Start live monitor'}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-5 sm:max-w-md">
          <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
            <p className="text-2xl font-bold text-white tabular-nums">{events.length}</p>
            <p className="text-xs text-slate-500 mt-1">Sample detections</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
            <p className="text-2xl font-bold text-emerald-300 tabular-nums">{blockedCount}</p>
            <p className="text-xs text-slate-500 mt-1">Simulated blocks</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)] gap-5">
        <section className="bg-slate-900/60 border border-slate-800 rounded-xl">
          <header className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Threat activity</h3>
              <p className="text-xs text-slate-500 mt-1">Sample events arrive every 10 seconds while monitoring is on.</p>
            </div>
            {monitoring && <span className="flex items-center gap-1.5 text-xs text-emerald-300"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Monitoring</span>}
          </header>
          <div className="p-4 space-y-2 max-h-[460px] overflow-y-auto">
            {events.map((event) => (
              <article key={event.id} className="p-3 rounded-lg border border-slate-800 bg-slate-950/40">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-[10px] uppercase font-semibold px-2 py-1 rounded border ${event.severity === 'critical' ? 'text-red-300 bg-red-500/10 border-red-500/20' : event.severity === 'high' ? 'text-orange-300 bg-orange-500/10 border-orange-500/20' : 'text-amber-300 bg-amber-500/10 border-amber-500/20'}`}>{event.severity}</span>
                  <span className="text-xs font-mono text-slate-500">{event.id}</span>
                  <span className={`ml-auto inline-flex items-center gap-1 text-xs ${event.status === 'blocked' ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {event.status === 'blocked' ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                    {event.status === 'blocked' ? 'Blocked (simulated)' : 'Detected'}
                  </span>
                </div>
                <h4 className="text-sm text-slate-100 font-medium mt-2">{event.name}</h4>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                  <span>{event.type}</span><span>Source: {event.source}</span><span>Target: {event.target}</span>
                  <span className="inline-flex items-center gap-1"><Clock3 className="w-3 h-3" />{event.detectedAt}</span>
                </div>
              </article>
            ))}
            {events.length === 0 && <p className="text-sm text-slate-500 text-center py-12">Start the monitor to receive simulated threat events.</p>}
          </div>
        </section>

        <section className="bg-slate-900/60 border border-slate-800 rounded-xl">
          <header className="px-5 py-4 border-b border-slate-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <div>
              <h3 className="text-sm font-semibold text-white">Response alerts</h3>
              <p className="text-xs text-slate-500 mt-1">Detection and response activity</p>
            </div>
          </header>
          <div className="p-4 space-y-2 max-h-[460px] overflow-y-auto" aria-live="polite">
            {alerts.map((alert) => (
              <div key={alert.id} role="status" className={`p-3 rounded-lg border ${alert.message.includes('blocked') ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-amber-500/20 bg-amber-500/5'}`}>
                <p className={`text-sm leading-relaxed ${alert.message.includes('blocked') ? 'text-emerald-200' : 'text-amber-200'}`}>{alert.message}</p>
                <p className="text-[11px] text-slate-500 mt-2">{alert.id} · {alert.timestamp}</p>
              </div>
            ))}
            {alerts.length === 0 && <p className="text-sm text-slate-500 text-center py-12">Response alerts will appear here.</p>}
          </div>
        </section>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed">This demo generates synthetic events and changes only its in-page status. It does not monitor real traffic, contact a security service, or block network activity.</p>
    </div>
  );
}