import React, { useState, useRef } from "react";
import { Eye, Upload, FileText, Calculator, Network, Instagram, Image as ImageIcon, X, Sparkles } from "lucide-react";
import { ResultDisplay } from "../ResultDisplay";
import { saveHistoryItem } from "../../utils/storage";

interface VisionToolProps {
  onSaved?: () => void;
}

const VISION_TASKS = [
  {
    id: "analyze",
    label: "Full Visual Breakdown",
    icon: Eye,
    desc: "Comprehensive breakdown of objects, context, and details",
  },
  {
    id: "ocr",
    label: "OCR Text Extractor",
    icon: FileText,
    desc: "Extract printed or handwritten text with high precision",
  },
  {
    id: "math",
    label: "Math & Science Solver",
    icon: Calculator,
    desc: "Step-by-step problem solver for equations, physics, & logic",
  },
  {
    id: "diagram",
    label: "Diagram & Chart Explainer",
    icon: Network,
    desc: "Decode architectures, flowcharts, infographics, & graphs",
  },
  {
    id: "caption",
    label: "Captions & Hashtags",
    icon: Instagram,
    desc: "Generate viral social media captions & trending tags",
  },
];

// Helper to render SVG string to a PNG data URL
function svgToPngDataUrl(svgString: string, width = 600, height = 300): Promise<string> {
  return new Promise((resolve) => {
    try {
      const img = new Image();
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const blobURL = URL.createObjectURL(svgBlob);

      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const pngUrl = canvas.toDataURL("image/png");
          URL.revokeObjectURL(blobURL);
          resolve(pngUrl);
          return;
        }
        URL.revokeObjectURL(blobURL);
        resolve(`data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgString)))}`);
      };

      img.onerror = () => {
        URL.revokeObjectURL(blobURL);
        resolve(`data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgString)))}`);
      };

      img.src = blobURL;
    } catch {
      resolve(`data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgString)))}`);
    }
  });
}

// Sample templates
const SAMPLES = [
  {
    title: "Math Problem",
    tag: "Solve Equation",
    rawSvg: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" viewBox="0 0 600 300"><rect width="100%" height="100%" fill="#1e293b"/><text x="50%" y="35%" font-size="28" fill="#f8fafc" font-family="sans-serif" text-anchor="middle" font-weight="bold">Solve for x:</text><text x="50%" y="60%" font-size="34" fill="#38bdf8" font-family="monospace" text-anchor="middle">2x² + 5x - 12 = 0</text><text x="50%" y="80%" font-size="16" fill="#94a3b8" font-family="sans-serif" text-anchor="middle">Find all real roots and show steps</text></svg>`,
    prompt: "Solve this quadratic equation step-by-step and find all roots.",
    task: "math",
  },
  {
    title: "System Architecture",
    tag: "Explain Diagram",
    rawSvg: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" viewBox="0 0 600 300"><rect width="100%" height="100%" fill="#0f172a"/><rect x="40" y="100" width="120" height="70" rx="8" fill="#3b82f6"/><text x="100" y="140" fill="white" font-size="14" font-family="sans-serif" text-anchor="middle" font-weight="bold">Client (React)</text><line x1="160" y1="135" x2="240" y2="135" stroke="#94a3b8" stroke-width="3"/><polygon points="240,130 250,135 240,140" fill="#94a3b8"/><rect x="250" y="80" width="140" height="110" rx="8" fill="#8b5cf6"/><text x="320" y="125" fill="white" font-size="14" font-family="sans-serif" text-anchor="middle" font-weight="bold">API Gateway</text><text x="320" y="150" fill="#e2e8f0" font-size="11" font-family="sans-serif" text-anchor="middle">Nginx + Auth</text><line x1="390" y1="135" x2="460" y2="135" stroke="#94a3b8" stroke-width="3"/><polygon points="460,130 470,135 460,140" fill="#94a3b8"/><rect x="470" y="100" width="100" height="70" rx="8" fill="#10b981"/><text x="520" y="140" fill="white" font-size="14" font-family="sans-serif" text-anchor="middle" font-weight="bold">Postgres DB</text></svg>`,
    prompt: "Explain this system architecture flow, security considerations, and scalability.",
    task: "diagram",
  },
  {
    title: "Document Invoice",
    tag: "Extract OCR",
    rawSvg: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" viewBox="0 0 600 300"><rect width="100%" height="100%" fill="#ffffff"/><rect x="20" y="20" width="560" height="260" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/><text x="50" y="60" fill="#0f172a" font-size="22" font-family="sans-serif" font-weight="bold">INVOICE #INV-2026-88</text><text x="50" y="90" fill="#64748b" font-size="13" font-family="sans-serif">Date: 27 August 2026 | Due: Net 30</text><text x="50" y="140" fill="#334155" font-size="15" font-family="sans-serif">Item 1: Cloud Server Provisioning (4x vCPU, 16GB) - $120.00</text><text x="50" y="170" fill="#334155" font-size="15" font-family="sans-serif">Item 2: Gemini 3.7 API Enterprise Plan - $85.00</text><text x="50" y="220" fill="#0f172a" font-size="18" font-family="sans-serif" font-weight="bold">Total Amount Due: $205.00 USD</text></svg>`,
    prompt: "Extract all items, totals, dates, and invoice numbers in a clean structured table.",
    task: "ocr",
  },
];

