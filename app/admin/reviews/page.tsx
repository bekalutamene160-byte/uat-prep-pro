import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { keyLetter, questionHash } from "@/lib/ai/questions.mjs";
import { getEmail, isAdmin } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const email = await getEmail();
  if (!email) redirect("/login");
  if (!(await isAdmin(email))) redirect("/");
}

/** A person decides every change. The model never edits the question bank. */
async function resolveReview(formData: FormData) {
  "use server";
  await requireAdmin();
  const db = supabaseAdmin();
  const questionId = String(formData.get("questionId"));
  const decision = String(formData.get("decision"));

  const { data: question, error } = await db.from("questions").select("*").eq("id", questionId).single();
  if (error) throw new Error(error.message);

  let updated = question;
  if (decision === "save") {
    const answer = String(formData.get("answer"));
    const explanation = String(formData.get("explanation") ?? "").trim();
    if (!["A", "B", "C", "D"].includes(answer) || !explanation) throw new Error("Choose an answer and write an explanation");
    const change = await db.from("questions").update({ correct_answer: answer, explanation }).eq("id", questionId);
    if (change.error) throw new Error(change.error.message);
    updated = { ...question, correct_answer: answer, explanation };
    const cleared = await db.from("tutor_explanations").delete().eq("question_id", questionId);
    if (cleared.error) throw new Error(cleared.error.message);
  }

  // Every pending review of this question is settled by the same human decision.
  const result = await db
    .from("question_reviews")
    .update({ status: decision === "save" ? "accepted" : "dismissed", question_hash: questionHash(updated) })
    .eq("question_id", questionId)
    .eq("status", "pending");
  if (result.error) throw new Error(result.error.message);
  revalidatePath("/admin/reviews");
}

export default async function ReviewQueue() {
  await requireAdmin();
  const db = supabaseAdmin();
  const { data: reviews, error, count } = await db
    .from("question_reviews")
    .select("*", { count: "exact" })
    .eq("status", "pending")
    .order("created_at")
    .limit(20);
  if (error) return <p className="p-8 text-amber-400">Could not load reviews. Run supabase/002_ai_features.sql first.</p>;

  const ids = [...new Set((reviews ?? []).map((r) => r.question_id))];
  const { data: questions } = ids.length ? await db.from("questions").select("*").in("id", ids) : { data: [] };
  const byId = new Map((questions ?? []).map((q) => [String(q.id), q]));

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">Question reviews ({count ?? 0} pending)</h1>
        <Link href="/admin" className="text-sm font-bold text-blue-400">Back to payments</Link>
      </div>
      {!reviews?.length && <p className="text-slate-400">Nothing to review.</p>}
      {reviews?.map((review) => {
        const q = byId.get(review.question_id);
        if (!q) return null;
        const stored = keyLetter(q.correct_answer);
        return (
          <form key={review.id} action={resolveReview} className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-3 text-sm">
            <input type="hidden" name="questionId" value={review.question_id} />
            <p className="text-xs uppercase font-bold text-slate-500">{q.exam_target} · {q.category} · {review.model}</p>
            {q.passage_text && <p className="text-slate-400 whitespace-pre-line">{q.passage_text}</p>}
            <p className="font-bold whitespace-pre-line">{q.question_text}</p>
            <ul className="text-slate-300">
              {["a", "b", "c", "d"].map((l) => <li key={l}>{l.toUpperCase()}) {q[`option_${l}`]}</li>)}
            </ul>
            <p className="text-amber-400">
              Stored: {stored} · Model: {review.model_answer ?? "no answer"} · {review.problem}
              {review.confidence != null && ` · confidence ${Math.round(review.confidence * 100)}%`}
            </p>
            <p className="text-slate-400 whitespace-pre-line">{review.reasoning}</p>
            <label className="block">Correct answer
              <select name="answer" defaultValue={stored} className="ml-2 bg-slate-950 border border-slate-700 rounded px-2 py-1">
                {["A", "B", "C", "D"].map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label className="block">Explanation
              <textarea name="explanation" defaultValue={q.explanation ?? ""} rows={4} className="mt-1 w-full bg-slate-950 border border-slate-700 rounded p-2" />
            </label>
            <div className="flex gap-3">
              <button name="decision" value="save" className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold">Save this answer</button>
              <button name="decision" value="dismiss" className="px-4 py-2 rounded-xl border border-slate-700 font-bold">Stored answer is fine</button>
            </div>
          </form>
        );
      })}
    </div>
  );
}
