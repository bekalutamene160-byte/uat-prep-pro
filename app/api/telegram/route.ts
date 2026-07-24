import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Ensure Next.js doesn't cache this webhook route
export const dynamic = "force-dynamic";

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ADMIN_CHAT_ID = "7397324997"; 
const GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbzNUM_i5pxHktaEY7X4O1W3JsVVztkY-_WgeLpA6N4Fion_OQ1hwXm7B9n40UkqKK4n/exec"; 

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // ==========================================
    // 1. HANDLE BUTTON CLICKS (Payment Approvals)
    // ==========================================
    if (body.callback_query) {
      const callbackQuery = body.callback_query;
      const callbackData = callbackQuery.data || "";
      const clickerId = callbackQuery.from.id.toString();

      const answerCallback = async (text: string) => {
        await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/answerCallbackQuery`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ callback_query_id: callbackQuery.id, text })
        });
      };

      if (clickerId !== ADMIN_CHAT_ID) {
        await answerCallback("❌ Unauthorized");
        return NextResponse.json({ ok: true });
      }

      const [action, purchaseId] = callbackData.split("_");

      if (action === "approve" && purchaseId) {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl || !serviceKey) {
          console.error("Missing Supabase URL or Service Role Key in .env");
          await answerCallback("❌ Server config error");
          return NextResponse.json({ ok: true });
        }

        const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

        const { error } = await supabase
          .from("purchases")
          .update({ status: "approved", updated_at: new Date().toISOString() })
          .eq("id", purchaseId);

        if (error) {
          console.error("Supabase Update Error:", error.message);
          await answerCallback("❌ DB Error");
        } else {
          await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/editMessageText`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: callbackQuery.message.chat.id,
              message_id: callbackQuery.message.message_id,
              text: `✅ <b>APPROVED!</b>\n\nPurchase ID: <code>${purchaseId}</code>\nAccess has been granted to the student.`,
              parse_mode: "HTML",
            }),
          });
          await answerCallback("✅ Approved!");
        }
      }
      
      return NextResponse.json({ ok: true });
    }

    // ==========================================
    // 2. HANDLE TEXT MESSAGES (/start, /announce)
    // ==========================================
    const message = body.message;
    if (!message || !message.text) return NextResponse.json({ ok: true });

    const chatId = message.chat.id.toString();
    const text = message.text.trim();
    // Sanitize the name so HTML tags don't break the parser
    let firstName = message.from.first_name || "Student";
    firstName = firstName.replace(/</g, "&lt;").replace(/>/g, "&gt;");

    if (text.startsWith("/start")) {
      const tgRes = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          // Switched to HTML tags for stability
          text: `🚀 <b>Welcome, ${firstName}!</b>\n\nYou’ve just taken the first step toward securing your seat at AAU, AASTU, or ASTU.\n\nThe UAT doesn't just test what you memorized—it tests how you <i>think</i>. At UAT Prep Pro, we’ve decoded the 830+ most brutal aptitude and STEM questions into clear, step-by-step masterpieces with pro-tips for every single problem.\n\n🎯 <b>What you get:</b>\n• Deep explanations that rewire your brain for speed.\n• Real exam-style questions for both AAU & AASTU/ASTU.\n• Premium support, admission guides, and book sources.\n\nReady to conquer the exam? Tap below to start your journey, and join our official channel for free weekly mock tests and critical updates! 👇`,
          parse_mode: "HTML", 
          reply_markup: { 
            inline_keyboard: [
              [{ text: "🌐 Open Prep Workspace", url: "https://uat-prep-pro.vercel.app/" }],
              [{ text: "📢 Join Telegram Channel", url: "https://t.me/uatpreppro" }]
            ] 
          }
        }),
      });

      if (!tgRes.ok) {
        const errData = await tgRes.json();
        console.error("Telegram API Error on /start:", JSON.stringify(errData));
      }

      // Save to Google Sheets safely in the background
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);

        await fetch(GOOGLE_SHEET_URL, { 
          method: "POST", 
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chatID: chatId, firstName: firstName }),
          signal: controller.signal,
          redirect: "follow" // Essential for Google Apps Script
        });
        
        clearTimeout(timeoutId);
      } catch (sheetError) {
        console.log("Google Sheets logging bypass or timeout handled safely");
      }
      
      return NextResponse.json({ ok: true });
    }

    // ==========================================
    // 3. ADMIN SECURE CHANNELS (Announcements & Quizzes)
    // ==========================================
    if (chatId === ADMIN_CHAT_ID) {
      let users = [];
      if (text.startsWith("/announce ") || text.startsWith("/postquiz")) {
         try {
           const response = await fetch(GOOGLE_SHEET_URL);
           users = await response.json(); 
         } catch (fetchError) {
           await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
             method: "POST",
             headers: { "Content-Type": "application/json" },
             body: JSON.stringify({ chat_id: chatId, text: "❌ Error: Could not safely parse active user registries." })
           });
           return NextResponse.json({ ok: true });
         }
      }

      if (text.startsWith("/announce ")) {
        const content = text.replace("/announce ", "");
        let successCount = 0;

        for (const id of users) {
          try {
            const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ chat_id: id, text: `📢 <b>AAU Entrance Update</b>\n\n${content}`, parse_mode: "HTML" })
            });
            if (res.ok) successCount++;
          } catch (err) {}
        }
        
        await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
             method: "POST",
             headers: { "Content-Type": "application/json" },
             body: JSON.stringify({ chat_id: chatId, text: `✅ Announcement delivered to ${successCount} active students.` })
        });
      }

      if (text.startsWith("/postquiz")) {
        let successCount = 0;
        for (const id of users) {
          try {
            const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendPoll`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                chat_id: id,
                question: "UAT Aptitude Target: If all Alphas are Betas, and some Betas are Gammas, are some Alphas definitely Gammas?",
                options: ["Yes, absolutely", "No, logically uncertain", "None of the options", "Depends on parameters"],
                type: "quiz",
                correct_option_id: 1,
                explanation: "An overlapping distribution set layout indicates that intersections between subset branches are unconfirmed without additional quantitative qualifiers. Drawing Venn constraints helps trace this instantly.",
                is_anonymous: false
              }),
            });
            if (res.ok) successCount++;
          } catch (err) {}
        }
        
        await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
             method: "POST",
             headers: { "Content-Type": "application/json" },
             body: JSON.stringify({ chat_id: chatId, text: `✅ Logic poll broadcasted to ${successCount} targets.` })
        });
      }
    }

    return NextResponse.json({ ok: true });

  } catch (globalError) {
    console.error("Global Webhook Execution Failure:", globalError);
    return NextResponse.json({ ok: true });
  }
}