import "server-only";
import { getEmail } from "./session";
import { canAccessQuestion } from "./access";
import { supabaseAdmin } from "./supabaseAdmin";
import { tutorEnabled } from "./ai/client";

/** Shared checks for the tutor endpoints. Returns an error Response, or the validated request. */
export async function readTutorRequest(request: Request) {
  const fail = (status: number, error: string) => ({ response: Response.json({ error }, { status }) });

  if (!tutorEnabled()) return fail(404, "The tutor is not available.");
  const email = await getEmail();
  if (!email) return fail(401, "Sign in to use the tutor.");

  const body = await request.json().catch(() => null);
  const questionId = String(body?.questionId ?? "");
  const choice = body?.choice;
  if (!/^[\w-]{1,64}$/.test(questionId) || !Number.isInteger(choice) || choice < -1 || choice > 3) return fail(400, "Invalid request.");

  const { data: question } = await supabaseAdmin()
    .from("questions")
    .select("id, exam_target, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, passage_text")
    .eq("id", questionId)
    .maybeSingle();
  if (!question) return fail(404, "Question not found.");
  if (!(await canAccessQuestion(email, question))) return fail(403, "Unlock this track to use the tutor here.");

  return { email, choice: choice as number, question, body };
}
