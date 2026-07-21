// scripts/ingest-all.js
const { loadEnvConfig } = require('@next/env');
loadEnvConfig(process.cwd());
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// 1. Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("❌ Error: Missing environment variables in .env.local!");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Helper function to safely format correct_answer to match your DB ('A', 'B', 'C', 'D')
function formatAnswer(ans) {
  if (!ans) return 'A';
  let clean = String(ans).trim().toUpperCase();
  if (clean.startsWith('OPTION_')) {
    clean = clean.replace('OPTION_', ''); // Converts 'option_a' to 'A'
  }
  return clean;
}

async function startIngestion() {
  try {
    let combinedQuestions = [];

    // 2. Read AASTU File
    const aastuPath = path.join(__dirname, '../aastu_exam_questions.json');
    if (fs.existsSync(aastuPath)) {
      const aastuData = JSON.parse(fs.readFileSync(aastuPath, 'utf8'));
      combinedQuestions = combinedQuestions.concat(aastuData);
      console.log(`📦 Loaded ${aastuData.length} questions from AASTU JSON.`);
    } else {
      console.log("⚠️ AASTU JSON file not found in root.");
    }

    // 3. Read AAU File
    const aauPath = path.join(__dirname, '../aau_exam_questions.json');
    if (fs.existsSync(aauPath)) {
      const aauData = JSON.parse(fs.readFileSync(aauPath, 'utf8'));
      combinedQuestions = combinedQuestions.concat(aauData);
      console.log(`📦 Loaded ${aauData.length} questions from AAU JSON.`);
    } else {
      console.log("⚠️ AAU JSON file not found in root.");
    }

    if (combinedQuestions.length === 0) {
      console.error("❌ No data found to upload. Exiting.");
      process.exit(1);
    }

    // 4. Sanitize and format data to perfectly match your production table columns
    console.log("🧼 Cleaning data and aligning fields...");
    const cleanRows = combinedQuestions.map((q) => {
      return {
        exam_target: q.exam_target || "AAU",
        category: q.category || "General",
        tier: q.tier || "Free",
        question_text: q.question_text || "",
        option_a: q.option_a || "",
        option_b: q.option_b || "",
        option_c: q.option_c || "",
        option_d: q.option_d || "",
        correct_answer: formatAnswer(q.correct_answer),
        explanation: q.explanation || "",
        pro_tip: q.pro_tip || "",
        
        // SMART FIX: Map the passage fields so they aren't stripped out
        passage_title: q.passage_title || null,
        passage_text: q.passage_text || null,
        q_type: q.q_type || "Standard"
      };
    });

    // 5. Clear out old entries for these two specific targets
    console.log("🧹 Clearing old database rows for AASTU and AAU...");
    const { error: deleteError } = await supabase
      .from('questions')
      .delete()
      .in('exam_target', ['AASTU', 'AAU']);

    if (deleteError) throw deleteError;

    // 6. Upload data in safe batches of 50 to prevent network dropouts
    const chunkSize = 50;
    console.log(`🚀 Uploading ${cleanRows.length} total questions to Supabase...`);
    
    for (let i = 0; i < cleanRows.length; i += chunkSize) {
      const chunk = cleanRows.slice(i, i + chunkSize);
      const { error: insertError } = await supabase
        .from('questions')
        .insert(chunk);

      if (insertError) {
        console.error(`❌ Batch failed at index ${i}:`, insertError.message);
        throw insertError;
      }
      console.log(`✅ Uploaded rows ${i + 1} to ${Math.min(i + chunkSize, cleanRows.length)}`);
    }

    console.log("\n🎉 Clean Ingestion Complete! Both AAU and AASTU data are safely live with passages populated.");
  } catch (err) {
    console.error("💥 Ingestion stopped due to a critical error:", err.message);
  }
}

startIngestion();