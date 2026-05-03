# ARCHITECTURE.md — QSTP Radar

## Product

**QSTP Radar**  
**Proactive Startup Progress Monitoring & Amplification Platform**

---

## 1. Architecture Goal

QSTP Radar is designed to help incubators monitor startup progress, validate important updates with founders, and amplify approved wins through LinkedIn and Instagram.

The architecture must support:

1. Excel-based startup import.
2. Curated source monitoring and extraction.
3. AI-powered milestone classification and content generation.
4. Founder communication through WhatsApp.
5. QSTP team coordination through Slack.
6. Review cards and portfolio update records.
7. LinkedIn and Instagram publishing or copy/export.
8. Scheduled weekly radar scans through Supabase Cron.
9. Serverless webhook handling through Supabase Edge Functions or Next.js API routes.

The MVP should be realistic for a hackathon while still showing a credible production path.

---

## 2. Final Tech Stack

| Layer | Decision |
|---|---|
| Frontend | Next.js + React + Tailwind CSS + shadcn/ui |
| Backend | Next.js API Routes + Server Actions |
| Database | Supabase Postgres |
| Scheduled jobs | Supabase Cron |
| Serverless workers / webhooks | Supabase Edge Functions, with Next.js API fallback |
| AI provider | Fireworks AI |
| Web extraction / source monitoring | Firecrawl |
| Scraping fallback | Apify, then ScrapingBee, then custom fetch |
| Excel import | SheetJS |
| WhatsApp | Twilio WhatsApp API / Twilio WhatsApp Sandbox |
| Slack | Slack API / simple slash command endpoint |
| LinkedIn | Copy/export + mock publish for MVP; API adapter later |
| Instagram | Copy/export + mock publish for MVP; Instagram Graph API later |
| Deployment | Vercel + Supabase |

---

## 3. Key Architecture Principles

### 3.1 Keep the Core Product Clear

The product is not mainly a chatbot, social media scheduler, or scraper.

The core system is:

```text
External / founder signal
↓
Portfolio update record
↓
Review card
↓
Founder validation
↓
QSTP approval
↓
Content generation
↓
Publishing / export
```

### 3.2 Use Adapter-Based Integrations

Every external integration should be behind an adapter.

This allows the MVP to use real, mock, or fallback implementations without changing the rest of the app.

Example:

```text
WhatsAppAdapter
├── TwilioWhatsAppAdapter
└── MockWhatsAppAdapter

SocialPublisherAdapter
├── MockSocialPublisherAdapter
├── LinkedInPublisherAdapter
└── InstagramPublisherAdapter
```

### 3.3 Build Real Where It Matters Most

For the MVP, prioritize real integrations that prove the product:

| Feature | MVP Target |
|---|---|
| WhatsApp founder communication | Real through Twilio Sandbox if possible |
| Slack command | Real slash command if possible |
| Fireworks AI content generation | Real |
| Excel import | Real |
| Supabase persistence | Real |
| LinkedIn / Instagram posting | Copy/export + mock publish |
| External scan | Firecrawl if time allows; otherwise seeded signals with identical data model |
| Cron | Manual “Run Radar Scan” button + production Cron architecture |

### 3.4 Always Have a Fallback

Any external integration can fail during a hackathon.

Every risky integration must have a fallback:

| Risky Feature | Fallback |
|---|---|
| Twilio WhatsApp setup fails | WhatsApp simulation panel |
| Slack app setup fails | Slack simulation panel |
| Firecrawl fails | Seeded signal data |
| Fireworks returns invalid JSON | Zod validation + retry + fallback template |
| LinkedIn/Instagram API unavailable | Copy/export + mock publish |
| Supabase Cron setup takes too long | Manual “Run Radar Scan” button |

---

## 4. High-Level System Architecture

