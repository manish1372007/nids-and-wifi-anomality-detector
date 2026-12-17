import { useState } from 'react';
import { Filter, Search, ShieldAlert, MapPin, Target, Clock, Cpu, AlertCircle, CheckCircle2, Terminal } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';
import SeverityBadge from '@/components/ui/SeverityBadge';
import StatusBadge from '@/components/ui/StatusBadge';
import ThreatAnalysisForm from '@/components/threats/ThreatAnalysisForm';
import ThreatAnalysisResultPanel from '@/components/threats/ThreatAnalysisResultPanel';
import LiveThreatMonitor from '@/components/threats/LiveThreatMonitor';
import { threats, threatStats } from '@/data/demoData';
import { analyzeThreat, validateAnalysisInput } from '@/services/threatAnalysis';
import { detectAnomaly, type MLAnomalyResult } from '@/services/mlAnomalyDetector';
import { useAnalysisContext } from '@/context/AnalysisContext';
import type { Severity, ThreatStatus, ThreatAnalysisInput, ThreatAnalysisResult } from '@/types';

const severities: (Severity | 'all')[] = ['all', 'critical', 'high', 'medium', 'low'];
const statuses: (ThreatStatus | 'all')[] = ['all', 'active', 'mitigating', 'monitoring', 'resolved'];

const defaultInput: ThreatAnalysisInput = {
  eventType: 'brute_force',
  sourceIp: '',
  destinationIp: '',
  sourcePort: '',
  destinationPort: '',
  failedLoginAttempts: 0,
  eventFrequency: 0,
  assetCriticality: 'medium',
  description: '',
};

type Notification = { type: 'success' | 'error'; message: string } | null;

