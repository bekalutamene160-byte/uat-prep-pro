import { questionHash } from "@/lib/ai/questions.mjs";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { readTutorRequest } from "@/lib/tutorRequest";

export async function POST(request: Request) {
  try {
    const input = await readTutorRequest(request);
    if ("response" in input) return input.response;
    const { question, choice } = input;
    const db = supabaseAdmin();

    // Drop the cached text and queue the question for a person to check.
    const id = String(question.id);
    const removed = await db.from("tutor_explanations").delete().eq("question_id", id).eq("choice", choice).select("choice");
    if (removed.error) throw removed.error;
    // Only an explanation that was actually shown can be reported.
    if (!removed.data?.length) return Response.json({ ok: true });
    const { error } = await db.from("question_reviews").upsert(
      { question_id: id, question_hash: questionHash(question), model: "student-report", problem: "student_report", reasoning: "A student reported the tutor explanation.", status: "pending" },
      { onConflict: "question_id,model" },
    );
    if (error) throw error;
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Tutor report failed:", error instanceof Error ? error.message : error);
    return Response.json({ error: "Could not send the report." }, { status: 500 });
  }
}
