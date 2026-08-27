import React, { useState } from "react";
import { Languages, ArrowRightLeft, Sparkles, Volume2 } from "lucide-react";
import { ResultDisplay } from "../ResultDisplay";
import { saveHistoryItem } from "../../utils/storage";

interface TranslatorToolProps {
  onSaved?: () => void;
  initialPrompt?: string;
}

const LANGUAGES_LIST = [
  "Hindi (हिंदी)",
  "English",
  "Hinglish (Natural Urban Mix)",
  "Spanish (Español)",
  "French (Français)",
  "German (Deutsch)",
  "Japanese (日本語)",
  "Russian (Русский)",
  "Arabic (العربية)",
  "Bengali (বাংলা)",
  "Tamil (தமிழ்)",
  "Telugu (తెలుగు)",
  "Marathi (मराठी)",
  "Gujarati (ગુજરાતી)",
  "Punjabi (ਪੰਜਾਬੀ)",
  "Chinese (Simplified)",
  "Korean (한국어)",
  "Portuguese",
  "Italian",
];

const TONES = [
  "Natural Conversational",
  "Professional & Corporate",
  "Casual & Slang-Friendly",
  "Literary & Poetic",
  "Academic & Precise",
];

export const TranslatorTool: React.FC<TranslatorToolProps> = ({ onSaved, initialPrompt = "" }) => {
  const [sourceLang, setSourceLang] = useState("Auto-detect");
  const [targetLang, setTargetLang] = useState("Hindi (हिंदी)");
  const [tone, setTone] = useState("Natural Conversational");
  const [text, setText] = useState(initialPrompt);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialPrompt && initialPrompt !== text) {
      setText(initialPrompt);
    }
  }, [initialPrompt]);

  const handleSwap = () => {
    if (sourceLang === "Auto-detect") {
      setSourceLang(targetLang);
      setTargetLang("English");
    } else {
      const temp = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(temp);
    }
  };

  const handleTranslate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          sourceLang,
          targetLang,
          tone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to translate text.");
      }

      setResult(data.result);
      saveHistoryItem(
        "translator",
        `AI Translate (${targetLang})`,
        text.slice(0, 80),
        data.result
      );
      if (onSaved) onSaved();
    } catch (err: any) {
      setError(err.message || "Failed to execute translation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="translator-tool-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Input Column */}
      <div className="lg:col-span-6 space-y-5">
        {/* Language Selection Bar */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
          {/* Source Lang */}
          <div className="flex-1">
            <label htmlFor="source-lang-select" className="block text-[11px] font-medium text-slate-400 mb-1">
              From
            </label>
            <select
              id="source-lang-select"
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            >
              <option value="Auto-detect">✨ Auto Detect Language</option>
              {LANGUAGES_LIST.map((lang) => (
                <option key={`src-${lang}`} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <button
            id="btn-swap-languages"
            type="button"
            onClick={handleSwap}
            title="Swap languages"
            className="p-2.5 mt-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors shrink-0"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>

          {/* Target Lang */}
          <div className="flex-1">
            <label htmlFor="target-lang-select" className="block text-[11px] font-medium text-slate-400 mb-1">
              To
            </label>
            <select
              id="target-lang-select"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
            >
              {LANGUAGES_LIST.map((lang) => (
                <option key={`tgt-${lang}`} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tone Selection */}
        <div>
          <label htmlFor="translation-tone-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Nuance & Tone Style
          </label>
          <select
            id="translation-tone-select"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
          >
            {TONES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Source Text Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="translate-input-text" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Text to Translate
            </label>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              {text && (
                <button
                  type="button"
                  onClick={() => setText("")}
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
                    if (t) setText(t);
                  } catch (e) {}
                }}
                className="text-rose-400/80 hover:text-rose-300 transition-colors"
              >
                Paste
              </button>
            </div>
          </div>
          <textarea
            id="translate-input-text"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleTranslate();
              }
            }}
            placeholder="Type or paste sentences, idioms, business emails, or conversational messages..."
            className="w-full bg-slate-900/90 border border-slate-700 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 transition-all resize-none shadow-inner"
          />

          {/* Quick Starters */}
          <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 text-xs text-slate-400">
            <span className="text-slate-400 whitespace-nowrap">Try:</span>
            <button
              type="button"
              onClick={() => {
                setText("Let's touch base next week to align on product roadmap deliverables and sprint priorities.");
                setTargetLang("Hindi (हिंदी)");
              }}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              Business English to Hindi
            </button>
            <button
              type="button"
              onClick={() => {
                setText("Bhai kal ka plan kya hai? Movie chalna hai ya coding contest me participate karein?");
                setTargetLang("English");
              }}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              Hinglish to English
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Action Button */}
        <button
          id="btn-translate"
          onClick={handleTranslate}
          disabled={loading || !text.trim()}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-semibold text-sm shadow-lg shadow-rose-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-white" />
          <span>{loading ? "Translating with Cultural Nuance..." : "Translate Text"}</span>
        </button>
      </div>

      {/* Right Output Column */}
      <div className="lg:col-span-6">
        <ResultDisplay
          content={result}
          isLoading={loading}
          toolTitle={`AI Translation (${targetLang})`}
          onRegenerate={handleTranslate}
        />
      </div>
    </div>
  );
};
