"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  X,
  Minimize2,
  Maximize2,
  MessageSquare,
  Sparkles,
  PhoneCall,
  Briefcase,
  Layers,
  ShieldCheck,
  Trash2,
  Power,
  CheckCircle2,
  Loader2,
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "visitor" | "ai";
  text: string;
  type: "voice" | "text";
  timestamp: string;
}

const DEFAULT_WELCOME =
  "Welcome to Xpert Web Solution! We're delighted to have you here. I'm your AI-powered virtual assistant, and I'm here to help you explore our services, software development solutions, AI technologies, and business projects. You can ask me anything about our company, our services, our projects, or how we can help your business grow. You can speak to me or type your questions. How may I help you today?";

export function VoiceAssistantWidget() {
  const [settings, setSettings] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showWelcomeCard, setShowWelcomeCard] = useState(false);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  // Voice & Audio states
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [micMuted, setMicMuted] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  // Consent states
  const [showConsentPrompt, setShowConsentPrompt] = useState(false);
  const [consentDecision, setConsentDecision] = useState<"pending" | "full" | "transcript_only" | "declined">("pending");

  // Lead capture drawer
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [leadProjectType, setLeadProjectType] = useState("");
  const [leadTimeline, setLeadTimeline] = useState("");
  const [leadNotes, setLeadNotes] = useState("");
  const [savingLead, setSavingLead] = useState(false);
  const [leadSavedMsg, setLeadSavedMsg] = useState("");

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let vid = localStorage.getItem("xws_va_visitor_id");
    if (!vid) {
      vid = `VIS-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      localStorage.setItem("xws_va_visitor_id", vid);
    }
    setVisitorId(vid);

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setSpeechSupported(Boolean(SpeechRec));

    fetch("/api/voice-assistant/session")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.settings) {
          setSettings(d.settings);
          const dismissed = localStorage.getItem("xws_va_welcome_seen");
          if (d.settings.ai_enabled && d.settings.auto_welcome_display && !dismissed) {
            setShowWelcomeCard(true);
          }
        }
      })
      .catch(() => {});

    return () => {
      try {
        recognitionRef.current?.stop();
        window.speechSynthesis?.cancel();
      } catch {
        // ignore cleanup errors
      }
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking, showLeadForm]);

  if (settings && !settings.ai_enabled) {
    return null;
  }

  const ensureSessionStarted = async (commType: "voice" | "text" = "text"): Promise<string | null> => {
    if (sessionId) return sessionId;
    try {
      const res = await fetch("/api/voice-assistant/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          visitorId,
          entryPage: window.location.pathname,
          referrerUrl: document.referrer,
          language: settings?.default_language || "en",
          communicationType: commType,
        }),
      });
      const d = await res.json();
      if (d.success && d.sessionId) {
        setSessionId(d.sessionId);
        return d.sessionId;
      }
    } catch {
      // ignore
    }
    return null;
  };

  const speakText = (text: string) => {
    if (!speakerEnabled || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = Number(settings?.ai_voice_speed || 1);
      utter.pitch = Number(settings?.ai_voice_pitch || 1);
      utter.lang = settings?.ai_voice_selection || "en-IN";
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {
      setIsSpeaking(false);
    }
  };

  const sendMessage = async (text: string, type: "voice" | "text" = "text", audioBlob?: Blob | null) => {
    const clean = text.trim();
    if (!clean) return;

    const sid = await ensureSessionStarted(type);
    const visitorMsg: ChatMessage = {
      id: `v-${Date.now()}`,
      sender: "visitor",
      text: clean,
      type,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, visitorMsg]);
    setInput("");
    setIsThinking(true);

    try {
      const res = await fetch("/api/voice-assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sid,
          message: clean,
          messageType: type,
          language: settings?.default_language || "en",
        }),
      });
      const d = await res.json();
      if (d.success) {
        const aiMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          sender: "ai",
          text: d.reply,
          type,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, aiMsg]);

        if (type === "voice" || settings?.auto_audio_after_interaction) {
          speakText(d.reply);
        }

        // Upload visitor audio only if consented & recorded
        if (audioBlob && sid && d.visitorMessageId && consentDecision === "full") {
          const fd = new FormData();
          fd.append("sessionId", sid);
          fd.append("messageId", String(d.visitorMessageId));
          fd.append("speaker", "visitor");
          fd.append("durationSeconds", "5");
          fd.append("audioFile", audioBlob, `visitor_${Date.now()}.webm`);
          fetch("/api/voice-assistant/audio", { method: "POST", body: fd }).catch(() => {});
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "ai",
          text: "I'm having trouble connecting right now. Please try again or contact dev@xpertwebsolution.com.",
          type: "text",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleConsentChoice = async (choice: "full" | "transcript_only" | "declined") => {
    setConsentDecision(choice);
    setShowConsentPrompt(false);
    const sid = await ensureSessionStarted("voice");
    if (sid) {
      await fetch("/api/voice-assistant/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "consent",
          sessionId: sid,
          visitorId,
          transcriptConsent: choice !== "declined",
          audioConsent: choice === "full",
          leadConsent: choice !== "declined",
        }),
      }).catch(() => {});
    }
    if (choice !== "declined") {
      startVoiceCapture(choice === "full");
    }
  };

  const startVoiceCapture = async (recordAudio: boolean) => {
    if (micMuted) return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      return;
    }

    try {
      if (recordAudio && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream);
        audioChunksRef.current = [];
        mr.ondataavailable = (ev) => {
          if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
        };
        mr.start();
        mediaRecorderRef.current = mr;
      }

      const recognition = new SpeechRec();
      recognition.lang = settings?.ai_voice_selection || "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || "";
        let recordedBlob: Blob | null = null;
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
          mediaRecorderRef.current.stop();
          mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
          if (audioChunksRef.current.length > 0) {
            recordedBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
          }
        }
        setIsListening(false);
        if (transcript.trim()) {
          sendMessage(transcript, "voice", recordedBlob);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        try {
          mediaRecorderRef.current?.stop();
          mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop());
        } catch {}
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const stopVoiceCapture = () => {
    try {
      recognitionRef.current?.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
      }
    } catch {}
    setIsListening(false);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      stopVoiceCapture();
      return;
    }
    if (consentDecision === "pending") {
      setShowConsentPrompt(true);
      return;
    }
    startVoiceCapture(consentDecision === "full");
  };

  const handleEndSession = async () => {
    stopVoiceCapture();
    window.speechSynthesis?.cancel();
    if (sessionId) {
      await fetch("/api/voice-assistant/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "end", sessionId }),
      }).catch(() => {});
    }
    setSessionId(null);
    setMessages([]);
    setConsentDecision("pending");
    setIsOpen(false);
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const sid = await ensureSessionStarted("text");
    if (!sid) return;
    setSavingLead(true);
    try {
      const res = await fetch("/api/voice-assistant/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sid,
          visitorName: leadName,
          visitorEmail: leadEmail,
          visitorPhone: leadPhone,
          companyName: leadCompany,
          projectType: leadProjectType,
          expectedTimeline: leadTimeline,
          budgetNotes: leadNotes,
          confirmedConsent: true,
        }),
      });
      const d = await res.json();
      if (d.success) {
        setLeadSavedMsg("Requirements saved & shared with our team!");
        setMessages((prev) => [
          ...prev,
          {
            id: `lead-${Date.now()}`,
            sender: "ai",
            text: `Thank you${leadName ? `, ${leadName}` : ""}! Your requirements have been saved and shared with the Xpert Web Solution team.`,
            type: "text",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        setTimeout(() => {
          setShowLeadForm(false);
          setLeadSavedMsg("");
        }, 1400);
      }
    } finally {
      setSavingLead(false);
    }
  };

  const dismissWelcome = () => {
    localStorage.setItem("xws_va_welcome_seen", "1");
    setShowWelcomeCard(false);
  };

  const openAssistantWithPrompt = (promptText?: string, startVoice = false) => {
    dismissWelcome();
    setIsOpen(true);
    if (startVoice) {
      setShowConsentPrompt(true);
    } else if (promptText) {
      sendMessage(promptText, "text");
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col items-start gap-3 font-sans">
      {/* First-Visit Welcome Card (No auto-audio) */}
      {showWelcomeCard && !isOpen && (
        <div className="w-[340px] sm:w-[390px] rounded-2xl bg-slate-950/95 border border-blue-500/35 shadow-2xl backdrop-blur-xl p-4 text-slate-100 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <img src="/logo-icon.png" alt="XWS AI" className="w-7 h-7 rounded-lg object-contain bg-slate-900 p-1" />
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  Xpert Web Solution AI
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="text-[10px] text-cyan-400 font-medium">2-Way Voice &amp; Text Assistant</div>
              </div>
            </div>
            <button
              onClick={dismissWelcome}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              aria-label="Close Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            {settings?.welcome_message || DEFAULT_WELCOME}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => openAssistantWithPrompt(undefined, true)}
              className="col-span-2 py-2 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition"
            >
              <Mic className="w-3.5 h-3.5" />
              Start Voice Conversation
            </button>
            <button
              onClick={() => openAssistantWithPrompt()}
              className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1"
            >
              <MessageSquare className="w-3 h-3 text-cyan-400" />
              Continue Text Chat
            </button>
            <button
              onClick={() => openAssistantWithPrompt("What services does Xpert Web Solution provide?")}
              className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1"
            >
              <Layers className="w-3 h-3 text-blue-400" />
              Explore Services
            </button>
            <button
              onClick={() => openAssistantWithPrompt("Tell me about your recent projects.")}
              className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1"
            >
              <Briefcase className="w-3 h-3 text-violet-400" />
              View Projects
            </button>
            <button
              onClick={() => {
                dismissWelcome();
                setIsOpen(true);
                setShowLeadForm(true);
              }}
              className="py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1"
            >
              <PhoneCall className="w-3 h-3 text-emerald-400" />
              Contact Team
            </button>
          </div>
        </div>
      )}

      {/* Main Assistant Window */}
      {isOpen && (
        <div
          className={`flex flex-col rounded-2xl bg-slate-950/95 border border-blue-500/35 shadow-2xl backdrop-blur-xl overflow-hidden transition-all ${
            isExpanded
              ? "w-[94vw] sm:w-[540px] h-[82vh]"
              : "w-[92vw] sm:w-[390px] h-[540px]"
          }`}
        >
          {/* Top Bar */}
          <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-blue-950/70 to-slate-900 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <img src="/logo-icon.png" alt="XWS" className="w-8 h-8 rounded-xl bg-slate-900 p-1 border border-blue-500/30" />
                {(isListening || isSpeaking) && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
                )}
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  XWS AI Voice Assistant
                </div>
                <div className="text-[10px] text-cyan-400">
                  {isListening
                    ? "Listening to your voice..."
                    : isSpeaking
                    ? "Speaking..."
                    : isThinking
                    ? "Thinking..."
                    : sessionId
                    ? `Session: ${sessionId}`
                    : "Ready to assist"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setSpeakerEnabled(!speakerEnabled);
                  if (speakerEnabled) window.speechSynthesis?.cancel();
                }}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
                title={speakerEnabled ? "Speaker On (Mute)" : "Speaker Off (Unmute)"}
              >
                {speakerEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
              </button>
              <button
                onClick={() => setMicMuted(!micMuted)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
                title={micMuted ? "Unmute Mic" : "Mute Mic"}
              >
                {micMuted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4 text-emerald-400" />}
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
                title={isExpanded ? "Minimize" : "Expand"}
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
                title="Minimize to Floating Button"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Consent Banner */}
          {showConsentPrompt && (
            <div className="p-3.5 bg-blue-950/60 border-b border-blue-500/30 text-xs text-slate-200 space-y-2.5">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Your conversation may be transcribed and stored to help us understand your requirements and improve customer support. Audio recording, where enabled, requires your permission. Please avoid sharing sensitive personal information.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleConsentChoice("full")}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px]"
                >
                  Allow Voice &amp; Audio
                </button>
                <button
                  onClick={() => handleConsentChoice("transcript_only")}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px]"
                >
                  Voice Only (No Audio Saved)
                </button>
                <button
                  onClick={() => handleConsentChoice("declined")}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 text-[11px]"
                >
                  Text Only
                </button>
              </div>
            </div>
          )}

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/60">
            {messages.length === 0 && (
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 space-y-3">
                <p className="leading-relaxed">{settings?.welcome_message || DEFAULT_WELCOME}</p>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "What services do you provide?",
                    "Can you build Pharmacy ERP software?",
                    "Who owns Xpert Web Solution?",
                    "How can I contact your team?",
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q, "text")}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-blue-600/30 border border-slate-700 text-[11px] text-cyan-300 transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === "visitor" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    m.sender === "visitor"
                      ? "bg-blue-600 text-white rounded-br-sm"
                      : "bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-sm"
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 px-1">
                  {m.sender === "visitor" ? "You" : "XWS AI"} • {m.type === "voice" ? "Voice" : "Text"} • {m.timestamp}
                </span>
              </div>
            ))}

            {isThinking && (
              <div className="flex items-center gap-2 text-xs text-cyan-400 px-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>AI is analyzing your request...</span>
              </div>
            )}

            {showLeadForm && (
              <form
                onSubmit={handleSubmitLead}
                className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/30 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Share Requirements with Our Team
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLeadForm(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Your Name *"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="email"
                    required
                    placeholder="Email *"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Phone / WhatsApp"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={leadCompany}
                    onChange={(e) => setLeadCompany(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Project Type (e.g. ERP)"
                    value={leadProjectType}
                    onChange={(e) => setLeadProjectType(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Timeline / Budget Notes"
                  value={leadTimeline}
                  onChange={(e) => setLeadTimeline(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                <textarea
                  rows={2}
                  placeholder="Brief requirements..."
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                {leadSavedMsg && <p className="text-emerald-400 font-semibold">{leadSavedMsg}</p>}
                <button
                  type="submit"
                  disabled={savingLead}
                  className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  {savingLead ? "Saving..." : "Confirm & Submit Requirements"}
                </button>
              </form>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Action Strip */}
          <div className="px-3 py-1.5 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowLeadForm(!showLeadForm)}
                className="text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                + Share Requirements
              </button>
              <button
                type="button"
                onClick={() => setMessages([])}
                className="text-slate-400 hover:text-slate-200 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>
            {sessionId && (
              <button
                type="button"
                onClick={handleEndSession}
                className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
              >
                <Power className="w-3 h-3" /> End Session
              </button>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input, "text");
            }}
            className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
          >
            {speechSupported && (
              <button
                type="button"
                onClick={handleToggleVoice}
                disabled={micMuted}
                className={`p-2.5 rounded-xl transition shrink-0 ${
                  isListening
                    ? "bg-rose-600 text-white animate-pulse"
                    : "bg-blue-600/20 hover:bg-blue-600/40 text-cyan-400 border border-blue-500/30"
                }`}
                title={isListening ? "Stop Listening" : "Speak with AI"}
              >
                <Mic className="w-4 h-4" />
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? "Listening..." : "Type or speak your question..."}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition shrink-0"
              title="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        onClick={() => {
          dismissWelcome();
          setIsOpen(!isOpen);
        }}
        className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-2xl shadow-blue-900/50 border border-white/15 transition-all"
        aria-label="Open AI Voice Assistant"
      >
        <div className="relative flex items-center justify-center">
          <Sparkles className="w-5 h-5" />
          {(isListening || isSpeaking) && (
            <span className="absolute -inset-1 rounded-full border-2 border-cyan-300 animate-ping" />
          )}
        </div>
        <span className="text-xs font-bold tracking-wide hidden sm:inline">
          AI Voice Assistant
        </span>
      </button>
    </div>
  );
}
