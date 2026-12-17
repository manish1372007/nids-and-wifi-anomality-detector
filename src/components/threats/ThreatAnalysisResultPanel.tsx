import { useEffect, useState } from 'react';
import { RotateCcw, ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle2, Lightbulb, Activity, Cpu } from 'lucide-react';
import { evaluateModel } from '@/services/mlAnomalyDetector';
import type { ThreatAnalysisResult, SimulationSeverity } from '@/types';

interface Props {
  result: ThreatAnalysisResult;
  onAnalyzeAgain: () => void;
  mlResult?: {
    isAnomalous: boolean;
    anomalyProbability: number;
    confidence: number;
    modelType: string;
  } | null;
}

const severityConfig: Record<SimulationSeverity, { label: string; text: string; bg: string; border: string; bar: string; glow: string }> = {
  low:       { label: 'LOW',      text: 'text-blue-400',   bg: 'bg-blue-500/10',   border: 'border-blue-500/30',   bar: 'bg-blue-500',   glow: 'shadow-blue-500/20' },
  moderate:  { label: 'MODERATE', text: 'text-cyan-400',   bg: 'bg-cyan-500/10',   border: 'border-cyan-500/30',   bar: 'bg-cyan-500',   glow: 'shadow-cyan-500/20' },
  medium:    { label: 'MEDIUM',   text: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', bar: 'bg-yellow-500', glow: 'shadow-yellow-500/20' },
  high:      { label: 'HIGH',     text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30', bar: 'bg-orange-500', glow: 'shadow-orange-500/20' },
  critical:  { label: 'CRITICAL', text: 'text-red-400',    bg: 'bg-red-500/10',    border: 'border-red-500/30',    bar: 'bg-red-500',    glow: 'shadow-red-500/30' },
};

function RiskGauge({ score, severity }: { score: number; severity: SimulationSeverity }) {
  const config = severityConfig[severity];
  const size = 140;
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const center = size / 2;

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={center} cy={center} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-slate-800" />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${config.text} transition-all duration-700 ease-out drop-shadow-lg`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-bold tabular-nums ${config.text}`}>{score}</span>
        <span className="text-[10px] text-slate-500">/ 100</span>
      </div>
    </div>
  );
}

export default function ThreatAnalysisResultPanel({ result, onAnalyzeAgain, mlResult }: Props) {
  const config = severityConfig[result.severity];

  const [performance, setPerformance] = useState<{
    testSamples: number;
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
  } | null>(null);

  useEffect(() => {
    evaluateModel().then(setPerformance);
  }, []);

  return (
    <div className="space-y-5">
      <div className={`flex items-center gap-2 px-4 py-3 rounded-lg border ${config.bg} ${config.border} ${config.glow} shadow-lg`}>
        <ShieldAlert className={`w-5 h-5 ${config.text} ${result.severity === 'critical' ? 'animate-pulse' : ''}`} />
        <div className="flex-1">
          <h3 className="text-sm font-bold text-white tracking-wide">THREAT ANALYSIS COMPLETE</h3>
          <p className="text-xs text-slate-400">Simulation engine result — no real network actions taken</p>
        </div>
        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${config.bg} ${config.text} ${config.border}`}>
          {config.label}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 p-5 rounded-xl bg-slate-800/30 border border-slate-800">
        <RiskGauge score={result.riskScore} severity={result.severity} />

        <div className="flex-1 w-full space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <p className="text-xs text-slate-500 mb-1">Threat Category</p>
              <p className="text-sm text-white font-semibold">{result.threatCategory}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs text-slate-500">Confidence</p>
                <span className="text-xs text-cyan-400 font-bold tabular-nums">{result.confidence}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-700 overflow-hidden">
                <div className="h-full rounded-full bg-cyan-500 transition-all duration-700" style={{ width: `${result.confidence}%` }} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-800">
            <Activity className={`w-5 h-5 ${config.text} flex-shrink-0`} />
            <div className="flex-1">
              <p className="text-xs text-slate-500">Risk Score</p>
              <p className={`text-lg font-bold tabular-nums ${config.text}`}>{result.riskScore} / 100</p>
            </div>
            <span className={`text-sm font-bold px-3 py-1 rounded-full ${config.bg} ${config.text}`}>
              {config.label}
            </span>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="w-4 h-4 text-yellow-400" />
          <h4 className="text-sm font-semibold text-white">Why This Was Detected</h4>
          {mlResult && (
          <div className="mt-4 p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/20">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-cyan-400" />
              <h4 className="text-sm font-semibold text-white">
                AI/ML Anomaly Detection
              </h4>
              <span className="ml-auto text-xs text-cyan-400">
                TensorFlow.js
              </span>
            </div>
        
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
                <p className="text-xs text-slate-500 mb-1">Classification</p>
                <p className={`text-sm font-bold ${
                  mlResult.isAnomalous ? 'text-orange-400' : 'text-emerald-400'
                }`}>
                  {mlResult.isAnomalous ? 'ANOMALOUS' : 'NORMAL'}
                </p>
              </div>
        
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
                <p className="text-xs text-slate-500 mb-1">Anomaly Probability</p>
                <p className="text-sm text-white font-bold">
                  {mlResult.anomalyProbability}%
                </p>
              </div>
        
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-800">
                <p className="text-xs text-slate-500 mb-1">Model Confidence</p>
                <p className="text-sm text-white font-bold">
                  {mlResult.confidence}%
                </p>
              </div>
            </div>
        
            <p className="text-xs text-slate-500 mt-3">
              Model: {mlResult.modelType}
            </p>
        
            <div className="mt-4 pt-4 border-t border-slate-800">
              <div className="flex items-center gap-2 mb-3">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <h4 className="text-sm font-semibold text-white">
                  ML Model Details
                </h4>
              </div>
        
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                  <p className="text-xs text-slate-500">Training Samples</p>
                  <p className="text-sm text-white font-bold mt-1">300</p>
                </div>
        
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                  <p className="text-xs text-slate-500">Input Features</p>
                  <p className="text-sm text-white font-bold mt-1">4</p>
                </div>
        
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                  <p className="text-xs text-slate-500">Architecture</p>
                  <p className="text-sm text-white font-bold mt-1">4 → 12 → 8 → 1</p>
                </div>
        
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                  <p className="text-xs text-slate-500">Epochs</p>
                  <p className="text-sm text-white font-bold mt-1">25</p>
                </div>
              </div>
        
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                  <p className="text-xs text-slate-500">Hidden Layers</p>
                  <p className="text-sm text-white font-bold mt-1">2</p>
                </div>
        
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                  <p className="text-xs text-slate-500">Optimizer</p>
                  <p className="text-sm text-white font-bold mt-1">Adam</p>
                </div>
        
                <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                  <p className="text-xs text-slate-500">Loss Function</p>
                  <p className="text-sm text-white font-bold mt-1">Binary Cross-Entropy</p>
                </div>
              </div>
              {performance && (
  <div className="mt-3">
    <p className="text-xs text-slate-500 mb-2">Model Evaluation</p>
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
        <p className="text-xs text-slate-500">Test Samples</p>
        <p className="text-sm text-white font-bold mt-1">{performance.testSamples}</p>
      </div>

      <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
        <p className="text-xs text-slate-500">Accuracy</p>
        <p className="text-sm text-white font-bold mt-1">{performance.accuracy}%</p>
      </div>

      <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
        <p className="text-xs text-slate-500">Precision</p>
        <p className="text-sm text-white font-bold mt-1">{performance.precision}%</p>
      </div>

      <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
        <p className="text-xs text-slate-500">Recall</p>
        <p className="text-sm text-white font-bold mt-1">{performance.recall}%</p>
      </div>

      <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
        <p className="text-xs text-slate-500">F1 Score</p>
        <p className="text-sm text-white font-bold mt-1">{performance.f1Score}%</p>
      </div>
    </div>
  </div>
)}
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                Input features: failed login attempts, event frequency,
                destination port, and asset criticality. The model is trained
                on synthetically generated cybersecurity examples.
              </p>
            </div>
          </div>
        )}
        </div>
        <p className="text-sm text-slate-400 leading-relaxed pl-6">{result.explanation}</p>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2">
          <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          <h4 className="text-sm font-semibold text-white">Detected Indicators</h4>
        </div>
        <ul className="space-y-1.5 pl-6">
          {result.detectedIndicators.map((indicator, idx) => (
            <li key={idx} className="text-sm text-slate-400 flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 mt-1.5 flex-shrink-0" />
              {indicator}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb className="w-4 h-4 text-emerald-400" />
          <h4 className="text-sm font-semibold text-white">Recommended Defensive Actions</h4>
        </div>
        <ul className="space-y-1.5 pl-6">
          {result.recommendedActions.map((action, idx) => (
            <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
              {action}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
        <button
          onClick={onAnalyzeAgain}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors"
        >
          <RotateCcw className="w-4 h-4" /> Analyze Again
        </button>
        <span className="text-xs text-slate-600 ml-auto">
          Analyzed at {new Date(result.analyzedAt).toLocaleTimeString('en-US', { hour12: false })}
        </span>
      </div>
    </div>
  );
}
