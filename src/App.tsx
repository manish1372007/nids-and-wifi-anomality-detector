import { useState, useCallback } from 'react';
import Sidebar, { type PageId } from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import Dashboard from '@/pages/Dashboard';
import ThreatDetection from '@/pages/ThreatDetection';
import RiskAnalysis from '@/pages/RiskAnalysis';
import MitigationCenter from '@/pages/MitigationCenter';
import SecurityAnalytics from '@/pages/SecurityAnalytics';
import EventHistory from '@/pages/EventHistory';
import AIAssistant from '@/pages/AIAssistant';
import SyntheticThreatGenerator from '@/pages/SyntheticThreatGenerator';
import FakeWifiDetection from '@/pages/FakeWifiDetection';
import Settings from '@/pages/Settings';
import FloatingSecurityAgent from '@/components/threats/FloatingSecurityAgent';
import { AnalysisContext, type AnalysisHistoryEntry, type LiveThreatAlert } from '@/context/AnalysisContext';
import type { ThreatAnalysisInput, ThreatAnalysisResult } from '@/types';
import type { MLAnomalyResult } from '@/services/mlAnomalyDetector';

const pageInfo: Record<PageId, { title: string; subtitle: string }> = {
  dashboard: { title: 'SOC Dashboard', subtitle: 'Real-time security operations overview' },
  threats: { title: 'Threat Detection', subtitle: 'Live threat feed and detection analysis' },
  risk: { title: 'Risk Analysis', subtitle: 'Comprehensive risk scoring and assessment' },
  mitigation: { title: 'Mitigation Center', subtitle: 'Automated and manual threat response' },
  analytics: { title: 'Security Analytics', subtitle: 'Threat trends and security metrics' },
  history: { title: 'Event History', subtitle: 'Complete security event audit trail' },
  generator: { title: 'Synthetic Threat Generator', subtitle: 'Generate realistic cybersecurity simulation events' },
  wifi: { title: 'Fake Wi-Fi Detection', subtitle: 'Detect and block simulated rogue wireless signals' },
  assistant: { title: 'AI Security Assistant', subtitle: 'Intelligent decision support system' },
  settings: { title: 'Settings', subtitle: 'System configuration and preferences' },
};

function App() {
  const [page, setPage] = useState<PageId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [lastResult, setLastResult] = useState<ThreatAnalysisResult | null>(null);
  const [lastMLResult, setLastMLResult] = useState<MLAnomalyResult | null>(null);
  const [lastInput, setLastInput] = useState<ThreatAnalysisInput | null>(null);
  const [history, setHistory] = useState<AnalysisHistoryEntry[]>([]);
  const [latestThreatAlert, setLatestThreatAlert] = useState<LiveThreatAlert | null>(null);

  const setAnalysis = useCallback((
    result: ThreatAnalysisResult,
    input: ThreatAnalysisInput,
    mlResult: MLAnomalyResult | null
  ) => {
    setLastResult(result);
    setLastInput(input);
    setLastMLResult(mlResult);
    setHistory((prev) => [...prev, { result, input, mlResult }].slice(-20));
  }, []);

  const publishThreatAlert = useCallback((alert: LiveThreatAlert) => {
    setLatestThreatAlert(alert);
  }, []);

  const handleNavigate = (p: PageId) => {
    setPage(p);
    setMobileOpen(false);
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard />;
      case 'threats': return <ThreatDetection />;
      case 'risk': return <RiskAnalysis onNavigate={handleNavigate} />;
      case 'mitigation': return <MitigationCenter />;
      case 'analytics': return <SecurityAnalytics />;
      case 'history': return <EventHistory />;
      case 'generator': return <SyntheticThreatGenerator />;
      case 'wifi': return <FakeWifiDetection />;
      case 'assistant': return <AIAssistant />;
      case 'settings': return <Settings />;
    }
  };

  const info = pageInfo[page];

  return (
    <AnalysisContext.Provider value={{ lastResult, lastInput, mlResult: lastMLResult, history, latestThreatAlert, publishThreatAlert, setAnalysis }}>
      <div className="flex min-h-screen bg-slate-950 text-slate-200">
        <Sidebar
          active={page}
          onNavigate={handleNavigate}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar
            title={info.title}
            subtitle={info.subtitle}
            onOpenMobile={() => setMobileOpen(true)}
          />
          <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
            {renderPage()}
          </main>
        </div>
        <FloatingSecurityAgent />
      </div>
    </AnalysisContext.Provider>
  );
}

export default App;
