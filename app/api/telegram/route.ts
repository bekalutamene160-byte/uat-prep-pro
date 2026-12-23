import { after, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { escapeHtml } from "@/lib/rules.mjs";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const ok = () => NextResponse.json({ ok: true });

async function telegram(method: string, body: object): Promise<boolean> {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) console.error(`Telegram ${method} failed:`, await res.text());
  return res.ok;
}

/** Telegram sends this header when the webhook is registered with secret_token. Fails closed. */
function fromTelegram(request: Request): boolean {
  const expected = Buffer.from(process.env.TELEGRAM_WEBHOOK_SECRET ?? "");
  const received = Buffer.from(request.headers.get("x-telegram-bot-api-secret-token") ?? "");
  return expected.length > 0 && expected.length === received.length && timingSafeEqual(expected, received);
}

async function broadcast(adminId: string, method: string, payload: object) {
  try {
    const res = await fetch(process.env.GOOGLE_SHEET_URL!);
    const users: unknown = await res.json();
    if (!Array.isArray(users)) throw new Error("Subscriber list is not an array");

    let sent = 0;
    // Telegram limits bulk sends to about 30 messages per second.
    for (let i = 0; i < users.length; i += 25) {
      const results = await Promise.allSettled(users.slice(i, i + 25).map((id) => telegram(method, { chat_id: id, ...payload })));
      sent += results.filter((r) => r.status === "fulfilled" && r.value).length;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    await telegram("sendMessage", { chat_id: adminId, text: `✅ Delivered to ${sent} of ${users.length} students.` });
  } catch (error) {
    console.error("Broadcast failed:", error);
    await telegram("sendMessage", { chat_id: adminId, text: "❌ Broadcast failed. Check the server logs." });
  }
}

export async function POST(request: Request) {
  if (!fromTelegram(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const adminId = process.env.TELEGRAM_ADMIN_CHAT_ID;

  try {
    const body = await request.json();
    const callback = body.callback_query;

    if (callback) {
      const answer = (text: string) => telegram("answerCallbackQuery", { callback_query_id: callback.id, text });
      if (!adminId || String(callback.from.id) !== adminId) {
        await answer("❌ Unauthorized");
        return ok();
      }

      const match = /^(approve|reject)_(.+)$/.exec(callback.data ?? "");
      if (!match) return ok();
      const status = match[1] === "approve" ? "approved" : "rejected";

      const { data, error } = await supabaseAdmin()
        .from("purchases")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", match[2])
        .eq("status", "pending")
        .select("id");

      if (error) {
        console.error("Purchase update failed:", error.message);
        await answer("❌ Database error");
      } else if (!data?.length) {
        await answer("Already processed or not found");
      } else {
        await telegram("editMessageText", {
          chat_id: callback.message.chat.id,
          message_id: callback.message.message_id,
          parse_mode: "HTML",
          text: `${status === "approved" ? "✅ <b>APPROVED</b>" : "❌ <b>REJECTED</b>"}\n\nPurchase ID: <code>${escapeHtml(match[2])}</code>`,
        });
        await answer(status === "approved" ? "✅ Approved" : "❌ Rejected");
      }
      return ok();
    }

    const message = body.message;
    if (!message?.text) return ok();
    const chatId = String(message.chat.id);
    const text: string = message.text.trim();
    const firstName = String(message.from?.first_name || "Student");

    if (text.startsWith("/start")) {
      await telegram("sendMessage", {
        chat_id: chatId,
        parse_mode: "HTML",
        text: `🚀 <b>Welcome, ${escapeHtml(firstName)}!</b>\n\nPractice real exam-style questions for AAU and AASTU/ASTU, with explanations.\n\nOpen the workspace below, and join the channel for updates. 👇`,
        reply_markup: {
          inline_keyboard: [
            [{ text: "🌐 Open Prep Workspace", url: "https://uatprep-pro.vercel.app/" }],
            [{ text: "📢 Join Telegram Channel", url: "https://t.me/uatpreppro" }],
          ],
        },
      });
      const sheet = process.env.GOOGLE_SHEET_URL;
      if (sheet) {
        await fetch(sheet, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chatID: chatId, firstName }),
          signal: AbortSignal.timeout(3000),
        }).catch((error) => console.error("Could not record subscriber:", error.message));
      }
      return ok();
    }

    // Broadcasts run after the response, so Telegram does not time out and resend the command.
    if (adminId && chatId === adminId) {
      if (text.startsWith("/announce ")) {
        const content = escapeHtml(text.slice("/announce ".length));
        after(() => broadcast(adminId, "sendMessage", { parse_mode: "HTML", text: `📢 <b>AAU Entrance Update</b>\n\n${content}` }));
      } else if (text === "/postquiz") {
        after(() => broadcast(adminId, "sendPoll", {
          question: "If all Alphas are Betas, and some Betas are Gammas, are some Alphas definitely Gammas?",
          options: ["Yes, definitely", "No, it is not certain", "Only if there are more Gammas", "Only if there are more Betas"],
          type: "quiz",
          correct_option_id: 1,
          explanation: "The Betas that are Gammas may not include any Alphas.",
          is_anonymous: false,
        }));
      }
    }
    return ok();
  } catch (error) {
    console.error("Webhook failed:", error);
    return ok();
  }
}
