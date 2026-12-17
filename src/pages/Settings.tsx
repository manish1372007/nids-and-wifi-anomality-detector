import { useState } from 'react';
import { Shield, Cpu, Database, Mail, Lock, Eye, Check } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';

interface Toggle {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

export default function Settings() {
  const [autoMitigation, setAutoMitigation] = useState(true);
  const [realTimeAlerts, setRealTimeAlerts] = useState(true);
  const [threatIntelSync, setThreatIntelSync] = useState(true);
  const [aiAnalysis, setAiAnalysis] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);

  const [sensitivity, setSensitivity] = useState<'low' | 'medium' | 'high'>('high');
  const [scanInterval, setScanInterval] = useState('60');

  const toggles: Toggle[] = [
    { id: 'auto', label: 'Automated Mitigation', description: 'Enable AI-driven automatic threat response', enabled: autoMitigation },
    { id: 'alerts', label: 'Real-Time Alerts', description: 'Push instant notifications for critical threats', enabled: realTimeAlerts },
    { id: 'intel', label: 'Threat Intelligence Sync', description: 'Auto-sync with global threat feeds every 15 min', enabled: threatIntelSync },
    { id: 'ai', label: 'AI Analysis Engine', description: 'Machine learning-based anomaly detection', enabled: aiAnalysis },
  ];

  const notificationToggles: Toggle[] = [
    { id: 'email', label: 'Email Notifications', description: 'security-ops@corp.local', enabled: emailNotifs },
    { id: 'sms', label: 'SMS Critical Alerts', description: '+1 (•••) •••-••92', enabled: smsAlerts },
  ];

  const handleToggle = (id: string) => {
    switch (id) {
      case 'auto': setAutoMitigation(!autoMitigation); break;
      case 'alerts': setRealTimeAlerts(!realTimeAlerts); break;
      case 'intel': setThreatIntelSync(!threatIntelSync); break;
      case 'ai': setAiAnalysis(!aiAnalysis); break;
      case 'email': setEmailNotifs(!emailNotifs); break;
      case 'sms': setSmsAlerts(!smsAlerts); break;
    }
  };

  const ToggleSwitch = ({ toggle }: { toggle: Toggle }) => (
    <div className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-800">
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white font-medium">{toggle.label}</p>
        <p className="text-xs text-slate-500 mt-0.5">{toggle.description}</p>
      </div>
      <button
        onClick={() => handleToggle(toggle.id)}
        className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ml-4 ${
          toggle.enabled ? 'bg-cyan-500' : 'bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
            toggle.enabled ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title="Detection Settings" subtitle="Configure threat detection engine" />
          <div className="px-5 pb-5 space-y-4">
            <div>
              <label className="text-sm text-slate-300 font-medium block mb-2">Detection Sensitivity</label>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setSensitivity(level)}
                    className={`py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                      sensitivity === level
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {sensitivity === 'high' ? 'Maximum detection coverage — may increase false positives' :
                 sensitivity === 'medium' ? 'Balanced detection with optimized false positive rate' :
                 'Conservative detection — fewer alerts, potential for missed low-severity threats'}
              </p>
            </div>

            <div>
              <label className="text-sm text-slate-300 font-medium block mb-2 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-slate-500" /> Scan Interval (seconds)
              </label>
              <select
                value={scanInterval}
                onChange={(e) => setScanInterval(e.target.value)}
                className="w-full bg-slate-800/60 border border-slate-700/50 text-sm text-slate-300 rounded-lg px-3 py-2.5 outline-none"
              >
                <option value="30" className="bg-slate-800">30 seconds (Real-time)</option>
                <option value="60" className="bg-slate-800">60 seconds (Standard)</option>
                <option value="300" className="bg-slate-800">5 minutes (Economy)</option>
                <option value="900" className="bg-slate-800">15 minutes (Low resource)</option>
              </select>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              {toggles.map((toggle) => <ToggleSwitch key={toggle.id} toggle={toggle} />)}
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader title="Notifications" subtitle="Alert delivery preferences" />
            <div className="px-5 pb-5 space-y-2">
              {notificationToggles.map((toggle) => <ToggleSwitch key={toggle.id} toggle={toggle} />)}
            </div>
          </Card>

          <Card>
            <CardHeader title="Integrations" subtitle="Connected security services" />
            <div className="px-5 pb-5 space-y-3">
              {[
                { name: 'SIEM Platform', status: 'Connected', icon: Database, color: 'text-emerald-400' },
                { name: 'Threat Intelligence Feed', status: 'Syncing', icon: Shield, color: 'text-cyan-400' },
                { name: 'Email Gateway', status: 'Connected', icon: Mail, color: 'text-emerald-400' },
                { name: 'Identity Provider', status: 'Connected', icon: Lock, color: 'text-emerald-400' },
              ].map((integration) => {
                const Icon = integration.icon;
                return (
                  <div key={integration.name} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/30 border border-slate-800">
                    <div className="w-9 h-9 rounded-lg bg-slate-700/50 flex items-center justify-center flex-shrink-0">
                      <Icon className={`w-4 h-4 ${integration.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium">{integration.name}</p>
                      <p className={`text-xs ${integration.color}`}>{integration.status}</p>
                    </div>
                    <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="System Information" subtitle="NIDS platform details" />
        <div className="px-5 pb-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Platform Version', value: 'v1.0.0', icon: Shield },
              { label: 'Detection Engine', value: 'AI/ML v4.2', icon: Cpu },
              { label: 'Threat Database', value: '2.4M IOCs', icon: Database },
              { label: 'Uptime', value: '99.97%', icon: Eye },
            ].map((info) => {
              const Icon = info.icon;
              return (
                <div key={info.label} className="p-4 rounded-lg bg-slate-800/30 border border-slate-800">
                  <Icon className="w-5 h-5 text-slate-500 mb-2" />
                  <p className="text-sm text-white font-semibold">{info.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{info.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
