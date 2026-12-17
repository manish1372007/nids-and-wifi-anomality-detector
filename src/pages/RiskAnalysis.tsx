import { TrendingUp, TrendingDown, Minus, ShieldAlert, Info, Clock, MapPin, Target, Cpu, Activity } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';
import RiskScoreCard from '@/components/ui/RiskScoreCard';
import RiskFactorCard from '@/components/risk/RiskFactorCard';
import RecommendedResponsePanel from '@/components/risk/RecommendedResponsePanel';
import RiskHistoryChart from '@/components/risk/RiskHistoryChart';
import EmptyRiskState from '@/components/risk/EmptyRiskState';
import { useAnalysisContext } from '@/context/AnalysisContext';
import { computeRiskFactors, computeRiskTrend, getRecommendedResponse, getRiskLevel } from '@/services/riskAssessment';
import { riskVectors } from '@/data/demoData';
import HorizontalBar from '@/components/charts/HorizontalBar';
import type { RiskHistoryEntry, RiskTrend } from '@/types';
import type { PageId } from '@/components/layout/Sidebar';

interface Props {
  onNavigate: (page: PageId) => void;
}

const demoHistory: RiskHistoryEntry[] = [
  { score: 45, label: 'EVT-1', timestamp: '08:00' },
  { score: 52, label: 'EVT-2', timestamp: '09:15' },
  { score: 38, label: 'EVT-3', timestamp: '10:30' },
  { score: 67, label: 'EVT-4', timestamp: '11:45' },
  { score: 74, label: 'EVT-5', timestamp: '12:20' },
  { score: 61, label: 'EVT-6', timestamp: '13:10' },
];

const trendConfig: Record<RiskTrend, { icon: typeof TrendingUp; text: string; color: string; label: string }> = {
  increasing: { icon: TrendingUp, text: 'text-red-400', color: 'bg-red-500/10 border-red-500/20', label: 'Increasing — recent events show rising risk levels' },
  decreasing: { icon: TrendingDown, text: 'text-emerald-400', color: 'bg-emerald-500/10 border-emerald-500/20', label: 'Decreasing — risk levels are trending down' },
  stable: { icon: Minus, text: 'text-slate-400', color: 'bg-slate-500/10 border-slate-500/20', label: 'Stable — risk levels are consistent' },
};

