# Fixes, 22 December 2026

## Do this before and after deploying
1. In Vercel, set `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_ADMIN_CHAT_ID`, `TELEGRAM_WEBHOOK_SECRET` and `GOOGLE_SHEET_URL` (see `.env.example`). Put the same values in `.env.local`.
2. Redeploy your Google Apps Script to get a new URL. The old one is public. Disable the old deployment.
3. Deploy this code.
4. Run `supabase/001_security_and_progress.sql` in the Supabase SQL editor.
5. Preview the question update with `npm run questions:check`, then run `npm run questions:apply`. It backs up the table and keeps existing question ids.
6. Register the webhook: `node scripts/set-webhook.js https://uatprep-pro.vercel.app`
7. In the GitHub repo, stop tracking the answer keys (`git rm --cached data/question-bank/*.json` plus the old root files), and make the repo private or rewrite history.

## Changed
- Security: webhook secret, server-only database access, row level security script, admin re-checks, no locked content sent to the browser, upgraded packages.
- Progress is saved per question and graded on the server. Old `subject_mastery` totals are no longer shown.
- Maths progress, Telegram Reject, payment alerts, streak, scores and totals fixed.
- Questions: duplicates removed, flagged answers corrected, options shuffled. Unfixable ones are in `data/question-bank/needs-review.json`.

- Second pass: safer question import, checkout date, exam state reset between tracks, page title, Node 20 compatible tests.

## AI features, 23 December 2026
- Question verifier (`npm run ai:verify`) with a human review page at `/admin/reviews` and precision/recall measurement.
- "Why was I wrong?" tutor on the exam screen, with access checks, a daily limit, caching and a report button.
- Model and provider are set by environment variables (`docs/AI.md`).
- `npm run questions:pull` saves admin corrections back to the question files.
- Run `supabase/002_ai_features.sql` before using them.
- Tested against a fake model server and a fake database API; the SQL was tested on PostgreSQL 16. Not yet run against real Groq or Supabase.

## Not verified
- Most answers in the question bank. Only flagged ones were checked, and many of those were wrong.
- Google login, real Supabase, real Telegram and the Google Sheet.

## 24 December 2026
- AI Tutor panel is now always visible: hint before answering, AI summary after.
- Run `supabase/002_ai_features.sql` again (it now allows hints).
- Google sign-in waits up to 20 s on slow connections. Signed-out students are told to sign in to save progress.
- `npm run typecheck` no longer fails on old files in `.next`.

## Version 4: dashboard, mock exams and redesign
- Dashboard built from real answers: accuracy, strengths, weaknesses, streak, daily goal, 14-day activity, AI study coach.
- New: timed mock exam (`/mock`), mistake review and subject practice. Free users get these on the free questions only.
- New home page, navigation and login screen. Plain wording on the exam screen.
- Removed the sample testimonials and claims the app could not support. Add real student quotes when you have permission.
- No new database changes. The coach uses the same AI key and daily limit as the tutor.

## Home page, mock exam and dashboard update
- Animated 3D home page with link cards, the two-exam summary, support promises and AI features.
- Mock exam: study mode (instant explanation and pro tip) and exam mode, question map, flags, keyboard shortcuts, subject scores, mistake filter.
- Dashboard: skill radar, coverage donut, daily activity and accuracy trend from saved answers.
- New README with screenshots. No new SQL and no new packages.

## AI chat, grounded report and home page motion
- Premium per-question chat (streamed, signed history, server-side premium check).
- Study report: facts from code, wording from the model, numbers validated, rule-based fallback, print to PDF.
- `npm run ai:eval` to measure the tutor.
- Home page: particle network, chat demo, AI pipeline, subject ticker, draggable 3D subject ring. Exam summary moved out (still on /about-uat).
- Optional setting `AI_CHAT_DAILY_LIMIT`. No new SQL or packages.
