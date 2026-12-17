import type {
  ThreatAnalysisInput,
  ThreatAnalysisResult,
  SimulationEventType,
  SimulationSeverity,
  AssetCriticality,
} from '@/types';

const EVENT_TYPE_LABELS: Record<SimulationEventType, string> = {
  failed_login: 'Failed Login',
  brute_force: 'Brute Force',
  port_scan: 'Port Scan',
  phishing: 'Phishing',
  malware: 'Malware Detection',
  suspicious_network: 'Suspicious Network Activity',
  sql_injection: 'SQL Injection Simulation',
};

const CRITICALITY_WEIGHTS: Record<AssetCriticality, number> = {
  low: 5,
  medium: 12,
  high: 22,
  critical: 32,
};

const SENSITIVE_PORTS = new Set([
  '22', '23', '3389', '3306', '5432', '1433', '445', '135', '139', '21', '25', '110', '143', '993', '995', '8080', '8443',
]);

const SUSPICIOUS_KEYWORDS = [
  'malware', 'ransomware', 'trojan', 'backdoor', 'exploit', 'injection',
  'credential', 'harvest', 'exfiltrat', 'c2', 'command and control',
  'privilege escalation', 'lateral movement', 'shell', 'reverse',
  'encrypt', 'payload', 'phishing', 'keylog', 'botnet', 'beacon',
  'unauthorized', 'anomalous', 'abnormal', 'breach', 'compromised',
  'sql injection', 'xss', 'cross-site', 'overflow', 'brute',
];


function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function scoreFromFailedLogins(attempts: number): number {
  if (attempts === 0) return 0;
  if (attempts <= 3) return 4;
  if (attempts <= 10) return 8;
  if (attempts <= 30) return 14;
  if (attempts <= 100) return 20;
  return 28;
}

function scoreFromFrequency(freq: number): number {
  if (freq === 0) return 0;
  if (freq <= 5) return 3;
  if (freq <= 20) return 7;
  if (freq <= 60) return 12;
  if (freq <= 200) return 18;
  return 24;
}

function scoreFromPort(port: string): number {
  if (!port) return 0;
  if (SENSITIVE_PORTS.has(port)) return 8;
  const p = parseInt(port, 10);
  if (!isNaN(p) && p < 1024) return 4;
  return 0;
}

function scoreFromKeywords(description: string): number {
  const lower = description.toLowerCase();
  const matched = SUSPICIOUS_KEYWORDS.filter((kw) => lower.includes(kw));
  return Math.min(matched.length * 3, 15);
}

function severityFromScore(score: number): SimulationSeverity {
  if (score <= 20) return 'low';
  if (score <= 40) return 'moderate';
  if (score <= 60) return 'medium';
  if (score <= 80) return 'high';
  return 'critical';
}

function confidenceFromScore(score: number, input: ThreatAnalysisInput): number {
  let conf = 60;
  if (input.failedLoginAttempts > 0) conf += 8;
  if (input.eventFrequency > 5) conf += 6;
  if (input.destinationPort && SENSITIVE_PORTS.has(input.destinationPort)) conf += 6;
  if (input.description.trim().length > 20) conf += 5;
  if (input.sourceIp && input.destinationIp) conf += 5;
  const lower = input.description.toLowerCase();
  const matched = SUSPICIOUS_KEYWORDS.filter((kw) => lower.includes(kw));
  conf += Math.min(matched.length * 3, 10);
  if (score > 70) conf += 5;
  return clamp(Math.round(conf), 50, 99);
}

