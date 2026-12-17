import {
  LayoutDashboard,
  ShieldAlert,
  Gauge,
  Wrench,
  BarChart3,
  History,
  Bot,
  Settings,
  ShieldCheck,
  FlaskConical,
  Wifi,
  X,
} from 'lucide-react';

export type PageId =
  | 'dashboard'
  | 'threats'
  | 'risk'
  | 'mitigation'
  | 'analytics'
  | 'history'
  | 'assistant'
  | 'generator'
  | 'wifi'
  | 'settings';

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'threats', label: 'Threat Detection', icon: ShieldAlert, badge: 38 },
  { id: 'risk', label: 'Risk Analysis', icon: Gauge },
  { id: 'mitigation', label: 'Mitigation Center', icon: Wrench },
  { id: 'analytics', label: 'Security Analytics', icon: BarChart3 },
  { id: 'history', label: 'Event History', icon: History },
  { id: 'generator', label: 'Synthetic Threat Generator', icon: FlaskConical },
  { id: 'wifi', label: 'Fake Wi-Fi Detection', icon: Wifi },
  { id: 'assistant', label: 'AI Security Assistant', icon: Bot },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface Props {
  active: PageId;
  onNavigate: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({ active, onNavigate, mobileOpen, onCloseMobile }: Props) {
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={onCloseMobile} />
      )}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="absolute inset-0 bg-cyan-500/30 blur-md rounded-lg" />
              <div className="relative w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-white font-bold text-sm leading-tight">NIDS</h1>
              <p className="text-[10px] text-slate-500 leading-tight">Security Operations Center</p>
            </div>
          </div>
          <button onClick={onCloseMobile} className="lg:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-400">System Online</span>
            <span className="text-xs text-slate-600 ml-auto">v1.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
