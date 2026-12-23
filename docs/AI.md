# AI features: what is ready and what is not

**Ready:** `lib/ai/client.ts` (server-only model call), `lib/ai/parse.mjs` (output validation),
`supabase/002_ai_features.sql` (tables), environment variables. **No AI feature is built or switched on.**

## 1. Question verifier (build first)
- `scripts/verify-questions/`: ask the model without the stored answer, validate with `parseVerdict`,
  write disagreements to `question_reviews`.
- Review tab in `/admin`. Reuse the admin re-check used for payments. Never change answers automatically.
- Hand-label 50 to 100 questions and report precision and recall.

## 2. "Why was I wrong?" tutor (build second)
- `app/api/tutor/route.ts`. Accept only a question id and a choice.
- Return 404 unless `tutorEnabled()`. Require a session and the same access check as `submitAnswer`.
- Read `tutor_explanations` first; limit requests per student with `ai_usage`.
- Use only verified questions. Fall back to the stored explanation on any error.