```text
┌──────────────────────────────────────────────────────────────┐
│                        Next.js App                           │
│                                                              │
│  Dashboard                                                    │
│  Startups / Excel Import                                      │
│  Review Cards                                                 │
│  Agents                                                       │
│  Content Studio                                               │
│                                                              │
│  React + Tailwind + shadcn/ui                                 │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────┐
│             Next.js API Routes / Server Actions               │
│                                                              │
│  /api/excel-import                                            │
│  /api/ai/classify-signal                                      │
│  /api/ai/parse-message                                        │
│  /api/ai/generate-content                                     │
│  /api/whatsapp/webhook                                        │
│  /api/whatsapp/send                                           │
│  /api/slack/command                                           │
│  /api/social/publish                                          │
│  /api/scan/run                                                │
└──────────────────────────────┬───────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                         Services Layer                        │
│                                                              │
│  StartupService                                               │
│  ResourceService                                              │
│  SignalService                                                │
│  PortfolioUpdateService                                       │
│  ReviewCardService                                            │
│  WhatsAppAgentService                                         │
│  SlackAgentService                                            │
│  ContentService                                               │
│  ScanService                                                  │
│  SocialPublishingService                                      │
└──────────────┬───────────────────────────────┬───────────────┘
               │                               │
               ▼                               ▼
┌──────────────────────────────┐   ┌───────────────────────────┐
│          Adapters             │   │        Supabase            │
│                              │   │                           │
│  Fireworks AI Adapter         │   │  Postgres DB              │
│  Firecrawl Adapter            │   │  Cron                     │
│  Twilio WhatsApp Adapter      │   │  Edge Functions           │
│  Slack Adapter                │   │  Storage optional         │
│  Social Publisher Adapter     │   │                           │
└──────────────────────────────┘   └───────────────────────────┘
```

---

## 5. MVP vs Production Architecture

### 5.1 MVP Architecture

The MVP should prove the system’s value with the least implementation risk.

```text
Next.js dashboard
↓
Supabase Postgres
↓
Seeded or Firecrawl-extracted signals
↓
Fireworks AI classification/content generation
↓
Review cards
↓
Twilio WhatsApp validation or fallback mock
↓
Slack slash command or fallback mock
↓
LinkedIn/Instagram copy + mock publish
```

### 5.2 Production Architecture

Production expands the same system.

```text
Supabase Cron
↓
weekly-radar-scan Edge Function
↓
Load resources from Supabase
↓
Firecrawl extraction
↓
Content hashing and change detection
↓
Fireworks AI classification
↓
Portfolio update creation
↓
Founder validation through Twilio WhatsApp
↓
Slack coordination
↓
Human review
↓
LinkedIn/Instagram publishing adapters
```

---

## 6. Main System Flows

---

### 6.1 Excel Import Flow

Purpose: import QSTP’s startup list quickly.

```text
QSTP uploads Excel file
↓
SheetJS parses workbook
↓
System maps expected columns
↓
Startups are created in Supabase
↓
Default resources are created from website, LinkedIn, and Instagram URLs
```

Expected MVP columns:

```text
name
sector
stage
founder_name
founder_phone
founder_email
website_url
linkedin_url
instagram_url
assigned_owner_name
```

MVP decision:

- Do not build complex column mapping.
- Use expected column names.
- If a column is missing, show a warning and continue.

---

### 6.2 Weekly Radar Scan Flow

Purpose: monitor startup and ecosystem sources.

```text
Supabase Cron or manual Run Scan button
↓
ScanService loads active resources
↓
Firecrawl extracts clean page content
↓
System hashes extracted content
↓
If content unchanged, skip
↓
If content changed, create signal candidate
↓
Fireworks AI classifies signal
↓
System creates portfolio update
↓
System creates review card
↓
Slack is notified
```

MVP decision:

- Add a manual **Run Radar Scan** button.
- If Firecrawl is not ready, use seeded signal examples.
- Keep the same data model so the seeded version can be replaced later.

---

### 6.3 Signal to Portfolio Update Flow

```text
Raw signal
↓
Deduplicate repeated signals
↓
Fireworks AI classifies milestone
↓
Rule-based scoring calculates importance
↓
Portfolio update record is created
↓
Review card is created
```

Important distinction:

| Object | Meaning |
|---|---|
| Signal | Raw detected information |
| Portfolio Update | Structured milestone record |
| Review Card | Workflow item QSTP acts on |

---

### 6.4 Founder Validation Flow

Purpose: confirm accuracy and public posting permission.

