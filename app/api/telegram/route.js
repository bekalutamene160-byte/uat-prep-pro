import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js"; // Added for Supabase updates

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const GOOGLE_SHEET_URL = "https://script.google.com/macros/s/AKfycbzNUM_i5pxHktaEY7X4O1W3JsVVztkY-_WgeLpA6N4Fion_OQ1hwXm7B9n40UkqKK4n/exec"; 
const ADMIN_CHAT_ID = "7397324997"; 

export async function POST(request) {
  try {
    const body = await request.json();

    // ==========================================
    // 1. HANDLE BUTTON CLICKS (Payment Approvals)
    // ==========================================
    if (body.callback_query) {
      const callbackData = body.callback_query.data;
      const clickerId = body.callback_query.from.id.toString();

      // Security: Ensure only the admin can click the buttons
      if (clickerId !== ADMIN_CHAT_ID) {
        return NextResponse.json({ ok: true });
      }

      const [action, purchaseId] = callbackData.split("_");

      if (action === "approve" && purchaseId) {
        // Update Supabase to "approved"
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        const supabaseKey = (serviceKey && serviceKey.length > 100) ? serviceKey : anonKey;

        if (supabaseUrl && supabaseKey) {
          const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
          await supabase
            .from("purchases")
            .update({ status: "approved", updated_at: new Date().toISOString() })
            .eq("id", purchaseId);
        }

        // Edit the Telegram message to show it's approved
        const chatId = body.callback_query.message.chat.id;
        const messageId = body.callback_query.message.message_id;
        
        await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/editMessageText`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            message_id: messageId,
            text: `✅ *APPROVED!*\n\nPurchase ID: \`${purchaseId}\`\nAccess has been granted to the student.`,
            parse_mode: "Markdown",
          }),
        });

        // Answer the callback query to remove the "loading" icon on the button
        await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/answerCallbackQuery`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ callback_query_id: body.callback_query.id })
        });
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
    const firstName = message.from.first_name || "Student";

    if (text.startsWith("/start")) {
      
      // Send the Telegram message instantly
      await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: `👋 Welcome, ${firstName}!\n\nThis is the official platform bot for UAT Prep Pro. We help you secure your placement at AAU or AASTU with highly accurate, exam-specific training.\n\nStay tuned here for weekly high-yield quizzes, or tap below to access your main dashboard workspace.`,
          reply_markup: { 
            inline_keyboard: [[{ text: "🌐 Open AAU Prep Workspace", url: "https://yourwebsite.com/dashboard" }]] 
          }
        }),
      });

      // Save to Google Sheets
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);

        await fetch(GOOGLE_SHEET_URL, { 
          method: "POST", 
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chatID: chatId, firstName: firstName }),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
      } catch (sheetError) {
        console.log("Database logging bypass or timeout handled safely:", sheetError.message);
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
              body: JSON.stringify({ chat_id: id, text: `📢 **AAU Entrance Update**\n\n${content}`, parse_mode: "Markdown" })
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