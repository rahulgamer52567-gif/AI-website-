import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "30mb" }));
app.use(express.urlencoded({ extended: true, limit: "30mb" }));

// Helper to get Gemini client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 1. AI Text & Content Studio Endpoint
app.post("/api/ai/generate-text", async (req, res) => {
  try {
    const { prompt, toolType, tone, length, language, targetAudience } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const ai = getGeminiClient();

    let systemInstruction = "You are an expert AI content creator and copywriter. Provide well-structured, engaging, highly useful output formatted in clean Markdown.";
    
    if (toolType === "blog") {
      systemInstruction = `You are an elite SEO copywriter and professional blogger. Write a comprehensive, engaging blog post with catchy titles, clear H2/H3 subheadings, bullet points, key takeaways, and a conclusion. Language: ${language || "English"}. Tone: ${tone || "engaging"}.`;
    } else if (toolType === "email") {
      systemInstruction = `You are an executive business communication specialist. Write a polished, crisp, and high-impact email. Include Subject line and complete body with appropriate greeting and sign-off. Language: ${language || "English"}. Tone: ${tone || "professional"}.`;
    } else if (toolType === "social") {
      systemInstruction = `You are a viral social media strategist. Generate high-converting social media posts (LinkedIn, Twitter/X thread, Instagram caption with emojis and hashtags, YouTube Shorts/Reel hook script). Language: ${language || "English"}.`;
    } else if (toolType === "grammar_fix") {
      systemInstruction = `You are an expert proofreader and editor. Fix all grammatical, spelling, punctuation, and structural flaws. Provide: 1) Corrected version, 2) Key improvements made, 3) Alternate tone variants.`;
    } else if (toolType === "story_creative") {
      systemInstruction = `You are an award-winning creative author. Write rich storytelling with vivid imagery, suspense, depth, and character emotion. Language: ${language || "English"}. Tone: ${tone || "cinematic"}.`;
    } else if (toolType === "hinglish_creator") {
      systemInstruction = `You are a witty, smart content creator fluent in Hindi, English, and Hinglish (natural conversational Indian mix). Write engaging, relatable content that connects deeply with Indian youth and professionals.`;
    }

    const userMessage = `Task details:
- Input / Topic: ${prompt}
- Tone: ${tone || "Balanced & Engaging"}
- Target Length: ${length || "Medium"}
- Target Audience: ${targetAudience || "General"}
- Language: ${language || "Auto / Match input"}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: userMessage,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("AI Text Generation Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate text." });
  }
});

// 2. AI Code Master & Debugger Endpoint
app.post("/api/ai/code", async (req, res) => {
  try {
    const { prompt, action, language, existingCode } = req.body;
    if (!prompt && !existingCode) {
      return res.status(400).json({ error: "Code prompt or snippet is required." });
    }

    const ai = getGeminiClient();

    let systemInstruction = "You are a Principal Software Engineer and tech lead. Write clean, bug-free, modern, fully-typed code with clear explanations.";

    if (action === "explain") {
      systemInstruction = "You are an expert programming educator. Explain the provided code step-by-step, highlighting time/space complexity, potential bottlenecks, and best practices.";
    } else if (action === "fix") {
      systemInstruction = "You are an expert debugger. Identify all bugs, security flaws, performance issues, and edge cases in the code. Provide the fixed code along with a precise breakdown of what was wrong and how it was solved.";
    } else if (action === "tests") {
      systemInstruction = "You are a QA automation architect. Write comprehensive unit and integration tests covering happy paths, edge cases, error conditions, and mocks.";
    } else if (action === "sql") {
      systemInstruction = "You are a Database Architect. Write optimized, production-ready SQL queries with indexes, query execution explanation, and schema recommendations.";
    } else if (action === "regex") {
      systemInstruction = "You are a Regular Expressions guru. Build accurate Regex patterns, provide test sample matches, and explain token by token.";
    }

    const userMessage = `Action: ${action || "generate"}
Target Language/Tech: ${language || "TypeScript"}
Prompt / Requirement: ${prompt || "Analyze code"}
${existingCode ? `\nCode snippet:\n\`\`\`\n${existingCode}\n\`\`\`` : ""}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: userMessage,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("AI Code Error:", error);
    res.status(500).json({ error: error.message || "Failed to process code request." });
  }
});

// 3. AI Vision & Image Analyzer Endpoint
app.post("/api/ai/vision", async (req, res) => {
  try {
    const { imageBase64, mimeType, prompt, taskType } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "Image data is required." });
    }

    const ai = getGeminiClient();

    let systemInstruction = "You are an advanced Multimodal Vision AI. Analyze the image with extreme accuracy, clarity, and depth.";
    if (taskType === "ocr") {
      systemInstruction = "You are an OCR and Document AI specialist. Extract all visible text exactly as written, preserving layouts, tables, headings, and formatting.";
    } else if (taskType === "math") {
      systemInstruction = "You are a Master Mathematics & Science Tutor. Identify the problem written in the image, show every step of the calculation clearly, and provide the final boxed answer with verification.";
    } else if (taskType === "diagram") {
      systemInstruction = "You are a Technical Architecture & Data Visualizer. Explain diagrams, flowcharts, graphs, charts, and wireframes with structured breakdown.";
    } else if (taskType === "caption") {
      systemInstruction = "You are a Creative Visual Marketer. Generate captivating captions, aesthetic descriptions, and trending hashtags based on the visual contents.";
    }

    const cleanBase64 = imageBase64.includes(";base64,")
      ? imageBase64.split(";base64,")[1]
      : imageBase64;

    const validMime = mimeType && mimeType.startsWith("image/") ? mimeType : "image/jpeg";

    const imagePart = {
      inlineData: {
        mimeType: validMime === "image/svg+xml" ? "image/png" : validMime,
        data: cleanBase64,
      },
    };

    const textPart = {
      text: prompt || "Analyze this image thoroughly and provide detailed insights.",
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction,
      },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("AI Vision Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze image." });
  }
});

