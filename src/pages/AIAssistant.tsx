import { useState } from 'react';
import { useAnalysisContext } from '@/context/AnalysisContext';
import { Bot, Send, Sparkles, ShieldAlert, Lightbulb, Zap } from 'lucide-react';
import Card, { CardHeader } from '@/components/ui/Card';
import type { ChatMessage } from '@/types';

const initialMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'assistant',
    content: 'Good morning, Analyst. I am NIDS, your security decision support assistant. I am currently monitoring 38 active threats. The highest priority is THR-4821 — an Emotet banking trojan detected on FIN-DB-01 with a risk score of 94. How can I assist you?',
    timestamp: '14:33:00',
  },
];

const suggestedPrompts = [
  'Summarize today\'s critical threats',
  'What is the current risk posture?',
  'Explain the Emotet detection (THR-4821)',
  'Recommend mitigation for the DDoS attack',
];

const simulatedResponses: Record<string, string> = {
  'summarize today\'s critical threats': 'There are currently 3 critical-severity threats active:\n\n1. THR-4821 — Emotet Banking Trojan on FIN-DB-01 (risk: 94, confidence: 97%)\n2. THR-4817 — DDoS volumetric attack on edge routers, peaking at 8.4 Gbps (risk: 89, confidence: 95%)\n3. THR-4816 — Ransomware encryption pattern on FS-04 (risk: 91, confidence: 93%)\n\nAll three have automated mitigation actions in progress. The ransomware threat has been contained via host quarantine. I recommend prioritizing manual review of the Emotet detection for forensic analysis.',
  'what is the current risk posture?': 'The current organizational risk score is 67/100, classified as High Risk. This is a 5-point improvement from last week. Key observations:\n\n- Insider Risk domain shows the highest concern at 53 (-12% trend)\n- Data Protection score is 64 (-8% trend) due to the ransomware incident\n- Identity & Access is the strongest domain at 81 (+2% trend)\n\nI recommend addressing the insider risk vector and accelerating post-ransomware data recovery procedures.',
  'explain the emotet detection (thr-4821)': 'THR-4821 was detected at 14:32:11 by the EDR sensor on FIN-DB-01 (financial database host). Key indicators:\n\n- Signature: Emotet banking trojan (known malware family)\n- Behavior: C2 beacon traffic to 203.45.118.92 every 45 seconds\n- Confidence: 97% (matched both signature and behavioral heuristics)\n- Risk Score: 94/100\n\nMitigation action MIT-3301 has been initiated: host isolation and memory capture. The host has been removed from the network to prevent lateral movement. I recommend preserving the memory dump for forensic analysis and checking FIN-DB-01\'s peer systems for similar indicators.',
  'recommend mitigation for the ddos attack': 'For THR-4817 (DDoS volumetric attack, 8.4 Gbps SYN flood):\n\nCurrent status: Scrubbing center activated (MIT-3300), traffic rerouted.\n\nRecommended actions:\n1. Verify BGP routing is properly redirecting to the scrubbing center\n2. Enable SYN cookie protection on all edge routers\n3. Temporarily increase rate limits on non-essential services\n4. Monitor for protocol escalation (attackers may shift to Layer 7)\n5. Review upstream ISP filtering capabilities\n\nThe automated response is 87% effective. Estimated time to full mitigation: 15-25 minutes if attack volume remains stable.',
};

