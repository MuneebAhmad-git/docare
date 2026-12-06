# DoCare – Project Overview

## About

DoCare is a personal health management web app. Users track workouts, sleep, nutrition, water, activity and health records, plan their training week, and chat or talk to an AI wellness assistant that can log entries for them (after confirmation).

> DoCare gives general wellness information only. It is not medical advice, diagnosis or treatment.

## Features

- Dashboard with daily goal ring, weekly chart and quick water logging
- Workouts with a grouped exercise dropdown, and a weekly workout plan
- Sleep, nutrition, activity and health record tracking
- AI assistant: chat or voice, optional use of a 7-day data summary, and logging of water, activity, sleep, workouts and meals (every entry needs the user's confirmation)
- Search, daily reminders, light and dark themes, mobile navigation
- Account tools: report a problem or suggestion, delete account and all data

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Supabase (Auth + PostgreSQL with Row Level Security), Groq API (chat and Whisper transcription), Cloudflare Turnstile, Vercel.

## Getting started

The repository uses the SHA-256 Git object format, so use a recent version of Git. The app lives in the `docare/` folder.

```bash
cd docare
npm install
cp .env.example .env.local   # on Windows PowerShell: Copy-Item .env.example .env.local
```

1. Create a Supabase project and run `docs/schema.sql` in the SQL Editor.
2. Fill in `.env.local` (see `.env.example`). Never commit it.
3. Start the app:

```bash
npm run dev
```

Open http://localhost:3000.

## Environment variables

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key (public) |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret key, server only, used to delete accounts |
| `AI_API_KEY` | Groq API key, server only |
| `AI_MODEL` | Optional chat model override |

## Security and privacy

- Row Level Security: every user can only read and write their own rows.
- Secrets stay on the server; only `NEXT_PUBLIC_` values reach the browser.
- AI data sharing is off by default; health records are never sent to the AI.
- Per-user rate limits on AI chat, voice and feedback; Turnstile CAPTCHA on login and sign-up.
- AI entries are validated on the server and saved only after the user confirms.
- Users can delete their account and all data from Settings.

## Deployment

Deployed on Vercel with the Vercel CLI (`npx vercel --prod` from the `docare/` folder), because Vercel cannot clone SHA-256 repositories. Environment variables are set in the Vercel project settings.

## Documentation

- `docs/ERD.md`: original preliminary database design
- `docs/DATABASE_SCHEMA.md`: implemented schema and security notes
- `docs/schema.sql`: SQL to recreate the database
- `docs/FRONTEND_DESIGN.md`: initial frontend design