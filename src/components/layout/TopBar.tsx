import { Bell, Search, Menu, Activity, ChevronDown } from 'lucide-react';

interface Props {
  title: string;
  subtitle: string;
  onOpenMobile: () => void;
}

export default function TopBar({ title, subtitle, onOpenMobile }: Props) {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 h-16 flex items-center px-4 lg:px-6 gap-4">
      <button onClick={onOpenMobile} className="lg:hidden text-slate-400 hover:text-white">
        <Menu className="w-6 h-6" />
      </button>

      <div className="flex-1 min-w-0">
        <h2 className="text-white font-semibold text-lg leading-tight truncate">{title}</h2>
        <p className="text-slate-500 text-xs leading-tight truncate">{subtitle}</p>
      </div>

      <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50 w-64">
        <Search className="w-4 h-4 text-slate-500 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search threats, events..."
          className="bg-transparent text-sm text-slate-300 placeholder:text-slate-600 outline-none w-full"
        />
      </div>

      <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
        <Activity className="w-4 h-4 text-emerald-400" />
        <span className="text-xs text-emerald-400 font-medium">All Systems Operational</span>
      </div>

      <button className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
        <Bell className="w-5 h-5" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-slate-900" />
      </button>

      <div className="flex items-center gap-2 pl-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white text-xs font-bold">
          SOC
        </div>
        <div className="hidden lg:block text-left">
          <p className="text-xs text-white font-medium">SOC Analyst</p>
          <p className="text-[10px] text-slate-500">Tier 2</p>
        </div>
        <ChevronDown className="hidden lg:block w-4 h-4 text-slate-500" />
      </div>
    </header>
  );
}
