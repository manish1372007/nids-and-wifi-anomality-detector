import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, Ban, Globe2, Radio, ShieldCheck } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';

type AttackStatus = 'blocked' | 'observing';

interface GlobalAttack {
  id: string;
  ip: string;
  type: string;
  origin: string;
  x: number;
  y: number;
  time: string;
  status: AttackStatus;
}

const attackSamples: Omit<GlobalAttack, 'id' | 'time' | 'status'>[] = [
  { ip: '198.51.100.24', type: 'Credential stuffing', origin: 'Frankfurt, DE', x: 388, y: 112 },
  { ip: '203.0.113.72', type: 'SQL injection probe', origin: 'Singapore, SG', x: 557, y: 199 },
  { ip: '192.0.2.146', type: 'DDoS traffic', origin: 'Sao Paulo, BR', x: 265, y: 275 },
  { ip: '198.51.100.91', type: 'Port scan', origin: 'Ashburn, US', x: 217, y: 139 },
];

const initialAttacks: GlobalAttack[] = attackSamples.map((attack, index) => ({
  ...attack,
  id: `SIM-${index + 1}`,
  time: index === 0 ? 'Now' : `${index * 2}m ago`,
  status: index === 2 ? 'observing' : 'blocked',
}));

function WorldMap({ attacks }: { attacks: GlobalAttack[] }) {
  return (
    <div className="relative h-full min-h-[270px] overflow-hidden rounded-lg border border-slate-800 bg-[#09131b]">
      <div className="absolute inset-0 opacity-40" aria-hidden="true" style={{ backgroundImage: 'linear-gradient(rgba(71, 97, 105, .16) 1px, transparent 1px), linear-gradient(90deg, rgba(71, 97, 105, .16) 1px, transparent 1px)', backgroundSize: '36px 36px' }} />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 720 380" role="img" aria-label="World map showing simulated attack origins and a protected network">
        <g fill="#17302f" stroke="#2b4d48" strokeWidth="1.2" opacity=".8">
          <path d="m91 83 21-19 42-9 29 11 15 21 29 6 14 19-17 19-25 2-12 21-22 8-11 34-17 11-11-18-8-28-20-15-13-31-16-9z" />
          <path d="m226 215 24 6 16 22-4 30-17 31-11 35-13 12-10-24 2-33-12-24 8-30z" />
          <path d="m335 91 19-14 27 4 15 14 26-4 23 10 34-5 25 11 43-2 31 16-7 19-28 4-10 15-27-4-10 19-26-8-15-20-21-3-7-21-24-3-20 15-21-4-12-19-27-3-19-13z" />
          <path d="m365 168 25 3 19 18 2 28-14 23-8 39-17 25-16-7 1-27-12-19 3-32-12-19 10-19z" />
          <path d="m544 267 23-11 32 7 19 19-17 19-34 2-25-14z" />
          <path d="m299 66 6-7 8 3-2 11-8 4z" />
        </g>
        <g stroke="#f97316" strokeWidth="1.5" strokeDasharray="4 5" opacity=".58">
          {attacks.map((attack) => <path key={`path-${attack.id}`} d={`M ${attack.x} ${attack.y} Q 335 92 286 174`} fill="none" />)}
        </g>
        <g>
          {attacks.map((attack) => (
            <g key={attack.id} transform={`translate(${attack.x} ${attack.y})`}>
              <circle r="10" fill="#fb6b4b" opacity=".17" className="animate-ping" />
              <circle r="4.5" fill="#fb6b4b" stroke="#ffd0c4" strokeWidth="1.5" />
            </g>
          ))}
          <g transform="translate(286 174)">
            <circle r="13" fill="#2dd4bf" opacity=".13" />
            <circle r="5" fill="#2dd4bf" stroke="#b6fff1" strokeWidth="1.5" />
          </g>
        </g>
      </svg>
      <div className="absolute left-3 top-3 flex items-center gap-2 rounded-md border border-slate-700/80 bg-slate-950/85 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
        <Globe2 className="h-3.5 w-3.5" /> Global activity
      </div>
      <div className="absolute bottom-3 left-3 flex flex-wrap gap-x-4 gap-y-1 rounded-md bg-slate-950/80 px-2.5 py-1.5 text-[10px] text-slate-400">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#fb6b4b]" />Attack origin</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-teal-300" />Protected network</span>
      </div>
      <span className="absolute bottom-3 right-3 text-[10px] text-slate-600">Illustrative map · not geolocation data</span>
    </div>
  );
}

