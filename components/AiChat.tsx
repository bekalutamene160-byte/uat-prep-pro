"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Lock, MessageCircle, SendHorizontal } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string; sig?: string };
type Props = { questionId: string | number; choice: number; premium: boolean };

/** Conversations survive moving between questions until the page is reloaded. */
const saved = new Map<string, Message[]>();

export default function AiChat({ questionId, choice, premium }: Props) {
  const key = String(questionId);
  const [messages, setMessages] = useState<Message[]>(() => saved.get(key) ?? []);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const ideas = choice === -1
    ? ["Where do I start?", "What concept is this testing?"]
    : ["Why is my answer wrong?", "Explain it more simply", "Give me a similar question"];

  useEffect(() => {
    log.current?.scrollTo(0, log.current.scrollHeight);
  }, [messages]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const history = [...messages, { role: "user" as const, content: question }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setError("");
    setBusy(true);
    let reply = "";
    let sig = "";
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ questionId, choice, messages: history }) });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).error || "The AI chat is unavailable.");
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let pending = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (pending + value).split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines) {
          const data = JSON.parse(line);
          if (data.error) throw new Error(data.error);
          if (data.sig) sig = data.sig;
          if (data.t) {
            reply += data.t;
            setMessages([...history, { role: "assistant", content: reply }]);
          }
        }
      }
      if (!sig) throw new Error("The reply was interrupted. Try again.");
      const next = [...history, { role: "assistant" as const, content: reply, sig }];
      saved.set(key, next);
      setMessages(next);
    } catch (problem) {
      setMessages(messages);
      setDraft(question);
      setError(problem instanceof Error ? problem.message : "Network problem. Try again.");
    }
    setBusy(false);
  }

  if (!premium) {
    return (
      <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-slate-400"><Lock className="h-4 w-4 text-purple-400" /> Chat with the AI tutor about this question. Premium students only.</p>
        <Link href="/#pricing" className="shrink-0 rounded-xl border border-purple-500/50 px-4 py-2 text-xs font-black text-purple-300 hover:bg-purple-500/10">See premium</Link>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
      <h5 className="flex items-center gap-2 text-xs font-black text-slate-200"><MessageCircle className="h-4 w-4 text-purple-400" /> Ask about this question</h5>
      {messages.length > 0 && (
        <div ref={log} aria-live="polite" className="mt-3 max-h-72 space-y-2 overflow-y-auto">
          {messages.map((m, i) => (
            <p key={i} data-role={m.role} className={`whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "ml-8 bg-purple-600 text-white" : "mr-8 bg-slate-800 text-slate-100"}`}>
              {m.content || "Thinking..."}
            </p>
          ))}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {ideas.map((idea) => <button key={idea} disabled={busy} onClick={() => send(idea)} className="rounded-full border border-slate-700 px-3 py-1.5 text-[11px] font-bold text-slate-300 hover:border-purple-500 disabled:opacity-40">{idea}</button>)}
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} aria-label="Your question to the AI tutor" placeholder="Type your question..." className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-purple-500" />
        <button disabled={busy || !draft.trim()} aria-label="Send" className="rounded-xl bg-purple-600 px-4 text-white disabled:opacity-40"><SendHorizontal className="h-4 w-4" /></button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-amber-400">{error}</p>}
      <p className="mt-2 text-[10px] text-slate-500">AI can make mistakes. Check important points against the written explanation.</p>
    </div>
  );
}
