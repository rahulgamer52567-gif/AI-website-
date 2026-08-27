import React, { useState } from "react";
import { Sparkles, Wand2, Copy, Check, Terminal, Palette, Bot, Globe } from "lucide-react";
import { ResultDisplay } from "../ResultDisplay";
import { saveHistoryItem } from "../../utils/storage";

interface PromptToolProps {
  onSaved?: () => void;
  initialPrompt?: string;
}

const PLATFORMS = [
  { id: "Universal", label: "Universal AI (ChatGPT / Gemini / Claude)", icon: Bot },
  { id: "Midjourney & Stable Diffusion", label: "Image Gen (Midjourney / Imagen)", icon: Palette },
  { id: "Coding & Software", label: "Coding Assistant (Copilot / Cursor)", icon: Terminal },
  { id: "SEO & Copywriting", label: "Marketing & SEO Copy", icon: Globe },
];

export const PromptTool: React.FC<PromptToolProps> = ({ onSaved, initialPrompt = "" }) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [targetPlatform, setTargetPlatform] = useState("Universal");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialPrompt && initialPrompt !== prompt) {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  const handleOptimize = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/prompt-engineer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          targetPlatform,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to optimize prompt.");
      }

      setResult(data.result);
      saveHistoryItem(
        "prompt_engineer",
        `Prompt Optimizer (${targetPlatform})`,
        prompt,
        data.result
      );
      if (onSaved) onSaved();
    } catch (err: any) {
      setError(err.message || "Failed to optimize prompt.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSample = (sample: string, platform = "Universal") => {
    setPrompt(sample);
    setTargetPlatform(platform);
  };

  return (
    <div id="prompt-tool-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Input Column */}
      <div className="lg:col-span-6 space-y-5">
        {/* Target Engine Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Target AI Model / Ecosystem
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PLATFORMS.map((p) => {
              const Icon = p.icon;
              const isSelected = targetPlatform === p.id;
              return (
                <button
                  key={p.id}
                  id={`prompt-plat-${p.id.replace(/\s+/g, "_")}`}
                  onClick={() => setTargetPlatform(p.id)}
                  type="button"
                  className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                    isSelected
                      ? "bg-fuchsia-500/15 border-fuchsia-500/60 text-fuchsia-300 shadow-sm"
                      : "bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-fuchsia-400" : "text-slate-400"}`} />
                  <span className="text-xs font-medium truncate">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Text Area */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="raw-prompt-input" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Your Rough or Simple Idea / Prompt
            </label>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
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
                className="text-fuchsia-400/80 hover:text-fuchsia-300 transition-colors"
              >
                Paste
              </button>
            </div>
          </div>
          <textarea
            id="raw-prompt-input"
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleOptimize();
              }
            }}
            placeholder="E.g. Make a modern landing page for a coffee shop..."
            className="w-full bg-slate-900/90 border border-slate-700 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 focus:border-fuchsia-500 transition-all resize-none shadow-inner"
          />

          {/* Quick Idea Starters */}
          <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 text-xs text-slate-400">
            <span className="text-slate-400 whitespace-nowrap">Try:</span>
            <button
              type="button"
              onClick={() => handleQuickSample("Cinematic portrait of an Indian cyberpunk warrior in Mumbai monsoon", "Midjourney & Stable Diffusion")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              Cyberpunk Image Prompt
            </button>
            <button
              type="button"
              onClick={() => handleQuickSample("Write a Python scraper with proxy rotation and anti-bot bypass", "Coding & Software")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              Python Web Scraper
            </button>
            <button
              type="button"
              onClick={() => handleQuickSample("Create a high-ticket B2B client acquisition cold outreach message", "SEO & Copywriting")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              B2B Outreach Script
            </button>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 space-y-2">
          <h4 className="text-xs font-semibold text-fuchsia-300 flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5" />
            What Prompt Engineering Adds Automatically:
          </h4>
          <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
            <li>Persona injection & World-class role definition</li>
            <li>Step-by-step chain-of-thought instructions & constraints</li>
            <li>Exact output formatting schema & edge-case guards</li>
            <li>Optimized model temperature & hyperparameter tuning</li>
          </ul>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Action Button */}
        <button
          id="btn-optimize-prompt"
          onClick={handleOptimize}
          disabled={loading || !prompt.trim()}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-600 hover:from-fuchsia-400 hover:to-pink-500 text-slate-950 font-semibold text-sm shadow-lg shadow-fuchsia-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>{loading ? "Engineering Master Prompt with Gemini..." : "Supercharge My Prompt"}</span>
        </button>
      </div>

      {/* Right Output Column */}
      <div className="lg:col-span-6">
        <ResultDisplay
          content={result}
          isLoading={loading}
          toolTitle="AI Master Prompt"
          onRegenerate={handleOptimize}
        />
      </div>
    </div>
  );
};
