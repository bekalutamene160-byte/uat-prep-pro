"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Flame, RotateCcw, Sparkles, Target, Timer, TrendingUp } from "lucide-react";
import type { Access } from "@/lib/access";
import type { buildInsights } from "@/lib/insights.mjs";
import { Activity, Donut, Radar } from "./Charts";
import Report, { type StudyReport } from "./Report";

type Insights = ReturnType<typeof buildInsights>;
type Props = { insights: Insights; access: Access; aiOn: boolean; dailyGoal: number };

const card = "rounded-3xl border border-slate-800 bg-slate-900/60 p-6";
const tone: Record<string, string> = { strong: "bg-emerald-500", fair: "bg-blue-500", weak: "bg-rose-500", new: "bg-slate-600" };
const label: Record<string, string> = { strong: "Strength", fair: "Improving", weak: "Weakness", new: "Not enough data" };

export default function DashboardUI({ insights, access, aiOn, dailyGoal }: Props) {
  const [track, setTrack] = useState<"AAU" | "AASTU">(!access.hasAAU && access.hasAASTU ? "AASTU" : "AAU");
  const [advice, setAdvice] = useState<Record<string, { report?: StudyReport; error?: string }>>({});
  const [busy, setBusy] = useState(false);
  const stats = insights.tracks[track];
  const slug = track.toLowerCase();
  const unlocked = track === "AAU" ? access.hasAAU : access.hasAASTU;

  async function coach() {
    setBusy(true);
    try {
      const res = await fetch("/api/coach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ track }) });
      const data = await res.json().catch(() => ({}));
      setAdvice((all) => ({ ...all, [track]: res.ok ? { report: data.report } : { error: data.error || "The AI coach is unavailable." } }));
    } catch {
      setAdvice((all) => ({ ...all, [track]: { error: "Network problem. Try again." } }));
    }
    setBusy(false);
  }

  const kpis = [
    { name: "Accuracy", value: stats.accuracy === null ? "–" : `${stats.accuracy}%`, note: `${stats.correct} correct`, icon: Target },
    { name: "Questions answered", value: stats.answered, note: `of ${stats.total} in ${track}`, icon: TrendingUp },
    { name: "Study streak", value: insights.streak, note: insights.streak === 1 ? "day" : "days", icon: Flame },
    { name: "Today's goal", value: `${Math.min(insights.today, dailyGoal)}/${dailyGoal}`, note: insights.today >= dailyGoal ? "Goal reached" : "questions", icon: Sparkles },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Your dashboard</h1>
          <p className="text-sm text-slate-400">
            {unlocked ? `Full ${track} access` : access.paymentStatus === "pending" ? "Payment under review" : "Free plan: first 50 questions per track"}
            {!unlocked && access.paymentStatus !== "pending" && <Link href={`/checkout?plan=${slug}`} className="ml-2 font-bold text-purple-400 underline">Upgrade</Link>}
          </p>
        </div>
        <div className="flex gap-1 rounded-2xl bg-slate-900 p-1 border border-slate-800">
          {(["AAU", "AASTU"] as const).map((t) => (
            <button key={t} onClick={() => setTrack(t)} className={`px-5 py-2 rounded-xl text-xs font-black ${track === t ? "bg-purple-600 text-white" : "text-slate-400"}`}>{t}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.name} className={card}>
            <div className="flex justify-between text-slate-400"><span className="text-xs font-bold">{k.name}</span><k.icon className="h-4 w-4" /></div>
            <p className="mt-2 text-3xl font-black text-white">{k.value}</p>
            <p className="text-xs text-slate-500">{k.note}</p>
          </div>
        ))}
      </div>

      <section className="rounded-3xl border border-purple-500/40 bg-gradient-to-br from-purple-950/50 to-slate-900 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-black text-white"><Sparkles className="h-5 w-5 text-purple-400" /> AI study coach</h2>
            <p className="text-sm text-slate-400">Figures calculated from your answers, explained by AI, with a 7-day plan.</p>
          </div>
          <button onClick={coach} disabled={busy || !aiOn} className="shrink-0 rounded-2xl bg-purple-600 px-5 py-3 text-xs font-black text-white disabled:opacity-50">
            {!aiOn ? "AI not configured" : busy ? "Analysing..." : advice[track]?.report ? "Refresh report" : "Get my AI report"}
          </button>
        </div>
        {advice[track]?.error && <p role="alert" className="mt-4 text-sm text-amber-400">{advice[track].error}</p>}
        {advice[track]?.report && <Report report={advice[track].report} />}
      </section>

      <div className="grid md:grid-cols-2 gap-4">
        <Radar subjects={stats.subjects} />
        <Donut correct={stats.correct} wrong={stats.mistakes} total={stats.total} />
      </div>
      <Activity days={insights.activity} />
      <p className="-mt-4 text-right text-xs text-slate-600">Daily charts include both tracks.</p>

      <div className="grid md:grid-cols-2 gap-4">
        {([["Strengths", stats.strengths, `Reach 75% on 5 or more questions in a subject to see it here.`], ["Focus next", stats.weaknesses, "No weak subjects detected yet."]] as const).map(([title, list, empty]) => (
          <div key={title} className={card}>
            <h2 className="font-black text-white">{title}</h2>
            {!list.length && <p className="mt-2 text-sm text-slate-500">{empty}</p>}
            {list.map((s) => (
              <Link key={s.id} href={`/exams?track=${slug}&subject=${s.id}`} className="mt-3 flex justify-between rounded-2xl border border-slate-800 px-4 py-3 text-sm hover:border-purple-500">
                <span className="font-bold text-slate-200">{s.name}</span><span className="text-slate-400">{s.accuracy}%</span>
              </Link>
            ))}
          </div>
        ))}
      </div>

      <section className={card}>
        <h2 className="font-black text-white">Subjects</h2>
        <div className="mt-4 space-y-4">
          {stats.subjects.map((s) => (
            <div key={s.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-bold text-slate-200">{s.name} <span className="ml-1 text-xs font-medium text-slate-500">{label[s.level]}</span></span>
                <span className="text-xs text-slate-400">
                  {s.answered}/{s.total} answered{s.accuracy !== null && ` · ${s.accuracy}% correct`}
                  <Link href={`/exams?track=${slug}&subject=${s.id}`} className="ml-3 font-bold text-purple-400">Practise</Link>
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-slate-800"><div className={`h-2 rounded-full ${tone[s.level]}`} style={{ width: `${s.accuracy ?? 0}%` }} /></div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { href: `/exams?track=${slug}`, title: "Continue practice", text: "Questions with explanations and AI help.", icon: ArrowRight },
          { href: `/mock?track=${slug}`, title: "Timed mock exam", text: "Exam conditions, scored at the end.", icon: Timer },
          { href: `/exams?track=${slug}&mode=mistakes`, title: `Review mistakes (${stats.mistakes})`, text: "Retry what you got wrong.", icon: stats.mistakes ? RotateCcw : AlertTriangle },
        ].map((a) => (
          <Link key={a.title} href={a.href} className={`${card} hover:border-purple-500`}>
            <a.icon className="h-5 w-5 text-purple-400" />
            <h3 className="mt-3 font-black text-white">{a.title}</h3>
            <p className="text-sm text-slate-400">{a.text}</p>
          </Link>
        ))}
      </div>

    </div>
  );
}
