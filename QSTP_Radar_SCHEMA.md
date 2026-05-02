# SCHEMA.md — QSTP Radar

## Overview

This schema supports the QSTP Radar MVP and early production architecture.

It is built around the product’s main objects:

```text
Startup
↓
Resource
↓
Signal
↓
Portfolio Update
↓
Review Card
Founder / Slack Agent Messages
↓
Generated Content
```

The schema is designed for Supabase Postgres.

---

## Core Tables

| Table | Purpose |
|---|---|
| `startups` | Stores imported startups from Excel |
| `resources` | Stores monitored startup-centered and ecosystem sources |
| `scan_jobs` | Tracks weekly/manual scan runs |
| `scan_job_items` | Tracks each resource processed during a scan |
| `signals` | Raw detected information from monitored sources or manual inputs |
| `portfolio_updates` | Structured milestone records created from signals |
| `review_cards` | Operational workflow cards for QSTP review |
| `agent_messages` | WhatsApp and Slack message history |
| `slack_agent_requests` | Internal Slack command/action records |
| `generated_content` | LinkedIn and Instagram drafts/posts |

---

## Object Model

### 1. Startup

A startup imported from Excel or created manually.

Important fields:

- `name`
- `sector`
- `stage`
- `founder_phone`
- `website_url`
- `linkedin_url`
- `instagram_url`
- `resource_bundle_size`

---

### 2. Resource

A monitored source.

Examples:

- LinkedIn page
- Instagram page
- website
- blog
- careers page
- news source
- grant page
- VC announcement page

A resource can be:

| Category | Meaning |
|---|---|
| `startup_centered` | Directly connected to one startup |
| `ecosystem` | Broader Qatar/GCC/global source that may mention startups |

---

### 3. Scan Job

A scan job tracks a radar scan.

Examples:

- weekly radar scan
- manual radar scan
- daily founder reminders
- scheduled content check

Each `scan_job` can have many `scan_job_items`.

---

### 4. Signal

A raw detected update.

Examples:

- A startup posted about a pilot.
- A VC page mentioned funding.
- A founder requested a repost.
- A news article mentioned a QSTP startup.

Signals are not yet official milestones.

---

### 5. Portfolio Update

A structured milestone record.

This is the most important table for the product.

A portfolio update answers:

- What happened?
- Which startup(s) are involved?
- What type of milestone is it?
- How important is it?
- Is it validated by the founder?
- Is it approved for public posting?

The schema separates:

| Field | Meaning |
|---|---|
| `validation_status` | Is the milestone accurate? |
| `public_participation_status` | Can QSTP include it publicly? |

This is critical because a founder may confirm an update but reject public posting.

---

### 6. Review Card

A workflow item for QSTP.

Review cards can represent:

- detected update
- manual post request
- multi-startup narrative
- content draft
- approval needed item

Statuses include:

- `needs_review`
- `pending_founder_validation`
- `pending_public_approval`
- `ready_for_content`
- `content_generated`
- `scheduled`
- `published`
- `rejected`
- `archived`

---

### 7. Agent Messages

Stores WhatsApp and Slack messages.

Used for:

- founder validation prompts
- founder replies
- manual post requests
- Slack command audit
- AI-parsed intent records

---

### 8. Slack Agent Requests

Stores structured QSTP requests from Slack.

Example commands:

```text
/qstp pending
/qstp top
/qstp ask Startup A approve healthtech post
/qstp generate linkedin healthtech
```

---

### 9. Generated Content

Stores LinkedIn and Instagram drafts/posts.

Fields include:

- channel
- body
- included startups
- excluded startups
- status
- scheduled/published dates

For MVP, `mock_published` is allowed.

---

## MVP Design Choices

### Arrays for Multi-Startup Relations

The schema uses arrays like:

```sql
startup_ids uuid[]
portfolio_update_ids uuid[]
signal_ids uuid[]
```

This is intentionally MVP-friendly.

It makes it faster to build multi-startup cards and content.

For production, these can later be normalized into join tables:

```text
portfolio_update_startups
review_card_startups
signal_startups
generated_content_startups
```

---

## Views

### `dashboard_review_cards`

Combines review cards with:

- max importance score
- startup names

Useful for dashboard lists.

### `dashboard_metrics`

Provides quick dashboard metrics:

- active startups
- updates this week
- pending founder items
- ready for content
- posts published this week

---

## Files

Use:

- `schema.sql` for Supabase SQL editor or migrations.
- `SCHEMA.md` for human explanation.
