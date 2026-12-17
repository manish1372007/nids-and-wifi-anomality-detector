import { useEffect, useRef, useState } from 'react';
import { Activity, CirclePause, CirclePlay, Network, Radio, ShieldAlert } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';
import SeverityBadge from '@/components/ui/SeverityBadge';

type DetectionSeverity = 'critical' | 'high' | 'medium';

interface NetworkDetection {
  id: string;
  signature: string;
  severity: DetectionSeverity;
  source: string;
  destination: string;
  protocol: string;
  time: string;
}

const detectionSamples: Omit<NetworkDetection, 'id' | 'time'>[] = [
  { signature: 'Repeated TCP connection attempts', severity: 'high', source: '198.51.100.45', destination: '10.0.4.12', protocol: 'TCP' },
  { signature: 'Unusual DNS query pattern', severity: 'medium', source: '203.0.113.28', destination: '10.0.2.53', protocol: 'DNS' },
  { signature: 'Possible service enumeration', severity: 'high', source: '192.0.2.81', destination: '10.0.1.20', protocol: 'TCP' },
  { signature: 'Abnormal outbound traffic volume', severity: 'critical', source: '10.0.3.17', destination: '198.51.100.90', protocol: 'TLS' },
];

const initialDetections: NetworkDetection[] = detectionSamples.slice(0, 3).map((detection, index) => ({
  ...detection,
  id: `NIDS-${String(index + 1).padStart(3, '0')}`,
  time: `${index + 1}m ago`,
}));

const protocolMix = [
  { name: 'TCP', percent: 46, color: 'bg-cyan-400' },
  { name: 'TLS', percent: 27, color: 'bg-emerald-400' },
  { name: 'DNS', percent: 16, color: 'bg-amber-400' },
  { name: 'UDP', percent: 11, color: 'bg-orange-400' },
];

const detectionRules = [
  'Port scan and connection bursts',
  'DNS query anomalies',
  'Unexpected outbound volume',
  'Known protocol signature matches',
];

function currentTime() {
  return new Date().toLocaleTimeString('en-US', { hour12: false });
}