// 4. AI Chat Assistant Endpoint
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { messages, persona, deepThinking } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Chat messages array is required." });
    }

    const ai = getGeminiClient();

    let systemInstruction = "You are OmniAI, an ultra-smart, helpful, and friendly AI assistant. Provide crisp, well-structured, insightful responses formatted in markdown with code blocks and bullet points where useful.";

    if (persona === "hinglish_buddy") {
      systemInstruction = "You are a friendly Indian AI buddy ('Omni Dost'). Speak in natural, cool Hinglish (mix of Hindi & English) with warmth, humor, and sharp intelligence. Keep explanations super clear and relatable.";
    } else if (persona === "coding_expert") {
      systemInstruction = "You are a Senior Staff Engineer. Provide production-grade code, architecture advice, best practices, and clean explanations.";
    } else if (persona === "tutor") {
      systemInstruction = "You are an empathetic, world-class professor. Explain concepts using real-world analogies, step-by-step logic, and check for understanding.";
    } else if (persona === "business_consultant") {
      systemInstruction = "You are a McKinsey-level Strategy Consultant. Provide actionable, data-driven frameworks, ROI-focused insights, and concise executive summaries.";
    }

    // Convert messages to Gemini format
    const contents = messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    res.status(500).json({ error: error.message || "Failed to respond in chat." });
  }
});

// 5. AI Summarizer Endpoint
app.post("/api/ai/summarize", async (req, res) => {
  try {
    const { text, format, targetLength } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text to summarize is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are an elite research analyst and summarization engine. 
Provide a high-fidelity summary in format: ${format || "bullet_points"}.
Formats available:
- "bullet_points": Crisp key points with bold headers
- "executive": Formal executive brief with background, key findings, and strategic takeaways
- "tldr": Ultra-concise 2-sentence punchy summary
- "action_items": Actionable tasks, deadlines, and responsibilities extracted
- "qna": Key questions answered by the text.
Target length: ${targetLength || "medium"}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Summarize the following text:\n\n${text}`,
      config: {
        systemInstruction,
      },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("AI Summarizer Error:", error);
    res.status(500).json({ error: error.message || "Failed to summarize text." });
  }
});

// 6. AI Prompt Optimizer / Master Prompt Builder Endpoint
app.post("/api/ai/prompt-engineer", async (req, res) => {
  try {
    const { prompt, targetPlatform } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Initial prompt is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are a world-leading Prompt Engineer. Take raw, simple, or vague user ideas and turn them into extraordinary, hyper-detailed, high-performance master prompts.
Target Platform: ${targetPlatform || "General LLM (ChatGPT / Gemini / Claude)"}.

Provide output in 4 structured sections:
1. 🚀 **Enhanced Master Prompt** (Ready to copy-paste)
2. 💡 **Key Elements Added** (Persona, constraints, context, output schema)
3. 🎛️ **Recommended Parameters** (Temperature, Top-P, Model choice)
4. 🌟 **Pro Variation / Advanced Alternative**`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Transform this prompt into an elite prompt:\n"${prompt}"\nTarget Platform: ${targetPlatform || "Universal"}`,
      config: {
        systemInstruction,
        temperature: 0.6,
      },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("AI Prompt Engineer Error:", error);
    res.status(500).json({ error: error.message || "Failed to optimize prompt." });
  }
});

// 7. AI Translator & Multilingual Nuance Hub Endpoint
app.post("/api/ai/translate", async (req, res) => {
  try {
    const { text, sourceLang, targetLang, tone } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text to translate is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are a master polyglot linguist and cultural translator. 
Translate text accurately while preserving tone, idioms, cultural context, and natural flow.
Source Language: ${sourceLang || "Auto-detect"}
Target Language: ${targetLang || "Hindi"}
Tone: ${tone || "Natural Conversational"}

Output format:
1. 🌐 **Direct Accurate Translation**
2. 🗣️ **Conversational / Colloquial Variant** (how native speakers actually say it)
3. 📝 **Pronunciation / Romanized Script** (if non-Latin script like Hindi/Devanagari, Japanese, Russian, Arabic)
4. 💡 **Cultural Notes / Idiom Breakdown** (if applicable)`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: text,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("AI Translate Error:", error);
    res.status(500).json({ error: error.message || "Failed to translate." });
  }
});

// 8. AI Study Notes & Quiz Generator (Structured JSON response)
app.post("/api/ai/study-quiz", async (req, res) => {
  try {
    const { topicOrText, count = 5, difficulty = "Medium" } = req.body;
    if (!topicOrText) {
      return res.status(400).json({ error: "Topic or text is required." });
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Generate ${count} interactive quiz questions and study flashcards based on this topic or text:
Topic / Study Material:
"${topicOrText}"

Difficulty: ${difficulty}`,
      config: {
        systemInstruction: "You are an interactive AI educator. Generate high quality multiple choice quiz questions with explanations and flashcards.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topicTitle: { type: Type.STRING },
            summary: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ["id", "question", "options", "correctIndex", "explanation"],
              },
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                },
                required: ["front", "back"],
              },
            },
          },
          required: ["topicTitle", "summary", "questions", "flashcards"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("AI Study Quiz Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate quiz." });
  }
});

// Vite middleware integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Studio Multi-Tool Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