export default function RiskAnalysis({ onNavigate }: Props) {
  const { lastResult, lastInput, mlResult, history } = useAnalysisContext();

  if (!lastResult || !lastInput) {
    return <EmptyRiskState onNavigate={onNavigate} />;
  }

  const riskFactors = computeRiskFactors(lastInput);
  const response = getRecommendedResponse(lastResult.severity);
  const riskLevel = getRiskLevel(lastResult.riskScore);

  const historyEntries: RiskHistoryEntry[] = history.length > 0
    ? history.slice(-6).map((h, i) => ({
        score: h.result.riskScore,
        label: `A${i + 1}`,
        timestamp: new Date(h.result.analyzedAt).toLocaleTimeString('en-US', { hour12: false }),
      }))
    : demoHistory;

  const trend = computeRiskTrend(historyEntries);
  const TrendIcon = trendConfig[trend].icon;

  const sortedVectors = [...riskVectors].sort((a, b) => b.score - a.score);

  const threatInfo = [
    { icon: Cpu, label: 'Threat Category', value: lastResult.threatCategory },
    { icon: Activity, label: 'Confidence', value: `${lastResult.confidence}%` },
    { icon: MapPin, label: 'Source IP', value: lastInput.sourceIp },
    { icon: Target, label: 'Destination IP', value: lastInput.destinationIp },
    { icon: ShieldAlert, label: 'Event Type', value: (lastInput.eventType || 'unknown').replace(/_/g, ' ') },
    { icon: Clock, label: 'Timestamp', value: new Date(lastResult.analyzedAt).toLocaleString('en-US', { hour12: false }) },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card>
          <CardHeader title="Overall Risk Score" subtitle="Composite risk from threat analysis" />
          <div className="flex items-center justify-center px-5 pb-6">
            <RiskScoreCard score={lastResult.riskScore} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Risk Level" subtitle="Severity classification" />
          <div className="px-5 pb-5 space-y-4">
            <div className={`flex items-center gap-3 p-4 rounded-lg border ${response.bgColor} ${response.borderColor}`}>
              <ShieldAlert className={`w-6 h-6 ${response.color} flex-shrink-0`} />
              <div>
                <p className={`text-lg font-bold ${response.color}`}>{riskLevel.toUpperCase()}</p>
                <p className="text-xs text-slate-400 mt-0.5">{response.summary}</p>
              </div>
            </div>

            <div className="space-y-2">
              {[
                { level: 'Low', range: '0-20', active: lastResult.severity === 'low' },
                { level: 'Moderate', range: '21-40', active: lastResult.severity === 'moderate' },
                { level: 'Medium', range: '41-60', active: lastResult.severity === 'medium' },
                { level: 'High', range: '61-80', active: lastResult.severity === 'high' },
                { level: 'Critical', range: '81-100', active: lastResult.severity === 'critical' },
              ].map((item) => (
                <div
                  key={item.level}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg border transition-colors ${
                    item.active
                      ? 'bg-cyan-500/10 border-cyan-500/30'
                      : 'bg-slate-800/20 border-slate-800'
                  }`}
                >
                  <span className={`text-sm font-medium ${item.active ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {item.level}
                  </span>
                  <span className="text-xs text-slate-600 tabular-nums">{item.range}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Risk Trend" subtitle="Recent event risk direction" />
          <div className="px-5 pb-5 space-y-4">
            <div className={`flex items-center gap-3 p-4 rounded-lg border ${trendConfig[trend].color}`}>
              <TrendIcon className={`w-6 h-6 ${trendConfig[trend].text} flex-shrink-0`} />
              <div>
                <p className={`text-sm font-bold capitalize ${trendConfig[trend].text}`}>{trend}</p>
                <p className="text-xs text-slate-400 mt-0.5">{trendConfig[trend].label}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Current Score</span>
                <span className="text-white font-bold tabular-nums">{lastResult.riskScore}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Previous Avg</span>
                <span className="text-slate-300 tabular-nums">
                  {historyEntries.length > 1
                    ? Math.round(historyEntries.slice(0, -1).reduce((sum, e) => sum + e.score, 0) / (historyEntries.length - 1))
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Events Tracked</span>
                <span className="text-slate-300 tabular-nums">{historyEntries.length}</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="Risk Factors" subtitle="Individual contributions to the risk score" />
          <div className="px-5 pb-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {riskFactors.map((factor) => (
                <RiskFactorCard key={factor.label} factor={factor} />
              ))}
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader title="Risk Explanation" subtitle="Why this event received its risk score" />
            {mlResult && (
  <Card>
    <CardHeader
      title="AI/ML Anomaly Assessment"
      subtitle="TensorFlow.js classification result"
    />
    <div className="px-5 pb-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800">
          <p className="text-xs text-slate-500 mb-1">Classification</p>
          <p className={`text-sm font-bold ${
            mlResult.isAnomalous ? 'text-orange-400' : 'text-emerald-400'
          }`}>
            {mlResult.isAnomalous ? 'ANOMALOUS' : 'NORMAL'}
          </p>
        </div>

        <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800">
          <p className="text-xs text-slate-500 mb-1">Anomaly Probability</p>
          <p className="text-sm text-white font-bold">
            {mlResult.anomalyProbability}%
          </p>
        </div>

        <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-800">
          <p className="text-xs text-slate-500 mb-1">Model Confidence</p>
          <p className="text-sm text-white font-bold">
            {mlResult.confidence}%
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-500 mt-3">
        Model: {mlResult.modelType}
      </p>
    </div>
  </Card>
)}
            <div className="px-5 pb-5">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-800/30 border border-slate-800">
                <Info className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300 leading-relaxed">{lastResult.explanation}</p>
              </div>

              <div className="mt-4">
                <p className="text-xs font-medium text-slate-400 mb-2">Detected Indicators</p>
                <ul className="space-y-1.5">
                  {lastResult.detectedIndicators.map((indicator, idx) => (
                    <li key={idx} className="text-sm text-slate-400 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 mt-1.5 flex-shrink-0" />
                      {indicator}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Threat Information" subtitle="Analysis event details" />
            <div className="px-5 pb-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {threatInfo.map((info) => {
                  const Icon = info.icon;
                  return (
                    <div key={info.label} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/30 border border-slate-800">
                      <Icon className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">{info.label}</p>
                        <p className="text-sm text-white font-medium truncate">{info.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="Recommended Response" subtitle="Defensive actions based on risk level" />
        <div className="px-5 pb-5">
          <RecommendedResponsePanel response={response} />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader
            title="Risk History"
            subtitle={`Recent risk scores from ${historyEntries.length} simulated event(s)`}
          />
          <div className="px-5 pb-5">
            <RiskHistoryChart entries={historyEntries} />
            <div className="mt-4 space-y-1.5">
              {historyEntries.slice().reverse().slice(0, 5).map((entry, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">{entry.label} · {entry.timestamp}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${entry.score}%`,
                          backgroundColor: entry.score >= 81 ? '#ef4444' : entry.score >= 61 ? '#f97316' : entry.score >= 41 ? '#eab308' : entry.score >= 21 ? '#3b82f6' : '#22c55e',
                        }}
                      />
                    </div>
                    <span className="text-slate-400 tabular-nums w-7 text-right font-medium">{entry.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Organizational Risk Vectors" subtitle="Security domain scores with trend indicators" />
          <div className="px-5 pb-5 space-y-4">
            {sortedVectors.slice(0, 6).map((vector) => (
              <div key={vector.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-slate-300 font-medium">{vector.label}</span>
                  <span className={`text-xs font-medium flex items-center gap-0.5 ${
                    vector.trend < 0 ? 'text-emerald-400' : vector.trend > 0 ? 'text-red-400' : 'text-slate-500'
                  }`}>
                    {vector.trend < 0 ? <TrendingDown className="w-3 h-3" /> : vector.trend > 0 ? <TrendingUp className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    {vector.trend !== 0 ? `${Math.abs(vector.trend)}%` : '—'}
                  </span>
                </div>
                <HorizontalBar label="" score={vector.score} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
