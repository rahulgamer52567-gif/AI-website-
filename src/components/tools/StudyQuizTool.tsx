import React, { useState } from "react";
import { GraduationCap, CheckCircle2, XCircle, RefreshCcw, Layers, HelpCircle, Award, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import { QuizData } from "../../types";
import { saveHistoryItem } from "../../utils/storage";

interface StudyQuizToolProps {
  onSaved?: () => void;
  initialPrompt?: string;
}

export const StudyQuizTool: React.FC<StudyQuizToolProps> = ({ onSaved, initialPrompt = "" }) => {
  const [topic, setTopic] = useState(initialPrompt);
  const [questionCount, setQuestionCount] = useState(5);
  const [difficulty, setDifficulty] = useState("Medium");
  const [loading, setLoading] = useState(false);
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [activeTab, setActiveTab] = useState<"quiz" | "flashcards" | "summary">("quiz");
  const [activeFlashcardIndex, setActiveFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialPrompt && initialPrompt !== topic) {
      setTopic(initialPrompt);
    }
  }, [initialPrompt]);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError(null);
    setSelectedAnswers({});
    setShowResults(false);
    setActiveFlashcardIndex(0);
    setIsFlipped(false);

    try {
      const res = await fetch("/api/ai/study-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicOrText: topic,
          count: questionCount,
          difficulty,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate study kit.");
      }

      setQuizData(data);
      saveHistoryItem(
        "study_quiz",
        `AI Quiz: ${data.topicTitle || topic.slice(0, 50)}`,
        topic,
        `Topic: ${data.topicTitle}\n\nSummary:\n${data.summary}\n\nTotal Questions: ${data.questions?.length || 0}`
      );
      if (onSaved) onSaved();
    } catch (err: any) {
      setError(err.message || "Failed to generate study quiz.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    if (showResults) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const calculateScore = () => {
    if (!quizData) return 0;
    let correct = 0;
    quizData.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    });
    return correct;
  };

  const handleFinishQuiz = () => {
    setShowResults(true);
    const score = calculateScore();
    if (quizData && score >= Math.ceil(quizData.questions.length * 0.7)) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setShowResults(false);
  };

  return (
    <div id="study-quiz-tool-container" className="space-y-6">
      {/* Input Configuration Card */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="study-topic-input" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Topic, Subject, or Study Notes
              </label>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                {topic && (
                  <button
                    type="button"
                    onClick={() => setTopic("")}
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
                      if (t) setTopic(t);
                    } catch (e) {}
                  }}
                  className="text-amber-400/80 hover:text-amber-300 transition-colors"
                >
                  Paste
                </button>
              </div>
            </div>
            <textarea
              id="study-topic-input"
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
              placeholder="E.g. Photosynthesis in plants, Indian Constitution Fundamental Rights, Cloud Computing Architectures..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all resize-none shadow-inner"
            />
            {/* Quick Starters */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 text-xs text-slate-400">
              <span className="text-slate-500 whitespace-nowrap">Try:</span>
              <button
                type="button"
                onClick={() => setTopic("Photosynthesis, Light Reactions, and Calvin Cycle in Biology")}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
              >
                Photosynthesis (Biology)
              </button>
              <button
                type="button"
                onClick={() => setTopic("Git branch management, merge vs rebase, and conflict resolution")}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
              >
                Git Version Control
              </button>
              <button
                type="button"
                onClick={() => setTopic("Key Principles of Macroeconomics: Inflation, GDP, and Monetary Policy")}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-colors"
              >
                Macroeconomics
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="quiz-count-select" className="block text-[11px] font-medium text-slate-400 mb-1">
                  Questions
                </label>
                <select
                  id="quiz-count-select"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value={3}>3 Questions</option>
                  <option value={5}>5 Questions</option>
                  <option value={8}>8 Questions</option>
                </select>
              </div>

              <div>
                <label htmlFor="quiz-diff-select" className="block text-[11px] font-medium text-slate-400 mb-1">
                  Difficulty
                </label>
                <select
                  id="quiz-diff-select"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="Easy">Easy / Beginner</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard / Advanced</option>
                </select>
              </div>
            </div>

            <button
              id="btn-generate-quiz"
              onClick={handleGenerate}
              disabled={loading || !topic.trim()}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-slate-950 font-semibold text-sm shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>{loading ? "Generating Study Kit..." : "Generate Quiz & Flashcards"}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Output Section */}
      {quizData && (
        <div id="quiz-results-wrapper" className="bg-slate-900/80 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
          {/* Sub Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-amber-400" />
                <span>{quizData.topicTitle}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                AI Generated Adaptive Learning Module
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                id="tab-quiz"
                onClick={() => setActiveTab("quiz")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === "quiz"
                    ? "bg-amber-500 text-slate-950 font-semibold shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Interactive Quiz ({quizData.questions.length})</span>
              </button>

              <button
                type="button"
                id="tab-flashcards"
                onClick={() => setActiveTab("flashcards")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === "flashcards"
                    ? "bg-amber-500 text-slate-950 font-semibold shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Flashcards ({quizData.flashcards.length})</span>
              </button>

              <button
                type="button"
                id="tab-summary"
                onClick={() => setActiveTab("summary")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === "summary"
                    ? "bg-amber-500 text-slate-950 font-semibold shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <span>Study Summary</span>
              </button>
            </div>
          </div>

          {/* TAB 1: INTERACTIVE QUIZ */}
          {activeTab === "quiz" && (
            <div className="space-y-6">
              {showResults && (
                <div className="bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-amber-500/10 border border-amber-500/30 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-100">
                        Quiz Completed! You scored {calculateScore()} / {quizData.questions.length}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {calculateScore() === quizData.questions.length
                          ? "🌟 Perfect Score! Outstanding mastery of the topic."
                          : calculateScore() >= quizData.questions.length / 2
                          ? "👍 Great job! Review the explanations below to perfect your understanding."
                          : "📚 Keep practicing! Read through the detailed notes below."}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCcw className="w-3.5 h-3.5" />
                    <span>Retake Quiz</span>
                  </button>
                </div>
              )}

              <div className="space-y-5">
                {quizData.questions.map((q, qIndex) => {
                  const userSelection = selectedAnswers[q.id];
                  const isAnswered = userSelection !== undefined;

                  return (
                    <div
                      key={q.id}
                      className="bg-slate-950/60 rounded-xl border border-slate-800/80 p-5 space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                          {qIndex + 1}
                        </span>
                        <p className="text-sm font-medium text-slate-100">{q.question}</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 pl-9">
                        {q.options.map((option, optIdx) => {
                          const isSelected = userSelection === optIdx;
                          const isCorrect = q.correctIndex === optIdx;

                          let btnStyle =
                            "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700";

                          if (showResults) {
                            if (isCorrect) {
                              btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-200 font-medium";
                            } else if (isSelected && !isCorrect) {
                              btnStyle = "bg-rose-500/20 border-rose-500 text-rose-300";
                            }
                          } else if (isSelected) {
                            btnStyle = "bg-amber-500/20 border-amber-500 text-amber-200 font-medium";
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => handleSelectOption(q.id, optIdx)}
                              className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                            >
                              <span>{option}</span>
                              {showResults && isCorrect && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              )}
                              {showResults && isSelected && !isCorrect && (
                                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {showResults && (
                        <div className="mt-3 p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs text-slate-300 ml-9">
                          <span className="font-semibold text-amber-400">Explanation: </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!showResults && (
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    id="btn-submit-quiz"
                    onClick={handleFinishQuiz}
                    disabled={Object.keys(selectedAnswers).length === 0}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-semibold text-sm shadow-md disabled:opacity-40 transition-all cursor-pointer"
                  >
                    Submit Quiz & See Score
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: INTERACTIVE FLASHCARDS */}
          {activeTab === "flashcards" && (
            <div className="flex flex-col items-center justify-center py-6 space-y-6">
              {quizData.flashcards.length > 0 ? (
                <>
                  {/* Card View */}
                  <div
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="w-full max-w-lg h-64 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700 p-8 flex flex-col items-center justify-center text-center cursor-pointer shadow-2xl transition-all transform hover:scale-[1.01] relative select-none"
                  >
                    <span className="absolute top-4 left-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                      Card {activeFlashcardIndex + 1} of {quizData.flashcards.length}
                    </span>
                    <span className="absolute top-4 right-4 text-[10px] font-medium text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                      {isFlipped ? "Answer / Back" : "Question / Front (Click to flip)"}
                    </span>

                    <p className="text-lg sm:text-xl font-semibold text-slate-100 px-4 leading-relaxed">
                      {isFlipped
                        ? quizData.flashcards[activeFlashcardIndex].back
                        : quizData.flashcards[activeFlashcardIndex].front}
                    </p>

                    <span className="absolute bottom-4 text-xs text-slate-500 flex items-center gap-1">
                      <RefreshCcw className="w-3 h-3" /> Click card to flip
                    </span>
                  </div>

                  {/* Navigation Controls */}
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setIsFlipped(false);
                        setActiveFlashcardIndex((prev) => Math.max(0, prev - 1));
                      }}
                      disabled={activeFlashcardIndex === 0}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 disabled:opacity-40"
                    >
                      ← Previous Card
                    </button>

                    <span className="text-xs text-slate-400">
                      {activeFlashcardIndex + 1} / {quizData.flashcards.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setIsFlipped(false);
                        setActiveFlashcardIndex((prev) =>
                          Math.min(quizData.flashcards.length - 1, prev + 1)
                        );
                      }}
                      disabled={activeFlashcardIndex === quizData.flashcards.length - 1}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 disabled:opacity-40"
                    >
                      Next Card →
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-400">No flashcards available for this topic.</p>
              )}
            </div>
          )}

          {/* TAB 3: STUDY SUMMARY */}
          {activeTab === "summary" && (
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 text-slate-300 text-sm leading-relaxed whitespace-pre-line">
              {quizData.summary}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
