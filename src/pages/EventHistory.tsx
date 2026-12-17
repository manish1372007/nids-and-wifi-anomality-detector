import { useState } from 'react';
import { useAnalysisContext } from '@/context/AnalysisContext';
import { Search, Download, Filter, Clock } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';
import SeverityBadge from '@/components/ui/SeverityBadge';
import { securityEvents } from '@/data/demoData';

const categories = ['all', 'detection', 'mitigation', 'system', 'alert'] as const;

const categoryColor: Record<string, string> = {
  detection: 'text-red-400',
  mitigation: 'text-emerald-400',
  system: 'text-slate-400',
  alert: 'text-yellow-400',
};

export default function EventHistory() {
  const { history } = useAnalysisContext();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<typeof categories[number]>('all');
  const liveEvents = history.map((entry, index) => ({
    id: `ANL-${index + 1}`,
    timestamp: new Date(entry.result.analyzedAt).toLocaleTimeString('en-US', { hour12: false }),
    severity: entry.result.severity === 'moderate' ? 'medium' : entry.result.severity,
    category: 'detection' as const,
    event: `${entry.result.threatCategory} detected — Risk Score ${entry.result.riskScore}/100`,
    source: entry.input.sourceIp || 'Threat Detection',
  }));
  const allEvents = [...liveEvents.reverse(), ...securityEvents];

  const filtered = allEvents.filter((e) => {    if (search && !e.event.toLowerCase().includes(search.toLowerCase())) return false;
    if (category !== 'all' && e.category !== category) return false;
    return true;                                                                            
  });

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title="Security Event Log"
          subtitle={`${filtered.length} events · Full audit trail from SIEM correlation engine`}
          action={
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-sm text-slate-300 hover:bg-slate-700 transition-colors">
              <Download className="w-4 h-4" /> Export
            </button>
          }
        />
        <div className="px-5 pb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50 flex-1">
              <Search className="w-4 h-4 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="bg-transparent text-sm text-slate-300 placeholder:text-slate-600 outline-none w-full"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500" />
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                    category === cat
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                      : 'bg-slate-800/40 text-slate-400 border border-slate-800 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Event ID</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Time</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Severity</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Category</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3">Event</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-5 py-3 hidden lg:table-cell">Source</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((event) => (
                <tr key={event.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                  <td className="px-5 py-3">
                    <span className="text-xs text-slate-600 font-mono">{event.id}</span>
                  </td>
                  <td className="px-5 py-3">
                    <span className="text-xs text-slate-400 tabular-nums flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-600" /> {event.timestamp}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <SeverityBadge severity={event.severity} />
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium capitalize ${categoryColor[event.category]}`}>{event.category}</span>
                  </td>
                  <td className="px-5 py-3 max-w-md">
                    <span className="text-sm text-slate-300">{event.event}</span>
                  </td>
                  <td className="px-5 py-3 hidden lg:table-cell">
                    <span className="text-xs text-slate-500">{event.source}</span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500 text-sm">No events match your search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Events (24h)', value: securityEvents.length * 82, color: 'text-white' },
          { label: 'Detection Events', value: securityEvents.filter((e) => e.category === 'detection').length * 82, color: 'text-red-400' },
          { label: 'Mitigation Events', value: securityEvents.filter((e) => e.category === 'mitigation').length * 82, color: 'text-emerald-400' },
          { label: 'System Events', value: securityEvents.filter((e) => e.category === 'system').length * 82, color: 'text-slate-400' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className={`text-2xl font-bold tabular-nums ${stat.color}`}>{stat.value.toLocaleString()}</p>
            <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
