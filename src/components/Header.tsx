import React from "react";
import { Sparkles, History, Globe, ExternalLink, Share2, Check, Zap } from "lucide-react";

interface HeaderProps {
  onOpenHistory: () => void;
  historyCount: number;
  isHindi: boolean;
  onToggleHindi: () => void;
  onOpenShareModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenHistory,
  historyCount,
  isHindi,
  onToggleHindi,
  onOpenShareModal,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-950/85 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-amber-500 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-300 text-lg tracking-tight">
                OmniAI Studio
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                Gemini 3.7
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              {isHindi ? "ऑल-इन-वन AI टूल्स स्टूडियो" : "Next-Gen All-in-One AI Productivity Hub"}
            </p>
          </div>
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Toggle (Hindi / English) */}
          <button
            type="button"
            id="btn-toggle-lang"
            onClick={onToggleHindi}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-medium flex items-center gap-1.5 transition-colors"
            title="Toggle Hindi / English UI translation"
          >
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
            <span>{isHindi ? "हिंदी (Hindi)" : "English"}</span>
          </button>

          {/* History Activity Drawer Button */}
          <button
            type="button"
            id="btn-open-history"
            onClick={onOpenHistory}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-medium flex items-center gap-1.5 transition-colors relative"
            title="View saved history"
          >
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">{isHindi ? "इतिहास" : "History"}</span>
            {historyCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-bold">
                {historyCount}
              </span>
            )}
          </button>

          {/* Share & Public Link Button */}
          <button
            type="button"
            id="btn-share-website"
            onClick={onOpenShareModal}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/25 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{isHindi ? "पब्लिक लिंक शेयर करें" : "Public Link / Share"}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
