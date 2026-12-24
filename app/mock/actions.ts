"use server";

import { loadAccess, unlocked } from "@/lib/access";
import { tutorEnabled } from "@/lib/ai/client";
import { answerIndex, FREE_LIMIT, TRACKS } from "@/lib/rules.mjs";
import { getEmail } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const SIZE = 50;
type Feedback = { correct: number; explanation: string; proTip: string };

/** Every question this student is allowed to see in the track. */
async function accessible(email: string, target: string) {
  const full = unlocked(await loadAccess(email), target);
  const { data, error } = await supabaseAdmin()
    .from("questions")
    .select("id, category, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, pro_tip, passage_title, passage_text")
    .eq("exam_target", target)
    .order("id");
  if (error) throw error;
  return { full, rows: full ? data : data.slice(0, FREE_LIMIT), all: data };
}

/** Questions are sent without answers or explanations. */
export async function startMock(target: string, size: number = SIZE) {
  const email = await getEmail();
  if (!email || !TRACKS.includes(target)) return { error: "Sign in to take a mock exam." };
  try {
    const { full, rows, all } = await accessible(email, target);
    const passages = new Map(all.filter((q) => q.passage_title && q.passage_text).map((q) => [q.passage_title.trim(), q.passage_text]));
    const picked = [...rows];
    for (let i = picked.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    return {
      full,
      tutorOn: tutorEnabled(),
      questions: picked.slice(0, size === 20 ? 20 : SIZE).map((q) => ({
        id: String(q.id),
        subject: String(q.category || "General"),
        question: String(q.question_text || ""),
        options: [q.option_a, q.option_b, q.option_c, q.option_d].map((o) => String(o ?? "")),
        passage: String(q.passage_text || passages.get(q.passage_title?.trim()) || ""),
      })),
    };
  } catch (error) {
    console.error("startMock failed:", error);
    return { error: "Could not start the exam. Try again." };
  }
}

/** Grades on the server and records the answered questions as progress. */
export async function gradeMock(target: string, ids: string[], answers: Record<string, number>) {
  const email = await getEmail();
  if (!email || !TRACKS.includes(target) || !Array.isArray(ids) || ids.length > SIZE) return { error: "Could not grade the exam." };
  try {
    const { rows } = await accessible(email, target);
    const byId = new Map(rows.map((q) => [String(q.id), q]));
    const results: Record<string, Feedback> = {};
    const now = new Date().toISOString();
    const progress = [];
    for (const id of new Set(ids.map(String))) {
      const q = byId.get(id);
      if (!q) continue;
      results[id] = { correct: answerIndex(q.correct_answer), explanation: String(q.explanation || ""), proTip: String(q.pro_tip || "") };
      const choice = answers?.[id];
      if (Number.isInteger(choice) && choice >= 0 && choice <= 3) {
        progress.push({ user_email: email, question_id: id, track: target.toLowerCase(), subject_id: String(q.category ?? "general").toLowerCase().trim(), is_correct: results[id].correct === choice, answered_at: now });
      }
    }
    let saved = true;
    if (progress.length) {
      const { error } = await supabaseAdmin().from("question_answers").upsert(progress, { onConflict: "user_email,question_id" });
      if (error) {
        console.error("Mock progress not saved:", error.message);
        saved = false;
      }
    }
    return { results, saved };
  } catch (error) {
    console.error("gradeMock failed:", error);
    return { error: "Could not grade the exam. Try again." };
  }
}

/** Study mode: grade one answered question and return its explanation. */
export async function checkMockAnswer(target: string, id: string, choice: number) {
  if (!Number.isInteger(choice) || choice < 0 || choice > 3) return { error: "Choose an answer first." };
  const res = await gradeMock(target, [id], { [id]: choice });
  const feedback = res.results?.[id];
  return feedback ? { feedback, saved: res.saved } : { error: res.error || "Could not check this answer." };
}