```text
Review card requires founder validation
↓
QSTP clicks Ask Founder or Slack triggers request
↓
WhatsAppAgentService sends WhatsApp message through Twilio
↓
Founder replies
↓
Twilio webhook receives reply
↓
Fireworks AI parses founder intent
↓
Portfolio update validation status is updated
↓
Public participation status is updated
↓
Slack notifies QSTP
```

Founder validation and public participation are separate.

Example:

```text
Validation status: Confirmed
Public participation status: Embargoed
```

Meaning:

> The update is true, but QSTP should not post it yet.

---

### 6.5 Manual Founder Request Flow

Purpose: founders can request QSTP to post/repost.

```text
Founder sends WhatsApp message
↓
Twilio webhook receives message
↓
Fireworks AI parses intent
↓
System creates manual portfolio update
↓
System creates review card
↓
Slack notifies QSTP
↓
QSTP reviews request
↓
Content is generated
↓
QSTP publishes/copies/schedules
```

Example founder message:

```text
Can QSTP repost our launch post tomorrow on LinkedIn?
```

Parsed output:

```json
{
  "intent": "manual_post_request",
  "requested_channels": ["linkedin"],
  "desired_date": "tomorrow",
  "request_type": "repost",
  "needs_follow_up": false
}
```

---

### 6.6 Slack Coordination Flow

Purpose: QSTP can manage the system from Slack.

```text
QSTP sends /qstp command
↓
Slack sends payload to endpoint
↓
SlackAgentService parses command
↓
System performs action or triggers WhatsApp follow-up
↓
Slack responds with status
```

MVP command:

```text
/qstp pending
/qstp top
/qstp ask Startup A approve healthtech post
/qstp generate linkedin healthtech
```

MVP decision:

- Implement one slash command: `/qstp`.
- Use simple command parsing first.
- Use Fireworks only for flexible parsing if time allows.

---

### 6.7 Content Generation Flow

Purpose: create approved public content.

```text
QSTP selects approved review card(s)
↓
System checks validation and public participation statuses
↓
Fireworks AI generates LinkedIn or Instagram draft
↓
QSTP edits draft
↓
QSTP copies or mock publishes
↓
Generated content is saved
↓
Portfolio update timeline is updated
```

Rules:

- Do not include startups that rejected public participation.
- Do not include embargoed content before the embargo date.
- Respect founder restrictions.
- Keep human approval before publishing.

---

## 7. Source Monitoring and Web Extraction

### 7.1 Primary Provider: Firecrawl

Firecrawl is the default provider for curated source monitoring and extraction.

It should be used for:

- startup websites
- startup blogs
- careers pages
- press pages
- regional news pages
- grant pages
- award pages
- event pages
- partner announcement pages
- VC announcement pages

### 7.2 Fallback Providers

| Priority | Provider | Use Case |
|---:|---|---|
| 1 | Firecrawl | Default AI-ready extraction |
| 2 | Apify | Complex sites, prebuilt actors, social-like pages |
| 3 | ScrapingBee | JavaScript rendering and proxy fallback |
| 4 | Custom fetch + Readability | Cheap/simple static pages |

### 7.3 Social Platform Handling

Do not rely on scraping LinkedIn or Instagram as the main system.

For LinkedIn/Instagram signals, prefer:

1. Founder-provided links through WhatsApp.
2. Links imported from Excel.
3. Manual post/repost requests.
4. Official APIs where possible.
5. Apify fallback only when allowed and stable.

This avoids making the system depend on fragile social scraping.

---

## 8. AI Architecture

### 8.1 Provider

Use **Fireworks AI**.

Fireworks handles:

1. Signal classification.
2. Founder message parsing.
3. Slack command parsing.
4. LinkedIn post generation.
5. Instagram caption generation.
6. Short summaries for review cards.

### 8.2 Fireworks Adapter

All AI calls must go through one adapter:

```text
adapters/ai/fireworksAdapter.ts
```

Suggested interface:

```ts
export interface AIAdapter {
  classifySignal(input: ClassifySignalInput): Promise<ClassifiedSignal>
  parseFounderMessage(input: ParseFounderMessageInput): Promise<ParsedFounderMessage>
  parseSlackCommand(input: ParseSlackCommandInput): Promise<ParsedSlackCommand>
  generateContent(input: GenerateContentInput): Promise<GeneratedContentDraft>
}
```

