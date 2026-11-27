# Income Engine

A sales website plus a private CRM for one offer: **booking websites for Egypt tour operators, Nile boats and boutique hotels**. The strategy, pricing and 7-day plan are in [docs/PLAN.md](docs/PLAN.md). How to find prospects is in [docs/PROSPECTING.md](docs/PROSPECTING.md).

- **Public site** (`/`): headline, problem, live portfolio (real sites only), packages in USD and EGP, FAQ, WhatsApp buttons, a lead form with consent, a privacy notice, SEO (metadata, JSON-LD, sitemap, robots) and optional analytics.
- **CRM** (`/crm`, password-protected, local only by default) has:
  - Today dashboard: the single next action, a daily checklist, cash vs signed vs projected, MRR, and conversion by stage.
  - Prospects with 11 stages and follow-up scheduling (+2, +3, +5 days).
  - Message drafts in EN and AR for WhatsApp, email, IG, LinkedIn, follow-ups, deposit requests and referral requests.
  - A printable proposal and invoice/receipt per prospect.
  - A money page for payments and expenses.
- **Coach** (`npm run coach`): a start-of-day briefing from the real data, saved to `reports/<date>.md`.

Nothing is sent automatically. The CRM writes the draft and opens WhatsApp or email pre-filled; you press send, then click **Mark sent**.

## Setup

```bash
cd ~/Desktop/income-engine
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD and SESSION_SECRET (openssl rand -hex 32)
npm run import               # pulls your existing prospect lists from the Desktop (safe to re-run)
npm run dev                  # http://localhost:3175 (site) and http://localhost:3175/crm
```

The `.env.local` created on 2026-10-12 already has a random password and secret. To pick your own password, edit `ADMIN_PASSWORD` in that file and restart.

## Daily routine (about 2 hours)

1. Run `npm run coach` (or open `/crm`) and do the single most important action first.
2. Answer replies within the hour, then send due follow-ups.
3. Send 10 first messages. Use **Open WhatsApp**, edit, send, then **Mark sent**.
4. Research 10 new prospects (`/crm/prospects?new=1`).
5. Log every reply, meeting, proposal and win. Record money only when it lands in your account.

## Money rules in the code

- **Revenue = payment rows.** "Won" stores the signed price, which shows as *Signed* and *Outstanding*, never as cash.
- **Projected pipeline** (estimates × stage probability) is labelled "projected" and kept apart from cash.
- Each payment and expense is stored in its own currency, with a USD value at the `.env.local` FX rate on the day it was entered.

## Deploying the public site

The CRM uses SQLite on your laptop. That keeps client data private and costs nothing. Deploy only the public site:

```bash
npx vercel@latest deploy --prod
```

In Vercel, set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP` and, optionally, `NEXT_PUBLIC_CALENDAR_URL`, `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` or `NEXT_PUBLIC_GA_ID`. On Vercel the CRM is switched off automatically (it returns 404), so form leads go:

- to WhatsApp, always (the visitor taps the pre-filled message), and
- to `LEAD_WEBHOOK_URL` if you set it. A free Google Apps Script web app that appends a row to a Sheet works well. Add those leads to the CRM by hand.

Vercel's free Hobby plan is meant for personal, non-commercial use. For a sales site that's fine to start, but move to Cloudflare Pages (free, commercial use allowed) or Vercel Pro when you start hosting paid client sites.

To run the CRM online later, swap `src/lib/db.ts` for hosted SQLite (Turso) or Postgres (Neon, free tier). Both need an account, so that's your call.

## External services and costs

| Need | Default (free) | Paid option |
|---|---|---|
| Hosting (public site) | Vercel Hobby / Cloudflare Pages | Vercel Pro $20/mo |
| Lead capture when deployed | WhatsApp hand-off | `LEAD_WEBHOOK_URL` (free Apps Script / Make) |
| Booking calls | WhatsApp message | Cal.com free link in `NEXT_PUBLIC_CALENDAR_URL` |
| Analytics | none | GA4 (free, needs cookie consent for EU visitors) or Plausible (~$9/mo, cookie-free) |
| AI replies for Premium clients | existing Gemini-based demo | Claude/Gemini paid API (cents per conversation) |

## Tests

```bash
npm test
```

There are 21 tests covering:
- stage transitions and the follow-up cadence
- the opt-out block
- the rule that revenue counts only from payments
- outstanding balances, retainers and net cash
- the funnel
- task priority
- the coach diagnosis
- templates (no fake "I noticed" lines, opt-out text)
- session signing and expiry
- form validation

## Files

```
src/lib/offer.ts        packages, retainers, terms (edit prices here)
src/lib/pipeline.ts     stages, actions, money, metrics, next tasks, coach
src/lib/templates.ts    message drafts (EN/AR)
src/lib/auth.ts         password check + signed session cookie
src/app/page.tsx        public sales site
src/app/api/lead        form endpoint (validation, honeypot, rate limit)
src/app/crm/**          dashboard, prospects, proposal, invoice, money
scripts/import-existing.ts  imports Desktop prospect lists
scripts/coach.ts        daily briefing
data/engine.db          your data (git-ignored; back it up)
```
