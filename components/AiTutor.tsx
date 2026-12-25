"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { Sparkles } from "lucide-react";
import AiChat from "./AiChat";

type State = { status: "idle" | "loading" | "done" | "error"; text: string; verified?: boolean };

/** choice is -1 until the student has submitted an answer: the AI then gives a hint only. */
export default function AiTutor({ questionId, choice, premium = false }: { questionId: string | number; choice: number; premium?: boolean }) {
  const { status: session } = useSession();
  const [stored, setStored] = useState<State & { key?: string }>({ status: "idle", text: "" });
  const [reported, setReported] = useState<"no" | "yes" | "failed">("no");
  const hint = choice === -1;
  const key = `${questionId}-${hint}`;
  const state: State = stored.key === key ? stored : { status: "idle", text: "" };
  const setState = (next: State) => setStored({ ...next, key });
  const signedOut = session !== "authenticated";

  const post = (url: string) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ questionId, choice }) });

  async function ask() {
    if (signedOut) return void signIn("google", { callbackUrl: window.location.href });
    setState({ status: "loading", text: "" });
    try {
      const res = await post("/api/tutor");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setState({ status: "error", text: data.error || "The tutor is unavailable right now." });
      setState({ status: "done", text: data.explanation, verified: data.verified });
    } catch {
      setState({ status: "error", text: "Network problem. Try again." });
    }
  }

  async function report() {
    const res = await post("/api/tutor/report").catch(() => null);
    setReported(res?.ok ? "yes" : "failed");
  }

  return (
    // Keys typed or pressed inside this panel must not trigger the exam's keyboard shortcuts.
    <div onKeyDown={(e) => (e.key === "Enter" || e.target instanceof HTMLInputElement) && e.stopPropagation()} className="bg-purple-950/30 border border-purple-500/40 p-5 rounded-[1.75rem]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="flex items-center gap-2 text-sm font-black text-purple-300">
            <Sparkles className="h-4 w-4" /> AI Tutor
          </h4>
          <p className="mt-1 text-xs text-slate-400">
            {hint ? "Stuck? Get a hint that does not give away the answer." : "Get a short AI summary of this question and the idea behind it."}
          </p>
        </div>
        {state.status !== "done" && (
          <button
            onClick={ask}
            disabled={state.status === "loading" || session === "loading"}
            className="shrink-0 px-5 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-black text-xs tracking-wide"
          >
            {state.status === "loading" ? "Thinking..." : signedOut ? "Sign in to use AI" : hint ? "Get AI hint" : "AI summary"}
          </button>
        )}
      </div>
      {state.status === "error" && <p role="alert" className="mt-3 text-sm text-amber-400">{state.text}</p>}
      {state.status === "done" && (
        <div aria-live="polite">
          <p className="mt-3 text-sm font-medium text-slate-200 leading-relaxed whitespace-pre-line">{state.text}</p>
          <p className="mt-3 text-[11px] text-slate-500">
            AI can make mistakes.{!hint && state.verified === false && " This question's answer key has not been checked yet."}
          </p>
          <button onClick={report} disabled={reported === "yes"} className="mt-2 text-[11px] font-bold text-slate-500 hover:text-amber-400">
            {reported === "yes" ? "Thanks, we will check it" : reported === "failed" ? "Could not send, try again" : "This looks wrong"}
          </button>
        </div>
      )}
      <AiChat key={String(questionId)} questionId={questionId} choice={choice} premium={premium} />
    </div>
  );
}
