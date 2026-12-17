import { useState } from 'react';
import { FlaskConical, Download, RotateCcw, Trash2, Zap, ShieldAlert, TrendingUp, Layers, Terminal, AlertCircle, CheckCircle2 } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';
import ThreatDistributionChart from '@/components/synthetic/ThreatDistributionChart';
import { generateSyntheticEvents, summarizeEvents, getThreatTypeDistribution } from '@/services/syntheticGenerator';
import { exportEventsToCsv } from '@/services/csvExport';
import { analyzeThreat } from '@/services/threatAnalysis';
import { detectAnomaly } from '@/services/mlAnomalyDetector';
import { useAnalysisContext } from '@/context/AnalysisContext';
import { severityColors } from '@/data/demoData';
import type {
  SyntheticThreatEvent,
  SyntheticGeneratorConfig,
  SimulationEventType,
  AssetCriticality,
  GeneratorSeverity,
  GeneratorFrequency,
} from '@/types';

const THREAT_TYPES: { value: SimulationEventType | 'random'; label: string }[] = [
  { value: 'random', label: 'Random (Mixed)' },
  { value: 'brute_force', label: 'Brute Force' },
  { value: 'port_scan', label: 'Port Scan' },
  { value: 'phishing', label: 'Phishing' },
  { value: 'malware', label: 'Malware' },
  { value: 'sql_injection', label: 'SQL Injection Simulation' },
  { value: 'suspicious_network', label: 'Suspicious Network Activity' },
  { value: 'failed_login', label: 'Failed Login' },
];

const COUNT_OPTIONS = [1, 5, 10, 25, 50];
const SEVERITY_OPTIONS: GeneratorSeverity[] = ['random', 'low', 'moderate', 'medium', 'high', 'critical'];
const FREQUENCY_OPTIONS: GeneratorFrequency[] = ['low', 'medium', 'high'];
const CRITICALITY_OPTIONS: (AssetCriticality | 'random')[] = ['random', 'low', 'medium', 'high', 'critical'];

const selectClass =
  'w-full bg-slate-800/60 border border-slate-700/50 text-sm text-slate-200 rounded-lg px-3 py-2.5 outline-none focus:border-cyan-500/40 transition-colors capitalize';
const labelClass = 'block text-xs font-medium text-slate-400 mb-1.5';
const btnGroupClass = 'py-2 rounded-lg text-xs font-medium transition-colors capitalize';

type Notification = { type: 'success' | 'error'; message: string } | null;

