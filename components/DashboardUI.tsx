"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { 
  Target, Zap, BookOpen, Trophy, 
  TrendingUp, Activity, MapPin, Clock, 
  Layers, ShieldCheck, Sparkles, ArrowUpRight, 
  BrainCircuit, CheckCircle2, ChevronRight,
  AlertTriangle, Award, Compass, RefreshCw, Check
} from "lucide-react";

export interface SubjectData {
  id: string;
  name: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
}

export interface MetricData {
  overallScore: number;
  studyStreak: number;
  questionsMastered: number;
  examsTaken: number;
}

export interface UniversityTarget {
  name: string;
  description: string;
  target: number;
  current: number;
}

export interface LeaderboardUser {
  rank: number;
  name: string;
  target: string;
  points: number;
  isUser?: boolean;
}

interface DashboardProps {
  user?: { name?: string };
  metrics?: Partial<MetricData>;
  aastuSubjects?: SubjectData[];
  aauSubjects?: SubjectData[];
}

export default function DashboardUI({
  user = { name: "Student" },
  metrics = {},
  aastuSubjects = [],
  aauSubjects = [],
}: DashboardProps) {
  const [activeTrack, setActiveTrack] = useState<"AASTU" | "AAU">("AASTU");
  const [syncStates, setSyncStates] = useState<Record<string, "idle" | "loading" | "success" | "error">>({});

  const safeMetrics: MetricData = {
    overallScore: metrics?.overallScore ?? 0,
    studyStreak: metrics?.studyStreak ?? 0,
    questionsMastered: metrics?.questionsMastered ?? 0,
    examsTaken: metrics?.examsTaken ?? 0,
  };

  const currentSubjects = activeTrack === "AASTU" ? aastuSubjects : aauSubjects;

  const trackAverage = useMemo(() => {
    const attempted = currentSubjects.filter((s) => s.totalQuestions > 0);
    if (attempted.length === 0) return 0;
    const total = attempted.reduce((acc, curr) => acc + curr.score, 0);
    return Math.round(total / attempted.length);
  }, [currentSubjects]);

  const { strongestSubject, weakestSubject } = useMemo(() => {
    const tested = currentSubjects.filter((s) => s.totalQuestions > 0);
    if (tested.length === 0) return { strongestSubject: null, weakestSubject: null };
    const sorted = [...tested].sort((a, b) => b.score - a.score);
    return {
      strongestSubject: sorted[0],
      weakestSubject: sorted.length > 1 ? sorted[sorted.length - 1] : null,
    };
  }, [currentSubjects]);

  const handleSyncProgress = async (subjectId: string, correct: number, total: number) => {
    if (total === 0) return;
    setSyncStates((prev) => ({ ...prev, [subjectId]: "loading" }));

    try {
      const response = await fetch("/dashboard/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track: activeTrack.toLowerCase(),
          subjectId,
          correctAnswers: correct,
          totalQuestions: total
        }),
      });

      if (!response.ok) throw new Error("Sync rejection");
      setSyncStates((prev) => ({ ...prev, [subjectId]: "success" }));
      setTimeout(() => setSyncStates((prev) => ({ ...prev, [subjectId]: "idle" })), 2500);
    } catch (err) {
      setSyncStates((prev) => ({ ...prev, [subjectId]: "error" }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans antialiased">
      <nav className="bg-white border-b border-slate-200 px-6 py-3.5 flex justify-between items-center sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="bg-blue-600 p-2.5 rounded-xl shadow-md"><BrainCircuit className="h-5 w-5 text-white" /></div>
          <div>
            <span className="font-black text-lg text-slate-900 block leading-none">UAT Prep Pro</span>
            <span className="text-[9px] uppercase tracking-wider font-extrabold block text-blue-600 mt-0.5">Performance Workspace</span>
          </div>
        </div>
        <span className="text-slate-700 font-extrabold text-xs bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">{user.name}</span>
      </nav>

      <main className="max-w-7xl mx-auto px-4 mt-8 space-y-8">
        <div className="bg-white p-6 sm:p-8 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-widest mb-3">Live Portal</div>
            <h1 className="text-2xl font-black text-slate-900">Academic Progress, {user.name}</h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">Reviewing stats for {activeTrack === "AASTU" ? "AASTU/ASTU STEM Tracks" : "AAU UAT Aptitude Tracks"}.</p>
          </div>
          <Link href={`/exams?track=${activeTrack.toLowerCase()}`} className="bg-slate-950 hover:bg-slate-800 text-white px-6 py-4 rounded-xl font-black text-sm shadow-xl flex items-center gap-2 transition-all">
            <BookOpen className="h-4 w-4" /> Start Mock Exams <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-black text-slate-400 block mb-2">Track Average</span>
            <h3 className="text-2xl font-black text-slate-900">{trackAverage}%</h3>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-black text-slate-400 block mb-2">Study Streak</span>
            <h3 className="text-2xl font-black text-slate-900">{safeMetrics.studyStreak} Days</h3>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-black text-slate-400 block mb-2">Correct Answers</span>
            <h3 className="text-2xl font-black text-slate-900">{safeMetrics.questionsMastered}</h3>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-black text-slate-400 block mb-2">Mocks Taken</span>
            <h3 className="text-2xl font-black text-slate-900">{safeMetrics.examsTaken}</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-100">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2"><Activity className="h-5 w-5 text-blue-600" /> Subject Breakdown Matrix</h2>
              <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200/60 shadow-inner">
                <button onClick={() => setActiveTrack("AASTU")} className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${activeTrack === "AASTU" ? 'bg-white shadow text-blue-600 border' : 'text-slate-500'}`}>AASTU STEM</button>
                <button onClick={() => setActiveTrack("AAU")} className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${activeTrack === "AAU" ? 'bg-white shadow text-blue-600 border' : 'text-slate-500'}`}>AAU UAT</button>
              </div>
            </div>

            <div className="space-y-6">
              {currentSubjects.map((subject) => {
                const rowSyncState = syncStates[subject.id] || "idle";
                return (
                  <div key={subject.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="w-full space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-extrabold text-sm text-slate-900">{subject.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-400">{subject.correctAnswers}/{subject.totalQuestions} Solved</span>
                          <span className="font-black text-slate-950 text-base">{subject.score}%</span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full transition-all duration-500" style={{ width: `${subject.totalQuestions > 0 ? subject.score : 0}%` }} />
                      </div>
                    </div>
                    <button
                      onClick={() => handleSyncProgress(subject.id, subject.correctAnswers, subject.totalQuestions)}
                      disabled={subject.totalQuestions === 0 || rowSyncState === "loading"}
                      className={`px-3 py-2 rounded-xl text-xs font-black border transition-all flex items-center justify-center gap-2 min-w-[110px] h-9 ${
                        rowSyncState === "loading" ? "bg-slate-100 text-slate-400 cursor-not-allowed" :
                        rowSyncState === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-700" :
                        "bg-white text-slate-600 hover:text-blue-600 hover:border-blue-500"
                      }`}
                    >
                      {rowSyncState === "loading" && <RefreshCw className="h-3 w-3 animate-spin text-blue-500" />}
                      {rowSyncState === "success" && <Check className="h-3 w-3 text-emerald-600" />}
                      <span>{rowSyncState === "loading" ? "Syncing..." : rowSyncState === "success" ? "Saved" : "Backup Cloud"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-950 rounded-[2rem] p-6 sm:p-8 text-white border border-slate-800 shadow-xl relative overflow-hidden h-fit">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black bg-blue-500/20 text-blue-300 uppercase mb-4">AI Study Assistant</span>
            {weakestSubject ? (
              <div className="space-y-4">
                <h3 className="text-xl font-black text-white">Focus Target: {weakestSubject.name}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">Your current mastery score for {weakestSubject.name} is sitting low at {weakestSubject.score}%. Launch specialized review sessions to raise your cumulative tracking performance.</p>
                <Link href={`/exams?track=${activeTrack.toLowerCase()}`} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xs py-3.5 rounded-xl flex justify-center items-center gap-2 shadow-lg transition-all">
                  Isolate Practice Sets
                </Link>
              </div>
            ) : (
              <p className="text-slate-400 text-xs">Complete an assessment to compile dynamic AI improvement strategies.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}