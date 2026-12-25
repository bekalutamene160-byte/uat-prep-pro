import { CheckCircle2, Printer, Target } from "lucide-react";
import type { buildReportFacts, ruleWording } from "@/lib/ai/report.mjs";

export type StudyReport = ReturnType<typeof buildReportFacts> & ReturnType<typeof ruleWording> & { source: "ai" | "rules" };

export default function Report({ report }: { report: StudyReport }) {
  return (
    <div id="study-report" aria-live="polite" className="mt-5 space-y-5 rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-black uppercase tracking-wider text-purple-300">{report.track} study report</p>
          <h3 className="text-lg font-black text-white">{report.headline}</h3>
        </div>
        <button onClick={() => window.print()} className="no-print flex shrink-0 items-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-xs font-bold text-slate-200 hover:border-purple-500"><Printer className="h-4 w-4" /> Print or save PDF</button>
      </div>
      <p className="text-sm leading-relaxed text-slate-200">{report.summary}</p>

      {report.strengths.length > 0 && (
        <p className="flex flex-wrap items-center gap-2 text-sm text-slate-300"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Strengths: {report.strengths.map((s: { subject: string; accuracy: number | null }) => `${s.subject} (${s.accuracy}%)`).join(", ")}</p>
      )}

      <div>
        <h4 className="flex items-center gap-2 text-sm font-black text-white"><Target className="h-4 w-4 text-rose-400" /> Priorities</h4>
        <ol className="mt-2 grid gap-3 md:grid-cols-3">
          {report.priorities.map((p, i) => (
            <li key={p.subject} className="rounded-xl border border-slate-800 p-4 text-sm">
              <b className="text-white">{i + 1}. {p.subject}</b>
              <p className="mt-1 text-xs text-slate-500">{p.reason}</p>
              <p className="mt-2 text-slate-300">{report.advice[i]}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="mb-2 text-left text-sm font-black text-white">7-day plan</caption>
          <thead className="text-xs text-slate-500"><tr><th className="py-1 pr-3">Day</th><th className="pr-3">Focus</th><th className="pr-3">Questions</th><th>Task</th></tr></thead>
          <tbody className="divide-y divide-slate-800 text-slate-300">
            {report.plan.map((d, i) => <tr key={d.day}><td className="py-2 pr-3">{d.day}</td><td className="pr-3 font-bold text-slate-100">{d.subject}</td><td className="pr-3">{d.questions}</td><td>{report.tasks[i]}</td></tr>)}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-slate-500">
        {report.source === "ai" ? "Wording by AI. Figures and priorities are calculated from your answers, and numbers in the text are checked against them." : "Built directly from your results. The AI wording was unavailable or did not pass the accuracy check."}
      </p>
    </div>
  );
}
