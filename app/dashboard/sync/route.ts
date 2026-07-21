import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  console.log("\n📡 [SYNC API REACHED]: Incoming background sync request detected...");
  
  try {
    const session = await getServerSession();
    
    // If NextAuth needs an explicit configuration object inside route handlers, session might return null
    if (!session?.user?.email) {
      console.log("❌ [SYNC API AUTH FAILURE]: Session context or user email was null.");
      return NextResponse.json({ error: "Unauthorized operation" }, { status: 401 });
    }

    const email = session.user.email.toLowerCase().trim();
    const { track, subjectId, correctAnswers, totalQuestions } = await request.json();

    console.log(`📝 [SYNC API DATA]: User: ${email}`);
    console.log(`📝 [SYNC API DATA]: Track: ${track}, Subject: ${subjectId}, Score: ${correctAnswers}/${totalQuestions}`);

    if (!track || !subjectId || totalQuestions === 0) {
      console.log("❌ [SYNC API VALIDATION FAILURE]: Bad parameter inputs received.");
      return NextResponse.json({ error: "Malformed request tracking parameters" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false }
    });

    const { error } = await supabase
      .from("subject_mastery")
      .upsert({
        user_email: email,
        track: track.toLowerCase().trim(),
        subject_id: subjectId.toLowerCase().trim(),
        correct_answers: correctAnswers,
        total_questions: totalQuestions,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_email,track,subject_id" });

    if (error) {
      console.log(`❌ [SYNC API SUPABASE ERROR]: ${error.message}`);
      throw error;
    }

    console.log("✅ [SYNC API SUCCESS]: Data cleanly upserted into Supabase.");
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err: any) {
    console.error("💥 [SYNC API CRASH]:", err.message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}