# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**QSTP Radar** — a hackathon MVP for proactive startup portfolio monitoring and amplification. The core loop:

```
Signal → Portfolio Update → Review Card → Founder Validation → Content → Publish
```

This is **not** a chatbot, CRM, or social scheduler. WhatsApp and Slack are communication channels; LinkedIn/Instagram are output channels. The product's core value is portfolio signal intelligence.

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend + API | Next.js (App Router) + Tailwind + shadcn/ui |
| Database | Supabase Postgres |
| Scheduled jobs | Supabase Cron (MVP: manual "Run Radar Scan" button) |
| AI | Fireworks AI (all calls via `adapters/ai/fireworksAdapter.ts`) |
| Web extraction | Firecrawl → Apify → ScrapingBee → custom fetch |
| Excel import | SheetJS |
| WhatsApp | Twilio Sandbox (fallback: `MockWhatsAppAdapter`) |
| Slack | One slash command `/qstp` (fallback: mock panel) |
| Social posting | Copy/export + mock publish for MVP |
| Deploy | Vercel + Supabase |

## Key Architecture Rules

**Use adapters for every external integration.** All integrations live behind an adapter interface so mock and real implementations are swappable without touching services.

**All AI output must be Zod-validated.** Fireworks (open-source models) may return malformed JSON. Pattern: call → parse → Zod validate → retry once with stricter prompt → fallback template.

**AI for semantics only; deterministic code for logic.** Use Fireworks for classification, summarization, message parsing, content generation. Use plain code for scoring, status transitions, permission checks, embargo logic, publish eligibility.

**No automatic public posting.** Before any publish/export: `validation_status === 'confirmed'`, `public_participation_status === 'approved' | 'approved_with_edits'`, embargo date cleared, rejected startups excluded.

**LinkedIn/Instagram are mock-publish for MVP.** `SocialPublisherAdapter` returns `{ status: 'mock_published' }`. Real adapters come post-MVP.

## Project File Structure (to be created)

```
app/
  dashboard/page.tsx
  startups/page.tsx
  review-cards/page.tsx
  agents/page.tsx
  content-studio/page.tsx
  api/
    excel-import/route.ts
    scan/run/route.ts
    ai/{classify-signal,parse-message,generate-content}/route.ts
    whatsapp/{send,webhook}/route.ts
    slack/command/route.ts
    social/publish/route.ts

services/           # Business logic (startupService, signalService, reviewCardService, etc.)
adapters/
  ai/fireworksAdapter.ts
  extraction/{firecrawl,apify,scrapingBee,customFetch}Adapter.ts
  messaging/{twilioWhatsApp,mockWhatsApp}Adapter.ts
  slack/{slack,mockSlack}Adapter.ts
  social/{mockSocialPublisher,linkedIn,instagram}Adapter.ts
lib/
  supabase.ts       # Supabase client
  scoring.ts        # Hybrid importance scoring (rule-based weights)
  zodSchemas.ts     # All Zod schemas including AI output validation
  excel.ts          # SheetJS parsing helpers
  hash.ts           # Content hash for change detection
  security.ts       # Slack signing secret verification
supabase/
  functions/        # Edge Functions (whatsapp-webhook, etc.)
```

## Core Data Objects

Three distinct concepts — do not conflate:

| Object | Meaning |
|---|---|
| `Signal` | Raw detected information from a source |
| `PortfolioUpdate` | Structured milestone record (the most important table) |
| `ReviewCard` | Operational workflow item QSTP acts on |

### Portfolio Update — key status fields

- `validation_status`: `pending | confirmed | needs_edits | inaccurate | internal_only`
- `public_participation_status`: `pending | approved | approved_with_edits | rejected | embargoed | partial_approval`

These are **separate** — a founder can confirm accuracy but reject public posting.

### Importance Scoring (hybrid)

Fireworks suggests `milestone_type` + `confidence`. Rule-based weights calculate final `importance_score`:

```ts
// Milestone base weights
{ funding: 95, poc_pilot: 90, partnership: 85, product_launch: 75,
  award_recognition: 70, media_mention: 60, hiring_growth: 60,
  event_participation: 45, low_activity: 40, manual_post_request: 80 }

// Score factors: milestone 30%, strategic impact 20%, source reliability 15%,
// freshness 10%, stage relevance 10%, founder validation 10%, AI confidence 5%
```

## Database Schema

10 core tables in Supabase Postgres (full SQL in `QSTP_Radar_Architecture.md` § 11.2):

`startups`, `resources`, `signals`, `portfolio_updates`, `review_cards`, `agent_messages`, `slack_agent_requests`, `generated_content`, `scan_jobs`, `scan_job_items`

MVP uses `uuid[]` arrays for multi-startup relations (e.g. `startup_ids uuid[]`). Production normalizes these into join tables.

Two dashboard views: `dashboard_review_cards` (cards + importance scores + startup names), `dashboard_metrics` (counts for widgets).

## Required Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY      # server-side only, never expose to client
FIREWORKS_API_KEY
FIREWORKS_MODEL
FIRECRAWL_API_KEY
TWILIO_ACCOUNT_SID
TWILIO_AUTH_TOKEN
TWILIO_WHATSAPP_FROM
SLACK_SIGNING_SECRET
SLACK_BOT_TOKEN
APP_BASE_URL
```

## Slack Command

One slash command: `/qstp`. Supported: `top`, `pending`, `ask [startup] [message]`, `generate linkedin [theme]`. Verify Slack signing secret on every request. Respond within Slack's 3-second timeout (defer slow ops).

## WhatsApp Webhook Security

Validate Twilio request signature when possible. MVP fallback: restrict endpoint + log carefully. Store all inbound messages to `agent_messages` before parsing intent.

## MVP Implementation Order

1. Supabase schema + seed data → dashboard
2. Review card list/detail + statuses
3. Fireworks content generation
4. Twilio WhatsApp outbound + inbound webhook
5. Slack `/qstp` command
6. SheetJS Excel import + resource creation
7. Firecrawl extraction + manual "Run Scan" button
8. LinkedIn/Instagram draft generation + copy/mock publish
9. Metrics, status badges, demo data polish

## Reference Documents

- `QSTP_Radar_Final_PRD.md` — full product requirements, flows, user stories
- `QSTP_Radar_Architecture.md` — tech decisions, adapters, detailed flows, SQL schema
- `QSTP_Radar_SCHEMA.md` — schema object model and MVP design choices
