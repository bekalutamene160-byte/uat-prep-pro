import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";
import { buildInsights } from "./insights.mjs";

async function readAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const rows: T[] = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await page(from, from + 499);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < 500) return rows;
  }
}

export async function loadInsights(email: string) {
  const db = supabaseAdmin();
  const [questions, answers] = await Promise.all([
    readAll<{ id: string; exam_target: string; category: string }>((a, b) => db.from("questions").select("id, exam_target, category").order("id").range(a, b)),
    readAll<{ question_id: string; is_correct: boolean; answered_at: string }>((a, b) =>
      db.from("question_answers").select("question_id, is_correct, answered_at").eq("user_email", email).order("question_id").range(a, b)),
  ]);
  return buildInsights(questions, answers);
}
