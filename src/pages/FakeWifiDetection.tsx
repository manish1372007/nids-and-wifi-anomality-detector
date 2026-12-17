import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Radio, ShieldAlert, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import { useAnalysisContext } from '@/context/AnalysisContext';

interface WifiSignal {
  id: string;
  ssid: string;
  bssid: string;
  channel: number;
  signalStrength: number;
  encryption: 'Open' | 'WPA2' | 'WPA3';
  risk: 'low' | 'medium' | 'high';
  status: 'legitimate' | 'detected' | 'blocked';
  detectedAt: string;
}

const simulatedNetworks = [
  { ssid: 'Corporate_Guest', bssid: '02:00:5E:10:01:01', channel: 6, encryption: 'WPA3' as const, legitimate: true },
  { ssid: 'Coffee_Free_Wifi', bssid: '02:00:5E:10:21:7A', channel: 11, encryption: 'Open' as const, legitimate: false },
  { ssid: 'Airport-Official', bssid: '02:00:5E:10:32:C4', channel: 1, encryption: 'WPA2' as const, legitimate: true },
  { ssid: 'Free_Hotel_Access', bssid: '02:00:5E:10:44:B2', channel: 8, encryption: 'Open' as const, legitimate: false },
  { ssid: 'Office-Floor-2', bssid: '02:00:5E:10:55:DD', channel: 36, encryption: 'WPA3' as const, legitimate: true },
];

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function FakeWifiDetection() {
  const { publishThreatAlert } = useAnalysisContext();
  const [scanning, setScanning] = useState(false);
  const [autoBlock, setAutoBlock] = useState(true);
  const [signals, setSignals] = useState<WifiSignal[]>([]);
  const nextNetwork = useRef(0);

  const scanNetwork = useCallback(() => {
    const network = simulatedNetworks[nextNetwork.current % simulatedNetworks.length];
    nextNetwork.current += 1;
    const timestamp = new Date();
    const id = `WIFI-${String(nextNetwork.current).padStart(4, '0')}`;

    const risk = network.legitimate
      ? 'low'
      : network.encryption === 'Open'
        ? 'high'
        : 'medium';
    const status: WifiSignal['status'] = network.legitimate
      ? 'legitimate'
      : autoBlock
        ? 'blocked'
        : 'detected';

    const signal: WifiSignal = {
      id,
      ssid: network.ssid,
      bssid: network.bssid,
      channel: network.channel,
      signalStrength: network.legitimate
        ? 42 + (nextNetwork.current * 7) % 45
        : 68 + (nextNetwork.current * 5) % 30,
      encryption: network.encryption,
      risk,
      status,
      detectedAt: formatTime(timestamp),
    };

    setSignals((current) => [signal, ...current].slice(0, 12));

    if (!network.legitimate) {
      publishThreatAlert({
        id,
        name: `Fake Wi-Fi signal detected: ${network.ssid}`,
        severity: risk === 'high' ? 'critical' : 'high',
        source: network.bssid,
        target: 'Wireless client device',
        status: autoBlock ? 'blocked' : 'detected',
        timestamp: formatTime(timestamp),
      });
    }
  }, [autoBlock, publishThreatAlert]);

  useEffect(() => {
    if (!scanning) return undefined;
    const interval = window.setInterval(scanNetwork, 8000);
    return () => window.clearInterval(interval);
  }, [scanning, scanNetwork]);

  const startScanning = () => {
    scanNetwork();
    setScanning(true);
  };

  const blockedCount = signals.filter((signal) => signal.status === 'blocked').length;
  const detectedCount = signals.filter((signal) => signal.status === 'detected').length;

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 lg:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${scanning ? 'bg-cyan-500/10 text-cyan-300' : 'bg-slate-800 text-slate-400'}`}>
              <Wifi className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-white">Fake Wi-Fi Detection</h2>
                <span className="rounded border border-amber-500/25 bg-amber-500/5 px-2 py-1 text-[10px] uppercase tracking-wider text-amber-300">Simulation only</span>
              </div>
              <p className="mt-1 text-sm text-slate-400">Monitor synthetic wireless signals and simulate automatic blocking of suspicious access points.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={autoBlock}
                onChange={(event) => setAutoBlock(event.target.checked)}
                className="h-4 w-4 accent-emerald-400"
              />
              Auto-block fake signals
            </label>
            <button
              onClick={scanning ? () => setScanning(false) : startScanning}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${scanning ? 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'}`}
            >
              {scanning ? <Activity className="h-4 w-4" /> : <Radio className="h-4 w-4" />}
              {scanning ? 'Pause scanning' : 'Start Wi-Fi scan'}
            </button>
          </div>
        </div>

        <div className="mt-5 grid max-w-xl grid-cols-3 gap-3">
          <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
            <p className="text-2xl font-bold tabular-nums text-white">{signals.length}</p>
            <p className="mt-1 text-xs text-slate-500">Signals scanned</p>
          </div>
          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
            <p className="text-2xl font-bold tabular-nums text-red-300">{detectedCount}</p>
            <p className="mt-1 text-xs text-slate-500">Fake signals detected</p>
          </div>
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
            <p className="text-2xl font-bold tabular-nums text-emerald-300">{blockedCount}</p>
            <p className="mt-1 text-xs text-slate-500">Signals blocked</p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
        <header className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Wireless signal feed</h3>
            <p className="mt-1 text-xs text-slate-500">Synthetic access points arrive every eight seconds while scanning is active.</p>
          </div>
          {scanning && (
            <span className="flex items-center gap-1.5 text-xs text-cyan-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" /> Scanning
            </span>
          )}
        </header>

        <div className="max-h-[520px] space-y-2 overflow-y-auto p-4">
          {signals.map((signal) => (
            <article key={signal.id} className={`rounded-lg border p-3 ${signal.status === 'blocked' ? 'border-emerald-500/20 bg-emerald-500/5' : signal.status === 'detected' ? 'border-red-500/20 bg-red-500/5' : 'border-slate-800 bg-slate-950/40'}`}>
              <div className="flex flex-wrap items-center gap-2">
                {signal.status === 'blocked' ? <ShieldCheck className="h-4 w-4 text-emerald-300" /> : signal.status === 'detected' ? <ShieldAlert className="h-4 w-4 text-red-300" /> : <Wifi className="h-4 w-4 text-cyan-300" />}
                <h4 className="text-sm font-medium text-slate-100">{signal.ssid}</h4>
                <span className={`ml-auto text-xs ${signal.status === 'blocked' ? 'text-emerald-300' : signal.status === 'detected' ? 'text-red-300' : 'text-slate-400'}`}>
                  {signal.status === 'blocked' ? 'Blocked automatically (simulated)' : signal.status === 'detected' ? 'Fake signal detected' : 'Legitimate signal'}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>BSSID: {signal.bssid}</span>
                <span>Channel: {signal.channel}</span>
                <span>Signal: {signal.signalStrength}%</span>
                <span>Security: {signal.encryption}</span>
                <span>Risk: {signal.risk}</span>
                <span>{signal.detectedAt}</span>
              </div>
            </article>
          ))}

          {signals.length === 0 && (
            <div className="flex flex-col items-center py-12 text-center">
              <WifiOff className="mb-3 h-7 w-7 text-slate-600" />
              <p className="text-sm text-slate-500">Start the scan to receive synthetic Wi-Fi signals.</p>
            </div>
          )}
        </div>
      </section>

      <p className="text-xs leading-relaxed text-slate-500">This feature only displays fictional access points and changes in-page response status. It does not scan nearby real networks, disconnect devices, or control a Wi-Fi adapter.</p>
    </div>
  );
}
