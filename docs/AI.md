# AI features

## Setup
1. Run `supabase/002_ai_features.sql` in the Supabase SQL editor.
2. Get a key at https://console.groq.com/keys and put the AI settings from `.env.example` in `.env.local` (and in Vercel).
3. `npm run ai:check` must print OK twice.

## Question verifier
In Windows PowerShell, `npm run ... --` can drop options. Use `node scripts/verify-questions.mjs --limit 5 --dry-run` instead.

- `npm run ai:verify -- --limit 5 --dry-run`, then `npm run ai:verify -- --limit 20`.
- Review flagged questions at `/admin/reviews` (admin role required). Nothing changes until you save.
- After reviewing, run `npm run questions:pull` so a later `questions:apply` does not undo your fixes.
- Measure it: `npm run ai:verify -- --sample 60`, label `data/question-bank/gold.json`, then `npm run ai:verify -- --eval`.

## AI Tutor
- A panel under the answer options on every unlocked question. It shows when an API key is set (`AI_TUTOR_ENABLED=false` hides it).
- Before answering it gives a hint; after answering it gives a short summary and explanation. Students must be signed in.
- Questions the verifier flagged are blocked until you review them. Unchecked questions carry a warning
  (`AI_TUTOR_REQUIRE_VERIFIED=true` blocks them too).
- Replies are cached per question and option; each student has a daily limit for new ones.

## Changing model or provider
Change `AI_TUTOR_MODEL`, `AI_VERIFIER_MODEL`, `AI_BASE_URL` or `AI_API_KEY`, restart, run `npm run ai:check`.
It works with OpenAI-compatible APIs. Cached tutor text stays until the question changes; to regenerate it,
run `delete from tutor_explanations;`.
