# QSTP Radar — Codex Build Plan

This document is the master execution plan for delegating the QSTP Radar build to Codex.

It contains:

1. Pre-flight decisions you must lock down before Phase 0.
2. Eight phased prompts, each self-contained and ready to paste.
3. Verification gates between phases.
4. Anti-patterns to call out so Codex doesn't drift.

Every prompt is written to be **paste-ready**. Codex has no memory between prompts, so each one re-establishes context, paths, and constraints.

---

## Pre-Flight: Decisions to Lock Before Phase 0

These ambiguities exist in the PRD/Architecture/Schema docs. Resolve them now or Codex will invent answers.

| # | Question | Recommended answer |
|---|---|---|
| 1 | Auth model for MVP? | No auth. Single hardcoded "QSTP Operator" user. RLS off, service-role key server-side only. |
| 2 | Edge Functions or Next.js API? | All Next.js API routes. Reason: consistent infra, no cold-start surprises during demo. |
| 3 | Multi-startup grouping rule? | Same `milestone_type` + within last 7 days + ≥2 distinct `startup_ids`. Deterministic, no AI. |
| 4 | Content hash algorithm? | `sha256(normalized_text)` where normalized = lowercase + collapse whitespace + strip nav/footer. |
| 5 | Twilio demo phone? | Pre-register ONE demo number with the Sandbox. Fall back to `MockWhatsAppAdapter` for everything else. |
| 6 | Fireworks model? | `accounts/fireworks/models/llama-v3p1-70b-instruct` (or whichever the team has access to). Set in env. |
| 7 | Pre-cached AI fallback responses? | Yes — store 3 known-good outputs (one classification, one parse, one content) as JSON fixtures for demo safety. |
| 8 | Embargo timezone? | All timestamps UTC in DB. Display in `Asia/Qatar` (UTC+3). |

**Schema patches to apply before Phase 1:**

- Add `CHECK` constraints on all enum-like text columns (`milestone_type`, `validation_status`, `public_participation_status`, `qstp_status`, `card_type`, `channel`).
- Add `provider_message_id text unique` to `agent_messages` for webhook idempotency.
- Add `content_hash text` to `signals` for dedup.
- Add indexes: `agent_messages(startup_id, created_at desc)`, `review_cards(qstp_status, created_at desc)`, `portfolio_updates(importance_score desc, created_at desc)`, `resources(status, last_checked_at asc)`.

---

## Required Skill Set (what Codex must demonstrate)

These are the non-negotiable competencies. If a Codex output skips any of them, reject and re-prompt.

1. **Adapter pattern discipline** — every external call goes through an interface, not a direct SDK call in a route handler.
2. **Zod-validate-then-retry** — every AI response is parsed, validated, and on failure retried once with a stricter prompt before falling back to a template.
3. **Slack raw-body verification** — knows that `req.json()` breaks signature verification in Next.js App Router; uses `req.text()` then HMAC-SHA256.
4. **Webhook idempotency** — uses Twilio's `MessageSid` and Slack's `event_id` as unique keys to prevent duplicate processing on retries.
5. **Server-only secrets** — `SUPABASE_SERVICE_ROLE_KEY`, `FIREWORKS_API_KEY`, `TWILIO_AUTH_TOKEN`, `SLACK_SIGNING_SECRET` never appear in client bundles. Uses `lib/env.ts` with separate `serverEnv` / `clientEnv` exports.
6. **Publish safety gating** — content cannot be published unless validation = confirmed AND public_participation in (approved | approved_with_edits) AND embargo cleared AND startup not in rejected list. This is enforced in deterministic code, not prompts.
7. **Hybrid scoring** — AI suggests `milestone_type` + `confidence`; rule-based code computes the final `importance_score` using fixed weights.
8. **Type safety end-to-end** — DB types generated from Supabase, services typed against them, Zod schemas mirror DB enums via `z.enum(...)`.

---

## The Eight Phases

| Phase | Theme | Demo gate |
|---|---|---|
| 0 | Foundations | `npm run dev` boots, env validates, Supabase pings |
| 1 | Schema + seed | Tables exist, seed runs, data visible in Studio |
| 2 | Read-only UI | Click through dashboard, startups, review cards |
| 3 | Adapter scaffolding + mocks | Every adapter exists, all mocked, Fireworks live but Zod-validated |
| 4 | Excel import + resources | Upload xlsx, see startups + default resources |
| 5 | Scan engine + content generation | Run Scan button creates updates; generate post in Content Studio |
| 6 | Twilio WhatsApp + Slack `/qstp` | Round-trip founder validation; Slack triggers WhatsApp |
| 7 | Firecrawl + multi-startup + polish | Real extraction on 1-2 sources, narrative grouping, demo-ready |

## Phase Execution Log

