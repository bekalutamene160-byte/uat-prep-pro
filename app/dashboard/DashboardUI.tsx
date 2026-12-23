"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  LayoutDashboard, LogOut, Layers, 
  CheckCircle2, Flame, ClipboardList, ChevronRight, 
  Sparkles, AlertCircle, HelpCircle, Activity, Target, Rocket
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

export interface PerformanceRecommendation {
  subjectName: string;
  track: "AASTU" | "AAU";
  status: "critical" | "warning" | "stable" | "unstarted";
  message: string;
}

interface DashboardUIProps {
  user: { name: string };
  metrics: MetricData;
  aastuSubjects: SubjectData[];
  aauSubjects: SubjectData[];
  recommendations?: PerformanceRecommendation[];
}

export default function DashboardUI({
  user,
  metrics,
  aastuSubjects = [],
  aauSubjects = [],
  recommendations = []
}: DashboardUIProps) {
  const [activeTab, setActiveTab] = useState<"aastu" | "aau">("aastu");

  const selectedSubjects = activeTab === "aastu" ? aastuSubjects : aauSubjects;

  // Compute dynamic track averages on the fly based on database records
  const subjectsWithData = selectedSubjects.filter(s => s.totalQuestions > 0);
  const trackAverageCalculated = subjectsWithData.length > 0
    ? Math.round(subjectsWithData.reduce((acc, curr) => acc + curr.score, 0) / subjectsWithData.length)
    : 0;

  // Real-time contextual filtering for the automated diagnostic engine
  const activeRecommendations = recommendations.filter(
    (rec: PerformanceRecommendation) => rec.track.toLowerCase() === activeTab.toLowerCase()
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Navigation Top Dashboard Header */}
      <nav className="bg-white/80 backdrop-blur-xl border-b border-slate-200/80 px-6 py-4 flex justify-between items-center sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-500 p-2 rounded-xl text-white shadow-md shadow-blue-200">
            <LayoutDashboard className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-sm text-slate-900 tracking-tight leading-none">UAT Prep Pro</span>
            <span className="text-[10px] text-slate-400 font-bold mt-1 tracking-wider uppercase">Your Prep Command Center</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/60 shadow-inner">
             {user.name}
          </div>
          <Link href="/api/auth/signout" className="text-slate-400 hover:text-rose-600 transition-all p-2 rounded-xl hover:bg-rose-50 border border-transparent hover:border-rose-100">
            <LogOut className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      {/* Main Framework Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Workspace Welcoming Jumbotron Card */}
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-6 sm:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
          <div className="space-y-3 max-w-xl z-10">
            <span className="text-[10px] uppercase font-black text-blue-600 tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100 inline-block">
              Ready to conquer the UAT?
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Welcome back, {user.name} 👋
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">
              Every question you master brings you one step closer to 6-Kilo or Adama. You&apos;re currently viewing your progress for the{" "}
              <span className="text-blue-600 font-extrabold px-1.5 py-0.5 rounded-md bg-blue-50 border border-blue-100">{activeTab.toUpperCase()} Track</span>. Keep the momentum going!
            </p>
          </div>

          <Link 
            href={`/exams?track=${activeTab}`} 
            className="bg-slate-950 hover:bg-slate-800 text-white font-black text-sm px-6 py-4 rounded-2xl flex items-center gap-2.5 shadow-lg shadow-slate-950/10 transition-all group shrink-0 hover:scale-[1.02]"
          >
            Jump Back into Practice
            <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-blue-50/50 to-transparent pointer-events-none" />
        </div>

        {/* Global KPI Metric Summary Ribbon Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Overall Accuracy</span>
              <Target className="h-4 w-4 text-indigo-500" />
            </div>
            <div className="space-y-0.5">
              <span className="text-3xl font-black text-slate-900">{metrics.overallScore}%</span>
              <span className="text-[10px] text-slate-400 block font-bold">Your current average</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Study Streak</span>
              <Flame className="h-4 w-4 text-amber-500 animate-pulse" />
            </div>
            <div className="space-y-0.5">
              <span className="text-3xl font-black text-slate-900">{metrics.studyStreak} <span className="text-xs text-slate-400 font-bold">Days</span></span>
              <span className="text-[10px] text-emerald-600 block font-bold">Consistency is key!</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Mastered</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="space-y-0.5">
              <span className="text-3xl font-black text-slate-900">{metrics.questionsMastered}</span>
              <span className="text-[10px] text-slate-400 block font-bold">Problems solved right</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-3 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex justify-between items-center text-slate-400">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Answered</span>
              <ClipboardList className="h-4 w-4 text-purple-500" />
            </div>
            <div className="space-y-0.5">
              <span className="text-3xl font-black text-slate-900">{metrics.examsTaken}</span>
              <span className="text-[10px] text-slate-400 block font-bold">Questions attempted</span>
            </div>
          </div>
        </div>

        {/* Global Track Matrix Control Selector */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-slate-400" />
            <h3 className="text-sm font-black uppercase text-slate-500 tracking-wider">Your Prep Roadmap</h3>
          </div>
          
          <div className="bg-slate-200/60 p-1 rounded-2xl flex gap-1 border border-slate-200/40 w-full sm:w-auto shadow-inner">
            <button 
              onClick={() => setActiveTab("aastu")}
              className={`text-xs font-black px-4 py-2.5 rounded-xl transition-all flex-1 sm:flex-none ${activeTab === "aastu" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}
            >
              AASTU STEM Track ({aastuSubjects.length})
            </button>
            <button 
              onClick={() => setActiveTab("aau")}
              className={`text-xs font-black px-4 py-2.5 rounded-xl transition-all flex-1 sm:flex-none ${activeTab === "aau" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}
            >
              AAU Aptitude Track ({aauSubjects.length})
            </button>
          </div>
        </div>

        {/* Advanced Layout Grid Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Panel: Granular Mastery Metrics */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex justify-between items-center px-2">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Subject Breakdown</h4>
              <span className="text-xs font-bold text-slate-500">Your Average: <b className="text-slate-900 font-black">{trackAverageCalculated}%</b></span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {selectedSubjects.map((subject) => (
                <div 
                  key={subject.id} 
                  className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4 hover:border-blue-300 hover:shadow-md transition-all duration-200 group"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-black text-base text-slate-900 group-hover:text-blue-600 transition-colors">{subject.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-bold text-slate-400">
                          {subject.correctAnswers} / {subject.totalQuestions} Questions Answered
                        </span>
                        {subject.totalQuestions > 0 && (
                          <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold">
                            Resume at Q#{subject.totalQuestions + 1}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`text-xs font-black px-2.5 py-1 rounded-xl border tracking-tight ${
                      subject.score >= 75 ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                      subject.score > 0 ? "bg-blue-50 text-blue-700 border-blue-100" :
                      "bg-slate-50 text-slate-400 border-slate-200/60"
                    }`}>
                      {subject.score}%
                    </span>
                  </div>

                  {/* High-Fidelity Custom Progress Track */}
                  <div className="relative pt-1">
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/40 p-0.5 shadow-inner">
                      <div 
                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                          subject.score >= 75 
                            ? "bg-gradient-to-r from-emerald-400 to-emerald-500 shadow-sm shadow-emerald-200" 
                            : "bg-gradient-to-r from-blue-500 to-indigo-600 shadow-sm shadow-blue-200"
                        }`}
                        style={{ width: `${subject.score || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel: Automated Live Diagnostics Console */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2 px-2">
              <Activity className="h-3.5 w-3.5 text-blue-600" />
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Smart Insights & Next Steps</h4>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-black text-slate-900 tracking-tight">Personalized for You</span>
              </div>

              {activeRecommendations.length === 0 ? (
                <div className="text-center py-8 px-4 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto border border-slate-100">
                    <HelpCircle className="h-6 w-6 text-slate-300" />
                  </div>
                  <p className="text-sm text-slate-600 font-bold">Let&apos;s start your journey!</p>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">Take a few practice questions in this track, and we&apos;ll give you personalized tips on where to focus next.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
                  {activeRecommendations.map((rec: PerformanceRecommendation, idx: number) => (
                    <div 
                      key={idx} 
                      className={`p-4 rounded-2xl border text-xs leading-relaxed font-medium transition-all flex items-start gap-3 ${
                        rec.status === "critical" ? "bg-rose-50/60 border-rose-100 text-rose-950" :
                        rec.status === "warning" ? "bg-amber-50/60 border-amber-100 text-amber-950" :
                        rec.status === "stable" ? "bg-emerald-50/60 border-emerald-100 text-emerald-950" :
                        "bg-slate-50 border-slate-200 text-slate-700"
                      }`}
                    >
                      <AlertCircle className={`h-4 w-4 shrink-0 mt-0.5 ${
                        rec.status === "critical" ? "text-rose-600" :
                        rec.status === "warning" ? "text-amber-600" :
                        rec.status === "stable" ? "text-emerald-600" :
                        "text-slate-400"
                      }`} />
                      <div className="space-y-1">
                        <span className="font-black text-[11px] block tracking-wide uppercase">
                          {rec.subjectName} &bull; {rec.status === "critical" ? "Needs Focus" : rec.status === "warning" ? "Room to Grow" : "Looking Strong"}
                        </span>
                        <p className="text-slate-600 text-[12px] font-medium leading-normal">{rec.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Lower Optimization Banner Area */}
        <div className="bg-gradient-to-br from-slate-950 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border border-slate-900 shadow-xl relative overflow-hidden group">
          <div className="space-y-2 z-10">
            <span className="text-[9px] bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full px-2.5 py-0.5 font-black uppercase inline-flex items-center gap-1 tracking-wider">
              <Rocket className="h-3 w-3 text-blue-300" /> Keep the Momentum
            </span>
            <p className="text-sm sm:text-base text-slate-200 max-w-lg font-medium leading-relaxed">
              Every problem you solve sharpens your mind for exam day. Don&apos;t stop now—jump back in and secure your spot at AAU or AASTU.
            </p>
          </div>
          <Link 
            href={`/exams?track=${activeTab}`} 
            className="bg-white hover:bg-slate-100 text-slate-950 text-sm font-black px-6 py-3.5 rounded-xl shrink-0 transition-all shadow-md group-hover:scale-[1.02] z-10 flex items-center gap-2"
          >
            Continue Practicing
            <ChevronRight className="h-4 w-4" />
          </Link>
          <div className="absolute right-0 bottom-0 w-80 h-full bg-gradient-to-l from-indigo-600/20 to-transparent pointer-events-none" />
        </div>

      </main>
    </div>
  );
}