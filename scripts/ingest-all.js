// Syncs data/question-bank into the Supabase "questions" table.
//   node scripts/ingest-all.js           preview only, changes nothing
//   node scripts/ingest-all.js --apply   back up the table, then apply
//   node scripts/ingest-all.js --pull    overwrite the JSON files from the database (after admin reviews)
// Existing rows keep their ids, so saved student progress stays linked.
const { loadEnvConfig } = require('@next/env');
loadEnvConfig(process.cwd());
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const TARGETS = ['AASTU', 'AAU'];
const dir = path.join(__dirname, '../data/question-bank');

function toRow(q) {
  const answer = String(q.correct_answer ?? '').trim().toUpperCase().replace('OPTION_', '');
  return {
    exam_target: q.exam_target, category: q.category || 'General', tier: q.tier || 'Free',
    question_text: q.question_text || '', option_a: q.option_a || '', option_b: q.option_b || '',
    option_c: q.option_c || '', option_d: q.option_d || '', correct_answer: answer,
    explanation: q.explanation || '', pro_tip: q.pro_tip || '',
    passage_title: q.passage_title || null, passage_text: q.passage_text || null, q_type: q.q_type || 'Standard',
  };
}

const textKey = (r) => `${r.exam_target}|${String(r.question_text).trim().toLowerCase()}`;
const fullKey = (r) => `${textKey(r)}|${['a', 'b', 'c', 'd'].map((x) => String(r[`option_${x}`]).trim().toLowerCase()).sort().join('|')}`;

async function readAll(db) {
  const rows = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await db.from('questions').select('*').in('exam_target', TARGETS).order('id').range(from, from + 499);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}

async function main() {
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  if (!url || !key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local');
  const db = createClient(url, key, { auth: { persistSession: false } });

  if (process.argv.includes('--pull')) {
    const all = await readAll(db);
    for (const target of TARGETS) {
      const list = all.filter((r) => r.exam_target === target).map(({ id, created_at, correct_answer, ...q }) => ({ ...q, correct_answer: `option_${String(correct_answer).toLowerCase().replace('option_', '')}` }));
      if (!list.length) throw new Error(`No ${target} rows in the database; files not changed`);
      const file = path.join(dir, `${target.toLowerCase()}_exam_questions.json`);
      if (fs.existsSync(file)) fs.copyFileSync(file, path.join(dir, `backup-before-pull-${Date.now()}-${target}.json`));
      fs.writeFileSync(file, JSON.stringify(list, null, 2));
      console.log(`Wrote ${list.length} ${target} questions.`);
    }
    return;
  }

  // Both files are required: a missing file must never delete that track.
  const rows = ['aastu', 'aau']
    .flatMap((f) => JSON.parse(fs.readFileSync(path.join(dir, `${f}_exam_questions.json`), 'utf8')))
    .map(toRow);
  const invalid = rows.filter((r) => !TARGETS.includes(r.exam_target) || !['A', 'B', 'C', 'D'].includes(r.correct_answer));
  if (invalid.length) throw new Error(`${invalid.length} rows have an invalid track or answer`);
  if (TARGETS.some((t) => !rows.some((r) => r.exam_target === t))) throw new Error('A track has no questions');

  const existing = await readAll(db);

  // Match exact questions first, then same text (for corrected options).
  const unused = new Set(existing);
  const match = (row, keyOf) => {
    for (const old of unused) if (keyOf(old) === keyOf(row)) { unused.delete(old); return old; }
  };
  const pairs = rows.map((row) => ({ row, old: match(row, fullKey) }));
  for (const pair of pairs) pair.old ??= match(pair.row, textKey);
  const updates = pairs.filter((p) => p.old);
  const inserts = pairs.filter((p) => !p.old).map((p) => p.row);
  const deletes = [...unused].map((r) => r.id);
  console.log(`Database: ${existing.length} rows. Update ${updates.length}, insert ${inserts.length}, delete ${deletes.length}.`);

  if (!process.argv.includes('--apply')) return console.log('Preview only. Run again with --apply to make these changes.');

  const backup = path.join(dir, `backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(backup, JSON.stringify(existing, null, 2));
  console.log(`Backup written to ${backup}`);

  // Deletes come last, so a failure part way never leaves the bank empty.
  for (const { row, old } of updates) {
    const { error } = await db.from('questions').update(row).eq('id', old.id);
    if (error) throw error;
  }
  for (let i = 0; i < inserts.length; i += 50) {
    const { error } = await db.from('questions').insert(inserts.slice(i, i + 50));
    if (error) throw error;
  }
  for (let i = 0; i < deletes.length; i += 100) {
    const { error } = await db.from('questions').delete().in('id', deletes.slice(i, i + 100));
    if (error) throw error;
  }
  console.log('Done.');
}

main().catch((error) => {
  console.error('Stopped:', error.message);
  process.exitCode = 1;
});