function detectIndicators(input: ThreatAnalysisInput): string[] {
  const indicators: string[] = [];

  if (input.failedLoginAttempts > 0) {
    if (input.failedLoginAttempts > 100) {
      indicators.push(`High volume of failed authentication attempts (${input.failedLoginAttempts})`);
    } else if (input.failedLoginAttempts > 10) {
      indicators.push(`Repeated failed login attempts (${input.failedLoginAttempts})`);
    } else {
      indicators.push(`Failed login attempts detected (${input.failedLoginAttempts})`);
    }
  }

  if (input.eventFrequency > 60) {
    indicators.push(`Very high event frequency (${input.eventFrequency}/min)`);
  } else if (input.eventFrequency > 20) {
    indicators.push(`Elevated event frequency (${input.eventFrequency}/min)`);
  } else if (input.eventFrequency > 0) {
    indicators.push(`Event frequency: ${input.eventFrequency}/min`);
  }

  if (input.destinationPort && SENSITIVE_PORTS.has(input.destinationPort)) {
    const serviceMap: Record<string, string> = {
      '22': 'SSH service targeted',
      '23': 'Telnet service targeted',
      '3389': 'RDP service targeted',
      '3306': 'MySQL database targeted',
      '5432': 'PostgreSQL database targeted',
      '445': 'SMB service targeted',
    };
    indicators.push(serviceMap[input.destinationPort] ?? `Sensitive port ${input.destinationPort} accessed`);
  }

  if (input.sourceIp) indicators.push(`Traffic source: ${input.sourceIp}`);
  if (input.destinationIp) indicators.push(`Target destination: ${input.destinationIp}`);

  const lower = input.description.toLowerCase();
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => lower.includes(kw));
  if (matchedKeywords.length > 0) {
    indicators.push(`Suspicious keywords in log: ${matchedKeywords.slice(0, 5).join(', ')}`);
  }

  const critLabels: Record<AssetCriticality, string> = {
    low: 'Target asset: low criticality',
    medium: 'Target asset: medium criticality',
    high: 'Target asset: high criticality',
    critical: 'Target asset: CRITICAL — production infrastructure',
  };
  indicators.push(critLabels[input.assetCriticality]);

  return indicators;
}

function recommendedActions(
  eventType: SimulationEventType,
  input: ThreatAnalysisInput,
  score: number,
): string[] {
  const actions: string[] = [];

  const common: Record<SimulationEventType, string[]> = {
    failed_login: [
      'Review authentication logs for the source IP',
      'Verify whether the account belongs to a legitimate user',
    ],
    brute_force: [
      'Enable multi-factor authentication (MFA) on targeted accounts',
      'Temporarily block the source IP in simulation mode',
      'Increase failed-login lockout threshold',
    ],
    port_scan: [
      'Review firewall rules for exposed ports',
      'Verify only necessary ports are open on the target asset',
      'Enable port-scan detection on the IDS/IPS',
    ],
    phishing: [
      'Quarantine suspicious emails matching this pattern',
      'Alert affected users not to click links or open attachments',
      'Update email gateway filtering rules',
    ],
    malware: [
      'Isolate the affected host from the network',
      'Run a full anti-malware scan on the target asset',
      'Capture memory and disk images for forensic analysis',
    ],
    suspicious_network: [
      'Monitor traffic patterns from the source IP',
      'Review DNS logs for suspicious domain lookups',
      'Enable deep packet inspection on the affected segment',
    ],
    sql_injection: [
      'Update WAF rules to block SQL injection patterns',
      'Audit application input validation and parameterized queries',
      'Review database access logs for unauthorized queries',
    ],
  };

  actions.push(...(common[eventType] ?? []));

  if (input.failedLoginAttempts > 30) {
    if (!actions.includes('Enable multi-factor authentication (MFA) on targeted accounts')) {
      actions.push('Enable multi-factor authentication (MFA) on targeted accounts');
    }
  }

  if (input.destinationPort && SENSITIVE_PORTS.has(input.destinationPort) && !actions.some((a) => a.includes('block'))) {
    actions.push(`Restrict access to port ${input.destinationPort} via firewall rules`);
  }

  if (input.assetCriticality === 'critical' || input.assetCriticality === 'high') {
    actions.push('Escalate to Tier 2 SOC team for immediate review');
  }

  if (score >= 70) {
    actions.push('Generate a high-priority security alert');
  }

  if (score >= 85) {
    actions.push('Activate incident response playbook');
  }

  actions.push('Log this event to the SIEM for correlation tracking');

  return actions;
}

