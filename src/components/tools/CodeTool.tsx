import React, { useState } from "react";
import { Code2, Bug, HelpCircle, CheckSquare, Database, Terminal, Sparkles } from "lucide-react";
import { ResultDisplay } from "../ResultDisplay";
import { saveHistoryItem } from "../../utils/storage";

interface CodeToolProps {
  onSaved?: () => void;
  initialPrompt?: string;
}

const CODE_ACTIONS = [
  {
    id: "generate",
    label: "Code Generator",
    icon: Code2,
    desc: "Build full components, functions, algorithms & APIs",
  },
  {
    id: "fix",
    label: "Bug & Error Fixer",
    icon: Bug,
    desc: "Find memory leaks, security holes, and runtime errors",
  },
  {
    id: "explain",
    label: "Code Explainer",
    icon: HelpCircle,
    desc: "Step-by-step logic breakdown with Big-O complexity",
  },
  {
    id: "tests",
    label: "Unit Tests Generator",
    icon: CheckSquare,
    desc: "Comprehensive test suites (Jest, Vitest, PyTest, JUnit)",
  },
  {
    id: "sql",
    label: "SQL & DB Architect",
    icon: Database,
    desc: "High-performance queries, indexing, and joins",
  },
  {
    id: "regex",
    label: "Regex Wizard",
    icon: Terminal,
    desc: "Craft exact patterns with test breakdown",
  },
];

const LANGUAGES = [
  "TypeScript / React",
  "Python",
  "JavaScript (Node.js)",
  "SQL (PostgreSQL / MySQL)",
  "Tailwind CSS / HTML",
  "Go (Golang)",
  "Rust",
  "C++",
  "Java / Kotlin",
  "Bash / Shell Script",
];

export const CodeTool: React.FC<CodeToolProps> = ({ onSaved, initialPrompt = "" }) => {
  const [action, setAction] = useState("generate");
  const [language, setLanguage] = useState("TypeScript / React");
  const [prompt, setPrompt] = useState(initialPrompt);
  const [existingCode, setExistingCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialPrompt && initialPrompt !== prompt) {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  const currentAction = CODE_ACTIONS.find((a) => a.id === action) || CODE_ACTIONS[0];

  const handleGenerate = async () => {
    if (!prompt.trim() && !existingCode.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          action,
          language,
          existingCode: existingCode.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to process code.");
      }

      setResult(data.result);
      saveHistoryItem(
        "code",
        `AI Code: ${currentAction.label} (${language})`,
        prompt || existingCode.slice(0, 100),
        data.result
      );
      if (onSaved) onSaved();
    } catch (err: any) {
      setError(err.message || "Failed to execute code request.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSnippet = (pText: string, cText: string = "") => {
    setPrompt(pText);
    setExistingCode(cText);
  };

  return (
    <div id="code-tool-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Input Column */}
      <div className="lg:col-span-6 space-y-5">
        {/* Action Type Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Coding Task
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CODE_ACTIONS.map((item) => {
              const Icon = item.icon;
              const isSelected = action === item.id;
              return (
                <button
                  key={item.id}
                  id={`code-action-${item.id}`}
                  onClick={() => setAction(item.id)}
                  type="button"
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1 ${
                    isSelected
                      ? "bg-emerald-500/15 border-emerald-500/60 text-emerald-300 shadow-sm"
                      : "bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isSelected ? "text-emerald-400" : "text-slate-400"}`} />
                    <span className="text-xs font-medium truncate">{item.label}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 line-clamp-1">{item.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Selection */}
        <div>
          <label htmlFor="code-language-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Programming Language / Framework
          </label>
          <select
            id="code-language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        {/* Prompt Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="code-prompt-input" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Requirement or Instructions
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
                className="text-emerald-400/80 hover:text-emerald-300 transition-colors"
              >
                Paste
              </button>
            </div>
          </div>
          <textarea
            id="code-prompt-input"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleGenerate();
              }
            }}
            placeholder={
              action === "generate"
                ? "E.g. Create a responsive React hook for infinite scrolling with debounce..."
                : action === "fix"
                ? "Describe what bug or unexpected behavior is happening..."
                : action === "sql"
                ? "Find top 5 customers with highest spend in the last 30 days..."
                : "Describe your code requirements..."
            }
            className="w-full bg-slate-900/90 border border-slate-700 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all resize-none shadow-inner"
          />

          {/* Quick Examples */}
          <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 text-xs text-slate-400">
            <span className="text-slate-400 whitespace-nowrap">Try:</span>
            <button
              type="button"
              onClick={() => handleQuickSnippet("Build a high-performance JWT auth middleware with refresh tokens in Express & TypeScript")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              JWT Auth Middleware
            </button>
            <button
              type="button"
              onClick={() => handleQuickSnippet("Optimized SQL query for monthly recurring revenue cohort analysis")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              MRR Cohort Query
            </button>
            <button
              type="button"
              onClick={() => handleQuickSnippet("Regex for international phone numbers with country code")}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
            >
              Phone Number Regex
            </button>
          </div>
        </div>

        {/* Existing Code Area (Optional / for debug, explain, tests) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="code-snippet-input" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Paste Code Snippet {action === "generate" ? "(Optional Reference)" : "(Required for Fix/Explain)"}
            </label>
            {existingCode && (
              <button
                type="button"
                onClick={() => setExistingCode("")}
                className="text-[11px] text-rose-400 hover:underline"
              >
                Clear code
              </button>
            )}
          </div>
          <textarea
            id="code-snippet-input"
            rows={5}
            value={existingCode}
            onChange={(e) => setExistingCode(e.target.value)}
            placeholder={`// Paste your ${language} code here...\nfunction calculate() {\n  // ...\n}`}
            className="w-full bg-slate-950 font-mono border border-slate-700 rounded-xl p-3 text-xs text-emerald-300 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all resize-none shadow-inner"
          />
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Action Button */}
        <button
          id="btn-generate-code"
          onClick={handleGenerate}
          disabled={loading || (!prompt.trim() && !existingCode.trim())}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>{loading ? "Processing Code with Gemini..." : `Execute ${currentAction.label}`}</span>
        </button>
      </div>

      {/* Right Output Column */}
      <div className="lg:col-span-6">
        <ResultDisplay
          content={result}
          isLoading={loading}
          toolTitle={`AI Code: ${currentAction.label}`}
          onRegenerate={handleGenerate}
        />
      </div>
    </div>
  );
};
