import React, { useState } from "react";
import { FileText, ListOrdered, Briefcase, Zap, CheckCircle, Sparkles } from "lucide-react";
import { ResultDisplay } from "../ResultDisplay";
import { saveHistoryItem } from "../../utils/storage";

interface SummarizerToolProps {
  onSaved?: () => void;
  initialPrompt?: string;
}

const FORMATS = [
  {
    id: "bullet_points",
    label: "Key Bullet Points",
    icon: ListOrdered,
    desc: "Crisp hierarchical bullet points highlighting vital facts",
  },
  {
    id: "executive",
    label: "Executive Brief",
    icon: Briefcase,
    desc: "Formal leadership summary with context & strategic takeaways",
  },
  {
    id: "tldr",
    label: "Ultra TL;DR",
    icon: Zap,
    desc: "2-3 punchy sentences covering the core essence",
  },
  {
    id: "action_items",
    label: "Action Items & Next Steps",
    icon: CheckCircle,
    desc: "Extract actionable tasks, assignments, and key decisions",
  },
];

const SAMPLE_TEXT = `Artificial Intelligence (AI) and Machine Learning have transformed modern industrial sectors. In 2026, the transition from simple statistical pattern recognition to autonomous reasoning models like Gemini 3.7 has unlocked massive efficiency gains. 

Key milestones include:
1. Automated software synthesis and self-healing systems where continuous integration pipelines resolve security vulnerabilities autonomously.
2. Multimodal diagnostic reasoning in healthcare, analyzing radiological scans alongside genetic markers to predict cardiovascular risk with 94% precision.
3. Personalized educational adaptive tutors providing customized curricula for students based on real-time cognitive engagement.

However, organizations must address key bottlenecks: high GPU inference compute costs, latency optimization at the edge, and verifiable alignment frameworks to prevent hallucinations in mission-critical deployments. Next steps include migrating legacy heuristics to specialized small language models while deploying sovereign cloud gateways.`;

export const SummarizerTool: React.FC<SummarizerToolProps> = ({ onSaved, initialPrompt = "" }) => {
  const [format, setFormat] = useState("bullet_points");
  const [targetLength, setTargetLength] = useState("medium");
  const [text, setText] = useState(initialPrompt);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialPrompt && initialPrompt !== text) {
      setText(initialPrompt);
    }
  }, [initialPrompt]);

  const currentFormat = FORMATS.find((f) => f.id === format) || FORMATS[0];

  const handleSummarize = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          format,
          targetLength,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to summarize text.");
      }

      setResult(data.result);
      saveHistoryItem(
        "summarizer",
        `AI Summary: ${currentFormat.label}`,
        text.slice(0, 100) + "...",
        data.result
      );
      if (onSaved) onSaved();
    } catch (err: any) {
      setError(err.message || "Failed to generate summary.");
    } finally {
      setLoading(false);
    }
  };

  const inputWordCount = text ? text.trim().split(/\s+/).filter(Boolean).length : 0;
  const inputCharCount = text.length;

  return (
    <div id="summarizer-tool-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Input Column */}
      <div className="lg:col-span-6 space-y-5">
        {/* Format Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Summary Format
          </label>
          <div className="grid grid-cols-2 gap-2">
            {FORMATS.map((item) => {
              const Icon = item.icon;
              const isSelected = format === item.id;
              return (
                <button
                  key={item.id}
                  id={`sum-format-${item.id}`}
                  onClick={() => setFormat(item.id)}
                  type="button"
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1 ${
                    isSelected
                      ? "bg-cyan-500/15 border-cyan-500/60 text-cyan-300 shadow-sm"
                      : "bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isSelected ? "text-cyan-400" : "text-slate-400"}`} />
                    <span className="text-xs font-medium truncate">{item.label}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 line-clamp-1">{item.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Text Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="summarizer-input-text" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Source Text or Notes
            </label>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>{inputWordCount} words</span>
              {text && (
                <button
                  type="button"
                  onClick={() => setText("")}
                  className="text-slate-400 hover:text-rose-400 text-[11px] transition-colors"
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
                className="text-cyan-400/80 hover:text-cyan-300 text-[11px] transition-colors"
              >
                Paste
              </button>
            </div>
          </div>
          <textarea
            id="summarizer-input-text"
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleSummarize();
              }
            }}
            placeholder="Paste your long article, research paper, meeting transcripts, or notes here..."
            className="w-full bg-slate-900/90 border border-slate-700 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all resize-none shadow-inner"
          />

          {/* Sample quick paste */}
          <div className="flex items-center justify-between mt-2">
            <button
              type="button"
              onClick={() => setText(SAMPLE_TEXT)}
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Load sample AI industry report</span>
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-4">
          <div>
            <label htmlFor="summary-length-select" className="block text-xs font-medium text-slate-300 mb-1">
              Compression / Detail Level
            </label>
            <select
              id="summary-length-select"
              value={targetLength}
              onChange={(e) => setTargetLength(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="short">Short (High Compression)</option>
              <option value="medium">Balanced (Standard)</option>
              <option value="detailed">Detailed & Comprehensive</option>
            </select>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Est. Reading Time</span>
            <span className="text-xs font-semibold text-slate-200">
              {Math.max(1, Math.ceil(inputWordCount / 200))} min read
            </span>
          </div>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Action Button */}
        <button
          id="btn-summarize"
          onClick={handleSummarize}
          disabled={loading || !text.trim()}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold text-sm shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>{loading ? "Compressing & Analyzing with Gemini..." : `Generate ${currentFormat.label}`}</span>
        </button>
      </div>

      {/* Right Output Column */}
      <div className="lg:col-span-6">
        <ResultDisplay
          content={result}
          isLoading={loading}
          toolTitle={`AI Summary: ${currentFormat.label}`}
          onRegenerate={handleSummarize}
        />
      </div>
    </div>
  );
};