function getSimulatedResponse(
  query: string,
  lastResult: ReturnType<typeof useAnalysisContext>['lastResult'],
  lastInput: ReturnType<typeof useAnalysisContext>['lastInput'],
  mlResult: ReturnType<typeof useAnalysisContext>['mlResult']
): string {
  const lower = query.toLowerCase();
  if (
    lastResult &&
    lastInput &&
    mlResult &&
    (
      lower.includes('current') ||
      lower.includes('latest') ||
      lower.includes('risk') ||
      lower.includes('threat') ||
      lower.includes('analysis') ||
      lower.includes('mitigation')
    )
  ) {
    return `Latest analyzed event:

Threat Category: ${lastResult.threatCategory}
Risk Score: ${lastResult.riskScore}/100
Severity: ${lastResult.severity.toUpperCase()}
Rule-Based Confidence: ${lastResult.confidence}%
ML Classification: ${mlResult.isAnomalous ? 'ANOMALOUS' : 'NORMAL'}
ML Anomaly Probability: ${mlResult.anomalyProbability}%
Asset Criticality: ${lastInput.assetCriticality.toUpperCase()}

Decision-support recommendation:
Review the detected event using the available indicators and mitigation playbook. No real network or system changes are performed by this simulation.`;
  }
  for (const [key, response] of Object.entries(simulatedResponses)) {
    if (lower.includes(key.split(' ').slice(0, 3).join(' '))) return response;
  }
  return 'I understand you are asking about "' + query + '". Based on the current threat landscape, I can provide analysis on active threats, risk scores, and mitigation recommendations. Could you rephrase your question or try one of the suggested prompts below? I have real-time access to the threat detection feed, risk analysis engine, and mitigation playbook.';
}

export default function AIAssistant() {
  const { lastResult, lastInput, mlResult } = useAnalysisContext();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: getSimulatedResponse(text, lastResult, lastInput, mlResult),
        timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      };
      setMessages((prev) => [...prev, response]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 flex flex-col gap-5">
          <Card className="flex flex-col" style={{ minHeight: 'calc(100vh - 280px)' } as React.CSSProperties}>
            <CardHeader
              title="NIDS Security Assistant"
              subtitle="AI-powered security decision support"
              action={
                <span className="flex items-center gap-1.5 text-xs text-cyan-400">
                  <Sparkles className="w-3.5 h-3.5" /> Online
                </span>
              }
            />
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    msg.role === 'user' ? 'bg-slate-700' : 'bg-gradient-to-br from-cyan-500 to-teal-600'
                  }`}>
                    {msg.role === 'user' ? (
                      <span className="text-xs text-white font-bold">SOC</span>
                    ) : (
                      <Bot className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : ''}`}>
                    <div className={`rounded-xl p-3.5 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-cyan-500/10 border border-cyan-500/20 text-slate-200'
                        : 'bg-slate-800/50 border border-slate-800 text-slate-300'
                    }`}>
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-slate-600 mt-1 block">{msg.timestamp}</span>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-slate-800/50 border border-slate-800 rounded-xl p-4 flex items-center gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="border-t border-slate-800 p-4">
              <div className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(input); }}
                  placeholder="Ask about threats, risk analysis, or mitigation strategies..."
                  className="flex-1 bg-slate-800/60 border border-slate-700/50 rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-cyan-500/40 transition-colors"
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isTyping}
                  className="p-2.5 rounded-lg bg-cyan-500 text-white hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader title="Suggested Queries" subtitle="Quick-start conversation prompts" />
            <div className="px-5 pb-5 space-y-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  disabled={isTyping}
                  className="w-full text-left p-3 rounded-lg bg-slate-800/40 border border-slate-800 hover:border-cyan-500/30 hover:bg-cyan-500/5 text-sm text-slate-300 transition-colors disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="AI Capabilities" subtitle="What I can help with" />
            <div className="px-5 pb-5 space-y-3">
              {[
                { icon: ShieldAlert, title: 'Threat Analysis', desc: 'Deep-dive into active threats and IOCs', color: 'text-red-400', bg: 'bg-red-500/10' },
                { icon: Lightbulb, title: 'Risk Assessment', desc: 'Evaluate risk vectors and posture', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
                { icon: Zap, title: 'Mitigation Guidance', desc: 'Recommend response strategies', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
              ].map((cap) => {
                const Icon = cap.icon;
                return (
                  <div key={cap.title} className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg ${cap.bg} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-4 h-4 ${cap.color}`} />
                    </div>
                    <div>
                      <p className="text-sm text-white font-medium">{cap.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{cap.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
