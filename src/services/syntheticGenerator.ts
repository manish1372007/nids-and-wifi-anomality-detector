import { analyzeThreat } from './threatAnalysis';
import type {
  SyntheticThreatEvent,
  SyntheticGeneratorConfig,
  SimulationEventType,
  SimulationSeverity,
  AssetCriticality,
  ThreatAnalysisInput,
} from '@/types';

const ALL_THREAT_TYPES: SimulationEventType[] = [
  'brute_force',
  'port_scan',
  'phishing',
  'malware',
  'sql_injection',
  'suspicious_network',
  'failed_login',
];

const ALL_CRITICALITIES: AssetCriticality[] = ['low', 'medium', 'high', 'critical'];

const ALL_SEVERITIES: SimulationSeverity[] = ['low', 'moderate', 'medium', 'high', 'critical'];

const PORT_PROFILES: Record<SimulationEventType, string[]> = {
  brute_force: ['22', '3389', '445', '21'],
  port_scan: ['22', '80', '443', '3389', '3306', '8080'],
  phishing: ['25', '443', '587', '80'],
  malware: ['445', '3389', '80', '443'],
  sql_injection: ['3306', '5432', '80', '443'],
  suspicious_network: ['443', '80', '53', '8080'],
  failed_login: ['22', '3389', '443', '80'],
};

