import type { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import AreaChart from '@/components/charts/AreaChart';

interface Props {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconColor: string;
  trend?: { value: string; up: boolean };
  sparkData?: number[];
  sparkColor?: string;
}

export default function StatCard({ label, value, icon: Icon, iconColor, trend, sparkData, sparkColor }: Props) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg ${iconColor} flex items-center justify-center flex-shrink-0`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">{label}</p>
            <p className="text-xl font-bold text-white tabular-nums mt-0.5">{value}</p>
          </div>
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trend.up ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend.up ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {trend.value}
          </div>
        )}
      </div>
      {sparkData && (
        <div className="mt-3 -mx-1">
          <AreaChart data={sparkData} color={sparkColor} height={32} />
        </div>
      )}
    </div>
  );
}