export default function SyntheticThreatGenerator() {
  const { setAnalysis } = useAnalysisContext();
  const [config, setConfig] = useState<SyntheticGeneratorConfig>({
    threatType: 'random',
    count: 10,
    severity: 'random',
    frequency: 'medium',
    assetCriticality: 'random',
  });

  const [events, setEvents] = useState<SyntheticThreatEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<Notification>(null);

  const summary = summarizeEvents(events);
  const distribution = getThreatTypeDistribution(events);
  const hasEvents = events.length > 0;

  const handleGenerate = () => {
    setIsLoading(true);
    setNotification(null);

    setTimeout(async () => {
      const generated = generateSyntheticEvents(config);
      setEvents(generated);
      if (generated.length > 0) {
        const event = generated[0];

        const analysisInput = {
          eventType: event.threatType,
          sourceIp: event.sourceIp,
          destinationIp: event.destinationIp,
          sourcePort: String(event.sourcePort),
          destinationPort: String(event.destinationPort),
          failedLoginAttempts: event.failedAttempts,
          eventFrequency: event.eventFrequency,
          assetCriticality: event.assetCriticality,
          description: event.description,
        };

        const analysisResult = analyzeThreat(analysisInput);

        const mlResult = await detectAnomaly({
          failedLoginAttempts: event.failedAttempts,
          eventFrequency: event.eventFrequency,
          destinationPort: Number(event.destinationPort),
          assetCriticality: event.assetCriticality,
        });

        setAnalysis(analysisResult, analysisInput, mlResult);
      }
      setIsLoading(false);
      setNotification({
        type: 'success',
        message: `Generated ${generated.length} synthetic event(s) — avg risk score: ${summary.avgRiskScore || Math.round(generated.reduce((s, e) => s + e.riskScore, 0) / generated.length)}`,
      });
    }, 1200);
  };

  const handleGenerateAgain = () => {
    handleGenerate();
  };

  const handleClear = () => {
    setEvents([]);
    setNotification(null);
  };

  const handleExport = () => {
    if (events.length === 0) return;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    exportEventsToCsv(events, `synthetic-threats-${timestamp}.csv`);
    setNotification({ type: 'success', message: `Exported ${events.length} events to CSV` });
  };

  return (
    <div className="space-y-5">
      {notification && (
        <div
          className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${
            notification.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span className="text-sm font-medium">{notification.message}</span>
          <button onClick={() => setNotification(null)} className="ml-auto text-slate-500 hover:text-white">
            <AlertCircle className="w-4 h-4 rotate-45" />
          </button>
        </div>
      )}

      <Card>
        <CardHeader
          title="Synthetic Threat Generator"
          subtitle="Generate realistic cybersecurity simulation events for testing and training"
          action={
            <span className="flex items-center gap-1.5 text-xs text-cyan-400">
              <Terminal className="w-3.5 h-3.5" /> Simulation Mode
            </span>
          }
        />
        <div className="px-5 pb-5">
          <div className="flex items-center gap-2 px-3 py-2 mb-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span className="text-xs text-amber-400">
              All generated events use fictional data and private IP ranges only. No real systems are contacted, scanned, or attacked.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Threat Type</label>
              <select
                value={config.threatType}
                onChange={(e) => setConfig((c) => ({ ...c, threatType: e.target.value as SimulationEventType | 'random' }))}
                className={selectClass}
              >
                {THREAT_TYPES.map((t) => (
                  <option key={t.value} value={t.value} className="bg-slate-800">{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Number of Events</label>
              <div className="grid grid-cols-5 gap-1.5">
                {COUNT_OPTIONS.map((n) => (
                  <button
                    key={n}
                    onClick={() => setConfig((c) => ({ ...c, count: n }))}
                    className={`${btnGroupClass} ${
                      config.count === n
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Severity</label>
              <div className="grid grid-cols-3 gap-1.5">
                {SEVERITY_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setConfig((c) => ({ ...c, severity: s }))}
                    className={`${btnGroupClass} ${
                      config.severity === s
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {s === 'random' ? 'Random' : s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Event Frequency</label>
              <div className="grid grid-cols-3 gap-1.5">
                {FREQUENCY_OPTIONS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setConfig((c) => ({ ...c, frequency: f }))}
                    className={`${btnGroupClass} ${
                      config.frequency === f
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Asset Criticality</label>
              <div className="grid grid-cols-5 gap-1.5">
                {CRITICALITY_OPTIONS.map((cr) => (
                  <button
                    key={cr}
                    onClick={() => setConfig((c) => ({ ...c, assetCriticality: cr }))}
                    className={`${btnGroupClass} ${
                      config.assetCriticality === cr
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {cr === 'random' ? 'Rand' : cr.slice(0, 4)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-5">
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-teal-600 text-white font-bold text-sm tracking-wide hover:from-cyan-400 hover:to-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-cyan-500/20"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  GENERATING...
                </>
              ) : (
                <>
                  <FlaskConical className="w-5 h-5" /> GENERATE SYNTHETIC EVENTS
                </>
              )}
            </button>
            {hasEvents && (
              <>
                <button
                  onClick={handleGenerateAgain}
                  disabled={isLoading}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-sm font-medium hover:bg-slate-700 disabled:opacity-50 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" /> Generate Again
                </button>
                <button
                  onClick={handleExport}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 transition-colors"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
                <button
                  onClick={handleClear}
                  disabled={isLoading}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 text-sm font-medium hover:bg-slate-700 hover:text-white disabled:opacity-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" /> Clear
                </button>
              </>
            )}
          </div>
        </div>
      </Card>

      {hasEvents && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Events Generated', value: summary.total, icon: Zap, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
              { label: 'High/Critical Events', value: summary.highCritical, icon: ShieldAlert, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
              { label: 'Average Risk Score', value: summary.avgRiskScore, icon: TrendingUp, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
              { label: 'Most Common Threat', value: summary.mostCommonThreat, icon: Layers, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', isText: true },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className={`rounded-xl p-4 border ${stat.bg} ${stat.border}`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-bold tabular-nums ${stat.color} ${stat.isText ? 'text-sm' : 'text-2xl'}`}>
                      {stat.value}
                    </span>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{stat.label}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card>
              <CardHeader title="Threat Type Distribution" subtitle="Breakdown of generated event types" />
              <div className="px-5 pb-5">
                <ThreatDistributionChart data={distribution} />
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader
                title="Generated Synthetic Events"
                subtitle={`${events.length} records — all labeled SYNTHETIC / SIMULATION`}
                action={
                  <span className="text-xs px-2 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-medium">
                    SYNTHETIC / SIMULATION
                  </span>
                }
              />
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-2.5">Event ID</th>
                      <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-2.5 hidden lg:table-cell">Time</th>
                      <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-2.5">Threat</th>
                      <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-2.5 hidden md:table-cell">Source IP</th>
                      <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-2.5 hidden xl:table-cell">Dest IP</th>
                      <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-2.5">Port</th>
                      <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-2.5">Severity</th>
                      <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-4 py-2.5">Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event) => {
                      const sevConfig = severityColors[
                        event.severity === 'moderate' ? 'low' :
                        event.severity === 'medium' ? 'medium' :
                        event.severity === 'low' ? 'low' :
                        event.severity
                      ];
                      return (
                        <tr key={event.eventId} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                          <td className="px-4 py-2.5">
                            <span className="text-xs text-slate-400 font-mono">{event.eventId}</span>
                          </td>
                          <td className="px-4 py-2.5 hidden lg:table-cell">
                            <span className="text-xs text-slate-500 tabular-nums">
                              {new Date(event.timestamp).toLocaleTimeString('en-US', { hour12: false })}
                            </span>
                          </td>
                          <td className="px-4 py-2.5">
                            <span className="text-sm text-slate-300">{event.threatLabel}</span>
                          </td>
                          <td className="px-4 py-2.5 hidden md:table-cell">
                            <span className="text-xs text-slate-500 font-mono">{event.sourceIp}</span>
                          </td>
                          <td className="px-4 py-2.5 hidden xl:table-cell">
                            <span className="text-xs text-slate-500 font-mono">{event.destinationIp}</span>
                          </td>
                          <td className="px-4 py-2.5">
                            <span className="text-xs text-slate-500 font-mono">{event.destinationPort}</span>
                          </td>
                          <td className="px-4 py-2.5">
                            <span className={`inline-flex items-center gap-1.5 rounded-full border ${sevConfig.bg} ${sevConfig.text} ${sevConfig.border} px-2 py-0.5 text-xs font-medium`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${sevConfig.dot}`} />
                              {event.severity}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <span className={`text-sm font-bold tabular-nums ${
                              event.riskScore >= 81 ? 'text-red-400' :
                              event.riskScore >= 61 ? 'text-orange-400' :
                              event.riskScore >= 41 ? 'text-yellow-400' :
                              event.riskScore >= 21 ? 'text-blue-400' : 'text-emerald-400'
                            }`}>{event.riskScore}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {events.length > 0 && (
                <div className="px-5 py-3 border-t border-slate-800">
                  <p className="text-xs text-slate-600">
                    Showing {events.length} synthetic event(s) · All data is fictional and generated for simulation purposes only
                  </p>
                </div>
              )}
            </Card>
          </div>
        </>
      )}

      {!hasEvents && !isLoading && (
        <Card>
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="relative mb-4">
              <div className="absolute inset-0 bg-cyan-500/10 blur-2xl rounded-full" />
              <div className="relative w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                <FlaskConical className="w-7 h-7 text-slate-500" />
              </div>
            </div>
            <h3 className="text-white font-semibold text-base mb-1">No Synthetic Events Generated Yet</h3>
            <p className="text-sm text-slate-500 text-center max-w-md">
              Configure the options above and click "Generate Synthetic Events" to create realistic cybersecurity simulation data for testing the threat detection and risk analysis modules.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