const DESCRIPTION_TEMPLATES: Record<SimulationEventType, string[]> = {
  brute_force: [
    'Multiple failed SSH authentication attempts from external source detected by IDS sensor',
    'Credential stuffing attack pattern — rapid sequential login failures on remote access service',
    'Brute force login attempts targeting admin account with password spraying technique',
    'Automated brute force attack detected — {count} failed attempts on SSH service within 3 minutes',
  ],
  port_scan: [
    'Sequential port scan detected across range 1-1024 from external IP — reconnaissance activity',
    'SYN scan on multiple ports identified by network IPS — potential pre-attack enumeration',
    'Stealth FIN scan detected targeting exposed services on perimeter network',
    'Port enumeration activity — scanner probing {port} and adjacent ports from suspicious source',
  ],
  phishing: [
    'Spear-phishing email detected impersonating CFO — malicious attachment quarantined by mail gateway',
    'Phishing campaign targeting finance department — credential harvesting link blocked at proxy',
    'Suspicious email with spoofed sender domain — payload contains known phishing kit signature',
    'Bulk phishing emails delivered to 12 users — links redirect to credential harvesting page',
  ],
  malware: [
    'Known malware signature matched — trojan downloader payload detected on workstation',
    'Ransomware encryption pattern detected — mass file modification activity on file server',
    'Backdoor C2 beacon traffic observed — host communicating with known malicious infrastructure',
    'Malware execution detected — malicious payload dropped via phishing attachment on endpoint',
  ],
  sql_injection: [
    'Time-based blind SQL injection probing detected on login form endpoint — UNION SELECT pattern',
    'SQL injection attempt — malicious payload in search parameter targeting customer database',
    'Boolean-based SQLi detected — attacker enumerating database schema via error-based injection',
    'SQL injection payload detected in HTTP request — OR 1=1 pattern in query parameter',
  ],
  suspicious_network: [
    'Anomalous outbound traffic spike detected — data exfiltration pattern to unknown external host',
    'Suspicious DNS queries to dynamically generated domains — potential C2 beaconing activity',
    'Unauthorized network connection attempt from internal host to external IP on non-standard port',
    'Abnormal traffic pattern detected — periodic beaconing every 45 seconds to suspicious endpoint',
  ],
  failed_login: [
    'Failed login attempt on user account from unrecognized location — possible credential compromise',
    'Authentication failure detected — invalid credentials for service account on production server',
    'Failed login from external IP — account lockout threshold not yet reached',
    'Repeated authentication failures for admin account — review for potential credential attack',
  ],
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generatePrivateIp(): string {
  const ranges = [
    () => `10.${randomInt(0, 255)}.${randomInt(0, 255)}.${randomInt(1, 254)}`,
    () => `192.168.${randomInt(0, 255)}.${randomInt(1, 254)}`,
    () => `172.${randomInt(16, 31)}.${randomInt(0, 255)}.${randomInt(1, 254)}`,
  ];
  return randomChoice(ranges)();
}

function generateSourceIp(): string {
  const r = Math.random();
  if (r < 0.6) return generatePrivateIp();
  if (r < 0.8) return `198.51.100.${randomInt(1, 254)}`;
  return `203.0.113.${randomInt(1, 254)}`;
}

function generateDestinationIp(): string {
  return generatePrivateIp();
}

function frequencyToNumber(freq: 'low' | 'medium' | 'high'): number {
  if (freq === 'low') return randomInt(1, 15);
  if (freq === 'medium') return randomInt(20, 80);
  return randomInt(90, 300);
}

function severityToParams(severity: SimulationSeverity, eventType: SimulationEventType): {
  failedAttempts: number;
  freqMultiplier: number;
} {
  const base: Record<SimulationSeverity, { failedMin: number; failedMax: number; freqMult: number }> = {
    low: { failedMin: 0, failedMax: 3, freqMult: 0.3 },
    moderate: { failedMin: 1, failedMax: 8, freqMult: 0.5 },
    medium: { failedMin: 5, failedMax: 25, freqMult: 0.8 },
    high: { failedMin: 20, failedMax: 80, freqMult: 1.2 },
    critical: { failedMin: 60, failedMax: 200, freqMult: 1.5 },
  };

  const params = base[severity];

  if (eventType === 'failed_login' || eventType === 'brute_force') {
    return { failedAttempts: randomInt(params.failedMin, params.failedMax), freqMultiplier: params.freqMult };
  }

  return { failedAttempts: randomInt(0, Math.max(params.failedMax, 5)), freqMultiplier: params.freqMult };
}

function adjustRiskScoreTowardsSeverity(
  eventType: SimulationEventType,
  failedAttempts: number,
  freq: number,
  destinationPort: string,
  criticality: AssetCriticality,
  description: string,
  targetSeverity: SimulationSeverity,
): number {
  const input: ThreatAnalysisInput = {
    eventType,
    sourceIp: '10.0.0.1',
    destinationIp: '10.0.0.2',
    sourcePort: '',
    destinationPort,
    failedLoginAttempts: failedAttempts,
    eventFrequency: freq,
    assetCriticality: criticality,
    description,
  };

  const result = analyzeThreat(input);
  let score = result.riskScore;

  const severityRanges: Record<SimulationSeverity, [number, number]> = {
    low: [5, 20],
    moderate: [21, 40],
    medium: [41, 60],
    high: [61, 80],
    critical: [81, 100],
  };

  const [minScore, maxScore] = severityRanges[targetSeverity];

  if (score < minScore) {
    score = randomInt(minScore, Math.min(minScore + 10, maxScore));
  } else if (score > maxScore) {
    score = randomInt(Math.max(minScore, maxScore - 10), maxScore);
  }

  return score;
}

function generateEventId(index: number): string {
  const prefix = 'SYN';
  const num = String(10000 + index).padStart(5, '0');
  return `${prefix}-${num}`;
}

function fillTemplate(template: string, port: string, count: number): string {
  return template.replace('{port}', port).replace('{count}', String(count));
}

export function generateSyntheticEvents(config: SyntheticGeneratorConfig): SyntheticThreatEvent[] {
  const events: SyntheticThreatEvent[] = [];
  const now = new Date();

  for (let i = 0; i < config.count; i++) {
    const eventType: SimulationEventType =
      config.threatType === 'random' ? randomChoice(ALL_THREAT_TYPES) : config.threatType;

    const severity: SimulationSeverity =
      config.severity === 'random' ? randomChoice(ALL_SEVERITIES) : config.severity;

    const criticality: AssetCriticality =
      config.assetCriticality === 'random' ? randomChoice(ALL_CRITICALITIES) : config.assetCriticality;

    const portProfile = PORT_PROFILES[eventType];
    const destinationPort = randomChoice(portProfile);
    const sourcePort = String(randomInt(1024, 65535));

    const { failedAttempts, freqMultiplier } = severityToParams(severity, eventType);
    const baseFreq = frequencyToNumber(config.frequency);
    const freq = Math.round(baseFreq * freqMultiplier);

    const descriptionTemplate = randomChoice(DESCRIPTION_TEMPLATES[eventType]);
    const description = fillTemplate(descriptionTemplate, destinationPort, failedAttempts);

    const riskScore = adjustRiskScoreTowardsSeverity(
      eventType,
      failedAttempts,
      freq,
      destinationPort,
      criticality,
      description,
      severity,
    );

    const timestamp = new Date(now.getTime() - i * randomInt(1000, 60000)).toISOString();
    const threatLabelMap: Record<SimulationEventType, string> = {
      failed_login: 'Failed Login',
      brute_force: 'Brute Force',
      port_scan: 'Port Scan',
      phishing: 'Phishing',
      malware: 'Malware Detection',
      suspicious_network: 'Suspicious Network Activity',
      sql_injection: 'SQL Injection Simulation',
    };

    events.push({
      eventId: generateEventId(i + 1),
      timestamp,
      threatType: eventType,
      threatLabel: threatLabelMap[eventType],
      sourceIp: generateSourceIp(),
      destinationIp: generateDestinationIp(),
      sourcePort,
      destinationPort,
      eventFrequency: freq,
      failedAttempts,
      assetCriticality: criticality,
      severity,
      riskScore,
      description,
    });
  }

  return events;
}

export interface SyntheticSummary {
  total: number;
  highCritical: number;
  avgRiskScore: number;
  mostCommonThreat: string;
}

export function summarizeEvents(events: SyntheticThreatEvent[]): SyntheticSummary {
  const total = events.length;
  const highCritical = events.filter((e) => e.severity === 'high' || e.severity === 'critical').length;
  const avgRiskScore = total > 0 ? Math.round(events.reduce((sum, e) => sum + e.riskScore, 0) / total) : 0;

  const typeCounts: Record<string, number> = {};
  for (const e of events) {
    typeCounts[e.threatLabel] = (typeCounts[e.threatLabel] ?? 0) + 1;
  }
  const mostCommonThreat = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

  return { total, highCritical, avgRiskScore, mostCommonThreat };
}

export interface ThreatTypeDistribution {
  label: string;
  count: number;
}

export function getThreatTypeDistribution(events: SyntheticThreatEvent[]): ThreatTypeDistribution[] {
  const counts: Record<string, number> = {};
  for (const e of events) {
    counts[e.threatLabel] = (counts[e.threatLabel] ?? 0) + 1;
  }
  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}