| Phase | Status | Completed On | Notes |
|---|---|---|---|
| 0 | ✅ Completed | 2026-05-03 | Next.js 14 + TS strict + Tailwind + shadcn/ui initialized. Added `lib/env.ts`, `lib/supabase.ts` (+ server-only service client), route placeholders, scaffold barrels, `.env.example`, and README setup instructions. Acceptance evidence: `pnpm build` fails loudly with explicit missing env var names. `pnpm dev` boot verification is blocked in this environment by port bind permission (`EPERM` on `0.0.0.0:3000`). |
| 1 | ✅ Completed | 2026-05-03 | Added `supabase/migrations/0001_initial_schema.sql`, `supabase/migrations/0002_views.sql`, deterministic `supabase/seed.ts`, `lib/database.types.ts`, and `lib/zodSchemas.ts`. Static checks pass (`pnpm lint`, `pnpm exec tsc --noEmit`). Remote verification against `pwqgybvapanksgusnmgt` passed: `supabase db push` succeeded, `supabase gen types typescript --linked` succeeded, seed ran twice successfully (`Seed complete` both runs), and `review_cards` count verified as `4` after reruns. |
| 2 | ✅ Completed | 2026-05-03 | Implemented typed read services (`startupService`, `reviewCardService`, `portfolioUpdateService`, `dashboardService`) with optional injected client and server-side defaults. Built read-only routes: `/dashboard`, `/startups`, `/startups/[id]`, `/review-cards`, `/review-cards/[id]`, `/agents`, `/content-studio` using Server Components for data fetching. Added interactive `StartupTable` sorting + review-card tabs as client-only interactive bits. Added shared `StatusBadge` color map and unified `Asia/Qatar` datetime formatting utility. Validation: `pnpm lint` clean, `pnpm exec tsc --noEmit` clean, and `pnpm build` succeeded with `.env.local`. |
| 3 | ✅ Completed | 2026-05-03 | Implemented adapter scaffolding/factories for AI, messaging, Slack, social, and extraction with mock implementations. Added real `FireworksAdapter` with shared `callFireworksJson` helper implementing call → parse → Zod validate → one retry with stricter JSON instruction → fallback, plus 30s timeout handling. Added prompts + AI fixtures (`fixtures/ai/*.json`) and mock adapter-backed responses. Added deterministic `lib/scoring.ts` + `lib/hash.ts` and unit tests (`lib/scoring.test.ts`, `lib/hash.test.ts`) with Vitest config. Validation: `pnpm lint` clean, `pnpm exec tsc --noEmit` clean, `pnpm test` passed (5 tests), and `pnpm build` succeeded with `.env.local`. |
| 4 | 🟡 Implemented, verification pending | 2026-05-03 | Implemented server-side Excel import flow: `lib/excel.ts` parser (header normalization, required `name`, optional-column warnings, E.164 phone normalization for 8-digit Qatar numbers, URL validation with warnings), `startupService.bulkCreateStartups`, `resourceService.createDefaultResourcesForStartup`, `app/api/excel-import/route.ts` (multipart upload, file-type/size checks, clear partial-failure semantics), and client uploader `components/startups/ExcelImport.tsx` mounted on `/startups`. Added `scripts/build-sample-xlsx.ts` and generated `fixtures/sample-startups.xlsx` (10 rows). Validation: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm test`, and `pnpm build` all passed. Remaining gate to confirm manually: upload/re-upload behavior and warning rendering through the running app UI. |
| 5 | ✅ Completed | 2026-05-03 | Implemented `services/scanService.ts` with async manual scan job creation, candidate-signal classification, 30-day hash dedup, deterministic importance scoring, and atomic per-signal write bundling through `supabase/migrations/0003_phase5_scan_bundle.sql`. Added scan APIs (`/api/scan/run`, `/api/scan/[jobId]`), dashboard `RunScanButton`, publish-safety guards in `lib/publishGuards.ts`, `services/contentService.ts`, content APIs (`/api/ai/generate-content`, `/api/content/publish`), and upgraded `/content-studio` into a draft-generation/publish workflow. Remote verification against the linked Supabase project now passed after `0003_phase5_scan_bundle.sql` was pushed and the RPC binding bug in `scanService` was fixed: reseeding succeeded, a manual scan job completed with `processed=2`, both remaining candidate signals moved to `converted_to_update`, and counts advanced from 6→8 `portfolio_updates` and 4→6 `review_cards`. Content-generation acceptance also passed remotely: exclusion behavior produced `included_startup_ids` containing only NexaMind and `excluded_startup_ids` containing GreenCurrent, and the embargo scenario returned `EMBARGO_ACTIVE`. |
| 6 | ✅ Completed | 2026-05-03 | Implemented WhatsApp + Slack coordination surfaces end to end: `services/whatsappAgentService.ts`, `services/slackAgentService.ts`, Twilio/Slack adapters, `lib/security.ts`, and new routes for `/api/whatsapp/send`, `/api/whatsapp/webhook`, `/api/slack/command`, plus local simulation routes. Added `AskFounderButton` on review card detail and upgraded `/agents` with WhatsApp and Slack simulation panels for demo fallback. Functional verification against the linked Supabase project passed on the mock path: `sendValidationRequest()` produced outbound agent messages, `handleInboundMessage()` processed a founder confirmation without duplicate side effects, and `handleSlashCommand()` for `/qstp ask MediPulse please confirm the partnership` triggered outbound WhatsApp and returned a 200 Slack response payload. Real Twilio/Slack credentialed paths are wired but not live-verified here because `.env.local` still uses placeholder values. |
| 7 | 🟡 Implemented, live extraction/integration verification pending | 2026-05-03 | Implemented Firecrawl extraction adapter wiring, narrative grouping, health monitoring, demo seed/runbook, prompt snapshots, loading skeletons, and sonner toasts. `scanService` now supports `ENABLE_REAL_EXTRACTION=true` resource extraction before signal conversion, `services/narrativeService.ts` creates deterministic multi-startup opportunities, `/dashboard` now shows health degradation and narrative creation, `/content-studio` uses a dedicated multi-startup prompt path with snapshot tests, and `scripts/seed-demo.ts` + `DEMO_SCRIPT.md` now support the PRD 18.3 demo story. Verification passed for the seeded demo path against the linked Supabase project: `scripts/seed-demo.ts` prepared demo data successfully and `findNarrativeOpportunities()` returned a real partnership grouping across `GreenCurrent` and `NexaMind`. Remaining blocker: real Firecrawl extraction and fully remote scan-job execution still depend on applying `0003_phase5_scan_bundle.sql` to the linked database, but `supabase db push` remains blocked in this shell by remote Postgres auth for `cli_login_postgres`. |

Each prompt below is **what you paste into Codex**. Lines marked `// CONTEXT` are part of the prompt.

