import React, { useState } from "react";
import { X, Copy, Check, ExternalLink, Globe, Sparkles, QrCode } from "lucide-react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  publicUrl: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, publicUrl }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="share-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        id="share-modal-card"
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5 text-slate-100 relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">
              Live Public Website Link
            </h3>
            <p className="text-xs text-slate-400">
              Aapki AI website poori tarah online aur public access ke liye ready hai!
            </p>
          </div>
        </div>

        {/* URL Box */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Public Live App URL
          </label>
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-2xl p-2 pl-4">
            <input
              type="text"
              readOnly
              value={publicUrl}
              className="bg-transparent text-sm text-slate-200 w-full focus:outline-none select-all font-mono"
            />
            <button
              type="button"
              id="btn-copy-public-link"
              onClick={handleCopy}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md"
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
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Highlights */}
        <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-2 text-indigo-300 font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>Public Access & Sharing Features:</span>
          </div>
          <ul className="space-y-1.5 list-disc list-inside text-slate-400">
            <li>Open anywhere on Mobile, Tablet, Laptop & Desktop.</li>
            <li>No sign-up required for visitors to try AI tools.</li>
            <li>Full-stack secure backend powered by Google Gemini 3.7.</li>
            <li>Fast server-side proxy protects all AI engine keys.</li>
          </ul>
        </div>

        {/* Quick Open In New Tab */}
        <div className="flex items-center justify-between pt-2">
          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 hover:underline font-medium"
          >
            <span>Open in new browser tab</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