export default function ThreatDetection() {
  const [mode, setMode] = useState<'analysis' | 'monitor'>('analysis');
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ThreatStatus | 'all'>('all');
  const [selected, setSelected] = useState(threats[0]);

  const [formInput, setFormInput] = useState<ThreatAnalysisInput>(defaultInput);
  const [result, setResult] = useState<ThreatAnalysisResult | null>(null);
const [mlResult, setMlResult] = useState<MLAnomalyResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<Notification>(null);
  const [showResult, setShowResult] = useState(false);
  const { setAnalysis } = useAnalysisContext();

  const handleFieldChange = (field: keyof ThreatAnalysisInput, value: string | number) => {
    setFormInput((prev) => ({ ...prev, [field]: value }));
  };

  const handleClear = () => {
    setFormInput(defaultInput);
    setResult(null);
    setShowResult(false);
    setNotification(null);
  };

  const handleAnalyze = async() => {
    setNotification(null);

    const errors = validateAnalysisInput(formInput);
    if (errors.length > 0) {
      setNotification({ type: 'error', message: errors[0] });
      return;
    }

    setIsLoading(true);
    setResult(null);

    setTimeout(async() => {
      const analysisResult = analyzeThreat(formInput);
	const anomalyResult = await detectAnomaly({
  failedLoginAttempts: formInput.failedLoginAttempts,
  eventFrequency: formInput.eventFrequency,
  destinationPort: Number(formInput.destinationPort) || 0,
  assetCriticality: formInput.assetCriticality,
});

setMlResult(anomalyResult);
      setResult(analysisResult);
      setShowResult(true);
      setIsLoading(false);
      setAnalysis(analysisResult, formInput, anomalyResult);
      setNotification({ type: 'success', message: `Analysis complete — risk score: ${analysisResult.riskScore}/100 (${analysisResult.severity.toUpperCase()})` });
    }, 1500);
  };

  const handleAnalyzeAgain = () => {
    setShowResult(false);
    setResult(null);
  };

  const filtered = threats.filter((t) => {
    if (search && !t.name.toLowerCase().includes(search.toLowerCase()) && !t.id.toLowerCase().includes(search.toLowerCase())) return false;
    if (severityFilter !== 'all' && t.severity !== severityFilter) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    return true;
  });

  const counts = {
    critical: threats.filter((t) => t.severity === 'critical').length,
    high: threats.filter((t) => t.severity === 'high').length,
    medium: threats.filter((t) => t.severity === 'medium').length,
    low: threats.filter((t) => t.severity === 'low').length,
  };

  return (
    <div className="space-y-5">
      {notification && (
        <div
          className={`flex items-center gap-3 px-4 py-3 rounded-lg border animate-in fade-in slide-in-from-top-2 duration-300 ${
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
          <button
            onClick={() => setNotification(null)}
            className="ml-auto text-slate-500 hover:text-white"
          >
            <span className="sr-only">Dismiss</span>
            <AlertCircle className="w-4 h-4 rotate-45" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-1 rounded-lg border border-slate-800 bg-slate-900/60 p-1 w-fit" role="tablist" aria-label="Threat detection tools">
        {[
          { id: 'analysis', label: 'Threat Analysis' },
          { id: 'monitor', label: 'Live Threats' },
        ].map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => setMode(tab.id as typeof mode)}
            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${mode === tab.id ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-400 hover:text-white'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === 'monitor' && <LiveThreatMonitor />}

      {mode === 'analysis' && <>
      <Card>
        <CardHeader
          title="Threat Analysis Simulation Engine"
          subtitle="Defensive cybersecurity simulation — no real network scanning or attacks are performed"
          action={
            <span className="flex items-center gap-1.5 text-xs text-cyan-400">
              <Terminal className="w-3.5 h-3.5" /> Simulation Mode
            </span>
          }
        />
        <div className="px-5 pb-5">
          {!showResult || !result ? (
            <ThreatAnalysisForm
              values={formInput}
              onChange={handleFieldChange}
              onAnalyze={handleAnalyze}
              onClear={handleClear}
              isLoading={isLoading}
            />
          ) : (
            <ThreatAnalysisResultPanel
  result={result}
  mlResult={mlResult}
  onAnalyzeAgain={handleAnalyzeAgain}
/>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Critical', count: counts.critical, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
          { label: 'High', count: counts.high, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
          { label: 'Medium', count: counts.medium, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
          { label: 'Low', count: counts.low, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
        ].map((item) => (
          <div key={item.label} className={`rounded-xl p-4 border ${item.bg} ${item.border}`}>
            <div className="flex items-center justify-between">
              <span className={`text-2xl font-bold tabular-nums ${item.color}`}>{item.count}</span>
              <ShieldAlert className={`w-5 h-5 ${item.color}`} />
            </div>
            <p className="text-xs text-slate-400 mt-1">{item.label} severity threats</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader title="Threat Detection Feed" subtitle={`${filtered.length} threats detected · ${threatStats.activeThreats} active`} />
          <div className="px-5 pb-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50 flex-1">
                <Search className="w-4 h-4 text-slate-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or ID..."
                  className="bg-transparent text-sm text-slate-300 placeholder:text-slate-600 outline-none w-full"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-500" />
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value as Severity | 'all')}
                  className="bg-slate-800/60 border border-slate-700/50 text-sm text-slate-300 rounded-lg px-3 py-2 outline-none capitalize"
                >
                  {severities.map((s) => (
                    <option key={s} value={s} className="capitalize bg-slate-800">{s === 'all' ? 'All severities' : s}</option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as ThreatStatus | 'all')}
                  className="bg-slate-800/60 border border-slate-700/50 text-sm text-slate-300 rounded-lg px-3 py-2 outline-none capitalize"
                >
                  {statuses.map((s) => (
                    <option key={s} value={s} className="capitalize bg-slate-800">{s === 'all' ? 'All statuses' : s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 max-h-[520px] overflow-y-auto">
              {filtered.map((threat) => (
                <button
                  key={threat.id}
                  onClick={() => setSelected(threat)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selected.id === threat.id
                      ? 'bg-cyan-500/5 border-cyan-500/30'
                      : 'bg-slate-800/30 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <SeverityBadge severity={threat.severity} />
                    <span className="text-xs text-slate-600 font-mono">{threat.id}</span>
                    <StatusBadge status={threat.status} />
                    <span className="ml-auto text-lg font-bold tabular-nums text-white">{threat.riskScore}</span>
                  </div>
                  <p className="text-sm text-white font-medium mt-2">{threat.name}</p>
                  <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Target className="w-3 h-3" /> {threat.targetAsset}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {threat.detectedAt.split(' ')[1]}</span>
                  </div>
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-sm">No threats match your filters.</div>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Threat Details" subtitle={selected.id} />
          <div className="px-5 pb-5 space-y-4">
            <div>
              <SeverityBadge severity={selected.severity} size="md" />
              <h3 className="text-white font-semibold text-base mt-3">{selected.name}</h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">{selected.description}</p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span className="text-slate-500 w-20">Source</span>
                <span className="text-slate-300 font-mono">{selected.sourceIp}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Target className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span className="text-slate-500 w-20">Target</span>
                <span className="text-slate-300 font-mono">{selected.targetAsset}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span className="text-slate-500 w-20">Detected</span>
                <span className="text-slate-300">{selected.detectedAt}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Cpu className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span className="text-slate-500 w-20">Type</span>
                <span className="text-slate-300">{selected.type}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-3">
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-slate-500">Risk Score</span>
                  <span className={`font-bold tabular-nums ${
                    selected.riskScore >= 80 ? 'text-red-400' : selected.riskScore >= 60 ? 'text-orange-400' : 'text-yellow-400'
                  }`}>{selected.riskScore}/100</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      selected.riskScore >= 80 ? 'bg-red-500' : selected.riskScore >= 60 ? 'bg-orange-500' : 'bg-yellow-500'
                    }`}
                    style={{ width: `${selected.riskScore}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-slate-500">AI Confidence</span>
                  <span className="text-cyan-400 font-bold tabular-nums">{(selected.confidence * 100).toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full rounded-full bg-cyan-500 transition-all duration-500" style={{ width: `${selected.confidence * 100}%` }} />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800">
              <StatusBadge status={selected.status} />
            </div>
          </div>
        </Card>
      </div>
      </>}
    </div>
  );
}
