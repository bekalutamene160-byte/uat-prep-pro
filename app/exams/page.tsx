"use client";

import { useState, useEffect, useCallback, useMemo, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getExamQuestions } from "./actions";
import { 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Lock, 
  ChevronLeft, 
  ChevronRight,
  Flag, 
  Grid as GridIcon, 
  X,
  Loader2,
  Award,
  TrendingUp,
  Sliders,
  HelpCircle,
  Layers,
  Home,
  BookOpen
} from "lucide-react";

interface Question {
  id: string | number;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  proTip: string;
  isPremium: boolean;
  questionNumber: number;
  passage?: string;      
  passageTitle?: string; 
  q_type?: string;       
}

interface ExamMeta {
  target: string;
  totalCount: number;
  freeLimit: number;
  title: string;
}

const GET_EXAM_META = (slug: string): ExamMeta => {
  const lower = (slug || "").toLowerCase();
  if (lower.includes("aastu") || lower.includes("astu")) {
    return {
      target: "AASTU",
      totalCount: 374,
      freeLimit: 50,
      title: "AASTU / ASTU Entrance Examination",
    };
  }
  return {
    target: "AAU",
    totalCount: 461,
    freeLimit: 50,
    title: "AAU UAT University Admission Test",
  };
};

function AdvancedExamEngineCore() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const examId = 
    (params.examId as string) || 
    searchParams.get("track") || 
    searchParams.get("exam") || 
    "";

  const meta = useMemo(() => GET_EXAM_META(examId), [examId]);

  // Core Functional States
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Track if the user has unlocked the premium tier
  const [isUnlocked, setIsUnlocked] = useState(false);

  // Advanced Telemetry States
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<number, boolean>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<number, boolean>>({});
  const [confidenceGuesses, setConfidenceGuesses] = useState<Record<number, boolean>>({});

  // UI / Navigation Controls
  const [isGridOpen, setIsGridOpen] = useState(false);
  const [jumpInputValue, setJumpInputValue] = useState("");
  const [gridFilter, setGridFilter] = useState<"ALL" | "ANSWERED" | "UNANSWERED" | "FLAGGED">("ALL");

  // Telemetry Timers
  const [totalTime, setTotalTime] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isExamFinished, setIsExamFinished] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "saving" | "success" | "error">("idle");

  // Fetch Questions and Check User Premium Authorization
  const fetchExamQuestions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getExamQuestions(meta.target);

      if (response.error) throw new Error(response.error);
      if (!response.questions || response.questions.length === 0) {
        throw new Error(`No testing items retrieved for structural target: ${meta.target}`);
      }

      setQuestions(response.questions);
      
      if (response.isUnlocked || response.hasPremium) {
        setIsUnlocked(true);
      }
      
      setIsTimerRunning(true);
    } catch (err: unknown) {
      console.error("Critical Engine Exception:", err);
      setError(err instanceof Error ? err.message : "Failed to compile the interactive testing suite.");
    } finally {
      setLoading(false);
    }
  }, [meta.target]);

  useEffect(() => {
    fetchExamQuestions();
  }, [fetchExamQuestions]);

  // Native Global Clock Loop
  useEffect(() => {
    let clockTicker: NodeJS.Timeout | null = null;
    if (isTimerRunning && !isExamFinished && !loading) {
      clockTicker = setInterval(() => {
        setTotalTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (clockTicker) clearInterval(clockTicker);
    };
  }, [isTimerRunning, isExamFinished, loading]);

  const currentQ = questions[currentIndex] || null;
  const isCurrentSubmitted = !!submittedQuestions[currentIndex];
  const selectedOption = userAnswers[currentIndex];
  const isFlagged = !!flaggedQuestions[currentIndex];
  const isGuess = !!confidenceGuesses[currentIndex];

  // Freeze clock during locked phases or completed question reviews
  useEffect(() => {
    if (!currentQ || (!isUnlocked && (currentQ.isPremium || currentIndex >= meta.freeLimit)) || isCurrentSubmitted || isExamFinished) {
      setIsTimerRunning(false);
    } else {
      setIsTimerRunning(true);
    }
  }, [currentIndex, isCurrentSubmitted, currentQ, isExamFinished, isUnlocked, meta.freeLimit]);

  // Handle Response Selection
  const handleSelectOption = useCallback((optionIdx: number) => {
    if (isCurrentSubmitted) return;
    if (!isUnlocked && (currentQ?.isPremium || currentIndex >= meta.freeLimit)) return;
    
    setUserAnswers((prev) => ({ ...prev, [currentIndex]: optionIdx }));
  }, [currentIndex, isCurrentSubmitted, currentQ, meta.freeLimit, isUnlocked]);

  // Sync Telemetry Pipeline to Next.js App Route
  const syncProgressToDashboard = useCallback(async (updatedAnswers: Record<number, number>) => {
    if (!currentQ) return;
    setSyncStatus("saving");

    const targetSubject = currentQ.subject ? currentQ.subject.toLowerCase().trim() : "general";
    const trackParam = meta.target.toLowerCase();

    let subjectCorrect = 0;
    let subjectTotal = 0;

    questions.forEach((q, idx) => {
      if (q.subject && q.subject.toLowerCase().trim() === targetSubject) {
        if (updatedAnswers[idx] !== undefined) {
          subjectTotal++;
          if (updatedAnswers[idx] === q.correctIndex) {
            subjectCorrect++;
          }
        }
      }
    });

    try {
      const response = await fetch("/dashboard/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track: trackParam,
          subjectId: targetSubject,
          correctAnswers: subjectCorrect,
          totalQuestions: subjectTotal,
        }),
      });

      if (response.ok) {
        setSyncStatus("success");
      } else {
        setSyncStatus("error");
      }
    } catch (err) {
      setSyncStatus("error");
      console.error("Telemetry link exception dropped:", err);
    }
  }, [currentQ, questions, meta.target]);

  // Verify and Commit Response State
  const handleSubmitAnswer = useCallback(async () => {
    if (selectedOption === undefined || isCurrentSubmitted) return;
    
    setSubmittedQuestions((prev) => ({ ...prev, [currentIndex]: true }));
    setIsTimerRunning(false);

    const freshAnswers = { ...userAnswers, [currentIndex]: selectedOption };
    await syncProgressToDashboard(freshAnswers);
  }, [currentIndex, selectedOption, isCurrentSubmitted, userAnswers, syncProgressToDashboard]);

  // Navigation Controllers
  const jumpToQuestion = useCallback((targetIndex: number) => {
    if (targetIndex >= 0 && targetIndex < questions.length) {
      setCurrentIndex(targetIndex);
      setIsGridOpen(false);
    }
  }, [questions.length]);

  const handleDirectJumpSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpInputValue.trim(), 10);
    if (!isNaN(num) && num >= 1 && num <= questions.length) {
      jumpToQuestion(num - 1);
      setJumpInputValue("");
    }
  }, [jumpInputValue, questions.length, jumpToQuestion]);

  const toggleFlag = useCallback(() => {
    setFlaggedQuestions((prev) => ({ ...prev, [currentIndex]: !prev[currentIndex] }));
  }, [currentIndex]);

  const toggleConfidence = useCallback(() => {
    if (isCurrentSubmitted) return;
    setConfidenceGuesses((prev) => ({ ...prev, [currentIndex]: !prev[currentIndex] }));
  }, [currentIndex, isCurrentSubmitted]);

  // Native Keyboard Shortcuts Integration
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        return;
      }

      const key = e.key.toLowerCase();
      
      if (key === "a" || key === "1") handleSelectOption(0);
      else if (key === "b" || key === "2") handleSelectOption(1);
      else if (key === "c" || key === "3") handleSelectOption(2);
      else if (key === "d" || key === "4") handleSelectOption(3);
      else if (e.key === "Enter") {
        e.preventDefault();
        if (!isCurrentSubmitted && selectedOption !== undefined) {
          handleSubmitAnswer();
        } else if (isCurrentSubmitted && currentIndex < questions.length - 1) {
          setCurrentIndex((prev) => prev + 1);
        }
      } 
      else if (key === "f") toggleFlag();
      else if (key === "g") toggleConfidence();
      else if (e.key === "ArrowLeft") setCurrentIndex((prev) => Math.max(0, prev - 1));
      else if (e.key === "ArrowRight") setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSelectOption, handleSubmitAnswer, isCurrentSubmitted, selectedOption, currentIndex, questions.length, toggleFlag, toggleConfidence]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const filteredGridQuestions = useMemo(() => {
    return questions.filter((q, idx) => {
      if (gridFilter === "ANSWERED") return userAnswers[idx] !== undefined;
      if (gridFilter === "UNANSWERED") return userAnswers[idx] === undefined;
      if (gridFilter === "FLAGGED") return flaggedQuestions[idx];
      return true;
    });
  }, [questions, gridFilter, flaggedQuestions, userAnswers]);

  // Compute Score Metrics for the 50 Trial Questions
  const freeTierScoreMetrics = useMemo(() => {
    let correct = 0;
    let attempted = 0;
    const boundary = Math.min(questions.length, meta.freeLimit);
    for (let i = 0; i < boundary; i++) {
      if (userAnswers[i] !== undefined) {
        attempted++;
        if (userAnswers[i] === questions[i].correctIndex) {
          correct++;
        }
      }
    }
    return {
      score: correct,
      attempted,
      accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0
    };
  }, [questions, userAnswers, meta.freeLimit]);

  if (loading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-950 text-white">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div className="absolute h-full w-full animate-ping rounded-full bg-blue-500/20 opacity-40"></div>
          <div className="h-12 w-12 animate-spin rounded-2xl border-4 border-blue-500 border-t-transparent shadow-xl"></div>
        </div>
        <p className="mt-6 text-xs font-black tracking-widest uppercase text-slate-400 animate-pulse">
          Compiling Simulator Pipeline...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 p-6">
        <div className="max-w-md w-full rounded-[2rem] bg-slate-900 p-8 text-center border border-slate-800 shadow-2xl">
          <div className="h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-4">
            <X className="h-6 w-6 text-rose-400" />
          </div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">System Exception</h2>
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">{error}</p>
          <button
            onClick={() => router.push("/exams")}
            className="mt-6 w-full rounded-xl bg-slate-800 py-3.5 font-bold text-sm text-white hover:bg-slate-700 border border-slate-700 transition-all"
          >
            Return to Core Catalog
          </button>
        </div>
      </div>
    );
  }

  const isFreeTierExceeded = !isUnlocked && (currentIndex >= meta.freeLimit || currentQ?.isPremium === true);

  if ((isFreeTierExceeded && !isUnlocked) || isExamFinished) {
    return (
      <div className="min-h-screen bg-slate-950 py-16 px-4 text-white sm:px-6 flex items-center justify-center transition-all duration-300">
        <div className="mx-auto max-w-2xl w-full rounded-[2.5rem] bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 p-8 sm:p-10 shadow-2xl border border-slate-800/80 backdrop-blur-xl relative overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="text-center relative z-10">
            <div className="h-16 w-16 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-blue-500/20 mb-6">
              <Award className="h-8 w-8 text-white" />
            </div>
            
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-4 py-1.5 text-[11px] font-black uppercase tracking-widest text-blue-400 border border-blue-500/20">
              Diagnostic Milestone Reached
            </span>
            
            <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl leading-tight">
              Foundations Evaluated. <br/>Now, Orbit the Competition.
            </h1>
            <p className="mt-3 text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
              You have completed the structural trial segment for the <span className="text-white font-semibold">{meta.title}</span>. Let's look at your core parameters:
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 text-center backdrop-blur-sm">
              <span className="text-[10px] font-black tracking-wider uppercase text-slate-500 block">Trial Base Score</span>
              <p className="mt-2 text-4xl font-black text-white tracking-tight">
                {freeTierScoreMetrics.score} <span className="text-lg text-slate-600 font-bold">/ {meta.freeLimit}</span>
              </p>
              <div className="mt-2 flex items-center justify-center gap-1 text-xs text-emerald-400 font-bold">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>{freeTierScoreMetrics.accuracy}% Target Convergence</span>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 text-center backdrop-blur-sm">
              <span className="text-[10px] font-black tracking-wider uppercase text-slate-500 block">Time Metrics Committed</span>
              <p className="mt-2 text-4xl font-black text-indigo-400 tracking-tight">
                {formatTime(totalTime)}
              </p>
              <span className="mt-2 block text-xs text-slate-500 font-semibold">Active Assessment Processing Time</span>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-slate-950/60 border border-slate-800/60 text-center relative z-10">
            <p className="text-xs text-slate-400 leading-relaxed">
              💡 <span className="text-slate-200 font-semibold">Competitive Reality Check:</span> High-stakes admission testing rewards strategic pacing as much as content knowledge. The remaining <span className="text-blue-400 font-bold">{meta.totalCount - meta.freeLimit} high-yield problems</span> contain advanced questions, exact mock formulas, and structural variations missing from generic guides.
            </p>
          </div>

          <div className="mt-8 space-y-3 relative z-10">
            <Link
              href={`/checkout?plan=${meta.target.toLowerCase()}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-4 font-black text-white shadow-xl shadow-blue-600/20 hover:from-blue-500 hover:to-indigo-500 transition-all text-sm group"
            >
              <span>Unlock Complete Premium Suite Package</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/dashboard"
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-slate-800 py-3.5 font-bold text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
              >
                <Sliders className="h-4 w-4 text-slate-400" />
                <span>Analyze Dashboard Analytics</span>
              </Link>
              
              <Link
                href="/exams"
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-slate-800 py-3.5 font-bold text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-all"
              >
                <Home className="h-4 w-4 text-slate-400" />
                <span>Back to Hub Selection</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans antialiased selection:bg-blue-600 selection:text-white">
      <header className="sticky top-0 z-40 border-b border-slate-900 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <Link href="/exams" className="text-slate-500 hover:text-white transition-colors p-1.5 rounded-xl hover:bg-slate-900/60">
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-black uppercase tracking-widest text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                  {meta.target} Pipeline {isUnlocked && "• Premium Active"}
                </span>
                {syncStatus === "saving" && (
                  <span className="inline-flex items-center gap-1 text-[9px] text-slate-500 font-bold">
                    <Loader2 className="h-2.5 w-2.5 animate-spin text-blue-500" /> Streaming Telemetry...
                  </span>
                )}
                {syncStatus === "success" && (
                  <span className="text-[9px] text-emerald-400 font-bold animate-pulse">
                    ✓ States Synchronized
                  </span>
                )}
              </div>
              <h1 className="text-xs sm:text-sm font-black text-slate-200 truncate max-w-[160px] sm:max-w-xs mt-0.5">
                {meta.title}
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-2 rounded-xl border border-slate-800">
              <Clock className="h-3.5 w-3.5 text-blue-500" />
              <span className="font-mono font-bold text-xs text-blue-100">{formatTime(totalTime)}</span>
            </div>
            
            <button 
              onClick={() => setIsGridOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 p-2 rounded-xl text-slate-300 transition-all flex items-center gap-1.5 text-xs font-bold px-3"
            >
              <GridIcon className="h-4 w-4 text-slate-400" />
              <span className="hidden sm:inline">Index Matrix</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8">
        <div className="bg-slate-900/40 rounded-[2.5rem] border border-slate-800/70 p-6 sm:p-10 backdrop-blur-md relative shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-900 pb-5 mb-6">
            <div className="flex items-center gap-3">
              <span className="bg-gradient-to-r from-blue-900 to-slate-900 text-blue-400 px-3 py-1.5 rounded-xl text-[11px] font-black border border-blue-800/40 tracking-wider uppercase">
                {currentQ?.subject}
              </span>
              <span className="text-xs text-slate-500 font-bold">
                Question <span className="text-slate-300 font-black">{currentQ?.questionNumber}</span> of {questions.length}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={toggleConfidence}
                disabled={isCurrentSubmitted}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1.5 ${
                  isGuess 
                    ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' 
                    : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:text-slate-400 disabled:opacity-40'
                }`}
                title="Shortcut: G key"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{isGuess ? "Tagged as Guess" : "Mark Guess (G)"}</span>
              </button>

              <button 
                onClick={toggleFlag}
                className={`p-2 rounded-xl transition-all border ${
                  isFlagged 
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' 
                    : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:text-slate-300'
                }`}
                title="Shortcut: F key"
              >
                <Flag className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {/* Contextual Reading Comprehension Passage Container */}
            {currentQ?.passage && (
              <div className="bg-slate-950/70 border border-slate-800/80 rounded-[1.75rem] p-5 sm:p-6 mb-6 max-h-[320px] overflow-y-auto backdrop-blur-xl custom-scrollbar shadow-inner">
                <h3 className="text-xs font-black uppercase tracking-widest text-blue-400 mb-3 flex items-center gap-2 sticky top-0 bg-slate-950/10 py-0.5 backdrop-blur-sm">
                  <BookOpen className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
                  {currentQ.passageTitle || "Reading Comprehension Reference"}
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal whitespace-pre-wrap tracking-wide">
                  {currentQ.passage}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-base sm:text-lg font-bold text-white leading-relaxed tracking-tight">
                {currentQ?.question}
              </p>
            </div>

            <div className="space-y-3 pt-4">
              {currentQ?.options.map((option, idx) => {
                const letter = ["A", "B", "C", "D"][idx];
                const isSelected = selectedOption === idx;
                const isCorrect = currentQ.correctIndex === idx;

                let borderClass = "border-slate-800/80 bg-slate-900/20 hover:border-slate-700/80 hover:bg-slate-900/40";
                let badgeIndicator = "bg-slate-800 text-slate-400 border border-slate-700";

                if (isSelected) {
                  borderClass = "border-blue-500/80 bg-blue-950/20 shadow-lg shadow-blue-500/5";
                  badgeIndicator = "bg-blue-600 text-white border border-blue-500";
                }

                if (isCurrentSubmitted) {
                  if (isCorrect) {
                    borderClass = "border-emerald-500 bg-emerald-950/10 shadow-lg shadow-emerald-500/5";
                    badgeIndicator = "bg-emerald-500 text-white border border-emerald-400";
                  } else if (isSelected) {
                    borderClass = "border-rose-500/80 bg-rose-950/10";
                    badgeIndicator = "bg-rose-500 text-white border border-rose-400";
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(idx)}
                    disabled={isCurrentSubmitted}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center gap-4 transition-all duration-150 group relative ${borderClass}`}
                  >
                    <span className={`h-8 w-8 rounded-xl flex items-center justify-center text-xs font-black transition-all shadow-inner ${badgeIndicator}`}>
                      {letter}
                    </span>
                    <span className="font-semibold text-sm sm:text-base text-slate-200 tracking-tight transition-colors group-hover:text-white">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            {!isCurrentSubmitted && (
              <div className="hidden md:flex justify-center gap-6 pt-4 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                <span>⌨️ Keys [A, B, C, D] to select</span>
                <span>[Enter] to submit check</span>
                <span>[F] to toggle flag</span>
              </div>
            )}

            {isCurrentSubmitted && (
              <div className="mt-8 space-y-4 pt-6 border-t border-slate-900">
                <div className="bg-gradient-to-r from-slate-950/80 via-slate-900/60 to-slate-950/80 border border-slate-800/80 p-6 rounded-[1.75rem] shadow-xl relative overflow-hidden backdrop-blur-xl">
                  <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                    <Layers className="h-4 w-4" /> Deep Dive & Conceptual Logic
                  </h4>
                  <p className="mt-3 text-sm font-medium text-slate-300 luminal-relaxed tracking-wide font-sans">
                    {currentQ?.explanation}
                  </p>
                </div>

                {currentQ?.proTip && (
                  <div className="bg-gradient-to-r from-slate-950 via-indigo-950/20 to-slate-950 border border-indigo-900/30 p-6 rounded-[1.75rem] shadow-xl relative overflow-hidden backdrop-blur-xl">
                    <h4 className="text-xs font-black uppercase tracking-widest text-indigo-400 flex items-center gap-2">
                      <Sparkles className="h-4 w-4" /> Strategic Competitive Advantage
                    </h4>
                    <p className="mt-3 text-sm font-medium text-slate-300 leading-relaxed tracking-wide font-sans italic">
                      {currentQ?.proTip}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-8 gap-4">
          <button
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="px-5 py-3.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-2xl font-bold text-xs sm:text-sm transition-all disabled:opacity-30 disabled:hover:bg-slate-900 flex items-center gap-2"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>

          {!isCurrentSubmitted ? (
            <button
              onClick={handleSubmitAnswer}
              disabled={selectedOption === undefined || syncStatus === "saving"}
              className="px-6 sm:px-10 py-3.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-900 disabled:border-slate-800 text-white rounded-2xl font-black text-xs sm:text-sm tracking-wide transition-all disabled:opacity-40 border border-transparent shadow-lg shadow-blue-600/10"
            >
              Verify Response
            </button>
          ) : (
            <div className="h-10 shrink-0"></div>
          )}

          {currentIndex === questions.length - 1 ? (
            <button
              onClick={() => setIsExamFinished(true)}
              className="px-5 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-xs sm:text-sm tracking-wide transition-all shadow-lg shadow-emerald-500/10"
            >
              Finish Suite
            </button>
          ) : (
            <button
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              className="px-5 py-3.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-2xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2"
            >
              <span>Next</span> 
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </main>

      {isGridOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-[2.5rem] p-6 shadow-2xl relative flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Navigate Examination Set</h3>
                <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Click any operational square to jump contexts</p>
              </div>
              <button onClick={() => setIsGridOpen(false)} className="text-slate-500 hover:text-white p-2 hover:bg-slate-800 rounded-xl transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {(["ALL", "ANSWERED", "UNANSWERED", "FLAGGED"] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setGridFilter(filter)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-black tracking-wider transition-all border ${
                    gridFilter === filter 
                      ? 'bg-blue-600 border-blue-500 text-white' 
                      : 'bg-slate-950/80 border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <form onSubmit={handleDirectJumpSubmit} className="flex gap-2 mb-4">
              <input 
                type="text" 
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="Type question number directly (e.g., 42)..." 
                value={jumpInputValue}
                onChange={(e) => setJumpInputValue(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-xs sm:text-sm rounded-xl px-4 py-2.5 w-full font-bold focus:outline-none focus:border-blue-600 text-white placeholder:text-slate-600"
              />
              <button type="submit" className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shrink-0">
                Jump
              </button>
            </form>

            <div className="overflow-y-auto grid grid-cols-5 sm:grid-cols-8 gap-2 p-2 bg-slate-950/40 rounded-2xl border border-slate-800/60 max-h-[40vh]">
              {filteredGridQuestions.map((q) => {
                const idx = questions.findIndex(quest => quest.id === q.id);
                const isSelected = currentIndex === idx;
                const isAnswered = userAnswers[idx] !== undefined;
                const isFlaggedQ = flaggedQuestions[idx];

                let bgClass = "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700";
                
                if (isAnswered) {
                  bgClass = "bg-blue-950/40 border-blue-800/60 text-blue-400";
                }
                if (isFlaggedQ) {
                  bgClass = "bg-amber-950/40 border-amber-900/60 text-amber-500";
                }
                if (isSelected) {
                  bgClass = "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/20";
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => jumpToQuestion(idx)}
                    className={`h-11 w-11 rounded-xl font-bold text-xs border transition-all flex items-center justify-center relative ${bgClass}`}
                  >
                    {q.questionNumber}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExamPage() {
  return (
    <Suspense 
      fallback={
        <div className="flex h-screen flex-col items-center justify-center bg-slate-950 text-white">
          <div className="h-12 w-12 animate-spin rounded-2xl border-4 border-blue-500 border-t-transparent shadow-xl"></div>
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-400">Loading Exam Engine...</p>
        </div>
      }
    >
      <AdvancedExamEngineCore />
    </Suspense>
  );
}