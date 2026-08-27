import React, { useState } from "react";
import { Sparkles, PenTool, Mail, Share2, ShieldCheck, BookOpen, MessageSquareCode } from "lucide-react";
import { ResultDisplay } from "../ResultDisplay";
import { saveHistoryItem } from "../../utils/storage";

interface WriterToolProps {
  onSaved?: () => void;
  initialPrompt?: string;
}

const PRESETS = [
  {
    id: "blog",
    label: "SEO Blog / Article",
    icon: BookOpen,
    desc: "Complete structured blog with H2/H3 headers and key takeaways",
    placeholder: "E.g. The Future of Artificial Intelligence in Healthcare in 2026...",
  },
  {
    id: "email",
    label: "Professional Email",
    icon: Mail,
    desc: "Executive business pitch, follow-up, or client proposal",
    placeholder: "E.g. Polite follow-up email to client regarding contract renewal...",
  },
  {
    id: "social",
    label: "Social Media Pack",
    icon: Share2,
    desc: "Viral Twitter/X threads, LinkedIn post, Instagram hooks & hashtags",
    placeholder: "E.g. Announcement of our new SaaS product launch with 3 key benefits...",
  },
  {
    id: "grammar_fix",
    label: "Grammar & Tone Polish",
    icon: ShieldCheck,
    desc: "Fix spelling, tone, flow, and elevate vocabulary",
    placeholder: "Paste any rough text or draft here to elevate and correct...",
  },
  {
    id: "hinglish_creator",
    label: "Hinglish Viral Creator",
    icon: MessageSquareCode,
    desc: "Engaging Hindi-English mix for modern Indian audience",
    placeholder: "E.g. College students ke liye side hustle ideas aur motivation post...",
  },
  {
    id: "story_creative",
    label: "Creative Story & Script",
    icon: PenTool,
    desc: "Immersive storytelling, movie scene, or character monologue",
    placeholder: "E.g. Sci-fi story about a detective in Neo Mumbai solving cyber mystery...",
  },
];

export const WriterTool: React.FC<WriterToolProps> = ({ onSaved, initialPrompt = "" }) => {
  const [selectedType, setSelectedType] = useState("blog");
  const [prompt, setPrompt] = useState(initialPrompt);
  const [tone, setTone] = useState("Professional & Engaging");
  const [length, setLength] = useState("Medium (400-800 words)");
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialPrompt && initialPrompt !== prompt) {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  const currentPreset = PRESETS.find((p) => p.id === selectedType) || PRESETS[0];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/generate-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          toolType: selectedType,
          tone,
          length,
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate text");
      }

      setResult(data.result);
      saveHistoryItem("writer", `AI Writer: ${currentPreset.label}`, prompt, data.result);
      if (onSaved) onSaved();
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please check your prompt.");
    } finally {
      setLoading(false);
    }
  };

  const handleSampleClick = (sample: string) => {
    setPrompt(sample);
  };

  return (
    <div id="writer-tool-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Input Column */}
      <div className="lg:col-span-6 space-y-5">
        {/* Preset Selector Chips */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Content Template / Mode
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PRESETS.map((preset) => {
              const Icon = preset.icon;
              const isSelected = selectedType === preset.id;
              return (
                <button
                  key={preset.id}
                  id={`preset-btn-${preset.id}`}
                  onClick={() => setSelectedType(preset.id)}
                  type="button"
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${
                    isSelected
                      ? "bg-amber-500/15 border-amber-500/60 text-amber-300 shadow-sm"
                      : "bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isSelected ? "text-amber-400" : "text-slate-400"}`} />
                    <span className="text-xs font-medium truncate">{preset.label}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 line-clamp-1">{preset.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Text Area */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="writer-prompt-input" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Topic, Brief, or Draft
            </label>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span>{prompt.length} chars</span>
              {prompt && (
                <button
                  type="button"
                  onClick={() => setPrompt("")}
                  className="text-slate-400 hover:text-rose-400 transition-colors"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  try {
                    const t = await navigator.clipboard.readText();
                    if (t) setPrompt(t);
                  } catch (e) {}
                }}
                className="text-amber-400/80 hover:text-amber-300 transition-colors"
              >
                Paste
              </button>
            </div>
          </div>
          <textarea
            id="writer-prompt-input"
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleGenerate();
              }
            }}
            placeholder={currentPreset.placeholder}
            className="w-full bg-slate-900/90 border border-slate-700 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all resize-none shadow-inner"
          />

          {/* Quick Idea Starters */}
          <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 text-xs text-slate-400">
            <span className="text-slate-400 whitespace-nowrap font-medium">Try:</span>
            <button
              type="button"
              onClick={() => handleSampleClick("10 High-Income Tech Skills to Learn in 2026 for Remote Jobs")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              High-Income Tech Skills 2026
            </button>
            <button
              type="button"
              onClick={() => handleSampleClick("Startup investor pitch email for an AI automated legal assistant")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              Investor Pitch Email
            </button>
            <button
              type="button"
              onClick={() => handleSampleClick("Gym workout consistency motivation post in natural Hinglish style")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              Hinglish Fitness Motivation
            </button>
          </div>
        </div>

        {/* Customization Options */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
          <div>
            <label htmlFor="writer-tone-select" className="block text-[11px] font-medium text-slate-400 mb-1">
              Tone of Voice
            </label>
            <select
              id="writer-tone-select"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="Professional & Engaging">Professional & Engaging</option>
              <option value="Executive & Formal">Executive & Formal</option>
              <option value="Conversational & Friendly">Conversational & Friendly</option>
              <option value="Persuasive & High-Converting">Persuasive (Sales)</option>
              <option value="Humorous & Witty">Humorous & Witty</option>
              <option value="Inspirational & Visionary">Inspirational</option>
            </select>
          </div>

          <div>
            <label htmlFor="writer-length-select" className="block text-[11px] font-medium text-slate-400 mb-1">
              Target Length
            </label>
            <select
              id="writer-length-select"
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="Short (150-300 words)">Short (~200 words)</option>
              <option value="Medium (400-800 words)">Medium (~600 words)</option>
              <option value="Comprehensive (1000+ words)">In-Depth (1000+ words)</option>
            </select>
          </div>

          <div>
            <label htmlFor="writer-lang-select" className="block text-[11px] font-medium text-slate-400 mb-1">
              Language
            </label>
            <select
              id="writer-lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              <option value="English">English</option>
              <option value="Hinglish (Hindi + English)">Hinglish</option>
              <option value="Hindi">Hindi (हिंदी)</option>
              <option value="Spanish">Spanish (Español)</option>
              <option value="French">French (Français)</option>
              <option value="German">German (Deutsch)</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Action Button */}
        <button
          id="btn-generate-writer"
          onClick={handleGenerate}
          disabled={loading || !prompt.trim()}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-semibold text-sm shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>{loading ? "Generating Content with Gemini..." : `Generate ${currentPreset.label}`}</span>
        </button>
      </div>

      {/* Right Output Column */}
      <div className="lg:col-span-6">
        <ResultDisplay
          content={result}
          isLoading={loading}
          toolTitle={`AI Writer: ${currentPreset.label}`}
          onRegenerate={handleGenerate}
        />
      </div>
    </div>
  );
};
