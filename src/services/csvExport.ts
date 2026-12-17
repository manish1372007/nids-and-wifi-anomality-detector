import type { SyntheticThreatEvent } from '@/types';

const CSV_HEADERS = [
  'Event ID',
  'Timestamp',
  'Threat Type',
  'Source IP',
  'Destination IP',
  'Source Port',
  'Destination Port',
  'Event Frequency',
  'Failed Attempts',
  'Asset Criticality',
  'Severity',
  'Risk Score',
  'Description',
  'Simulation Flag',
];

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportEventsToCsv(events: SyntheticThreatEvent[], filename = 'synthetic-threats.csv'): void {
  const rows = events.map((e) => [
    e.eventId,
    e.timestamp,
    e.threatLabel,
    e.sourceIp,
    e.destinationIp,
    e.sourcePort,
    e.destinationPort,
    String(e.eventFrequency),
    String(e.failedAttempts),
    e.assetCriticality,
    e.severity,
    String(e.riskScore),
    e.description,
    'SYNTHETIC / SIMULATION',
  ]);

  const csv = [CSV_HEADERS, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
