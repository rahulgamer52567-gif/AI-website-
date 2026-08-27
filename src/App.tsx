import React, { useState, useEffect } from "react";
import {
  PenTool,
  Eye,
  Code2,
  MessageSquareText,
  FileText,
  Sparkles,
  Languages,
  GraduationCap,
  Search,
  Zap,
  Star,
  ExternalLink,
  Share2,
  ShieldCheck,
  Cpu,
  Flame,
} from "lucide-react";
import { AI_TOOLS } from "./data/tools";
import { ToolId, HistoryEntry } from "./types";
import { Header } from "./components/Header";
import { HistoryDrawer } from "./components/HistoryDrawer";
import { ShareModal } from "./components/ShareModal";
import { WriterTool } from "./components/tools/WriterTool";
import { VisionTool } from "./components/tools/VisionTool";
import { CodeTool } from "./components/tools/CodeTool";
import { ChatTool } from "./components/tools/ChatTool";
import { SummarizerTool } from "./components/tools/SummarizerTool";
import { PromptTool } from "./components/tools/PromptTool";
import { TranslatorTool } from "./components/tools/TranslatorTool";
import { StudyQuizTool } from "./components/tools/StudyQuizTool";
import {
  getSavedHistory,
  toggleFavoriteItem,
  deleteHistoryItem,
  clearAllHistory,
} from "./utils/storage";

