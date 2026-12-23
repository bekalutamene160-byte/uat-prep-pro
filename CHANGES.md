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
- AI groundwork added (see `docs/AI.md`). `supabase/002_ai_features.sql` can wait until you build the features.

## Not verified
- Most answers in the question bank. Only flagged ones were checked, and many of those were wrong.
- Google login, real Supabase, real Telegram and the Google Sheet.
