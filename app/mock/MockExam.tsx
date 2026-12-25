"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpenCheck, CheckCircle2, Flag, Timer, XCircle } from "lucide-react";
import AiTutor from "@/components/AiTutor";
import { checkMockAnswer, gradeMock, startMock } from "./actions";

type Question = { id: string; subject: string; question: string; options: string[]; passage: string };
type Feedback = { correct: number; explanation: string; proTip: string };
type Mode = "study" | "exam";

const button = "rounded-2xl px-6 py-3 text-sm font-black transition disabled:opacity-40";
const plain = `${button} border border-slate-700 text-slate-200 hover:border-purple-500`;
const box = "rounded-3xl border border-slate-800 bg-slate-900/60";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function Explanation({ feedback }: { feedback: Feedback }) {
  return (
    <div className="rounded-2xl border border-emerald-800/50 bg-emerald-950/20 p-5 text-sm space-y-2">
      <h3 className="font-black text-emerald-400">Explanation</h3>
      <p className="whitespace-pre-line text-slate-300">{feedback.explanation || "No explanation yet."}</p>
      {feedback.proTip && <p className="text-indigo-300"><b>Pro tip:</b> {feedback.proTip}</p>}
    </div>
  );
}

export default function MockExam({ track }: { track: "AAU" | "AASTU" }) {
  const [mode, setMode] = useState<Mode>("study");
  const [size, setSize] = useState(20);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [full, setFull] = useState(true);
  const [tutorOn, setTutorOn] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, Feedback>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [results, setResults] = useState<Record<string, Feedback> | null>(null);
  const [wrongOnly, setWrongOnly] = useState(false);
  const [chatFor, setChatFor] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const startedAt = useRef(0);
  const latest = useRef(answers);
  const sending = useRef(false);
  const q = questions[index];

  async function start() {
    setBusy(true);
    setMessage("");
    const res = await startMock(track, size).catch(() => ({ error: "Network problem. Try again." }) as Awaited<ReturnType<typeof startMock>>);
    setBusy(false);
    if (!res.questions?.length) return setMessage(res.error || "No questions available.");
    startedAt.current = Date.now();
    latest.current = {};
    sending.current = false;
    setFull(Boolean(res.full));
    setTutorOn(Boolean(res.tutorOn));
    setAnswers({});
    setChecked({});
    setFlags({});
    setIndex(0);
    setResults(null);
    setWrongOnly(false);
    setSeconds(mode === "exam" ? res.questions.length * 60 : 0);
    setQuestions(res.questions);
  }

  const finish = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    const res = await gradeMock(track, questions.map((item) => item.id), latest.current).catch(() => ({ error: "Network problem. Press finish again." }) as Awaited<ReturnType<typeof gradeMock>>);
    setBusy(false);
    if (!res.results) {
      sending.current = false;
      return setMessage(res.error || "Could not grade the exam.");
    }
    setMessage(res.saved ? "" : "Your score is shown, but progress was not saved.");
    setResults(res.results);
    window.scrollTo(0, 0);
  }, [track, questions]);

  useEffect(() => {
    if (!questions.length || results) return;
    const tick = setInterval(() => {
      const passed = Math.floor((Date.now() - startedAt.current) / 1000);
      if (mode === "study") return setSeconds(passed);
      const left = Math.max(0, questions.length * 60 - passed);
      setSeconds(left);
      if (left === 0) {
        clearInterval(tick);
        finish();
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [questions, results, mode, finish]);

  const choose = useCallback((option: number) => {
    if (!q || checked[q.id]) return;
    latest.current = { ...latest.current, [q.id]: option };
    setAnswers(latest.current);
  }, [q, checked]);

  const check = useCallback(async () => {
    if (!q || busy || checked[q.id] || latest.current[q.id] === undefined) return;
    setBusy(true);
    setMessage("");
    const res = await checkMockAnswer(track, q.id, latest.current[q.id]).catch(() => ({ error: "Network problem. Try again." }) as Awaited<ReturnType<typeof checkMockAnswer>>);
    setBusy(false);
    if (!res.feedback) return setMessage(res.error || "Could not check this answer.");
    setChecked((all) => ({ ...all, [q.id]: res.feedback }));
    if (!res.saved) setMessage("Checked, but progress was not saved.");
  }, [q, busy, checked, track]);

  useEffect(() => {
    if (!questions.length || results) return;
    const keys = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if ("abcd".includes(key) && key.length === 1) choose("abcd".indexOf(key));
      else if (key === "arrowright") setIndex((i) => Math.min(questions.length - 1, i + 1));
      else if (key === "arrowleft") setIndex((i) => Math.max(0, i - 1));
      else if (key === "enter" && mode === "study" && document.activeElement?.tagName !== "BUTTON") check();
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [questions.length, results, mode, choose, check]);

  if (!questions.length) {
    const option = (active: boolean) => `${box} p-6 text-left transition ${active ? "!border-purple-500 !bg-purple-950/40" : "hover:border-slate-600"}`;
    return (
      <div className="max-w-2xl mx-auto px-4 py-14 space-y-6">
        <h1 className="text-center text-3xl font-black text-white">{track} mock exam</h1>
        <div className="grid sm:grid-cols-2 gap-4">
          <button aria-pressed={mode === "study"} onClick={() => setMode("study")} className={option(mode === "study")}>
            <BookOpenCheck className="h-6 w-6 text-purple-400" />
            <b className="mt-3 block text-white">Study mode</b>
            <span className="text-sm text-slate-400">Check each answer and read the explanation straight away.</span>
          </button>
          <button aria-pressed={mode === "exam"} onClick={() => setMode("exam")} className={option(mode === "exam")}>
            <Timer className="h-6 w-6 text-purple-400" />
            <b className="mt-3 block text-white">Exam mode</b>
            <span className="text-sm text-slate-400">One minute per question. Answers and explanations at the end.</span>
          </button>
        </div>
        <div className="flex justify-center gap-3">
          {[20, 50].map((n) => <button key={n} aria-pressed={size === n} onClick={() => setSize(n)} className={`${plain} ${size === n ? "!border-purple-500 bg-purple-950/40" : ""}`}>{n} questions</button>)}
        </div>
        <button onClick={start} disabled={busy} className={`${button} w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white`}>{busy ? "Preparing..." : "Start mock exam"}</button>
        {message && <p role="alert" className="text-center text-sm text-amber-400">{message}</p>}
        <p className="text-center"><Link href={`/mock?track=${track === "AAU" ? "aastu" : "aau"}`} className="text-sm text-slate-400 underline">Switch to {track === "AAU" ? "AASTU" : "AAU"}</Link></p>
      </div>
    );
  }

  if (results) {
    const right = (id: string) => answers[id] === results[id]?.correct;
    const score = questions.filter((item) => right(item.id)).length;
    const subjects = [...new Set(questions.map((item) => item.subject))].map((name) => {
      const list = questions.filter((item) => item.subject === name);
      return { name, total: list.length, score: list.filter((item) => right(item.id)).length };
    });
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-5">
        <div className={`${box} p-7 text-center`}>
          <p className="text-sm font-bold text-slate-400">Your score</p>
          <p className="text-5xl font-black text-white">Score: {score} / {questions.length}</p>
          <p className="text-purple-300 font-bold">{Math.round((score / questions.length) * 100)}% correct</p>
          <div className="mt-6 space-y-3 text-left">
            {subjects.map((s) => (
              <div key={s.name}>
                <div className="flex justify-between text-sm text-slate-300"><span>{s.name}</span><span>{s.score}/{s.total}</span></div>
                <div className="mt-1 h-2 rounded-full bg-slate-800"><div className="h-2 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500" style={{ width: `${(s.score / s.total) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        {message && <p className="text-sm text-amber-400">{message}</p>}
        {!full && <p className="text-sm text-slate-400">This used the free questions. <Link className="text-purple-400 underline" href={`/checkout?plan=${track.toLowerCase()}`}>Unlock the full bank</Link></p>}
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setQuestions([])} className={`${button} bg-purple-600 text-white`}>New mock exam</button>
          <button onClick={() => setWrongOnly(!wrongOnly)} className={plain}>{wrongOnly ? "Show all" : "Show mistakes only"}</button>
          <Link href="/dashboard" className={plain}>Dashboard</Link>
        </div>
        {questions.map((item, i) => {
          if (wrongOnly && right(item.id)) return null;
          return (
            <div key={item.id} className={`${box} p-5 text-sm space-y-3`}>
              <p className="flex gap-2 font-bold text-white">{right(item.id) ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" /> : <XCircle className="h-5 w-5 shrink-0 text-rose-400" />}{i + 1}. {item.question}</p>
              <p className={right(item.id) ? "text-emerald-400" : "text-rose-400"}>Your answer: {item.options[answers[item.id]] ?? "not answered"}</p>
              <p className="text-slate-300">Correct: {item.options[results[item.id]?.correct]}</p>
              {results[item.id] && <Explanation feedback={results[item.id]} />}
              {tutorOn && (chatFor === item.id
                ? <AiTutor questionId={item.id} choice={answers[item.id] ?? -1} premium={full} />
                : <button onClick={() => setChatFor(item.id)} className="text-xs font-black text-purple-300 underline">Ask the AI tutor</button>)}
            </div>
          );
        })}
      </div>
    );
  }

  const feedback = checked[q.id];
  const answered = Object.keys(answers).length;
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid gap-6 lg:grid-cols-[1fr_260px] items-start">
      <div className={`${box} p-5 sm:p-8 space-y-4`}>
        <div className="flex items-center justify-between gap-3 text-sm font-bold text-slate-400">
          <span>Question {index + 1} of {questions.length} · {q.subject}</span>
          <span className="flex items-center gap-3">
            <span role="timer" className={mode === "exam" && seconds < 300 ? "text-rose-400" : "text-white"}>{clock(seconds)}</span>
            <button aria-pressed={!!flags[q.id]} aria-label="Flag question" onClick={() => setFlags({ ...flags, [q.id]: !flags[q.id] })}><Flag className={`h-4 w-4 ${flags[q.id] ? "fill-amber-400 text-amber-400" : ""}`} /></button>
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-800"><div className="h-1.5 rounded-full bg-purple-500 transition-all" style={{ width: `${(answered / questions.length) * 100}%` }} /></div>
        {q.passage && <p className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-300">{q.passage}</p>}
        <p className="text-lg font-bold text-white">{q.question}</p>
        {q.options.map((option, i) => {
          let style = answers[q.id] === i ? "border-purple-500 bg-purple-950/40" : "border-slate-800 hover:border-slate-600";
          if (feedback && i === feedback.correct) style = "border-emerald-500 bg-emerald-950/30";
          else if (feedback && answers[q.id] === i) style = "border-rose-500 bg-rose-950/30";
          return (
            <button key={i} data-option aria-pressed={answers[q.id] === i} disabled={!!feedback} onClick={() => choose(i)} className={`block w-full rounded-2xl border p-4 text-left text-slate-200 ${style}`}>
              <b className="mr-3">{"ABCD"[i]}</b>{option}
            </button>
          );
        })}
        {mode === "study" && !feedback && (
          <button onClick={check} disabled={busy || answers[q.id] === undefined} className={`${button} w-full bg-purple-600 text-white`}>{busy ? "Checking..." : "Check answer"}</button>
        )}
        {feedback && <Explanation feedback={feedback} />}
        {mode === "study" && tutorOn && <AiTutor key={q.id} questionId={q.id} choice={feedback ? answers[q.id] : -1} premium={full} />}
        <div className="flex justify-between gap-3">
          <button onClick={() => setIndex(index - 1)} disabled={index === 0} className={plain}>Previous</button>
          <button onClick={() => setIndex(index + 1)} disabled={index === questions.length - 1} className={plain}>Next</button>
        </div>
        {message && <p role="alert" className="text-sm text-amber-400">{message}</p>}
      </div>

      <aside className={`${box} p-5 space-y-4 lg:sticky lg:top-24`}>
        <h2 className="text-sm font-black text-white">{mode === "study" ? "Study mode" : "Exam mode"}: {answered}/{questions.length} answered</h2>
        <div className="grid grid-cols-8 lg:grid-cols-5 gap-2">
          {questions.map((item, i) => {
            const done = checked[item.id];
            const color = done ? (answers[item.id] === done.correct ? "bg-emerald-600 text-white" : "bg-rose-600 text-white") : answers[item.id] !== undefined ? "bg-purple-700 text-white" : "bg-slate-950 text-slate-400";
            return <button key={item.id} aria-label={`Go to question ${i + 1}`} onClick={() => setIndex(i)} className={`aspect-square rounded-lg text-xs font-bold ${color} ${i === index ? "ring-2 ring-white" : ""} ${flags[item.id] ? "outline outline-2 outline-amber-400" : ""}`}>{i + 1}</button>;
          })}
        </div>
        <button disabled={busy} onClick={() => (answered === questions.length || window.confirm(`${questions.length - answered} unanswered. Finish anyway?`)) && finish()} className={`${button} w-full bg-emerald-600 text-white`}>
          {busy && mode === "exam" ? "Grading..." : "Finish exam"}
        </button>
        <p className="text-xs text-slate-500">Keys: A–D choose, arrows move{mode === "study" && ", Enter checks"}.</p>
      </aside>
    </div>
  );
}
