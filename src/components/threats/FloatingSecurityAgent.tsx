import { useEffect, useRef, useState } from 'react';
import { AudioLines, Bot, Mic, Send, ShieldAlert, Volume2, VolumeX, X } from 'lucide-react';
import { useAnalysisContext } from '@/context/AnalysisContext';

interface SpeechAlternative {
  transcript: string;
}

interface SpeechResult {
  readonly length: number;
  readonly isFinal: boolean;
  [index: number]: SpeechAlternative;
}

interface SpeechResultEvent {
  readonly results: ArrayLike<SpeechResult>;
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;
type Message = { id: string; role: 'assistant' | 'user'; text: string };

function speak(text: string, enabled: boolean) {
  if (!enabled || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 1;
  window.speechSynthesis.speak(utterance);
}

function getHelpResponse(query: string, latestAlert: ReturnType<typeof useAnalysisContext>['latestThreatAlert']) {
  const normalized = query.toLowerCase();

  if (normalized.includes('help') || normalized.includes('what can you do') || normalized.includes('how do i')) {
    return 'I can read out the latest simulated threat, explain its status, and suggest defensive next steps. Open Threat Detection, choose Live Threats, and start the monitor to receive sample alerts.';
  }

  if (normalized.includes('respond') || normalized.includes('mitigate') || normalized.includes('what should i do') || normalized.includes('next step')) {
    return latestAlert
      ? `For ${latestAlert.name}, review the affected target ${latestAlert.target}, validate the alert with your authorized security tools, and follow your incident-response playbook. The status shown here is a simulation; this app does not block real traffic.`
      : 'Review the alert details, confirm them with your authorized security tools, and follow your organization’s incident-response playbook. Start the Live Threats simulation to see a sample alert.';
  }

  if (latestAlert && (normalized.includes('threat') || normalized.includes('alert') || normalized.includes('blocked') || normalized.includes('latest') || normalized.includes('status'))) {
    const status = latestAlert.status === 'blocked' ? 'automatically blocked in the simulation' : 'detected; simulated auto-blocking is off';
    return `Latest alert: ${latestAlert.severity} severity, ${latestAlert.name}. Source ${latestAlert.source}, target ${latestAlert.target}. It was ${status} at ${latestAlert.timestamp}.`;
  }

  return 'I’m the local NIDS demo assistant. Ask me for help, the latest threat or alert status, or a defensive next step. I don’t connect to external AI services or control devices and networks.';
}

export default function FloatingSecurityAgent() {
  const { latestThreatAlert } = useAnalysisContext();
  const [open, setOpen] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceMessage, setVoiceMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', text: 'Hi, I’m your NIDS assistant. I can read live demo alerts aloud and help explain defensive next steps.' },
  ]);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const transcriptRef = useRef('');
  const discardTranscriptRef = useRef(false);
  const lastSpokenAlertRef = useRef<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!latestThreatAlert || lastSpokenAlertRef.current === latestThreatAlert.id) return;
    lastSpokenAlertRef.current = latestThreatAlert.id;
    if (latestThreatAlert.status === 'blocked') {
      speak(`${latestThreatAlert.severity} severity threat detected. ${latestThreatAlert.name}. The sample threat was automatically blocked in the simulation.`, voiceEnabled);
    } else {
      speak(`${latestThreatAlert.severity} severity threat detected. ${latestThreatAlert.name}. Automatic blocking is off in this simulation.`, voiceEnabled);
    }
  }, [latestThreatAlert, voiceEnabled]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimTranscript]);

  useEffect(() => () => {
    discardTranscriptRef.current = true;
    recognitionRef.current?.stop();
    window.speechSynthesis?.cancel();
  }, []);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = getHelpResponse(trimmed, latestThreatAlert);
    setMessages((current) => [
      ...current,
      { id: `user-${Date.now()}`, role: 'user', text: trimmed },
      { id: `assistant-${Date.now() + 1}`, role: 'assistant', text: reply },
    ]);
    setInput('');
    setInterimTranscript('');
    setVoiceMessage('');
    speak(reply, voiceEnabled);
  };

  const startListening = () => {
    const speechWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceMessage('Voice input is not supported in this browser. You can still type a message.');
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    transcriptRef.current = '';
    discardTranscriptRef.current = false;
    setVoiceMessage('');
    setInterimTranscript('');
    recognition.onresult = (event) => {
      const results = Array.from({ length: event.results.length }, (_, index) => event.results[index]);
      transcriptRef.current = results.filter((result) => result.isFinal).map((result) => result[0].transcript).join(' ').trim();
      setInterimTranscript(results.filter((result) => !result.isFinal).map((result) => result[0].transcript).join(' ').trim());
    };
    recognition.onerror = (event) => {
      setListening(false);
      recognitionRef.current = null;
      setVoiceMessage(event.error === 'not-allowed'
        ? 'Microphone access was denied. Allow microphone access in browser settings to speak to the assistant.'
        : `Voice input stopped: ${event.error}. You can continue by typing.`);
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
      setInterimTranscript('');
      if (!discardTranscriptRef.current && transcriptRef.current.trim()) sendMessage(transcriptRef.current);
    };
    recognitionRef.current = recognition;

    try {
      recognition.start();
      setListening(true);
    } catch {
      recognitionRef.current = null;
      setVoiceMessage('The microphone could not be started. Check browser permissions and try again.');
    }
  };

  const stopListening = () => recognitionRef.current?.stop();

  const closePanel = () => {
    discardTranscriptRef.current = true;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
    setOpen(false);
  };

  const submitMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  const latestStatus = latestThreatAlert
    ? `${latestThreatAlert.severity} · ${latestThreatAlert.name} · ${latestThreatAlert.status === 'blocked' ? 'blocked in simulation' : 'detected'}`
    : 'Waiting for a live demo alert';

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3">
      {open && (
        <section className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-700 bg-slate-950 shadow-2xl shadow-black/50" aria-label="NIDS floating assistant">
          <header className="flex items-center gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-300">
              <Bot className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-white">NIDS assistant</h2>
              <p className="text-[11px] text-slate-500">Local demo · voice optional</p>
            </div>
            <button
              type="button"
              onClick={() => setVoiceEnabled((enabled) => !enabled)}
              className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label={voiceEnabled ? 'Mute spoken replies and alerts' : 'Enable spoken replies and alerts'}
              title={voiceEnabled ? 'Mute spoken replies and alerts' : 'Enable spoken replies and alerts'}
            >
              {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button type="button" onClick={closePanel} className="rounded-md p-2 text-slate-400 hover:bg-slate-800 hover:text-white" aria-label="Close assistant">
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex items-start gap-2 border-b border-slate-800 bg-slate-900/50 px-4 py-2.5" aria-live="polite">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p className="text-xs leading-relaxed text-slate-300">{latestStatus}</p>
          </div>

          <div className="max-h-72 min-h-44 space-y-3 overflow-y-auto px-3 py-3" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <p className={`max-w-[88%] whitespace-pre-line rounded-lg px-3 py-2 text-sm leading-relaxed ${message.role === 'user' ? 'bg-cyan-500/15 text-cyan-50' : 'border border-slate-800 bg-slate-900 text-slate-300'}`}>
                  {message.text}
                </p>
              </div>
            ))}
            {interimTranscript && <p className="text-right text-xs italic text-cyan-200">{interimTranscript}</p>}
            <div ref={messagesEndRef} />
          </div>

          {voiceMessage && <p role="status" className="px-4 pb-2 text-xs text-amber-300">{voiceMessage}</p>}

          <form onSubmit={submitMessage} className="flex items-center gap-2 border-t border-slate-800 p-3">
            <button
              type="button"
              onClick={listening ? stopListening : startListening}
              className={`shrink-0 rounded-lg p-2.5 transition-colors ${listening ? 'bg-red-500/15 text-red-200' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
              aria-label={listening ? 'Stop speaking' : 'Speak to assistant'}
              title={listening ? 'Stop speaking' : 'Speak to assistant'}
            >
              {listening ? <AudioLines className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask for help or alert status"
              className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-500/40"
              aria-label="Message the assistant"
            />
            <button type="submit" disabled={!input.trim()} className="shrink-0 rounded-lg bg-cyan-500 p-2.5 text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Send message">
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="px-4 pb-3 text-[10px] leading-relaxed text-slate-600">Alerts and blocking are simulated. Voice recognition requires browser support and microphone permission.</p>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="relative flex h-14 w-14 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-950/40 transition-transform hover:scale-105 hover:bg-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-slate-950"
        aria-label={open ? 'Close NIDS assistant' : 'Open NIDS assistant'}
        aria-expanded={open}
        title="NIDS assistant"
      >
        {open ? <X className="h-6 w-6" /> : <Bot className="h-6 w-6" />}
        {latestThreatAlert && !open && <span className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-slate-950 bg-red-400" />}
        <span className="sr-only">{listening ? 'Listening' : 'Assistant'}</span>
      </button>
    </div>
  );
}