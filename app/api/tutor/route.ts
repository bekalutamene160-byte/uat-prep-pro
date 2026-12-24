import { askTutor, tutorDailyLimit, tutorRequiresVerified } from "@/lib/ai/client";
import { HINT_SYSTEM, hintPrompt, questionHash, TUTOR_SYSTEM, tutorPrompt } from "@/lib/ai/questions.mjs";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { readTutorRequest } from "@/lib/tutorRequest";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const input = await readTutorRequest(request);
    if ("response" in input) return input.response;
    const { email, choice, question } = input;

    const db = supabaseAdmin();
    const id = String(question.id);
    const hash = questionHash(question);
    const hint = choice === -1;
    let verified = true;

    // A hint never uses the stored key, so only explanations depend on the review state.
    if (!hint) {
      const { data: reviews, error } = await db.from("question_reviews").select("status, question_hash").eq("question_id", id);
      if (error) throw error;
      const current = (reviews ?? []).filter((r) => r.question_hash === hash);
      const underReview = current.some((r) => r.status === "pending");
      verified = !underReview && current.length > 0;
      if (underReview || (!verified && tutorRequiresVerified())) {
        return Response.json({ error: "This answer key is still being checked. Use the explanation above." }, { status: 409 });
      }
    }

    const { data: cached } = await db
      .from("tutor_explanations")
      .select("explanation")
      .eq("question_id", id)
      .eq("choice", choice)
      .eq("question_hash", hash)
      .maybeSingle();
    if (cached) return Response.json({ explanation: cached.explanation, verified });

    // Only new model calls count against the limit.
    const { data: allowed, error: limitError } = await db.rpc("consume_ai_request", { p_email: email, p_limit: tutorDailyLimit() });
    if (limitError) throw limitError;
    if (!allowed) return Response.json({ error: "Daily tutor limit reached. Try again tomorrow." }, { status: 429 });

    const { text, model } = await askTutor(hint ? HINT_SYSTEM : TUTOR_SYSTEM, hint ? hintPrompt(question) : tutorPrompt(question, choice));
    const explanation = text.slice(0, 2000);

    const { error: cacheError } = await db
      .from("tutor_explanations")
      .upsert({ question_id: id, choice, question_hash: hash, explanation, model }, { onConflict: "question_id,choice" });
    if (cacheError) console.error("Tutor cache write failed:", cacheError.message);

    return Response.json({ explanation, verified });
  } catch (error) {
    const { code, status, message } = (error ?? {}) as { code?: string; status?: number; message?: string };
    console.error("Tutor failed:", code ?? status ?? "", message);
    // Postgres/PostgREST codes for a missing table or function.
    if (code && ["42P01", "42703", "PGRST202", "PGRST204", "PGRST205"].includes(code)) {
      return Response.json({ error: "AI help is not set up yet: run supabase/002_ai_features.sql." }, { status: 503 });
    }
    if (status === 429) return Response.json({ error: "The AI is busy. Try again in a minute." }, { status: 429 });
    return Response.json({ error: "The tutor is unavailable right now." }, { status: 502 });
  }
}
