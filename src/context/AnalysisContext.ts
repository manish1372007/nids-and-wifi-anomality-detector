import { createContext, useContext } from 'react';
import type { ThreatAnalysisInput, ThreatAnalysisResult } from '@/types';
import type { MLAnomalyResult } from '@/services/mlAnomalyDetector';

export interface AnalysisHistoryEntry {
  result: ThreatAnalysisResult;
  input: ThreatAnalysisInput;
  mlResult?: MLAnomalyResult | null;
}

export interface LiveThreatAlert {
  id: string;
  name: string;
  severity: 'high' | 'critical' | 'medium';
  source: string;
  target: string;
  status: 'detected' | 'blocked';
  timestamp: string;
}

interface AnalysisContextValue {
  lastResult: ThreatAnalysisResult | null;
  lastInput: ThreatAnalysisInput | null;
  mlResult: MLAnomalyResult | null;
  history: AnalysisHistoryEntry[];
  latestThreatAlert: LiveThreatAlert | null;
  publishThreatAlert: (alert: LiveThreatAlert) => void;
  setAnalysis: (
    result: ThreatAnalysisResult,
    input: ThreatAnalysisInput,
    mlResult: MLAnomalyResult | null
  ) => void;
}

export const AnalysisContext = createContext<AnalysisContextValue>({
  lastResult: null,
  lastInput: null,
  mlResult: null,
  history: [],
  latestThreatAlert: null,
  publishThreatAlert: () => {},
  setAnalysis: () => {},
});

export function useAnalysisContext() {
  return useContext(AnalysisContext);
}
