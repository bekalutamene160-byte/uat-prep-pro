// Feature 1: the model solves each question without seeing the key; disagreements go to /admin/reviews.
//   npm run ai:verify -- --limit 20            check 20 unchecked questions (writes reviews)
//   npm run ai:verify -- --limit 5 --dry-run   print results, write nothing
//   npm run ai:verify -- --track AAU
//   npm run ai:verify -- --sample 60           create data/question-bank/gold.json to label by hand
//   npm run ai:verify -- --eval                measure precision and recall on your labels
// Safe to stop and rerun: finished questions are skipped.
import "./env.mjs";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { aiConfig, chat } from "../lib/ai/chat.mjs";
import { parseVerdict } from "../lib/ai/parse.mjs";
import { judge, keyLetter, questionHash, scoreFlags, VERIFIER_SYSTEM, verifierPrompt } from "../lib/ai/questions.mjs";

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => (args.indexOf(`--${name}`) >= 0 ? args[args.indexOf(`--${name}`) + 1] : fallback);
const bank = "data/question-bank";
const goldFile = `${bank}/gold.json`;
const delayMs = Number(process.env.AI_VERIFIER_DELAY_MS ?? 8000);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const localBank = () => ["aau", "aastu"].flatMap((f) => JSON.parse(fs.readFileSync(`${bank}/${f}_exam_questions.json`, "utf8")));

class Stop extends Error {}

const config = aiConfig("verifier");

/** Returns a validated verdict, or null when the model's reply is unusable. */
async function solve(q) {
  for (let attempt = 1; ; attempt++) {
    try {
      return parseVerdict(await chat(config, VERIFIER_SYSTEM, verifierPrompt(q), { json: true }));
    } catch (error) {
      if (error.status === 401 || error.status === 403 || error.status === 404) throw new Stop(error.message);
      if (error.status === 429) {
        // A long wait means the daily quota is used up.
        if (error.retryAfter > 120 || attempt >= 4) throw new Stop("Rate limit reached. Run again later to continue.");
        await sleep((error.retryAfter || 20) * 1000);
        continue;
      }
      if (attempt < 2) continue;
      console.warn(`  skipped: ${error.message.slice(0, 160)}`);
      return null;
    }
  }
}

function sample() {
  if (fs.existsSync(goldFile)) throw new Stop(`${goldFile} already exists. Delete it first if you want a new one.`);
  const all = localBank();
  const size = Math.min(Number(option("sample", 60)) || 60, all.length);
  const picked = [...all].sort((a, b) => questionHash(a).localeCompare(questionHash(b))).slice(0, size);
  const rows = picked.map((q) => ({
    hash: questionHash(q), question: q.question_text, options: [q.option_a, q.option_b, q.option_c, q.option_d],
    stored_answer: keyLetter(q.correct_answer), key_is_correct: null,
  }));
  fs.writeFileSync(goldFile, JSON.stringify(rows, null, 2));
  console.log(`Wrote ${rows.length} questions to ${goldFile}. Set key_is_correct to true or false for each.`);
}

async function evaluate() {
  const byHash = new Map(localBank().map((q) => [questionHash(q), q]));
  const labelled = JSON.parse(fs.readFileSync(goldFile, "utf8")).filter((r) => typeof r.key_is_correct === "boolean" && byHash.has(r.hash));
  if (!labelled.length) throw new Stop("Label some rows in gold.json first.");
  const results = [];
  for (const [i, row] of labelled.entries()) {
    const q = byHash.get(row.hash);
    const verdict = await solve(q);
    if (verdict) results.push({ flagged: judge(verdict, q.correct_answer) === "pending", keyIsCorrect: row.key_is_correct });
    console.log(`${i + 1}/${labelled.length}`);
    if (i < labelled.length - 1) await sleep(delayMs);
  }
  console.log({ model: config.model, ...scoreFlags(results) });
}

async function verify() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Stop("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local");
  const db = createClient(url, key, { auth: { persistSession: false } });

  const readAll = async (table, columns) => {
    const rows = [];
    for (let from = 0; ; from += 500) {
      const { data, error } = await db.from(table).select(columns).order("id").range(from, from + 499);
      if (error) throw new Stop(`${table}: ${error.message}. Did you run supabase/002_ai_features.sql?`);
      rows.push(...data);
      if (data.length < 500) return rows;
    }
  };

  const done = new Set((await readAll("question_reviews", "question_id, model, question_hash, id")).filter((r) => r.model === config.model).map((r) => `${r.question_id}:${r.question_hash}`));
  const track = option("track", "").toUpperCase();
  const limit = Number(option("limit", 20)) || 20;
  const todo = (await readAll("questions", "*"))
    .filter((q) => (!track || q.exam_target === track) && !done.has(`${q.id}:${questionHash(q)}`))
    .slice(0, limit);
  console.log(`Model ${config.model}. Checking ${todo.length} questions${flag("dry-run") ? " (dry run)" : ""}.`);

  let flagged = 0;
  for (const [i, q] of todo.entries()) {
    const verdict = await solve(q);
    if (verdict) {
      const status = judge(verdict, q.correct_answer);
      if (status === "pending") flagged++;
      console.log(`${i + 1}/${todo.length} id=${q.id} stored=${keyLetter(q.correct_answer)} model=${verdict.answer} ${status === "pending" ? "REVIEW" : "ok"}`);
      if (!flag("dry-run")) {
        const { error } = await db.from("question_reviews").upsert(
          {
            question_id: String(q.id), question_hash: questionHash(q), model: config.model, model_answer: verdict.answer,
            confidence: verdict.confidence, problem: verdict.problem, reasoning: verdict.reasoning, status,
          },
          { onConflict: "question_id,model" },
        );
        if (error) throw new Stop(error.message);
      }
    }
    if (i < todo.length - 1) await sleep(delayMs);
  }
  console.log(`Done. ${flagged} need review at /admin/reviews.`);
}

(async () => (flag("sample") ? sample() : flag("eval") ? evaluate() : verify()))().catch((error) => {
  console.error("Stopped:", error.message);
  process.exitCode = 1;
});