export const VisionTool: React.FC<VisionToolProps> = ({ onSaved }) => {
  const [taskType, setTaskType] = useState("analyze");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (PNG, JPEG, WebP).");
      return;
    }

    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSample = async (sample: (typeof SAMPLES)[0]) => {
    try {
      const pngUrl = await svgToPngDataUrl(sample.rawSvg, 600, 300);
      setImagePreview(pngUrl);
      setMimeType("image/png");
      setTaskType(sample.task);
      setPrompt(sample.prompt);
      setError(null);
    } catch {
      setImagePreview(`data:image/svg+xml;utf8,${encodeURIComponent(sample.rawSvg)}`);
      setMimeType("image/png");
      setTaskType(sample.task);
      setPrompt(sample.prompt);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!imagePreview) {
      setError("Please upload an image or choose one of the sample images.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imagePreview,
          mimeType: mimeType || "image/jpeg",
          prompt: prompt.trim() || undefined,
          taskType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze image.");
      }

      setResult(data.result);
      const activeTask = VISION_TASKS.find((t) => t.id === taskType);
      saveHistoryItem(
        "vision",
        `AI Vision: ${activeTask?.label || "Image Analysis"}`,
        prompt || "Analyzed uploaded visual media",
        data.result
      );
      if (onSaved) onSaved();
    } catch (err: any) {
      setError(err.message || "Failed to analyze image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div id="vision-tool-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Input Column */}
      <div className="lg:col-span-6 space-y-5">
        {/* Task Selection */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
            Vision Analysis Mode
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {VISION_TASKS.map((task) => {
              const Icon = task.icon;
              const isSelected = taskType === task.id;
              return (
                <button
                  key={task.id}
                  id={`vision-task-${task.id}`}
                  onClick={() => setTaskType(task.id)}
                  type="button"
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1 ${
                    isSelected
                      ? "bg-indigo-500/20 border-indigo-500/60 text-indigo-200"
                      : "bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isSelected ? "text-indigo-400" : "text-slate-400"}`} />
                    <span className="text-xs font-medium truncate">{task.label}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 line-clamp-1">{task.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Image Upload Area */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
            Upload Image or Photo
          </label>

          {!imagePreview ? (
            <div
              id="vision-dropzone"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-slate-700 hover:border-indigo-500/60 bg-slate-900/60 hover:bg-slate-900/90 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all text-center group"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
                id="vision-file-input"
              />
              <div className="w-12 h-12 rounded-xl bg-slate-800 group-hover:bg-indigo-600/20 group-hover:text-indigo-400 text-slate-400 flex items-center justify-center mb-3 transition-colors">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-200">
                Click to upload an image, or drag & drop
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Supports PNG, JPEG, WebP, screenshots & diagrams
              </p>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 p-2 group">
              <img
                src={imagePreview}
                alt="Upload preview"
                className="w-full max-h-60 object-contain rounded-xl"
              />
              <button
                id="btn-remove-vision-image"
                onClick={clearImage}
                type="button"
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-900/80 text-slate-300 hover:text-white hover:bg-rose-600 transition-colors"
                title="Remove image"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Preset Sample Gallery */}
          <div className="mt-3">
            <div className="flex items-center gap-1.5 mb-1.5 text-xs text-slate-400">
              <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
              <span>Or try instant interactive sample:</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {SAMPLES.map((sample, idx) => (
                <button
                  key={idx}
                  id={`sample-image-${idx}`}
                  type="button"
                  onClick={() => handleSelectSample(sample)}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-left transition-all flex flex-col gap-0.5"
                >
                  <span className="text-xs font-medium text-slate-200 truncate">{sample.title}</span>
                  <span className="text-[10px] text-indigo-400">{sample.tag}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Optional Custom Question / Prompt */}
        <div>
          <label htmlFor="vision-custom-prompt" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            Custom Question or Instructions (Optional)
          </label>
          <input
            id="vision-custom-prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="E.g. What is the total on this invoice? / Solve step 3 in detail..."
            className="w-full bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
          />
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          id="btn-analyze-vision"
          onClick={handleAnalyze}
          disabled={loading || !imagePreview}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-white" />
          <span>{loading ? "Analyzing Image with Gemini Multimodal..." : "Analyze Image"}</span>
        </button>
      </div>

      {/* Right Output Column */}
      <div className="lg:col-span-6">
        <ResultDisplay
          content={result}
          isLoading={loading}
          toolTitle={`AI Vision: ${VISION_TASKS.find((t) => t.id === taskType)?.label}`}
          onRegenerate={handleAnalyze}
        />
      </div>
    </div>
  );
};