export default function NidsMonitor() {
  const [sensorRunning, setSensorRunning] = useState(true);
  const [packetsInspected, setPacketsInspected] = useState(128420);
  const [events, setEvents] = useState(initialDetections);
  const [throughput, setThroughput] = useState(38.4);
  const sequence = useRef(3);

  useEffect(() => {
    if (!sensorRunning) return undefined;

    const interval = window.setInterval(() => {
      const sample = detectionSamples[sequence.current % detectionSamples.length];
      sequence.current += 1;
      setPacketsInspected((count) => count + 240 + (sequence.current * 37) % 180);
      setThroughput(Number((31 + (sequence.current * 13) % 42 + (sequence.current % 3) / 10).toFixed(1)));
      setEvents((current) => [{
        ...sample,
        id: `NIDS-${String(sequence.current).padStart(3, '0')}`,
        time: currentTime(),
      }, ...current].slice(0, 4));
    }, 7000);

    return () => window.clearInterval(interval);
  }, [sensorRunning]);

  return (
    <Card>
      <CardHeader
        title="NIDS · Network Intrusion Detection System"
        subtitle="Passive traffic monitoring, protocol analysis, and signature-based alerts"
        action={
          <span className="flex items-center gap-1.5 rounded-md border border-amber-500/20 bg-amber-500/5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
            <Radio className="h-3 w-3" /> Simulated telemetry
          </span>
        }
      />
      <div className="px-5 pb-5">
        <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <div className="rounded-md border border-slate-800 bg-slate-950/45 p-3">
            <div className="flex items-center gap-2 text-slate-500"><Activity className="h-3.5 w-3.5" /><span className="text-[10px] uppercase tracking-wide">Sensor</span></div>
            <p className={`mt-2 text-sm font-semibold ${sensorRunning ? 'text-emerald-300' : 'text-slate-400'}`}>{sensorRunning ? 'Monitoring' : 'Paused'}</p>
          </div>
          <div className="rounded-md border border-slate-800 bg-slate-950/45 p-3">
            <div className="flex items-center gap-2 text-slate-500"><Network className="h-3.5 w-3.5" /><span className="text-[10px] uppercase tracking-wide">Packets inspected</span></div>
            <p className="mt-2 text-sm font-semibold tabular-nums text-white">{packetsInspected.toLocaleString()}</p>
          </div>
          <div className="rounded-md border border-slate-800 bg-slate-950/45 p-3">
            <div className="flex items-center gap-2 text-slate-500"><Activity className="h-3.5 w-3.5" /><span className="text-[10px] uppercase tracking-wide">Traffic rate</span></div>
            <p className="mt-2 text-sm font-semibold tabular-nums text-white">{throughput} <span className="text-xs font-normal text-slate-500">Mbps</span></p>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-950/45 p-3">
            <div>
              <div className="flex items-center gap-2 text-slate-500"><ShieldAlert className="h-3.5 w-3.5" /><span className="text-[10px] uppercase tracking-wide">Signatures</span></div>
              <p className="mt-2 text-sm font-semibold text-white">4 active rules</p>
            </div>
            <button
              type="button"
              onClick={() => setSensorRunning((running) => !running)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-700 text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-200"
              aria-label={sensorRunning ? 'Pause NIDS simulation' : 'Resume NIDS simulation'}
              title={sensorRunning ? 'Pause sample stream' : 'Resume sample stream'}
            >
              {sensorRunning ? <CirclePause className="h-4 w-4" /> : <CirclePlay className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
          <section aria-label="Recent simulated network detections">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-xs font-semibold text-slate-200">Recent detections</h4>
              <span className="text-[10px] text-slate-600">Updates every 7 seconds while running</span>
            </div>
            <div className="divide-y divide-slate-800/70">
              {events.map((event) => (
                <article key={event.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2.5">
                  <SeverityBadge severity={event.severity} />
                  <p className="min-w-0 truncate text-xs font-medium text-slate-200">{event.signature}</p>
                  <time className="text-[10px] tabular-nums text-slate-600">{event.time}</time>
                  <span className="col-start-2 col-span-2 truncate font-mono text-[10px] text-slate-500">
                    {event.source} <span className="font-sans text-slate-700">→</span> {event.destination} <span className="font-sans text-slate-600">· {event.protocol} · {event.id}</span>
                  </span>
                </article>
              ))}
            </div>
          </section>

          <aside className="space-y-4 border-t border-slate-800 pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0" aria-label="Network protocol mix and detection rules">
            <div>
              <h4 className="mb-3 text-xs font-semibold text-slate-200">Protocol distribution <span className="font-normal text-slate-600">· sample</span></h4>
              <div className="mb-3 flex h-2 overflow-hidden rounded-full bg-slate-800" aria-label="Sample protocol distribution">
                {protocolMix.map((protocol) => <span key={protocol.name} className={protocol.color} style={{ width: `${protocol.percent}%` }} />)}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                {protocolMix.map((protocol) => (
                  <div key={protocol.name} className="flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1.5 text-slate-400"><span className={`h-1.5 w-1.5 rounded-full ${protocol.color}`} />{protocol.name}</span>
                    <span className="tabular-nums text-slate-300">{protocol.percent}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-xs font-semibold text-slate-200">Detection coverage</h4>
              <ul className="space-y-1.5">
                {detectionRules.map((rule) => (
                  <li key={rule} className="flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />{rule}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
        <p className="mt-4 border-t border-slate-800 pt-3 text-[10px] leading-relaxed text-slate-600">Simulation only. Counters, protocols, and alerts are sample data; this browser app does not capture packets or monitor a real network.</p>
      </div>
    </Card>
  );
}