---

## Phase 0 — Foundations

**Goal:** A boot-able Next.js app with strict env validation, Supabase clients, and the adapter directory structure. No business logic.

```
You are building the foundation for QSTP Radar, a Next.js 14 App Router project that will become a portfolio monitoring SaaS for startup incubators. Read CLAUDE.md and QSTP_Radar_Architecture.md sections 2, 13, 14 in this repo before writing any code.

Create the following, and ONLY the following:

1. Next.js 14 App Router project at the repo root with TypeScript strict mode, Tailwind, and shadcn/ui initialized (button, card, badge, table, dialog, input, textarea, select, tabs).
2. `lib/env.ts` — server/client env validation using Zod. Export two objects: `serverEnv` (all secrets) and `clientEnv` (only NEXT_PUBLIC_*). Throw on missing vars at module load. The required vars are listed in QSTP_Radar_Architecture.md section 14.
3. `lib/supabase.ts` — two clients: `supabaseBrowser()` (uses anon key, for client components) and `supabaseService()` (uses service role key, server-only, marked with `import "server-only"`).
4. Empty directory scaffolding with a single `index.ts` barrel file in each:
   - `services/` `adapters/ai/` `adapters/extraction/` `adapters/messaging/` `adapters/slack/` `adapters/social/` `lib/` `components/dashboard/` `components/startups/` `components/review/` `components/agents/` `components/content/`
5. `app/layout.tsx` with a sidebar nav linking to /dashboard, /startups, /review-cards, /agents, /content-studio. Each route is a placeholder page that renders its name in an h1.
6. `.env.example` listing every required and optional env var from section 14, with comments explaining each.
7. `README.md` with `pnpm install`, `pnpm dev`, and "set up Supabase project + paste keys" instructions.

Constraints:
- Use pnpm.
- TypeScript strict mode, no `any`, no `@ts-ignore`.
- Do NOT create database migrations, services, or any business logic in this phase.
- Do NOT install Twilio, Fireworks, Firecrawl, or Slack SDKs yet.
- The app must boot with empty Supabase env vars failing loudly with a clear error message naming the missing var.

Acceptance check: after `pnpm dev`, every nav link loads its placeholder page without error. With env vars missing, the error message names the missing var.
```

---

## Phase 1 — Schema, Seed, and Generated Types

**Goal:** Database is alive with seed data; TypeScript knows about it.

```
You are continuing the QSTP Radar build. Phase 0 is complete. Read CLAUDE.md, QSTP_Radar_SCHEMA.md, and QSTP_Radar_Architecture.md section 11 before starting.

Create the database layer:

1. `supabase/migrations/0001_initial_schema.sql` — implement every table from QSTP_Radar_Architecture.md section 11.2 (startups, resources, signals, portfolio_updates, review_cards, agent_messages, slack_agent_requests, generated_content, scan_jobs, scan_job_items).

   Apply these MANDATORY patches on top of what the doc shows:
   - Add CHECK constraints for every enum-like text field. The exact enum values are in QSTP_Radar_Final_PRD.md section 14 (TypeScript types). Mirror those exactly.
   - Add `provider_message_id text unique` on `agent_messages` for webhook idempotency.
   - Add `content_hash text` on `signals`.
   - Add indexes:
     - `agent_messages(startup_id, created_at desc)`
     - `review_cards(qstp_status, created_at desc)`
     - `portfolio_updates(importance_score desc, created_at desc)`
     - `resources(status, last_checked_at asc nulls first)`
   - Add a `updated_at` trigger that sets `updated_at = now()` on every UPDATE for tables that have that column.

2. `supabase/migrations/0002_views.sql` — create `dashboard_review_cards` and `dashboard_metrics` views as described in QSTP_Radar_SCHEMA.md "Views" section.

3. `supabase/seed.ts` — runnable with `pnpm seed`. Seeds:
   - 5 startups across different sectors (HealthTech, FinTech, AI, ClimateTech, EdTech)
   - 3 resources per startup (website, linkedin, instagram)
   - 8 signals (mix of recent and week-old)
   - 6 portfolio_updates spanning all key milestone_types (funding, poc_pilot, partnership, product_launch, award_recognition, hiring_growth)
   - 4 review_cards in different qstp_status values (needs_review, pending_founder_validation, ready_for_content, published)
   - 2 generated_content rows (one draft, one mock_published)
   - 1 scan_job with 5 scan_job_items
   The seed must be idempotent (delete-then-insert by deterministic UUIDs).

4. `lib/database.types.ts` — generated via `supabase gen types typescript`. Commit it. Re-export common row types as named aliases (`type Startup = Database['public']['Tables']['startups']['Row']`, etc.).

5. `lib/zodSchemas.ts` — Zod schemas mirroring every enum from the SQL CHECK constraints (`MilestoneTypeSchema`, `ValidationStatusSchema`, `PublicParticipationStatusSchema`, `QstpStatusSchema`, `CardTypeSchema`, `ChannelSchema`). Derive TS types via `z.infer`. These are the single source of truth for enum values used across the app.

Constraints:
- One enum value list, expressed once. SQL CHECKs and Zod schemas must reference the same source — keep them in sync via a comment block at the top of `zodSchemas.ts` listing the values, and reference that comment from the SQL migration.
- All UUIDs in seed are hardcoded constants (so re-runs are deterministic).
- Seed script uses `supabaseService()`, never the anon client.

Acceptance check: `pnpm seed` runs twice with no errors. `select count(*) from review_cards` returns 4 both times. Generated types compile with no errors.
```

