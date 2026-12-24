import { askTutor, tutorDailyLimit, tutorEnabled } from "@/lib/ai/client";
import { coachPrompt, COACH_SYSTEM } from "@/lib/insights.mjs";
import { loadInsights } from "@/lib/progress";
import { getEmail } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const maxDuration = 60;
const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!tutorEnabled()) return fail(404, "The AI coach is not available.");
  const email = await getEmail();
  if (!email) return fail(401, "Sign in to use the AI coach.");
  const track = (await request.json().catch(() => null))?.track;
  if (track !== "AAU" && track !== "AASTU") return fail(400, "Invalid request.");

  try {
    const insights = await loadInsights(email);
    const stats = insights.tracks[track];
    if (stats.answered < 10) return fail(409, "Answer at least 10 questions in this track first, so the advice is based on your results.");
    const { data: allowed, error } = await supabaseAdmin().rpc("consume_ai_request", { p_email: email, p_limit: tutorDailyLimit() });
    if (error) throw error;
    if (!allowed) return fail(429, "Daily AI limit reached. Try again tomorrow.");
    // Only statistics are sent to the model: no name or email.
    const { text } = await askTutor(COACH_SYSTEM, coachPrompt(track, stats, insights.streak));
    return Response.json({ advice: text.slice(0, 3000) });
  } catch (error) {
    console.error("Coach failed:", error instanceof Error ? error.message : error);
    return fail(502, "The AI coach is unavailable right now.");
  }
}