### 8.3 JSON Validation

Fireworks outputs must be validated before use.

Use Zod schemas.

Flow:

```text
Call Fireworks AI
↓
Parse JSON
↓
Validate with Zod
↓
If invalid, retry once with stricter prompt
↓
If still invalid, use safe fallback
```

This fixes the risk of open-source models returning imperfect JSON.

### 8.4 AI Task Boundaries

Do not use AI for everything.

Use AI for:

- semantic classification
- summarization
- message parsing
- content generation

Use deterministic code for:

- scoring
- status transitions
- permission checks
- publish eligibility
- embargo checks

---

## 9. Scoring Architecture

Use hybrid scoring:

```text
Fireworks AI suggests milestone type and confidence
↓
Rule-based scoring calculates final importance score
```

Example milestone base weights:

```ts
export const milestoneBaseWeights = {
  funding: 95,
  poc_pilot: 90,
  partnership: 85,
  product_launch: 75,
  award_recognition: 70,
  media_mention: 60,
  hiring_growth: 60,
  event_participation: 45,
  low_activity: 40,
  manual_post_request: 80,
}
```

Score factors:

| Factor | Weight |
|---|---:|
| Milestone importance | 30% |
| Strategic/national impact | 20% |
| Source reliability | 15% |
| Freshness | 10% |
| Startup stage relevance | 10% |
| Founder validation | 10% |
| AI confidence | 5% |

This fixes the risk of vague AI scoring.

---

## 10. Integration Architecture

---

### 10.1 WhatsApp via Twilio

Use Twilio WhatsApp Sandbox for MVP if full WhatsApp Business setup is not ready.

#### Outbound Message Flow

```text
QSTP clicks Ask Founder
↓
API route calls WhatsAppAgentService
↓
TwilioWhatsAppAdapter sends WhatsApp message
↓
agent_messages row is created
```

#### Inbound Message Flow

```text
Founder replies on WhatsApp
↓
Twilio calls /api/whatsapp/webhook
↓
Webhook stores inbound message
↓
Fireworks parses intent
↓
Portfolio update / review card status updates
↓
Slack notification is sent
```

#### Fallback

If Twilio setup fails:

- Use WhatsApp mock panel.
- Keep the same `WhatsAppAgentService`.
- Swap `TwilioWhatsAppAdapter` with `MockWhatsAppAdapter`.

---

### 10.2 Slack

Use one slash command:

```text
/qstp
```

Supported MVP commands:

```text
/qstp top
/qstp pending
/qstp ask [startup] [message]
/qstp generate linkedin [theme]
```

Flow:

```text
Slack command
↓
/api/slack/command
↓
Verify Slack signing secret
↓
Parse command
↓
Run action
↓
Return Slack response
```

Fallback:

- Use Slack simulation panel if Slack setup fails.
- Keep command behavior identical.

---

### 10.3 LinkedIn and Instagram

For MVP, use copy/export and mock publish.

Reason:

- LinkedIn and Instagram APIs can require permissions, account setup, and token configuration.
- The core demo value comes from approved content generation, not necessarily real posting.

Flow:

```text
Generate post
↓
QSTP reviews
↓
Copy or mock publish
↓
generated_content.status = published
```

Production adapter interface:

```ts
export interface SocialPublisherAdapter {
  publish(input: {
    channel: "linkedin" | "instagram"
    body: string
    mediaUrls?: string[]
  }): Promise<{
    status: "published" | "mock_published" | "failed"
    url?: string
    error?: string
  }>
}
```

This fixes the risk of real social API failure.

---

## 11. Database Architecture

### 11.1 Core Tables

Minimum MVP tables:

1. `startups`
2. `resources`
3. `signals`
4. `portfolio_updates`
5. `review_cards`
6. `agent_messages`
7. `slack_agent_requests`
8. `generated_content`
9. `scan_jobs`
10. `scan_job_items`

---

### 11.2 SQL Schema

#### startups