---

## Phase 2 — Read-Only UI

**Goal:** Every nav route renders real seeded data. No mutations yet.

```
You are continuing QSTP Radar. Phases 0-1 are complete. Read CLAUDE.md and QSTP_Radar_Final_PRD.md sections 13 (Dashboard Requirements) and 10 (Product Modules) before starting.

Build the read-only UI. Every page must use Server Components + `supabaseService()` for data fetching. No client-side data fetching in this phase except for the route placeholders that need interactivity later.

1. `services/` — one service file per domain object, each exporting plain async functions. Phase 2 needs only read methods:
   - `startupService.ts`: `listStartups()`, `getStartupById(id)`
   - `reviewCardService.ts`: `listReviewCards(filter?)`, `getReviewCardById(id)`
   - `portfolioUpdateService.ts`: `listPortfolioUpdates(filter?)`, `getPortfolioUpdateById(id)`
   - `dashboardService.ts`: `getDashboardMetrics()`, `getTopUpdates(limit)`, `getPendingApprovals()`
   All services accept an optional `client` param so tests can inject a mock; default to `supabaseService()`.

2. `/dashboard` — renders four widgets from `QSTP_Radar_Final_PRD.md` section 13.1:
   - MetricCard grid (active startups, updates this week, pending founder items, ready for content, posts published)
   - TopUpdates list (top 5 by importance_score)
   - PendingApprovals list (review_cards where qstp_status in pending_founder_validation, pending_public_approval)
   - QuietStartups list (startups with no portfolio_update in last 30d)

3. `/startups` — sortable table (StartupTable.tsx) with name, sector, stage, owner, # of updates, last activity. Click row → `/startups/[id]` showing profile per PRD section 13.3 (info, resources, portfolio_update timeline, content history, pending review cards).

4. `/review-cards` — Review Inbox per PRD section 13.2. Filterable by `qstp_status` via tabs. Each row shows title, startups (badges), milestone_type, importance_score, validation_status (StatusBadge), public_participation_status (StatusBadge), suggested_action. Click row → `/review-cards/[id]` showing full detail with portfolio_update breakdown and any related agent_messages.

5. `/agents` — two-pane layout. Left pane: WhatsAppAgentPanel showing recent agent_messages where channel='whatsapp'. Right pane: SlackAgentPanel showing recent slack_agent_requests. Both are read-only in Phase 2.

6. `/content-studio` — list of `generated_content` rows grouped by status. Click to view body. No editing yet.

7. `components/review/StatusBadge.tsx` — reusable badge with consistent color mapping per status type. Define the color map ONCE here and import it everywhere. Color guide: green = positive/done, amber = pending action, red = rejected/inaccurate, blue = in-progress, gray = archived/internal.

Constraints:
- Server Components only for data fetching. Use `"use client"` only for interactive bits (tabs, sortable headers).
- No `useEffect` for data loading.
- No mock data anywhere — every render comes from the seeded DB.
- All dates rendered in `Asia/Qatar` timezone using `Intl.DateTimeFormat`.
- Use shadcn/ui primitives only; no other component libraries.

Acceptance check: clicking through every nav route shows seeded data. Importance scores render to 1 decimal. Status badges use the same color across all pages.
```

---

## Phase 3 — Adapter Scaffolding + Mocks + Real Fireworks

**Goal:** Every external integration has its interface defined and a working mock. Fireworks is live with Zod retry-and-fallback.

