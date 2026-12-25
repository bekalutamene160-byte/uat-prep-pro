import { chatDailyLimit, streamTutor } from "@/lib/ai/client";
import { questionHash } from "@/lib/ai/questions.mjs";
import { chatSystem, MAX_REPLY_CHARS, readHistory, signReply } from "@/lib/ai/tutorChat.mjs";
import { loadAccess, unlocked } from "@/lib/access";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { readTutorRequest } from "@/lib/tutorRequest";

export const maxDuration = 60;
const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Premium chat about one question. Replies stream back as one JSON object per line. */
export async function POST(request: Request) {
  try {
    const input = await readTutorRequest(request);
    if ("response" in input) return input.response;
    const { email, choice, question, body } = input;

    if (!unlocked(await loadAccess(email), question.exam_target)) return fail(403, "AI chat is a premium feature. Unlock this track to use it.");

    const questionId = String(question.id);
    const secret = process.env.NEXTAUTH_SECRET ?? "";
    const history = secret ? readHistory(body?.messages, { secret, email, questionId }) : null;
    if (!history) return fail(400, "Invalid conversation. Reload the page and try again.");

    const db = supabaseAdmin();
    const { data: reviews, error } = await db.from("question_reviews").select("status, question_hash").eq("question_id", questionId);
    if (error) throw error;
    const current = (reviews ?? []).filter((r) => r.question_hash === questionHash(question));
    const underReview = current.some((r) => r.status === "pending");

    // Chat has its own daily counter, stored under a prefixed key in the same table.
    const { data: allowed, error: limitError } = await db.rpc("consume_ai_request", { p_email: `chat:${email}`, p_limit: chatDailyLimit() });
    if (limitError) throw limitError;
    if (!allowed) return fail(429, "Daily chat limit reached. Try again tomorrow.");

    const system = chatSystem(question, { choice, underReview, verified: !underReview && current.length > 0 });
    const stream = streamTutor([{ role: "system", content: system }, ...history], request.signal);
    // Wait for the first piece so provider errors still get a proper status code.
    const first = await stream.next();

    const encoder = new TextEncoder();
    const output = new ReadableStream({
      async start(controller) {
        const send = (data: object) => controller.enqueue(encoder.encode(`${JSON.stringify(data)}\n`));
        let text = "";
        const add = (part: string) => {
          const piece = part.slice(0, MAX_REPLY_CHARS - text.length);
          text += piece;
          if (piece) send({ t: piece });
        };
        try {
          if (!first.done) add(first.value);
          for await (const part of stream) add(part);
          send({ sig: signReply(secret, email, questionId, text) });
        } catch (error) {
          console.error("Chat stream failed:", error instanceof Error ? error.message : error);
          send({ error: "The reply was interrupted. Try again." });
        }
        controller.close();
      },
      async cancel() {
        await stream.return(undefined);
      },
    });
    return new Response(output, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (error) {
    const { code, status, message } = (error ?? {}) as { code?: string; status?: number; message?: string };
    console.error("Chat failed:", code ?? status ?? "", message);
    if (status === 429) return fail(429, "The AI is busy. Try again in a minute.");
    return fail(502, "The AI chat is unavailable right now.");
  }
}