```sql
create table startups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  sector text,
  stage text,
  cohort text,
  assigned_owner_name text,
  founder_name text,
  founder_phone text,
  founder_email text,
  website_url text,
  linkedin_url text,
  instagram_url text,
  resource_bundle_size int default 10,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

#### resources

```sql
create table resources (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid references startups(id) on delete cascade,
  category text not null check (category in ('startup_centered', 'ecosystem')),
  type text not null,
  url text not null,
  scan_frequency text default 'weekly',
  last_checked_at timestamptz,
  last_content_hash text,
  status text default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

#### signals

```sql
create table signals (
  id uuid primary key default gen_random_uuid(),
  startup_ids uuid[] default '{}',
  resource_ids uuid[] default '{}',
  source_urls text[] default '{}',
  raw_text text not null,
  extracted_summary text,
  relevance_score numeric default 0,
  detected_at timestamptz default now(),
  status text default 'candidate',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

#### portfolio_updates

```sql
create table portfolio_updates (
  id uuid primary key default gen_random_uuid(),
  startup_ids uuid[] default '{}',
  signal_ids uuid[] default '{}',
  title text not null,
  summary text,
  milestone_type text,
  importance_score numeric default 0,
  confidence numeric default 0,
  evidence text[] default '{}',
  validation_status text default 'pending',
  public_participation_status text default 'pending',
  embargo_until timestamptz,
  suggested_action text,
  timeline_date timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

#### review_cards

```sql
create table review_cards (
  id uuid primary key default gen_random_uuid(),
  card_type text not null,
  title text not null,
  startup_ids uuid[] default '{}',
  portfolio_update_ids uuid[] default '{}',
  summary text,
  qstp_status text default 'needs_review',
  suggested_action text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

#### agent_messages

```sql
create table agent_messages (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid references startups(id) on delete set null,
  channel text not null check (channel in ('whatsapp', 'slack')),
  direction text not null check (direction in ('inbound', 'outbound')),
  message_text text not null,
  parsed_intent text,
  related_portfolio_update_id uuid references portfolio_updates(id) on delete set null,
  related_review_card_id uuid references review_cards(id) on delete set null,
  created_at timestamptz default now()
);
```

#### slack_agent_requests

```sql
create table slack_agent_requests (
  id uuid primary key default gen_random_uuid(),
  requested_by text,
  request_text text not null,
  parsed_intent text,
  related_startup_ids uuid[] default '{}',
  related_review_card_id uuid references review_cards(id) on delete set null,
  status text default 'pending',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

#### generated_content

```sql
create table generated_content (
  id uuid primary key default gen_random_uuid(),
  review_card_id uuid references review_cards(id) on delete cascade,
  channel text not null check (channel in ('linkedin', 'instagram')),
  title text,
  body text not null,
  included_startup_ids uuid[] default '{}',
  excluded_startup_ids uuid[] default '{}',
  status text default 'draft',
  scheduled_at timestamptz,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

#### scan_jobs

```sql
create table scan_jobs (
  id uuid primary key default gen_random_uuid(),
  job_type text not null,
  status text default 'pending',
  started_at timestamptz,
  completed_at timestamptz,
  error_message text,
  created_at timestamptz default now()
);
```

#### scan_job_items

```sql
create table scan_job_items (
  id uuid primary key default gen_random_uuid(),
  scan_job_id uuid references scan_jobs(id) on delete cascade,
  resource_id uuid references resources(id) on delete cascade,
  status text default 'pending',
  result_summary text,
  error_message text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

---

## 12. Supabase Cron and Edge Functions

### 12.1 Cron Jobs

Recommended jobs:

| Job | Frequency | Purpose |
|---|---:|---|
| `weekly_radar_scan` | Weekly | Run source monitoring |
| `daily_founder_reminders` | Daily | Remind pending founder approvals |
| `scheduled_content_check` | Hourly | Surface scheduled posts |
| `cleanup_stale_signals` | Weekly | Archive stale candidates |

### 12.2 MVP Decision

Implement:

- Manual “Run Radar Scan” button.
- Optional Supabase Cron later.

This fixes the risk that Cron setup delays the demo.

### 12.3 Edge Functions

Recommended production Edge Functions:

```text
weekly-radar-scan
whatsapp-webhook
send-whatsapp-message
slack-command-webhook
generate-content
publish-social-post
send-founder-reminder
```

### 12.4 MVP Decision

Use whichever is faster:

- Next.js API routes for rapid MVP.
- Supabase Edge Functions for production architecture and selected webhooks if already comfortable.

Do not split logic unnecessarily.

---

## 13. Application File Structure

```text
qstp-radar/
  app/
    dashboard/
      page.tsx
    startups/
      page.tsx
    review-cards/
      page.tsx
    agents/
      page.tsx
    content-studio/
      page.tsx

    api/
      excel-import/
        route.ts
      scan/
        run/
          route.ts
      ai/
        classify-signal/
          route.ts
        parse-message/
          route.ts
        generate-content/
          route.ts
      whatsapp/
        send/
          route.ts
        webhook/
          route.ts
      slack/
        command/
          route.ts
      social/
        publish/
          route.ts

  components/
    dashboard/
      MetricCard.tsx
      TopUpdates.tsx
      PendingApprovals.tsx
    startups/
      StartupTable.tsx
      ExcelImport.tsx
    review/
      ReviewCardList.tsx
      ReviewCardDetail.tsx
      StatusBadge.tsx
    agents/
      SlackAgentPanel.tsx
      WhatsAppAgentPanel.tsx
    content/
      ContentStudio.tsx
      PostPreview.tsx

  services/
    startupService.ts
    resourceService.ts
    signalService.ts
    portfolioUpdateService.ts
    reviewCardService.ts
    whatsappAgentService.ts
    slackAgentService.ts
    contentService.ts
    scanService.ts
    socialPublishingService.ts

  adapters/
    ai/
      fireworksAdapter.ts
    extraction/
      firecrawlAdapter.ts
      apifyAdapter.ts
      scrapingBeeAdapter.ts
      customFetchAdapter.ts
    messaging/
      twilioWhatsAppAdapter.ts
      mockWhatsAppAdapter.ts
    slack/
      slackAdapter.ts
      mockSlackAdapter.ts
    social/
      mockSocialPublisherAdapter.ts
      linkedInPublisherAdapter.ts
      instagramPublisherAdapter.ts

  lib/
    supabase.ts
    scoring.ts
    excel.ts
    env.ts
    zodSchemas.ts
    hash.ts
    security.ts

  supabase/
    functions/
      weekly-radar-scan/
      whatsapp-webhook/
      slack-command-webhook/
      send-founder-reminder/
```

---

## 14. Environment Variables

Required MVP environment variables:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

FIREWORKS_API_KEY=
FIREWORKS_MODEL=

FIRECRAWL_API_KEY=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_FROM=

SLACK_SIGNING_SECRET=
SLACK_BOT_TOKEN=

APP_BASE_URL=
```

Optional:

```text
APIFY_API_TOKEN=
SCRAPINGBEE_API_KEY=

LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=
LINKEDIN_ACCESS_TOKEN=

INSTAGRAM_ACCESS_TOKEN=
INSTAGRAM_BUSINESS_ACCOUNT_ID=
```

---

## 15. Security and Safety

### 15.1 Public Posting Safety

No automatic public posting without QSTP approval.

Before posting/exporting:

- validation status must be confirmed
- public participation status must be approved or approved with edits
- embargo date must be empty or passed
- rejected startups must be excluded
- founder restrictions must be visible

### 15.2 Webhook Security

Slack:

- verify Slack signing secret
- reject invalid signatures

Twilio:

- validate Twilio request signature if time allows
- otherwise restrict endpoints and log carefully for MVP

### 15.3 API Keys

- Never expose service role key to client.
- Keep Fireworks, Firecrawl, Twilio, and Slack tokens server-side.
- Use environment variables.

### 15.4 AI Safety

- AI output is never directly published.
- AI output creates drafts.
- QSTP approves before posting.
- Validate JSON outputs with Zod.

---

## 16. Fixes to Previous Architecture Cons

### 16.1 Cons Fixed: Too Many Integrations

Fix:

- Real WhatsApp and Slack are prioritized.
- LinkedIn/Instagram are copy/mock first.
- External scan can be seeded if needed.
- All integrations use adapters.

### 16.2 Cons Fixed: Cron Setup Risk

Fix:

- Manual “Run Radar Scan” button triggers same service.
- Supabase Cron is production path.
- Demo does not depend on Cron working live.

### 16.3 Cons Fixed: Edge Function Complexity

Fix:

- Use Next.js API routes for speed.
- Use Edge Functions only where useful.
- Keep business logic in services so it can move later.

### 16.4 Cons Fixed: Fireworks JSON Reliability

Fix:

- Zod schemas validate AI output.
- Retry once on invalid JSON.
- Fallback templates for content and classification.

### 16.5 Cons Fixed: WhatsApp Setup Risk

Fix:

- Twilio Sandbox is primary MVP path.
- Mock WhatsApp adapter is fallback.
- Same service layer is used either way.

### 16.6 Cons Fixed: Slack Setup Risk

Fix:

- One slash command only: `/qstp`.
- Simple command parser first.
- Mock Slack panel fallback.

### 16.7 Cons Fixed: LinkedIn/Instagram API Risk

Fix:

- Use copy/export and mock publish in MVP.
- Keep publisher adapter for future real APIs.

### 16.8 Cons Fixed: Social Scraping Risk

Fix:

- Firecrawl handles websites/news/blogs.
- Social signals rely on founder-provided links/manual requests.
- Apify fallback only when appropriate.

### 16.9 Cons Fixed: Product Deviating Into Chatbot

Fix:

- WhatsApp and Slack are treated as channels.
- Core objects remain portfolio updates and review cards.

### 16.10 Cons Fixed: Product Deviating Into Social Media Tool

Fix:

- Content is generated only after portfolio update creation and founder validation.
- The core product remains monitoring and portfolio intelligence.

---

## 17. Recommended Implementation Order

### Phase 1: Core Product

1. Create Supabase schema and run migrations.
2. Seed startups and portfolio updates.
3. Build dashboard.
4. Build review card list/detail.
5. Build content studio.
6. Add Fireworks content generation.

### Phase 2: Real Engagement

1. Add Twilio WhatsApp outbound.
2. Add Twilio WhatsApp inbound webhook.
3. Add Slack `/qstp` command.
4. Connect Slack command to WhatsApp send.

### Phase 3: Import and Scan

1. Add SheetJS Excel import.
2. Create resources from imported URLs.
3. Add Firecrawl extraction for one or two resource types.
4. Add manual Run Radar Scan button.

### Phase 4: Publishing

1. Add LinkedIn post draft generation.
2. Add Instagram caption generation.
3. Add copy buttons.
4. Add mock publish status.

### Phase 5: Polish

1. Add metrics.
2. Add status badges.
3. Add sample multi-startup narrative.
4. Prepare demo data and script.

---

## 18. Recommended Demo Flow

```text
1. Upload Excel file with startups.
2. Startups appear in dashboard.
3. Click Run Radar Scan.
4. System shows detected portfolio updates.
5. Open a high-score review card.
6. Click Ask Founder.
7. Founder receives WhatsApp message.
8. Founder replies with approval or restrictions.
9. Slack receives update.
10. QSTP generates LinkedIn/Instagram content.
11. QSTP copies or mock publishes content.
12. Review card status becomes Published.
```

This demo proves:

- portfolio monitoring
- founder validation
- internal coordination
- AI content generation
- amplification workflow

---

## 19. Final Architecture Summary

QSTP Radar uses a Next.js + shadcn/ui frontend, Supabase Postgres for persistent portfolio data, Firecrawl for curated source monitoring, Fireworks AI for classification and content generation, Twilio WhatsApp for founder validation, Slack commands for QSTP-side coordination, and LinkedIn/Instagram publisher adapters for content export or posting.

The architecture is built around portfolio update records and review cards, not around chatbots or social posts. WhatsApp and Slack are communication channels. LinkedIn and Instagram are amplification outputs. The core product is the system that detects, validates, ranks, and operationalizes startup progress.

Final architecture sentence:

> QSTP Radar monitors curated startup and ecosystem sources, extracts relevant signals through Firecrawl, classifies them with Fireworks AI, stores them as portfolio updates in Supabase, validates them with founders through WhatsApp, coordinates actions through Slack, and turns approved updates into LinkedIn and Instagram amplification content.