```
You are continuing QSTP Radar. Phases 0-2 are complete. Read CLAUDE.md sections "Key Architecture Rules" and QSTP_Radar_Architecture.md sections 8 and 10 before starting.

Build the adapter layer. Every external integration becomes an interface with at least one mock implementation. Fireworks is the only one wired to a real API in this phase.

1. `adapters/ai/types.ts` — define interfaces:
   ```ts
   export interface AIAdapter {
     classifySignal(input: ClassifySignalInput): Promise<ClassifiedSignal>
     parseFounderMessage(input: ParseFounderMessageInput): Promise<ParsedFounderMessage>
     parseSlackCommand(input: ParseSlackCommandInput): Promise<ParsedSlackCommand>
     generateContent(input: GenerateContentInput): Promise<GeneratedContentDraft>
   }
   ```
   Define every input/output type. Output types must be `z.infer` from Zod schemas you define in `lib/zodSchemas.ts`.

2. `adapters/ai/fireworksAdapter.ts` — real Fireworks implementation. CRITICAL behaviors:
   - All four methods follow the same call→parse→validate→retry→fallback pattern. Implement this as a single helper `callFireworksJson<T>(prompt: string, schema: ZodSchema<T>, fallback: T): Promise<T>`.
   - On invalid JSON or Zod failure: retry ONCE with appended instruction "Your previous response failed JSON validation. Return ONLY valid JSON matching this exact shape: <schema description>".
   - On second failure: log and return the `fallback` value.
   - System prompts live in `adapters/ai/prompts.ts`, one constant per method.
   - Use `response_format: { type: "json_object" }` if Fireworks supports it for the chosen model.
   - Set timeout 30s, abort on timeout, treat as fallback case.

3. `adapters/ai/mockFireworksAdapter.ts` — returns hardcoded valid responses from `fixtures/ai/*.json`. Used in tests and as the demo-day failsafe.

4. `adapters/ai/index.ts` — exports a `getAIAdapter()` factory that returns mock if `FIREWORKS_API_KEY` is missing OR if `USE_MOCK_AI=true`, else real.

5. Mirror this pattern (interface, mock, factory) for:
   - `adapters/messaging/` — `WhatsAppAdapter` with `sendMessage(to, body): Promise<{providerMessageId: string}>`. Mock logs to console + writes to `agent_messages`.
   - `adapters/slack/` — `SlackAdapter` with `postMessage(channel, text)` and `verifySignature(rawBody, headers): boolean`. Mock always returns true for verify.
   - `adapters/social/` — `SocialPublisherAdapter` per the interface in QSTP_Radar_Architecture.md section 10.3. Mock returns `{status: 'mock_published', url: 'https://mock.local/post/<uuid>'}`.
   - `adapters/extraction/` — `ExtractionAdapter` with `extract(url): Promise<{text: string, hash: string, fetchedAt: Date}>`. Mock reads from `fixtures/extraction/<sanitized-url>.txt` if present, else returns lorem.

6. `lib/scoring.ts` — pure function `computeImportanceScore(input)` using the weights from QSTP_Radar_Architecture.md section 9. Inputs: milestone_type, ai_confidence, source_reliability, freshness_days, stage_relevance, validation_status, strategic_impact_flag. Returns 0-100. Unit tests in `lib/scoring.test.ts` covering each milestone type and edge cases (zero confidence, ancient signal).

7. `lib/hash.ts` — `normalizeAndHash(text: string): string` doing lowercase + collapse whitespace + strip leading/trailing whitespace, then sha256 (hex). Unit tested.

Constraints:
- NO direct SDK imports in services or route handlers. Only adapters import SDKs.
- The Zod schema is the single source of truth for AI output shape; the prompt must reference the same field names.
- The fallback values for AI methods must be safe defaults (e.g., classifySignal fallback returns `{is_relevant: false, milestone_type: 'low_activity', confidence: 0}`).
- No top-level `await` in adapter modules — use lazy initialization.

Acceptance check: with `USE_MOCK_AI=true`, the app behaves identically to having a real Fireworks key. With a real key, calling `classifySignal` on a seeded signal returns valid Zod-conformant output. Manually corrupting the prompt to force bad JSON triggers exactly one retry then returns fallback.
```

---

## Phase 4 — Excel Import + Resource Generation

**Goal:** Upload an xlsx file → startups appear → default resources created.

```
You are continuing QSTP Radar. Phases 0-3 are complete. Read QSTP_Radar_Architecture.md section 6.1 and QSTP_Radar_Final_PRD.md section 10.1 before starting.

Build the Excel import flow.

1. `lib/excel.ts` — uses `xlsx` (SheetJS). Exports `parseStartupWorkbook(buffer: ArrayBuffer): {startups: ParsedStartup[], warnings: string[]}`. Expected columns are listed in QSTP_Radar_Architecture.md section 6.1 ("Expected MVP columns"). Parsing rules:
   - Headers normalized: trim + lowercase + replace spaces with underscores. So `"Founder Phone"` matches `founder_phone`.
   - Missing optional columns produce a warning, not an error.
   - Missing `name` column is a fatal error.
   - Phone numbers normalized to E.164 with default country `+974` (Qatar) if 8 digits, otherwise leave as-is.
   - URL columns validated with a permissive regex; invalid URLs become warnings and that field becomes null.

2. `services/startupService.ts` — add `bulkCreateStartups(parsed: ParsedStartup[]): Promise<{created: number, skipped: number}>`. Skip rows where a startup with the same name (case-insensitive) already exists. Use a single insert call.

3. `services/resourceService.ts` — add `createDefaultResourcesForStartup(startupId: string, urls: {website?: string; linkedin?: string; instagram?: string}): Promise<void>`. Creates one resource per provided URL with category='startup_centered' and matching `type`.

4. `app/api/excel-import/route.ts` — POST endpoint. Accepts multipart/form-data with field `file`. Returns `{created, skipped, warnings}`. Wraps both bulk inserts in a single Postgres transaction via a Supabase RPC OR by accepting partial failure with a clear response (document which choice and why).

5. `components/startups/ExcelImport.tsx` — client component. Drop zone + file input. On upload, POSTs to the API route, shows progress, then displays result counts and warnings. Mounted on `/startups` page above the table.

6. `fixtures/sample-startups.xlsx` — committed sample workbook with 10 rows (mix of complete and partial data) used for manual testing. Generate it programmatically via a one-off script `scripts/build-sample-xlsx.ts`.

Constraints:
- Do not parse Excel client-side. Send the file to the server route.
- Do not implement column mapping UI. Use fixed expected column names per arch decision.
- The endpoint must reject files >5MB and non-xlsx mime types.
- Warnings are surfaced in the UI exactly as returned by `parseStartupWorkbook`.

Acceptance check: uploading `fixtures/sample-startups.xlsx` creates 10 startups + their resources. Re-uploading the same file creates 0 (all skipped). A row missing `linkedin_url` produces a warning and that startup has no linkedin resource.
```

---

## Phase 5 — Scan Engine + Content Generation

**Goal:** "Run Radar Scan" button creates portfolio updates from seeded signals; Content Studio generates posts via Fireworks.

```
You are continuing QSTP Radar. Phases 0-4 are complete. Read QSTP_Radar_Architecture.md sections 6.2, 6.3, 6.7 and QSTP_Radar_Final_PRD.md sections 10.5-10.8 and 10.14 before starting.

Build the scan-to-update pipeline and the content generation flow.

PART A — Scan Engine

1. `services/scanService.ts`:
   - `runScan(): Promise<{scanJobId: string}>` — creates a `scan_jobs` row, processes seeded signals (Phase 7 will swap in Firecrawl), returns immediately with the job id.
   - For each unprocessed signal where `status='candidate'`:
     a. Compute content_hash; skip if a signal with the same hash exists for the same startup_ids in the last 30 days (dedup).
     b. Call `aiAdapter.classifySignal()`.
     c. If `is_relevant=false`, mark signal `status='rejected'` and continue.
     d. Compute `importance_score` via `computeImportanceScore()` using AI confidence + deterministic weights.
     e. Create a `portfolio_updates` row with validation_status='pending', public_participation_status='pending', signal_ids=[signal.id].
     f. Create a `review_cards` row with card_type='detected_update', qstp_status='needs_review', portfolio_update_ids=[update.id], suggested_action determined by milestone_type (e.g. funding → "Verify amount with founder").
     g. Mark signal `status='converted_to_update'`.
     h. Append a `scan_job_items` row capturing outcome.
   - Wrap all DB writes per signal in a transaction; on failure, write a failed `scan_job_items` row and continue.

2. `app/api/scan/run/route.ts` — POST. Auth: header `x-qstp-operator: true` (placeholder for Phase 6+ hardening). Returns `{scanJobId}` immediately and runs the scan in the background using `after()` from Next.js or a fire-and-forget pattern that survives the response. Document the choice.

3. `components/dashboard/RunScanButton.tsx` — client component on `/dashboard`. Click → POST → poll `GET /api/scan/[jobId]` every 2s until status='completed'. Show progress (X / Y items processed).

4. `app/api/scan/[jobId]/route.ts` — GET returns scan_job + counts of items by status.

PART B — Content Generation

5. `services/contentService.ts`:
   - `generateDraftForReviewCard(reviewCardId, channel: 'linkedin' | 'instagram'): Promise<GeneratedContent>` — loads the review card + its portfolio_updates + their startups. Enforces publish-safety gates BEFORE calling AI:
     - Filter out any startup with public_participation_status='rejected'.
     - Throw `EmbargoActiveError` if any update has embargo_until > now().
     - Throw `NotValidatedError` if validation_status not in ('confirmed').
   - Calls `aiAdapter.generateContent()` with the filtered set + channel + tone defaults.
   - Inserts a `generated_content` row with status='draft', records included/excluded startup ids.
   - Returns the row.

6. `app/api/ai/generate-content/route.ts` — POST { reviewCardId, channel } → returns the generated content row. Returns 422 with a clear error code on safety-gate failures.

7. `/content-studio` upgrades:
   - Show ready-for-content review cards (qstp_status='ready_for_content').
   - Each card has two buttons: "Draft LinkedIn", "Draft Instagram".
   - On click: shows draft in editable textarea + Copy button + Mark as Published button.
   - Mark as Published → updates `generated_content.status='published'`, sets `published_at=now()`, updates the parent review_card to `qstp_status='published'`.

Constraints:
- The publish-safety gate code lives in ONE place (`lib/publishGuards.ts`) and is the only place that decides whether a startup may appear in content. Both `contentService` and any future export path call it.
- Scoring is deterministic: same inputs always produce same score. Test it.
- The scan must not block the HTTP response. If using Next.js `after()`, document it; if using a setTimeout-style fire-and-forget, document why and accept the demo-deploy-only limitation.
- AI calls have a 30s timeout — never let the UI hang.

Acceptance check: clicking Run Scan converts seeded candidate signals into portfolio updates and review cards. Generating LinkedIn content for a review card with one rejected startup omits that startup from the body and lists it in `excluded_startup_ids`. Trying to generate content for a card with embargo returns 422.
```

---

## Phase 6 — Twilio WhatsApp + Slack `/qstp`

**Goal:** Real founder validation round-trip; QSTP can drive the system from Slack.

```
You are continuing QSTP Radar. Phases 0-5 are complete. Read QSTP_Radar_Architecture.md sections 6.4, 6.5, 6.6, 10.1, 10.2 and QSTP_Radar_Final_PRD.md sections 10.10-10.11 before starting.

Build the real WhatsApp + Slack integrations. Every endpoint MUST be hardened.

PART A — Twilio WhatsApp

1. `adapters/messaging/twilioWhatsAppAdapter.ts` — implements `WhatsAppAdapter` using the Twilio Node SDK. `sendMessage(to, body)` returns the Twilio MessageSid as `providerMessageId`. Configured with `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`.

2. `services/whatsappAgentService.ts`:
   - `sendValidationRequest(reviewCardId): Promise<void>` — loads the card + linked portfolio_update + startup, formats the validation message template from PRD 10.10 Flow A, sends via the adapter, writes an `agent_messages` row (direction='outbound', provider_message_id=Twilio sid, related_review_card_id, related_portfolio_update_id).
   - `handleInboundMessage(payload): Promise<void>` — payload is the parsed Twilio webhook body. Steps:
     a. Idempotency: if `provider_message_id` (MessageSid) already exists in agent_messages, return early.
     b. Look up startup by founder_phone (E.164 normalized).
     c. Insert agent_messages row direction='inbound' with raw text.
     d. Find the most recent outbound validation request for this startup that is awaiting reply (look back 7 days).
     e. Call `aiAdapter.parseFounderMessage()` with the inbound text + context of the original request.
     f. Update the related portfolio_update's validation_status and/or public_participation_status based on parsed intent.
     g. If parsed intent is `manual_post_request`, create a new portfolio_update (milestone_type='manual_post_request') and a review_card (card_type='manual_post_request').
     h. Notify Slack via `slackAdapter.postMessage()` to the configured QSTP channel.

3. `app/api/whatsapp/send/route.ts` — POST { reviewCardId } → calls `sendValidationRequest`.

4. `app/api/whatsapp/webhook/route.ts` — POST. Twilio posts `application/x-www-form-urlencoded`. Parsing:
   - Read raw body via `await req.text()`.
   - Validate Twilio request signature using `X-Twilio-Signature` header + the full webhook URL + sorted form params + `TWILIO_AUTH_TOKEN`. Implement validation in `lib/security.ts`.
   - On invalid signature, return 403 with no body.
   - Parse form, hand off to `handleInboundMessage()` via `after()` so Twilio gets a fast 200 ack with `<Response></Response>` TwiML.

5. Add an "Ask Founder" button on `/review-cards/[id]` that POSTs to `/api/whatsapp/send`. Show the resulting outbound message in the agent_messages timeline.

PART B — Slack `/qstp`

6. `adapters/slack/slackAdapter.ts` — implements `SlackAdapter` using `@slack/web-api`. `postMessage` posts to a channel. `verifySignature(rawBody, headers)`:
   - Build basestring `v0:{timestamp}:{rawBody}`.
   - Compute HMAC-SHA256 with `SLACK_SIGNING_SECRET`.
   - Compare in constant time with `x-slack-signature` header.
   - Reject if timestamp is older than 5 minutes (replay protection).

7. `services/slackAgentService.ts`:
   - `handleSlashCommand(rawBody, headers): Promise<SlackResponse>`:
     a. Verify signature (return 401 on failure).
     b. Parse form-encoded body.
     c. Idempotency by `trigger_id` if practical, otherwise by hash of (user_id, command, text, timestamp truncated to second).
     d. Insert `slack_agent_requests` row.
     e. Parse the command text using a deterministic parser FIRST (matches `top|pending|ask <startup> <msg>|generate <channel> <theme>`), fall back to `aiAdapter.parseSlackCommand()` ONLY if the deterministic parser fails.
     f. Execute the action; if it triggers WhatsApp, kick off `sendValidationRequest()` async.
     g. Return a Block Kit response immediately with status text. For long-running actions, use `response_url` to deliver the final result later.

8. `app/api/slack/command/route.ts` — POST. Read raw body, verify, hand to `handleSlashCommand`. Must reply within 3 seconds.

Constraints:
- Webhook handlers NEVER call `req.json()` before signature verification — always `req.text()` first.
- Idempotency is mandatory. A duplicate Twilio retry must produce zero side effects.
- Errors in handlers are logged but NEVER surface to the founder via WhatsApp (no error replies).
- The Slack channel id is configurable via `SLACK_QSTP_CHANNEL_ID` env var.
- All Twilio + Slack credentials are server-only.

Acceptance check: from Slack, `/qstp ask <SeededStartup> please confirm the partnership` triggers an outbound WhatsApp to the seeded demo number AND inserts agent_messages + slack_agent_requests rows. Replying "yes confirmed" via WhatsApp updates the related portfolio_update's validation_status to 'confirmed' and posts a Slack notification. Re-delivering the same Twilio webhook (same MessageSid) makes no additional changes.
```

---

## Phase 7 — Firecrawl + Multi-Startup Narrative + Demo Polish

**Goal:** Real source extraction wired in for 1-2 resource types, narrative grouping, and the demo is rehearsable end-to-end.

```
You are continuing QSTP Radar. Phases 0-6 are complete. Read QSTP_Radar_Architecture.md section 7 and QSTP_Radar_Final_PRD.md sections 10.13, 18.3 before starting.

Final phase. Make the demo land.

1. `adapters/extraction/firecrawlAdapter.ts` — implements `ExtractionAdapter` using Firecrawl's `scrape` endpoint. Returns `{text, hash, fetchedAt}`. Handles 429s with one retry after 2s. Returns null text + a logged error on permanent failure.

2. Update `scanService.runScan()`:
   - For each active resource (status='active', last_checked_at older than scan_frequency OR null):
     a. Call `extractionAdapter.extract(resource.url)`.
     b. Compare new hash to `resource.last_content_hash`. If equal, update `last_checked_at` and skip.
     c. If different, create a new `signals` row with raw_text, content_hash, resource_ids=[resource.id], startup_ids derived from resource.startup_id (if any).
     d. Update resource.last_content_hash and last_checked_at.
   - Then run the existing signal→update pipeline from Phase 5.
   - The extraction step is gated by env var `ENABLE_REAL_EXTRACTION=true`. When false, fall back to the seeded-signals path.

3. `services/narrativeService.ts`:
   - `findNarrativeOpportunities(): Promise<NarrativeSuggestion[]>` — deterministic algorithm:
     - Group portfolio_updates from the last 7 days by milestone_type.
     - Any group with ≥2 distinct startup_ids and validation_status in ('confirmed', 'pending') becomes a suggestion.
     - Returns title, milestone_type, included startup_ids, list of underlying portfolio_update_ids.
   - `createNarrativeReviewCard(suggestion): Promise<ReviewCard>` — creates a card with card_type='multi_startup_narrative'.

4. `/dashboard` — add "Multi-Startup Opportunities" widget showing top 3 suggestions with a "Create Narrative Card" button.

5. Content Studio: when generating content for a multi-startup narrative card, the prompt template uses a different system prompt that emphasizes ecosystem framing (per PRD 10.13 examples). Add unit-style snapshot tests for the prompt construction.

6. Demo polish:
   - `scripts/seed-demo.ts` — replaces generic seed with the specific story from QSTP_Radar_Final_PRD.md section 18.3 (one founder approves, one asks for edits, one rejects). Includes one pre-cached AI response stored in `fixtures/ai/demo-fallback-content.json` so even a Fireworks outage doesn't break the live demo.
   - All status transitions show a brief toast notification (shadcn/ui sonner).
   - Loading skeletons on every async fetch.
   - Empty states designed (not blank screens).
   - `/dashboard` shows a banner if any external integration is degraded (Fireworks down, Twilio key missing, etc.) — read from a `/api/health` endpoint that pings each adapter.

7. `DEMO_SCRIPT.md` — written, step-by-step demo runbook covering exactly the 12 steps in QSTP_Radar_Architecture.md section 18, with timing, fallback instructions ("if Twilio fails, use the WhatsApp simulation panel by clicking X"), and the demo data used.

Constraints:
- Never mock data on the live demo path. The fallback for AI is a pre-cached real response, not a `Math.random()` mock.
- Multi-startup grouping is deterministic — no AI in the grouping decision, only in the content body.
- Health endpoint must complete in <500ms; per-adapter pings have 250ms timeouts.
- All toasts dismiss within 4s.

Acceptance check: with `ENABLE_REAL_EXTRACTION=true` and a real Firecrawl key, running a scan against a seeded resource URL produces a new signal when the page content changes and zero signals when it hasn't. The narrative widget surfaces a real grouping from seeded data. The full PRD 18.3 demo flow runs end-to-end without manual DB intervention.
```

---

## How to Use This Document

1. **Lock the pre-flight decisions** with your team. Update this doc inline if any answer changes.
2. **Run phases sequentially**, not in parallel. Each phase's acceptance check must pass before the next prompt is sent.
3. **Verify, don't trust.** Codex will sometimes claim a constraint is satisfied when it isn't — manually inspect the diff for: adapter pattern adherence, Zod retry logic, raw-body usage in webhooks, idempotency keys, no `any` types, no client-side use of service role key.
4. **If a phase's output is wrong, re-prompt with the specific failure**, not a vague "try again". Example: *"Your `fireworksAdapter.classifySignal` calls `JSON.parse` outside a try/catch and does not retry on Zod failure. Re-implement it using the `callFireworksJson` helper pattern specified in Phase 3."*
5. **Between phases**, regenerate `database.types.ts` if the schema changed and commit it.

## Anti-Patterns to Watch For

| Anti-pattern | Why it matters | Tell |
|---|---|---|
| Direct SDK call in a route handler | Breaks the adapter swap | `import twilio from 'twilio'` in `/api/...` |
| `req.json()` before Slack signature check | Signature will never verify | No `req.text()` call in webhook |
| Missing `import "server-only"` on service-role client | Could leak to client bundle | Service-role key referenced in any client component |
| Using `Math.random()` to "mock" AI fallback | Demo failure mode is unpredictable | `Math.random` in any AI fallback path |
| Hardcoded enum values in two places | Will drift the moment one is updated | Same string literal in SQL and in TS code without `z.enum` reference |
| Polling DB instead of background job | Blocks HTTP response | Long await chain in route handler |
| Mutation in a Server Component | RSC mutations are forbidden | `await supabase.from(...).update(...)` in a `page.tsx` |
| Webhook idempotency missing | Twilio retries duplicate everything | No unique constraint check before insert in inbound handler |
| Client-side xlsx parsing | Bloats bundle, leaks data flow | `xlsx` imported in a `"use client"` file |
| Non-deterministic scoring | Tests flake; QSTP can't trust the dashboard | Any `Date.now()` or `Math.random` in `lib/scoring.ts` |
