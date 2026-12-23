# UAT Prep Pro

Entrance exam practice for AAU and AASTU/ASTU applicants in Ethiopia.

**Stack:** Next.js (App Router), React, Tailwind CSS, Supabase, NextAuth (Google), Telegram Bot API.

## Run locally

```bash
npm install
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
npm run dev
```

`npm run questions:check` previews the question bank update; `npm run questions:apply` writes it.

## Layout

| Path | Contents |
|---|---|
| `app/` | Pages and API routes (folder names are URLs) |
| `app/exams/` | Question screen and server actions |
| `app/dashboard/` | Progress page and `sync` route |
| `app/checkout/`, `app/admin/` | Manual payment submission and approval |
| `app/api/` | Auth and Telegram webhook |
| `components/` | Shared UI |
| `lib/` | Auth and Supabase setup |
| `data/question-bank/` | Question JSON files |
| `scripts/` | Data loading |
| `_archive/` | Unused or empty files, kept for reference and excluded from checks |

## Known issues

See `CHANGES.md` for setup steps and what is still unverified. Run `npm test`, `npm run typecheck` and `npm run lint`.
