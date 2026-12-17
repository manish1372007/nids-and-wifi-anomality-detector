import { statusConfig } from '@/data/demoData';

interface Props {
  status: string;
}

export default function StatusBadge({ status }: Props) {
  const config = statusConfig[status] ?? statusConfig['pending'];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${config.bg} ${config.text} px-2 py-0.5 text-xs font-medium capitalize`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} ${status === 'active' || status === 'in-progress' ? 'animate-pulse' : ''}`} />
      {status.replace('-', ' ')}
    </span>
  );
}