function buildExplanation(
  input: ThreatAnalysisInput,
  score: number,
  eventType: SimulationEventType,
): string {
  const parts: string[] = [];
  parts.push(`The simulation engine analyzed this event as a ${EVENT_TYPE_LABELS[eventType]} scenario.`);

  if (input.failedLoginAttempts > 100) {
    parts.push(`A very high number of failed login attempts (${input.failedLoginAttempts}) strongly suggests an automated credential attack.`);
  } else if (input.failedLoginAttempts > 10) {
    parts.push(`${input.failedLoginAttempts} failed login attempts indicate repeated authentication failures consistent with credential abuse.`);
  } else if (input.failedLoginAttempts > 0) {
    parts.push(`${input.failedLoginAttempts} failed login attempt(s) were recorded — a minor anomaly.`);
  }

  if (input.eventFrequency > 60) {
    parts.push(`The event frequency of ${input.eventFrequency}/min is well above baseline, suggesting a rapid or scripted attack pattern.`);
  } else if (input.eventFrequency > 20) {
    parts.push(`An event frequency of ${input.eventFrequency}/min is elevated above normal operating baseline.`);
  }

  if (input.destinationPort && SENSITIVE_PORTS.has(input.destinationPort)) {
    parts.push(`Destination port ${input.destinationPort} is a sensitive service port, increasing the potential impact of a successful compromise.`);
  }

  if (input.assetCriticality === 'critical') {
    parts.push('The target asset is classified as CRITICAL — a successful attack would have severe operational impact.');
  } else if (input.assetCriticality === 'high') {
    parts.push('The target asset has HIGH criticality, meaning a compromise could affect important business services.');
  }

  const lower = input.description.toLowerCase();
  const matched = SUSPICIOUS_KEYWORDS.filter((kw) => lower.includes(kw));
  if (matched.length > 0) {
    parts.push(`The security log description contains ${matched.length} suspicious keyword(s), reinforcing the threat assessment.`);
  }

  parts.push(`The composite risk score of ${score}/100 reflects the weighted combination of these factors.`);

  return parts.join(' ');
}

export function validateAnalysisInput(input: ThreatAnalysisInput): string[] {
  const errors: string[] = [];

  if (!input.eventType) {
    errors.push('Event type is required.');
  }
  if (!input.sourceIp.trim()) {
    errors.push('Source IP is required.');
  } else if (!isValidIp(input.sourceIp)) {
    errors.push('Source IP format is invalid. Use IPv4 notation (e.g. 192.168.1.1).');
  }
  if (!input.destinationIp.trim()) {
    errors.push('Destination IP is required.');
  } else if (!isValidIp(input.destinationIp)) {
    errors.push('Destination IP format is invalid. Use IPv4 notation (e.g. 10.0.0.1).');
  }
  if (input.sourcePort && !isValidPort(input.sourcePort)) {
    errors.push('Source port must be a number between 1 and 65535.');
  }
  if (input.destinationPort && !isValidPort(input.destinationPort)) {
    errors.push('Destination port must be a number between 1 and 65535.');
  }
  if (input.failedLoginAttempts < 0) {
    errors.push('Failed login attempts cannot be negative.');
  }
  if (input.eventFrequency < 0) {
    errors.push('Event frequency cannot be negative.');
  }
  if (!input.description.trim()) {
    errors.push('Security log / event description is required.');
  } else if (input.description.trim().length < 10) {
    errors.push('Description must be at least 10 characters.');
  }

  return errors;
}

function isValidIp(ip: string): boolean {
  const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  if (!ipv4Regex.test(ip)) return false;
  return ip.split('.').every((octet) => {
    const n = parseInt(octet, 10);
    return n >= 0 && n <= 255;
  });
}

function isValidPort(port: string): boolean {
  const n = parseInt(port, 10);
  return !isNaN(n) && n >= 1 && n <= 65535;
}

export function analyzeThreat(input: ThreatAnalysisInput): ThreatAnalysisResult {
  const eventTypeBaseScore: Record<SimulationEventType, number> = {
    failed_login: 6,
    brute_force: 18,
    port_scan: 12,
    phishing: 15,
    malware: 20,
    suspicious_network: 10,
    sql_injection: 16,
  };

  let score = eventTypeBaseScore[input.eventType];

  score += scoreFromFailedLogins(input.failedLoginAttempts);
  score += scoreFromFrequency(input.eventFrequency);
  score += scoreFromPort(input.destinationPort);
  score += CRITICALITY_WEIGHTS[input.assetCriticality];
  score += scoreFromKeywords(input.description);

  if (input.eventType === 'brute_force' && input.failedLoginAttempts > 50 && input.destinationPort === '22') {
    score += 8;
  }

  if (input.eventType === 'port_scan' && input.eventFrequency > 50) {
    score += 6;
  }

  if (input.eventType === 'sql_injection' && input.destinationPort === '3306') {
    score += 6;
  }

  if (input.eventType === 'malware' && input.assetCriticality === 'critical') {
    score += 5;
  }

  score = clamp(Math.round(score), 1, 100);

  const severity = severityFromScore(score);
  const confidence = confidenceFromScore(score, input);

  return {
    threatCategory: EVENT_TYPE_LABELS[input.eventType],
    confidence,
    severity,
    riskScore: score,
    explanation: buildExplanation(input, score, input.eventType),
    detectedIndicators: detectIndicators(input),
    recommendedActions: recommendedActions(input.eventType, input, score),
    analyzedAt: new Date().toISOString(),
  };
}
