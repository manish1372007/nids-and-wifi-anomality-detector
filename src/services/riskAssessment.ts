import type { ThreatAnalysisInput, RiskFactorContribution, SimulationSeverity, RiskTrend, RiskHistoryEntry } from '@/types';

export function getRiskLevel(score: number): string {
  if (score >= 81) return 'Critical';
  if (score >= 61) return 'High';
  if (score >= 41) return 'Medium';
  if (score >= 21) return 'Moderate';
  return 'Low';
}

export function severityToScore(severity: SimulationSeverity): number {
  const map: Record<SimulationSeverity, number> = {
    low: 10,
    moderate: 30,
    medium: 50,
    high: 70,
    critical: 90,
  };
  return map[severity];
}

export function computeRiskFactors(input: ThreatAnalysisInput): RiskFactorContribution[] {
  const factors: RiskFactorContribution[] = [];

  const severityScore = input.eventType === 'malware' ? 20
    : input.eventType === 'brute_force' ? 18
    : input.eventType === 'sql_injection' ? 16
    : input.eventType === 'phishing' ? 15
    : input.eventType === 'port_scan' ? 12
    : input.eventType === 'suspicious_network' ? 10
    : 6;

  factors.push({
    label: 'Threat Severity',
    score: severityScore,
    max: 20,
    detail: `Base severity for event type: ${(input.eventType || 'unknown').replace(/_/g, ' ')}`,
  });

  const loginScore = input.failedLoginAttempts === 0 ? 0
    : input.failedLoginAttempts <= 3 ? 4
    : input.failedLoginAttempts <= 10 ? 8
    : input.failedLoginAttempts <= 30 ? 14
    : input.failedLoginAttempts <= 100 ? 20
    : 28;

  factors.push({
    label: 'Failed Login Attempts',
    score: loginScore,
    max: 28,
    detail: input.failedLoginAttempts === 0
      ? 'No failed login attempts recorded'
      : `${input.failedLoginAttempts} failed login attempt(s) detected`,
  });

  const freqScore = input.eventFrequency === 0 ? 0
    : input.eventFrequency <= 5 ? 3
    : input.eventFrequency <= 20 ? 7
    : input.eventFrequency <= 60 ? 12
    : input.eventFrequency <= 200 ? 18
    : 24;

  factors.push({
    label: 'Event Frequency',
    score: freqScore,
    max: 24,
    detail: input.eventFrequency === 0
      ? 'No elevated event frequency'
      : `${input.eventFrequency} events/min — ${input.eventFrequency > 60 ? 'well above baseline' : input.eventFrequency > 20 ? 'elevated' : 'within range'}`,
  });

  const critMap: Record<string, { score: number; label: string }> = {
    low: { score: 5, label: 'low criticality asset' },
    medium: { score: 12, label: 'medium criticality asset' },
    high: { score: 22, label: 'high criticality asset' },
    critical: { score: 32, label: 'CRITICAL production asset' },
  };
  const crit = critMap[input.assetCriticality];

  factors.push({
    label: 'Asset Criticality',
    score: crit.score,
    max: 32,
    detail: `Target is a ${crit.label}`,
  });

  const confScore = Math.round((input.failedLoginAttempts > 0 ? 8 : 0)
    + (input.eventFrequency > 5 ? 6 : 0)
    + (input.destinationPort ? 4 : 0)
    + (input.sourceIp && input.destinationIp ? 5 : 0)
    + (input.description.trim().length > 20 ? 5 : 0));

  factors.push({
    label: 'Threat Confidence',
    score: Math.min(confScore, 28),
    max: 28,
    detail: `Detection confidence indicators: ${confScore} signal(s) matched`,
  });

  const SUSPICIOUS_KEYWORDS = [
    'malware', 'ransomware', 'trojan', 'backdoor', 'exploit', 'injection',
    'credential', 'harvest', 'exfiltrat', 'c2', 'shell', 'reverse',
    'encrypt', 'payload', 'phishing', 'keylog', 'botnet', 'beacon',
    'unauthorized', 'anomalous', 'breach', 'compromised', 'brute',
  ];
  const lower = (input.description || '').toLowerCase();
  const matched = SUSPICIOUS_KEYWORDS.filter((kw) => lower.includes(kw));
  const keywordScore = Math.min(matched.length * 3, 15);

  factors.push({
    label: 'Suspicious Activity Indicators',
    score: keywordScore,
    max: 15,
    detail: matched.length === 0
      ? 'No suspicious keywords detected in log description'
      : `${matched.length} suspicious keyword(s): ${matched.slice(0, 4).join(', ')}${matched.length > 4 ? '...' : ''}`,
  });

  return factors;
}

export function computeRiskTrend(history: RiskHistoryEntry[]): RiskTrend {
  if (history.length < 2) return 'stable';
  const recent = history.slice(-3);
  if (recent.length < 2) return 'stable';

  const first = recent[0].score;
  const last = recent[recent.length - 1].score;
  const diff = last - first;

  if (diff > 5) return 'increasing';
  if (diff < -5) return 'decreasing';
  return 'stable';
}

export interface RecommendedResponse {
  level: string;
  summary: string;
  actions: string[];
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
}

export function getRecommendedResponse(severity: SimulationSeverity): RecommendedResponse {
  const responses: Record<SimulationSeverity, RecommendedResponse> = {
    low: {
      level: 'LOW',
      summary: 'Continue monitoring.',
      actions: [
        'Continue routine monitoring of the source and target',
        'Log the event to the SIEM for baseline tracking',
        'No immediate action required at this time',
      ],
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
      icon: 'shield',
    },
    moderate: {
      level: 'MODERATE',
      summary: 'Increase monitoring and review the event.',
      actions: [
        'Increase monitoring frequency on the affected asset',
        'Review the security event in detail',
        'Update detection rules if a new pattern is identified',
        'Log to SIEM and tag for follow-up review',
      ],
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/20',
      icon: 'eye',
    },
    medium: {
      level: 'MEDIUM',
      summary: 'Investigate the source and increase monitoring.',
      actions: [
        'Investigate the source IP for prior threat intelligence',
        'Increase monitoring on the target asset and related services',
        'Review authentication and access logs for correlated events',
        'Notify the SOC team for awareness',
      ],
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/20',
      icon: 'search',
    },
    high: {
      level: 'HIGH',
      summary: 'Generate an alert, investigate immediately and consider temporary defensive controls in simulation mode.',
      actions: [
        'Generate a high-priority security alert',
        'Investigate immediately — trace source and assess scope',
        'Consider temporary defensive controls in simulation mode (e.g., rate-limiting)',
        'Escalate to Tier 2 SOC analyst for review',
        'Review related events in the SIEM for correlation',
      ],
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20',
      icon: 'alert-triangle',
    },
    critical: {
      level: 'CRITICAL',
      summary: 'Generate a critical alert, prioritize investigation and recommend containment actions in simulation mode.',
      actions: [
        'Generate a CRITICAL security alert and notify the incident response team',
        'Prioritize investigation — full forensic review of the event',
        'Recommend containment actions in simulation mode (e.g., host isolation)',
        'Activate the incident response playbook',
        'Engage Tier 3 SOC and security management immediately',
        'Document all actions for post-incident review',
      ],
      color: 'text-red-400',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/20',
      icon: 'shield-alert',
    },
  };

  return responses[severity];
}