export default function GlobalThreatMonitor() {
  const [attacks, setAttacks] = useState(initialAttacks);
  const [autoBlock, setAutoBlock] = useState(true);
  const nextAttack = useRef(0);
  const blockedCount = attacks.filter((attack) => attack.status === 'blocked').length;

  useEffect(() => {
    const interval = window.setInterval(() => {
      const sample = attackSamples[nextAttack.current % attackSamples.length];
      nextAttack.current += 1;
      const status: AttackStatus = autoBlock ? 'blocked' : 'observing';
      setAttacks((current) => [{
        ...sample,
        id: `SIM-${Date.now()}`,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
        status,
      }, ...current].slice(0, 4));
    }, 9000);

    return () => window.clearInterval(interval);
  }, [autoBlock]);

  const blockAttack = (id: string) => {
    setAttacks((current) => current.map((attack) => attack.id === id ? { ...attack, status: 'blocked' } : attack));
  };

  return (
    <Card>
      <CardHeader
        title="Global Threats"
        subtitle="Simulated attack activity and response"
        action={
          <span className="flex items-center gap-1.5 rounded-md border border-amber-500/20 bg-amber-500/5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
            <Radio className="h-3 w-3" /> Simulation
          </span>
        }
      />
      <div className="grid gap-4 px-5 pb-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(330px,1fr)]">
        <WorldMap attacks={attacks} />
        <section className="min-w-0" aria-label="Simulated global attack feed">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-4 text-xs">
              <span className="text-slate-400"><span className="font-semibold text-white">{attacks.length}</span> events</span>
              <span className="text-slate-400"><span className="font-semibold text-emerald-300">{blockedCount}</span> blocked</span>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={autoBlock}
                onChange={(event) => setAutoBlock(event.target.checked)}
                className="peer sr-only"
                aria-label="Enable simulated auto-blocking"
              />
              <span className={`relative h-4 w-7 rounded-full transition-colors ${autoBlock ? 'bg-emerald-500' : 'bg-slate-700'} after:absolute after:left-0.5 after:top-0.5 after:h-3 after:w-3 after:rounded-full after:bg-white after:transition-transform ${autoBlock ? 'after:translate-x-3' : ''}`} />
              Auto-block sim
            </label>
          </div>
          <div className="space-y-1">
            {attacks.map((attack) => (
              <article key={attack.id} className="flex min-w-0 items-center gap-3 border-b border-slate-800/70 py-2.5 last:border-0">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${attack.status === 'blocked' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-orange-500/10 text-orange-300'}`}>
                  {attack.status === 'blocked' ? <ShieldCheck className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="truncate text-xs font-medium text-slate-100">{attack.type}</p>
                    <span className={`shrink-0 text-[9px] font-semibold uppercase ${attack.status === 'blocked' ? 'text-emerald-400' : 'text-orange-300'}`}>
                      {attack.status === 'blocked' ? 'Blocked' : 'Observed'}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">{attack.ip} <span className="font-sans text-slate-600">· {attack.origin}</span></p>
                </div>
                {attack.status === 'observing' && (
                  <button
                    type="button"
                    onClick={() => blockAttack(attack.id)}
                    className="flex shrink-0 items-center gap-1 rounded border border-slate-700 px-2 py-1 text-[10px] text-slate-300 transition-colors hover:border-emerald-500/50 hover:text-emerald-300"
                    aria-label={`Simulate blocking ${attack.ip}`}
                  >
                    <Ban className="h-3 w-3" /> Block
                  </button>
                )}
                <span className="w-12 shrink-0 text-right text-[10px] tabular-nums text-slate-600">{attack.time}</span>
              </article>
            ))}
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-600">Demo only. IPs use documentation ranges; no network traffic is monitored or blocked.</p>
        </section>
      </div>
    </Card>
  );
}