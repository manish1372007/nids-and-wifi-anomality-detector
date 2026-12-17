import type { Severity } from '@/types';
import { severityColors } from '@/data/demoData';

interface Props {
  severity: Severity;
  size?: 'sm' | 'md';
}

export default function SeverityBadge({ severity, size = 'sm' }: Props) {
  const config = severityColors[severity];
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${config.bg} ${config.text} ${config.border} ${padding} font-medium`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} ${severity === 'critical' ? 'animate-pulse' : ''}`} />
      {config.label}
    </span>
  );
}