// Icon resolver helper
function renderToolIcon(iconName: string, className = "w-5 h-5") {
  switch (iconName) {
    case "PenTool":
      return <PenTool className={className} />;
    case "Eye":
      return <Eye className={className} />;
    case "Code2":
      return <Code2 className={className} />;
    case "MessageSquareText":
      return <MessageSquareText className={className} />;
    case "FileText":
      return <FileText className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "Languages":
      return <Languages className={className} />;
    case "GraduationCap":
      return <GraduationCap className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>("writer");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [isHindi, setIsHindi] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Universal Start Field State
  const [startInput, setStartInput] = useState("");
  const [startToolTarget, setStartToolTarget] = useState<ToolId>("writer");
  const [toolPrompts, setToolPrompts] = useState<Record<string, string>>({});

  // Automatically detect public live URL
  const publicUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://ais-pre-labcjtviaxi57km6qxozzx-527551433555.asia-southeast1.run.app";

  useEffect(() => {
    setHistory(getSavedHistory());
  }, []);

  const refreshHistory = () => {
    setHistory(getSavedHistory());
  };

  const handleToggleFavorite = (id: string) => {
    const updated = toggleFavoriteItem(id);
    setHistory(updated);
  };

  const handleDeleteHistory = (id: string) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
  };

  const handleClearHistory = () => {
    clearAllHistory();
    setHistory([]);
  };

  const handleSelectHistoryEntry = (entry: HistoryEntry) => {
    setActiveTool(entry.toolId);
    setToolPrompts((prev) => ({ ...prev, [entry.toolId]: entry.prompt }));
    setHistoryOpen(false);
    document.getElementById("active-tool-workspace")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleQuickStartSubmit = (customPrompt?: string, targetId?: ToolId) => {
    const finalPrompt = (customPrompt !== undefined ? customPrompt : startInput).trim();
    const finalTool = targetId || startToolTarget;

    setActiveTool(finalTool);
    if (finalPrompt) {
      setToolPrompts((prev) => ({ ...prev, [finalTool]: finalPrompt }));
    }

    // Smooth scroll down to workspace
    setTimeout(() => {
      document.getElementById("active-tool-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const currentToolMeta = AI_TOOLS.find((t) => t.id === activeTool) || AI_TOOLS[0];

  const categories = ["All", "Writing", "Vision", "Development", "Assistant", "Productivity", "Learning"];

  const filteredTools = AI_TOOLS.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.nameHindi.includes(searchQuery);
    const matchesCat = selectedCategory === "All" || t.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-white">
      {/* Top Header */}
      <Header
        onOpenHistory={() => setHistoryOpen(true)}
        historyCount={history.length}
        isHindi={isHindi}
        onToggleHindi={() => setIsHindi(!isHindi)}
        onOpenShareModal={() => setShareOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Hero Banner with Interactive Universal Quick Start Field */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-slate-800/80 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-1/3 -mb-8 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>{isHindi ? "8+ सुपर-फास्ट AI टूल्स" : "8 Powerful AI Tools in One Unified Suite"}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                {isHindi
                  ? "AI से काम करें 10x तेज़ और आसान"
                  : "Supercharge Your Workflow with Gemini 3.7 AI"}
              </h1>
              <p className="text-sm sm:text-base text-slate-300">
                {isHindi
                  ? "राइटिंग, विज़न फोटो एनालिसिस, कोडिंग, चैट असिस्टेंट, सारांश, प्रॉम्प्ट इंजीनियरिंग और स्टडी क्विज — सब कुछ एक ही जगह।"
                  : "Generate elite copy, analyze images & math equations, write & debug code, engineer prompts, and create interactive study kits."}
              </p>
            </div>

            {/* Quick Live Status Card */}
            <div className="shrink-0 bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2 min-w-[220px]">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Website Status:</span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  Live & Public
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono truncate">
                {publicUrl}
              </div>
              <button
                type="button"
                id="btn-hero-share"
                onClick={() => setShareOpen(true)}
                className="mt-1 w-full py-1.5 px-3 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-200 border border-indigo-500/30 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3 h-3" />
                <span>Share Public URL</span>
              </button>
            </div>
          </div>

          {/* Dedicated Start Field Bar */}
          <div className="relative z-10 bg-slate-950/90 border border-slate-700/80 rounded-2xl p-3 sm:p-4 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                {isHindi ? "तुरंत शुरू करें (Quick Start Prompt Field)" : "Quick Start AI Prompt Field"}
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                {isHindi ? "प्रॉम्प्ट लिखें और सीधे स्टार्ट करें" : "Type instructions and jump right into any tool"}
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleQuickStartSubmit();
              }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              {/* Tool Selector dropdown */}
              <div className="shrink-0">
                <select
                  id="hero-start-tool-select"
                  value={startToolTarget}
                  onChange={(e) => setStartToolTarget(e.target.value as ToolId)}
                  className="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="writer">✍️ AI Writer & Articles</option>
                  <option value="chat">💬 Omni Chat Assistant</option>
                  <option value="code">💻 Code Studio & Debugger</option>
                  <option value="prompt_engineer">🔍 Prompt Optimizer</option>
                  <option value="summarizer">📑 Notes Summarizer</option>
                  <option value="vision">👁️ Vision Image AI</option>
                  <option value="translator">🌐 Multi-Language Translator</option>
                  <option value="study_quiz">🎓 Study Quiz & Flashcards</option>
                </select>
              </div>

              {/* Main Universal Prompt Input */}
              <div className="flex-1 relative">
                <input
                  id="hero-start-input-field"
                  type="text"
                  value={startInput}
                  onChange={(e) => setStartInput(e.target.value)}
                  placeholder={
                    isHindi
                      ? "यहाँ लिखें (जैसे: Write a follow-up email, Python scraper code, Hindi translate...)"
                      : "Type what you want to create (e.g. Write a cold email, build React hook, quiz on space)..."
                  }
                  className="w-full bg-slate-900/90 border border-slate-700 rounded-xl pl-4 pr-10 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 shadow-inner transition-all"
                />
                {startInput && (
                  <button
                    type="button"
                    onClick={() => setStartInput("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Start Button */}
              <button
                id="btn-hero-start-generate"
                type="submit"
                className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-amber-500 hover:from-indigo-400 hover:to-amber-400 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>{isHindi ? "शुरू करें (Start AI)" : "Start with AI"}</span>
              </button>
            </form>

            {/* Quick 1-Click Starter Chips */}
            <div className="flex items-center gap-1.5 mt-3 overflow-x-auto pb-1 text-xs text-slate-400">
              <span className="text-slate-500 font-medium whitespace-nowrap">
                {isHindi ? "उदाहरण:" : "Quick Ideas:"}
              </span>
              <button
                type="button"
                onClick={() =>
                  handleQuickStartSubmit(
                    "10 High-Income Tech Skills to Learn in 2026 for Remote Jobs",
                    "writer"
                  )
                }
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer"
              >
                ✍️ High-Income Skills 2026
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickStartSubmit(
                    "Explain Quantum Computing and Superposition in simple Hinglish style",
                    "chat"
                  )
                }
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer"
              >
                💬 Hinglish Quantum Guide
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickStartSubmit(
                    "Create a responsive React hook for infinite scrolling with debounce",
                    "code"
                  )
                }
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer"
              >
                💻 React Infinite Scroll Hook
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickStartSubmit(
                    "Cinematic portrait of an Indian cyberpunk warrior in Mumbai monsoon",
                    "prompt_engineer"
                  )
                }
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer"
              >
                🔍 Cyberpunk Image Prompt
              </button>
              <button
                type="button"
                onClick={() =>
                  handleQuickStartSubmit(
                    "Photosynthesis, Light Reactions, and Calvin Cycle in Biology",
                    "study_quiz"
                  )
                }
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 hover:border-slate-600 transition-colors cursor-pointer"
              >
                🎓 Biology Study Quiz
              </button>
            </div>
          </div>
        </section>

        {/* Tools Filter Bar */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    id={`cat-btn-${cat}`}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                      isSelected
                        ? "bg-slate-100 text-slate-950 font-bold shadow-md"
                        : "bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="tool-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AI tools..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Tool Cards Carousel / Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {filteredTools.map((tool) => {
              const isSelected = activeTool === tool.id;
              return (
                <button
                  key={tool.id}
                  id={`tool-card-btn-${tool.id}`}
                  type="button"
                  onClick={() => setActiveTool(tool.id)}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 group relative overflow-hidden cursor-pointer ${
                    isSelected
                      ? "bg-slate-900 border-indigo-500/80 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500/50"
                      : "bg-slate-900/50 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br ${tool.gradient} text-white shadow-sm`}
                    >
                      {renderToolIcon(tool.icon, "w-4 h-4")}
                    </div>
                    {tool.badge && (
                      <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {tool.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1">
                      {isHindi ? tool.nameHindi : tool.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                      {tool.category}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Tool Workspace Section */}
        <section id="active-tool-workspace" className="space-y-4">
          {/* Active Tool Header Info */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${currentToolMeta.gradient} text-white shadow-md`}
              >
                {renderToolIcon(currentToolMeta.icon, "w-5 h-5")}
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <span>{isHindi ? currentToolMeta.nameHindi : currentToolMeta.name}</span>
                </h2>
                <p className="text-xs text-slate-400">
                  {isHindi ? currentToolMeta.descriptionHindi : currentToolMeta.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium bg-slate-800 px-3 py-1 rounded-full text-slate-300 border border-slate-700">
                Category: {currentToolMeta.category}
              </span>
            </div>
          </div>

          {/* Tool Workspace Component Mount */}
          <div className="bg-slate-950/90 rounded-3xl border border-slate-800/80 p-5 sm:p-7 shadow-2xl">
            {activeTool === "writer" && (
              <WriterTool
                initialPrompt={toolPrompts["writer"] || ""}
                onSaved={refreshHistory}
              />
            )}
            {activeTool === "vision" && <VisionTool onSaved={refreshHistory} />}
            {activeTool === "code" && (
              <CodeTool
                initialPrompt={toolPrompts["code"] || ""}
                onSaved={refreshHistory}
              />
            )}
            {activeTool === "chat" && <ChatTool />}
            {activeTool === "summarizer" && (
              <SummarizerTool
                initialPrompt={toolPrompts["summarizer"] || ""}
                onSaved={refreshHistory}
              />
            )}
            {activeTool === "prompt_engineer" && (
              <PromptTool
                initialPrompt={toolPrompts["prompt_engineer"] || ""}
                onSaved={refreshHistory}
              />
            )}
            {activeTool === "translator" && (
              <TranslatorTool
                initialPrompt={toolPrompts["translator"] || ""}
                onSaved={refreshHistory}
              />
            )}
            {activeTool === "study_quiz" && (
              <StudyQuizTool
                initialPrompt={toolPrompts["study_quiz"] || ""}
                onSaved={refreshHistory}
              />
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-800/80 bg-slate-950/80 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-slate-300">OmniAI Studio Suite</span>
            <span>• Powered by Google Gemini 3.7 Flash</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="hover:text-indigo-300 transition-colors flex items-center gap-1"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Website</span>
            </button>
            <a
              href="https://ai.google.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-300 transition-colors flex items-center gap-1"
            >
              <span>Gemini Docs</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>

      {/* History Drawer Modal */}
      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        history={history}
        onToggleFavorite={handleToggleFavorite}
        onDeleteItem={handleDeleteHistory}
        onClearAll={handleClearHistory}
        onSelectEntry={handleSelectHistoryEntry}
      />

      {/* Share / Public URL Modal */}
      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        publicUrl={publicUrl}
      />
    </div>
  );
}
