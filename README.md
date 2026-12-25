<div align="center">

# 🎓 UAT Prep Pro

**AI-powered entrance exam preparation for Addis Ababa University (AAU) and AASTU/ASTU applicants in Ethiopia**

[Live site](https://uatprep-pro.vercel.app) · [AI design notes](docs/AI.md) · [Change log](CHANGES.md)

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![React](https://img.shields.io/badge/React-19-149eca) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ecf8e) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8)

![Home page](docs/screenshots/home.png)

</div>

## Why it exists

One entrance exam decides where a student studies. UAT Prep Pro gives applicants a question bank with explanations, exam practice under time pressure, and feedback on what to study next, priced in birr and payable through CBE or Telebirr.

## Highlights

| Feature | What the student gets |
|---|---|
| Question bank | 770 questions: 425 AAU (Verbal, Quantitative, Analytical) and 345 AASTU/ASTU (Maths, Physics, Chemistry, Biology, English) |
| Mock exam | **Study mode** (answer, check, read the explanation) or **Exam mode** (timed, scored at the end). Question map, flags, keyboard shortcuts, per-subject score, mistake filter |
| AI hint and summary | A hint before answering and a short explanation afterwards |
| AI tutor chat (premium) | A streamed conversation about any question in the unlocked track |
| AI study report | Priorities and a seven-day plan from the student's own results, printable as PDF |
| Dashboard | Skill radar, bank coverage, daily activity, accuracy trend, strengths and weaknesses |
| Practice | By subject, or only the questions previously answered wrong |
| Payments | Manual CBE / Telebirr verification, approved in the admin page or from Telegram |

| Dashboard (test data) | Mock exam, study mode |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Mock exam](docs/screenshots/mock.png) |

## AI engineering

The model is one component inside a system that decides what it may see and checks what it says.

```mermaid
flowchart TD
  A[Student answers] --> B[Server grades and saves]
  B --> C[Code computes accuracy, priorities and plan]
  C --> D[Model writes wording as JSON]
  D --> E{Shape and numbers match the facts?}
  E -->|yes| F[Report shown]
  E -->|no, after one retry| G[Rule-based wording]
  G --> F
  Q[Premium chat message] --> H[Access, limit and signed-history checks]
  H --> I[Prompt grounded in one question]
  I --> J[Streamed reply]
```

| Problem | Design |
|---|---|
| Models invent figures | Figures come from code; numbers in model text are validated, with a deterministic fallback |
| A tutor can give the answer away | The answer key is left out of the prompt until the student answers |
| Browser-held chat history can be forged | Assistant turns are HMAC-signed per student and question |
| Stored answer keys can be wrong | A second model re-solves questions; disagreements go to human review |
| Quality needs measuring | `npm run ai:eval` tests answer hiding, agreement with the key and prompt override |
| Cost and lock-in | Caching, daily limits, any OpenAI-compatible provider |

| AI study report (test data) | Premium chat (stand-in model) |
|---|---|
| ![Study report](docs/screenshots/report.png) | ![Chat](docs/screenshots/chat.png) |

Details are in [docs/AI.md](docs/AI.md).

## Architecture

```mermaid
flowchart LR
  S[Student browser] --> N[Next.js on Vercel]
  N -->|Google sign-in| G[NextAuth]
  N -->|server only| D[(Supabase Postgres)]
  N -->|OpenAI-compatible API| L[LLM provider]
  T[Telegram bot] -->|signed webhook| N
```

## Engineering decisions

- **Access is enforced on the server.** Locked questions reach the browser as empty placeholders, and mock exams are sent without answers.
- **The database key stays on the server.** The browser never queries Supabase directly, and row level security is enabled on the app tables.
- **Model output is rendered as plain text**, and students can report an explanation.
- **Little personal data goes to the model.** The coach receives study statistics, not the student's name or email.

## Run it locally

Requires Node.js 20.9 or newer, a Supabase project and a Google OAuth client.

```bash
npm install
cp .env.example .env.local      # PowerShell: Copy-Item .env.example .env.local
# fill in .env.local, then run supabase/001_security_and_progress.sql and 002_ai_features.sql
npm run questions:apply         # loads the question bank
npm run dev                     # http://localhost:3000
```

| Command | Purpose |
|---|---|
| `npm test` | Unit tests for access rules, AI guardrails, report validation and progress insights |
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm run build` | Production build |
| `npm run questions:check` | Preview question bank changes without writing |
| `npm run ai:check` | Test the AI provider settings |
| `npm run ai:eval` | Measure the tutor on real questions |
| `npm run ai:verify` | Re-check answer keys with the model |

For Google sign-in, add `<your-url>/api/auth/callback/google` as an authorised redirect URI. For Telegram approvals, run `node scripts/set-webhook.js <your-https-url>`.

## Project layout

```text
app/          pages, server actions and API routes (exams, mock, dashboard, checkout, admin; chat, tutor, coach)
components/   shared UI, AI tutor and chat, home page motion
lib/          auth, access rules, progress insights, AI client
data/         question bank JSON
scripts/      data loading, AI verification, webhook setup
supabase/     SQL migrations
tests/        unit tests
```

## Limitations

- AI answers can be wrong, and not every answer key has been verified by a person.
- Payments are approved by hand; there is no payment gateway integration.
- Progress stores the latest attempt for each question, not the full attempt history.
- Exam rules, fees and dates change. Confirm them with the university. This project is not affiliated with AAU, AASTU or ASTU.

## Author

Built by **Bekalu Tamene (BK)**, AI engineering student, Addis Ababa.
