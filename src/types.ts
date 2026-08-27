export type ToolId =
  | "writer"
  | "vision"
  | "code"
  | "chat"
  | "summarizer"
  | "prompt_engineer"
  | "translator"
  | "study_quiz";

export interface AIToolMeta {
  id: ToolId;
  name: string;
  nameHindi: string;
  category: "Writing" | "Vision" | "Development" | "Assistant" | "Productivity" | "Learning";
  description: string;
  descriptionHindi: string;
  badge?: string;
  icon: string;
  gradient: string;
  popular?: boolean;
}

export interface HistoryEntry {
  id: string;
  toolId: ToolId;
  toolName: string;
  prompt: string;
  result: string;
  timestamp: number;
  favorite?: boolean;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizData {
  topicTitle: string;
  summary: string;
  questions: QuizQuestion[];
  flashcards: Flashcard[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: number;
}
