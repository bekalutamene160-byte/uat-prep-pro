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

## Premium chat (`POST /api/chat`)
| Concern | How it is handled |
|---|---|
| Who may use it | Signed-in students who unlocked that track, checked on the server |
| Grounding | One question per conversation: text, options, passage, the student's choice, official answer and explanation |
| Answer leaking | Before an answer is chosen, the key and explanation are not put in the prompt. The model can still work the problem out, so the prompt also forbids naming an option |
| Unchecked keys | Questions under review are discussed without the key; unverified keys are labelled to the model |
| Forged history | Every assistant reply is signed (HMAC) for that student and question; unsigned or edited turns are rejected |
| Cost | 12 messages of context, 500 characters per message, daily limit (`AI_CHAT_DAILY_LIMIT`, default 60) |
| Output | Streamed, reasoning tags removed, rendered as plain text |

## Study report (`POST /api/coach`)
Code decides the facts (accuracy, strengths, priorities, the 7-day plan). The model writes only the summary,
advice and task wording as JSON. The reply is rejected if its shape is wrong or it contains a number that is not
in the facts; it gets one corrective retry, then the app uses rule-based wording and says so.
The check covers numbers and structure, not the quality of the advice.

## Evaluation
`npm run ai:eval -- --track AAU --limit 10` sends real questions to your configured model and reports how often it
keeps the answer hidden, agrees with the official key, and resists an instruction override. It writes nothing.
It makes 3 requests per question and waits `AI_VERIFIER_DELAY_MS` between them to respect free rate limits.
In PowerShell use `node scripts/ai-eval.mjs --track AAU --limit 10`.

## Changing model or provider
Change `AI_TUTOR_MODEL`, `AI_VERIFIER_MODEL`, `AI_BASE_URL` or `AI_API_KEY`, restart, run `npm run ai:check`.
It works with OpenAI-compatible APIs. Cached tutor text stays until the question changes; to regenerate it,
run `delete from tutor_explanations;`.
