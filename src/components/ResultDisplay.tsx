import React, { useState } from "react";
import Markdown from "react-markdown";
import { Copy, Check, Download, Volume2, VolumeX, Sparkles, RefreshCw } from "lucide-react";
import { speakText, stopSpeaking } from "../utils/speech";

interface ResultDisplayProps {
  content: string;
  isLoading?: boolean;
  toolTitle?: string;
  onRegenerate?: () => void;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({
  content,
  isLoading = false,
  toolTitle = "AI Output",
  onRegenerate,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Failed to copy", e);
    }
  };

  const handleDownload = () => {
    if (!content) return;
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${toolTitle.toLowerCase().replace(/\s+/g, "_")}_output.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSpeak = () => {
    if (!content) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      speakText(content, (speaking) => setIsSpeaking(speaking));
    }
  };

  const wordCount = content ? content.trim().split(/\s+/).filter(Boolean).length : 0;
  const charCount = content ? content.length : 0;

  if (isLoading) {
    return (
      <div
        id="result-loading-skeleton"
        className="w-full bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800 p-8 flex flex-col items-center justify-center min-h-[280px] text-center"
      >
        <div className="relative mb-5">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center animate-pulse">
            <Sparkles className="w-7 h-7 text-indigo-400 animate-spin" style={{ animationDuration: "3s" }} />
          </div>
          <div className="absolute -inset-1 rounded-2xl bg-indigo-500/20 blur-sm -z-10 animate-ping opacity-60"></div>
        </div>
        <h4 className="text-lg font-semibold text-slate-100 mb-1">Generating AI Response...</h4>
        <p className="text-sm text-slate-400 max-w-sm">
          Gemini 3.7 is processing your request with high precision reasoning.
        </p>
      </div>
    );
  }

  if (!content) {
    return (
      <div
        id="result-empty-placeholder"
        className="w-full bg-slate-900/40 rounded-2xl border border-dashed border-slate-800 p-8 flex flex-col items-center justify-center min-h-[240px] text-center text-slate-500"
      >
        <div className="w-12 h-12 rounded-xl bg-slate-800/80 flex items-center justify-center mb-3 text-slate-400">
          <Sparkles className="w-6 h-6" />
        </div>
        <p className="text-base font-medium text-slate-400">AI Output will appear here</p>
        <p className="text-xs text-slate-500 mt-1 max-w-xs">
          Fill in the inputs and click generate to see lightning fast results.
        </p>
      </div>
    );
  }

  return (
    <div
      id="result-display-container"
      className="w-full bg-slate-900/80 backdrop-blur-md rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col"
    >
      {/* Top Toolbar */}
      <div className="px-5 py-3.5 bg-slate-800/70 border-b border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            {toolTitle}
          </span>
          <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
            {wordCount} words • {charCount} chars
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onRegenerate && (
            <button
              id="btn-regenerate-result"
              onClick={onRegenerate}
              title="Regenerate output"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700 text-xs flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Retry</span>
            </button>
          )}

          <button
            id="btn-speak-result"
            onClick={handleSpeak}
            title={isSpeaking ? "Stop speech" : "Read aloud (Text-to-Speech)"}
            className={`p-2 rounded-lg transition-colors border text-xs flex items-center gap-1 ${
              isSpeaking
                ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                : "bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700"
            }`}
          >
            {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isSpeaking ? "Stop" : "Listen"}</span>
          </button>

          <button
            id="btn-download-result"
            onClick={handleDownload}
            title="Download markdown file"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700 text-xs flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            id="btn-copy-result"
            onClick={handleCopy}
            title="Copy to clipboard"
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              copied
                ? "bg-emerald-600 text-white"
                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-6 overflow-y-auto max-h-[580px] text-slate-200 leading-relaxed text-sm selection:bg-indigo-500/30">
        <div className="prose prose-invert max-w-none prose-headings:text-slate-100 prose-p:text-slate-300 prose-strong:text-indigo-200 prose-code:text-amber-300 prose-code:bg-slate-950 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-slate-950 prose-pre:border prose-pre:border-slate-800 prose-li:text-slate-300 prose-hr:border-slate-800">
          <Markdown>{content}</Markdown>
        </div>
      </div>
    </div>
  );
};
