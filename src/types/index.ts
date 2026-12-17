export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type ThreatStatus = 'active' | 'mitigating' | 'resolved' | 'monitoring';

export type ThreatType =
  | 'Malware'
  | 'Phishing'
  | 'DDoS'
  | 'SQL Injection'
  | 'Brute Force'
  | 'Ransomware'
  | 'Insider Threat'
  | 'Zero-Day'
  | 'Botnet'
  | 'XSS';

export interface Threat {
  id: string;
  name: string;
  type: ThreatType;
  severity: Severity;
  status: ThreatStatus;
  sourceIp: string;
  targetAsset: string;
  detectedAt: string;
  riskScore: number;
  description: string;
  confidence: number;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  event: string;
  category: 'detection' | 'mitigation' | 'system' | 'alert';
  severity: Severity;
  source: string;
}

export interface RiskVector {
  label: string;
  score: number;
  trend: number;
}

export interface MitigationAction {
  id: string;
  threatId: string;
  threatName: string;
  action: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  initiatedAt: string;
  completedAt: string | null;
  automationLevel: 'fully-automated' | 'semi-automated' | 'manual';
  effectiveness: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export type SimulationEventType =
  | 'failed_login'
  | 'brute_force'
  | 'port_scan'
  | 'phishing'
  | 'malware'
  | 'suspicious_network'
  | 'sql_injection';

export type AssetCriticality = 'low' | 'medium' | 'high' | 'critical';

export interface ThreatAnalysisInput {
  eventType: SimulationEventType;
  sourceIp: string;
  destinationIp: string;
  sourcePort: string;
  destinationPort: string;
  failedLoginAttempts: number;
  eventFrequency: number;
  assetCriticality: AssetCriticality;
  description: string;
}

export type SimulationSeverity = 'low' | 'moderate' | 'medium' | 'high' | 'critical';

export interface ThreatAnalysisResult {
  threatCategory: string;
  confidence: number;
  severity: SimulationSeverity;
  riskScore: number;
  explanation: string;
  detectedIndicators: string[];
  recommendedActions: string[];
  analyzedAt: string;
}

export interface RiskFactorContribution {
  label: string;
  score: number;
  max: number;
  detail: string;
}

export type RiskTrend = 'increasing' | 'stable' | 'decreasing';

export interface RiskHistoryEntry {
  score: number;
  label: string;
  timestamp: string;
}

export type GeneratorSeverity = 'random' | 'low' | 'moderate' | 'medium' | 'high' | 'critical';
export type GeneratorFrequency = 'low' | 'medium' | 'high';

export interface SyntheticThreatEvent {
  eventId: string;
  timestamp: string;
  threatType: SimulationEventType;
  threatLabel: string;
  sourceIp: string;
  destinationIp: string;
  sourcePort: string;
  destinationPort: string;
  eventFrequency: number;
  failedAttempts: number;
  assetCriticality: AssetCriticality;
  severity: SimulationSeverity;
  riskScore: number;
  description: string;
}

export interface SyntheticGeneratorConfig {
  threatType: SimulationEventType | 'random';
  count: number;
  severity: GeneratorSeverity;
  frequency: GeneratorFrequency;
  assetCriticality: AssetCriticality | 'random';
}
