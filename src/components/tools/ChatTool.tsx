import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Trash2, Sparkles, Volume2, Copy, Check } from "lucide-react";
import Markdown from "react-markdown";
import { ChatMessage } from "../../types";
import { speakText } from "../../utils/speech";

const PERSONAS = [
  {
    id: "hinglish_buddy",
    label: "Omni Dost (हिंग्लिश बडी)",
    desc: "Warm, witty Indian buddy fluent in Hindi & English",
    badge: "Most Popular",
    initialGreeting: "Namaste dost! Main hoon aapka Omni AI Dost. Koi bhi question poocho — tech, career, daily life, padhai ya ideas — main natural Hinglish me mast samjhaunga!",
  },
  {
    id: "general",
    label: "General Intelligent Assistant",
    desc: "Helpful, precise, and multi-disciplinary AI companion",
    badge: "Smart",
    initialGreeting: "Hello! I am OmniAI, your universal AI intelligence hub. How can I assist your projects, research, or productivity today?",
  },
  {
    id: "coding_expert",
    label: "Staff Software Architect",
    desc: "Deep tech, system design, and clean architecture",
    badge: "Tech",
    initialGreeting: "Hey! Senior Staff Engineer at your service. Let's solve architecture problems, debug nasty issues, or review systems design.",
  },
  {
    id: "tutor",
    label: "Academic Mentor & Professor",
    desc: "Clear explanations, step-by-step logic, and analogies",
    badge: "Study",
    initialGreeting: "Welcome! I'm your dedicated mentor. Tell me what topic you'd like to master today, and we'll break it down from first principles.",
  },
  {
    id: "business_consultant",
    label: "Strategic Business Advisor",
    desc: "ROI analysis, executive decks, and product strategy",
    badge: "Business",
    initialGreeting: "Greetings. Let's optimize your business model, growth loops, go-to-market plan, or operational efficiency.",
  },
];

const SUGGESTIONS = [
  "Explain quantum computing in simple Hinglish with examples",
  "How to scale a web app from 1,000 to 1,000,000 users?",
  "Best high-yield study routine for competitive exams",
  "Top AI startup ideas with low capital investment in 2026",
];

export const ChatTool: React.FC = () => {
  const [selectedPersona, setSelectedPersona] = useState(PERSONAS[0].id);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "initial",
      role: "model",
      content: PERSONAS[0].initialGreeting,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentPersona = PERSONAS.find((p) => p.id === selectedPersona) || PERSONAS[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handlePersonaChange = (newPersonaId: string) => {
    setSelectedPersona(newPersonaId);
    const persona = PERSONAS.find((p) => p.id === newPersonaId) || PERSONAS[0];
    setMessages([
      {
        id: `init-${Date.now()}`,
        role: "model",
        content: persona.initialGreeting,
        timestamp: Date.now(),
      },
    ]);
  };

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: textToSend.trim(),
      timestamp: Date.now(),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
          persona: selectedPersona,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to get AI response.");
      }

      const modelMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: "model",
        content: data.reply,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "model",
        content: `⚠️ Error: ${err.message || "Failed to connect to AI server. Please try again."}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `reset-${Date.now()}`,
        role: "model",
        content: currentPersona.initialGreeting,
        timestamp: Date.now(),
      },
    ]);
  };

  return (
    <div id="chat-tool-container" className="flex flex-col h-[700px] bg-slate-900/80 rounded-2xl border border-slate-700/80 overflow-hidden shadow-2xl">
      {/* Top Header */}
      <div className="px-5 py-3.5 bg-slate-800/80 border-b border-slate-700 flex flex-wrap items-center justify-between gap-3">
        {/* Persona Picker */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 max-w-full">
          {PERSONAS.map((p) => {
            const isSelected = selectedPersona === p.id;
            return (
              <button
                key={p.id}
                id={`chat-persona-${p.id}`}
                onClick={() => handlePersonaChange(p.id)}
                type="button"
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-violet-600 text-white shadow-sm"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700"
                }`}
              >
                <span>{p.label}</span>
                {p.badge && (
                  <span className="text-[9px] px-1 py-0.2 rounded bg-white/20 text-white">
                    {p.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Clear Chat Button */}
        <button
          id="btn-clear-chat"
          onClick={handleClearChat}
          type="button"
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700 text-xs flex items-center gap-1 transition-colors"
          title="Clear chat history"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((m) => {
          const isUser = m.role === "user";
          return (
            <div
              key={m.id}
              className={`flex gap-3 max-w-3xl ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isUser
                    ? "bg-amber-500/20 border border-amber-500/40 text-amber-400"
                    : "bg-violet-600/20 border border-violet-500/40 text-violet-400"
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md rounded-tr-none"
                    : "bg-slate-800/90 border border-slate-700/80 text-slate-200 shadow-sm rounded-tl-none"
                }`}
              >
                <div className="prose prose-invert max-w-none prose-p:my-1 prose-pre:bg-slate-950 prose-code:text-amber-300 text-sm">
                  <Markdown>{m.content}</Markdown>
                </div>

                {/* Message Actions (For AI responses) */}
                {!isUser && (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-700/50 text-[11px] text-slate-400">
                    <button
                      type="button"
                      onClick={() => handleCopyMessage(m.id, m.content)}
                      className="hover:text-slate-200 flex items-center gap-1 transition-colors"
                    >
                      {copiedId === m.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => speakText(m.content)}
                      className="hover:text-slate-200 flex items-center gap-1 transition-colors ml-2"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Speak</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 max-w-2xl mr-auto">
            <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/40 text-violet-400 flex items-center justify-center shrink-0 animate-pulse">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl rounded-tl-none px-4 py-3 text-slate-400 text-sm flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-violet-400 animate-ping"></div>
              <span>OmniAI is thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      {messages.length <= 2 && (
        <div className="px-4 py-2 border-t border-slate-800/80 bg-slate-950/40 flex items-center gap-2 overflow-x-auto text-xs text-slate-400">
          <span className="whitespace-nowrap text-slate-500">Suggested:</span>
          {SUGGESTIONS.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(s)}
              className="bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input Box */}
      <div className="p-4 bg-slate-900 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            id="chat-user-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message ${currentPersona.label}...`}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all shadow-inner"
          />
          <button
            id="btn-send-chat"
            type="submit"
            disabled={loading || !input.trim()}
            className="p-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl shadow-lg shadow-violet-600/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
