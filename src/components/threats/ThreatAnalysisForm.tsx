import type { SimulationEventType, AssetCriticality, ThreatAnalysisInput } from '@/types';

interface Props {
  values: ThreatAnalysisInput;
  onChange: (field: keyof ThreatAnalysisInput, value: string | number) => void;
  onAnalyze: () => void;
  onClear: () => void;
  isLoading: boolean;
}

const EVENT_TYPES: { value: SimulationEventType; label: string }[] = [
  { value: 'failed_login', label: 'Failed Login' },
  { value: 'brute_force', label: 'Brute Force' },
  { value: 'port_scan', label: 'Port Scan' },
  { value: 'phishing', label: 'Phishing' },
  { value: 'malware', label: 'Malware' },
  { value: 'suspicious_network', label: 'Suspicious Network Activity' },
  { value: 'sql_injection', label: 'SQL Injection Simulation' },
];

const CRITICALITY_LEVELS: { value: AssetCriticality; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

const inputClass =
  'w-full bg-slate-800/60 border border-slate-700/50 text-sm text-slate-200 rounded-lg px-3 py-2.5 outline-none focus:border-cyan-500/40 transition-colors placeholder:text-slate-600';

const labelClass = 'block text-xs font-medium text-slate-400 mb-1.5';

export default function ThreatAnalysisForm({ values, onChange, onAnalyze, onClear, isLoading }: Props) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Event Type</label>
          <select
            value={values.eventType}
            onChange={(e) => onChange('eventType', e.target.value)}
            className={inputClass}
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value} className="bg-slate-800">
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Asset Criticality</label>
          <div className="grid grid-cols-4 gap-1.5">
            {CRITICALITY_LEVELS.map((level) => (
              <button
                key={level.value}
                onClick={() => onChange('assetCriticality', level.value)}
                className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                  values.assetCriticality === level.value
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {level.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Source IP Address</label>
          <input
            type="text"
            value={values.sourceIp}
            onChange={(e) => onChange('sourceIp', e.target.value)}
            placeholder="e.g. 203.45.118.92"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Destination IP Address</label>
          <input
            type="text"
            value={values.destinationIp}
            onChange={(e) => onChange('destinationIp', e.target.value)}
            placeholder="e.g. 10.0.0.15"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <label className={labelClass}>Source Port</label>
          <input
            type="text"
            value={values.sourcePort}
            onChange={(e) => onChange('sourcePort', e.target.value)}
            placeholder="e.g. 54321"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Destination Port</label>
          <input
            type="text"
            value={values.destinationPort}
            onChange={(e) => onChange('destinationPort', e.target.value)}
            placeholder="e.g. 22"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Failed Login Attempts</label>
          <input
            type="number"
            min={0}
            value={values.failedLoginAttempts || ''}
            onChange={(e) => onChange('failedLoginAttempts', parseInt(e.target.value) || 0)}
            placeholder="0"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Event Frequency (per min)</label>
          <input
            type="number"
            min={0}
            value={values.eventFrequency || ''}
            onChange={(e) => onChange('eventFrequency', parseInt(e.target.value) || 0)}
            placeholder="0"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Security Log / Event Description</label>
        <textarea
          value={values.description}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Paste or describe the security event log entry for analysis..."
          rows={4}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          onClick={onAnalyze}
          disabled={isLoading}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-teal-600 text-white font-bold text-sm tracking-wide hover:from-cyan-400 hover:to-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-cyan-500/20"
        >
          {isLoading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ANALYZING...
            </>
          ) : (
            'ANALYZE THREAT'
          )}
        </button>
        <button
          onClick={onClear}
          disabled={isLoading}
          className="px-6 py-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 font-medium text-sm hover:bg-slate-700 disabled:opacity-50 transition-colors"
        >
          Clear Form
        </button>
      </div>
    </div>
  );
}
