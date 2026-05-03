# PRD.md — QSTP Radar

## Product Name

**QSTP Radar**  
**Proactive Startup Progress Monitoring & Amplification Platform**

---

## 1. Executive Summary

QSTP Radar is a SaaS platform for incubators, accelerators, and innovation hubs that need to stay close to many startups at once, detect meaningful startup progress, validate it with founders, and amplify wins before opportunities are missed.

The product is built around the challenge:

> **Startup News & Progress Engagement**  
> A proactive way to stay close to hundreds of startups at once, and amplify their wins as they happen.

Current incubation teams often depend on founders to manually report progress. This creates gaps because founders may be busy, disengaged, inconsistent, or unaware that their updates are valuable to the incubator’s marketing, reporting, and support teams.

QSTP Radar reverses the model.

Instead of waiting for founders to report progress, QSTP Radar monitors curated startup and ecosystem sources, detects possible milestones, ranks them by importance, validates them with founders through WhatsApp, coordinates internally through Slack, and generates content for LinkedIn and Instagram.

The core workflow is:

```text
Detect Signal
↓
Classify Milestone
↓
Create Portfolio Update
↓
Validate With Founder
↓
Review Internally
↓
Generate Content
↓
Publish or Schedule
```

The product is not a generic chatbot, CRM, or social media tool. It is a **portfolio signal intelligence and amplification system**.

---

## 2. Problem Statement

### 2.1 Challenge Problem

Incubators manage many startups, but they struggle to:

- Track startup milestones in a timely way.
- Identify important achievements before they become outdated.
- Stay close to hundreds of startups without manually chasing each one.
- Avoid missing public wins, funding updates, partnerships, launches, awards, and ecosystem mentions.
- Convert startup achievements into public amplification.
- Surface portfolio updates in a scalable, structured way.

### 2.2 Root Problem

The current model depends too heavily on startups manually reporting progress.

This creates several issues:

| Issue | Impact |
|---|---|
| Founders do not always report updates | Important wins are missed |
| Updates are scattered across platforms | QSTP has no unified view |
| Achievements are communicated late | Marketing opportunities are lost |
| No ranking system exists | Team does not know what matters most |
| No scalable monitoring system exists | Manual follow-up does not work for hundreds of startups |
| Public content requires coordination | Posts are delayed or never created |

### 2.3 Reframed Problem

The real challenge is not only data collection.

The real challenge is:

> How can QSTP proactively detect startup progress, validate it with founders, rank its importance, and convert it into portfolio intelligence and public amplification?

---

## 3. Product Vision

### 3.1 Vision Statement

QSTP Radar enables incubators to monitor startup progress proactively, validate important updates through low-friction founder communication, and turn verified portfolio milestones into internal insights and public success stories.

### 3.2 Product Promise

QSTP Radar helps QSTP:

- Discover startup milestones earlier.
- Reduce dependence on manual founder reporting.
- Keep a structured portfolio update record.
- Coordinate founder approval through WhatsApp.
- Coordinate internal actions through Slack.
- Generate LinkedIn and Instagram content faster.
- Amplify startup wins while they are still fresh.

### 3.3 One-Line Pitch

> QSTP Radar turns scattered startup activity into validated portfolio updates and amplified success stories.

---

## 4. Unique Value Proposition

### 4.1 Main UVP

> QSTP Radar proactively monitors startup and ecosystem sources, detects meaningful milestones, validates them with founders through WhatsApp, and helps the QSTP team publish approved wins on LinkedIn and Instagram.

### 4.2 Why This Is Different

Most incubator tools focus on manual reporting, CRM records, application management, or static dashboards.

QSTP Radar focuses on:

1. **External-first discovery**  
   It does not wait for founders to manually report everything.

2. **Founder validation**  
   It asks founders to confirm whether a detected milestone is accurate.

3. **Public participation approval**  
   It separately asks whether founders want to be included in public posts.

4. **Portfolio update records**  
   Every meaningful signal becomes a structured portfolio update, not just a social post.

5. **Multi-startup storytelling**  
   Related startup wins can be grouped into stronger ecosystem narratives.

6. **Internal Slack coordination**  
   QSTP can manage review, validation, and content generation inside Slack.

7. **LinkedIn and Instagram amplification**  
   Validated wins can be converted into ready-to-publish social content.

---

## 5. Scope

### 5.1 Included Integrations

For this product version and hackathon MVP, only these integrations are included:

| Integration | Purpose |
|---|---|
| Excel import | Import startup list and basic startup data |
| WhatsApp AI Agent | Founder-side validation, approval, and manual post requests |
| Slack AI Agent | QSTP-side coordination, review, and internal commands |
| LinkedIn posting | Generate and optionally publish LinkedIn posts |
| Instagram posting | Generate and optionally publish Instagram captions/posts |

### 5.2 Excluded Integrations

The following are intentionally excluded from the current PRD scope:

- Outlook
- Microsoft Teams
- Google Forms
- Power BI
- Zendesk
- Google Calendar
- Blog CMS direct publishing
- Full CRM integrations
- Direct website CMS integrations
- Full payment/billing implementation
- Large-scale real-time crawling engine

These may be future additions, but they are not part of the current implementation target.

---

## 6. Target Users

### 6.1 QSTP Incubation Team

Responsible for monitoring startup progress and knowing what is happening across the portfolio.

Needs:

- See important startup updates.
- Know which updates need validation.
- Ask founders for clarification.
- Track portfolio milestones.
- Avoid missing key achievements.
- Prioritize which updates matter.

### 6.2 QSTP Marketing / Communications Team

Responsible for public amplification.

Needs:

- See which wins are approved for posting.
- Generate content quickly.
- Group multiple startup wins into stronger posts.
- Publish or schedule content on LinkedIn and Instagram.
- Avoid posting inaccurate or unapproved information.

### 6.3 QSTP Leadership

Needs portfolio-level visibility.

Needs:

- See high-impact portfolio milestones.
- Understand which sectors are active.
- See the most important wins.
- Get structured summaries of startup momentum.

### 6.4 Startup Founders

Founders are not expected to use a full dashboard.

They primarily interact through WhatsApp.

Needs:

- Confirm whether detected information is accurate.
- Decide whether they want to be included in public posts.
- Request QSTP to post or repost specific announcements.
- Provide corrections or missing details.
- Avoid high-friction reporting workflows.

---

## 7. Core Product Concept

### 7.1 Main Product Loop

```text
1. Import startups from Excel
2. Add monitored resources for each startup
3. Run scheduled source scan
4. Detect new or changed content
5. Classify potential startup milestone
6. Create portfolio update record
7. Ask founder to validate accuracy through WhatsApp
8. Ask founder whether they approve public participation
9. QSTP reviews the update in dashboard or Slack
10. Generate LinkedIn / Instagram content
11. Publish, schedule, or copy content
12. Store outcome in startup timeline
```

### 7.2 Key Distinction

The system separates three different concepts:

| Concept | Meaning |
|---|---|
| Signal | Raw detected information from a source |
| Portfolio Update | Structured milestone created from a signal |
| Review Card | Workflow item QSTP acts on |

This prevents the product from becoming only a content generator.

The system must first create structured portfolio intelligence, then optionally turn it into content.

---

## 8. Data Source Strategy

QSTP Radar uses two source categories.

---

### 8.1 Startup-Centered Sources

These are sources directly related to a startup.

Examples:

| Source | Purpose |
|---|---|
| LinkedIn company page | Partnerships, hiring, launches, funding announcements |
| Founder LinkedIn profile | Founder announcements, awards, partnerships |
| Instagram page | Events, launches, community engagement |
| Startup website | Product updates, positioning changes |
| Startup blog/news page | Official announcements |
| Careers page | Hiring and growth signals |
| App store page | Product release or traction signal |
| Press page | Media announcements |

Startup-centered sources are high precision because they are directly connected to the startup.

---

### 8.2 Ecosystem Sources

These are broader sources that may mention portfolio startups.

Examples:

| Source | Purpose |
|---|---|
| Qatar startup news sources | Regional startup mentions |
| GCC technology/business news | Broader regional coverage |
| VC announcement pages | Funding and portfolio updates |
| Accelerator/incubator pages | Other programs mentioning the startup |
| Grant and subsidy pages | Public funding or support |
| Competition and award pages | Pitch wins, recognition |
| Partner/corporate pages | Pilot or partnership announcements |
| Event pages | Demo days, conferences, exhibitions |

Ecosystem sources are important because startups may be mentioned externally before QSTP is directly informed.

---

## 9. Business Model

### 9.1 Pricing Model

The business model is **per startup**, based on how deeply each startup is monitored.

The customer pays according to:

1. Number of startups.
2. Number of monitored resources per startup.

Resources are sold in bundles of 10.

### 9.2 Resource Definition

A **resource** means one monitored source.

Examples:

- One LinkedIn page = 1 resource
- One Instagram page = 1 resource
- One website = 1 resource
- One careers page = 1 resource
- One blog URL = 1 resource
- One ecosystem news query/source = 1 resource
- One VC announcement page = 1 resource
- One grant source = 1 resource

### 9.3 Resource Bundles

| Bundle | Resources Per Startup |
|---|---:|
| 10 Resources | Light monitoring |
| 20 Resources | Standard monitoring |
| 30 Resources | Advanced monitoring |
| 40 Resources | Deep monitoring |
| 50+ Resources | Custom monitoring |

### 9.4 Example Pricing

These are suggested SaaS pricing ranges for ideation:

| Resources Per Startup | Monthly Price Per Startup |
|---:|---:|
| 10 | $20–$30 |
| 20 | $40–$60 |
| 30 | $70–$90 |
| 40 | $100–$130 |
| 50+ | Custom |

### 9.5 Example Incubator Pricing

For 50 startups:

| Resources Per Startup | Example Price Per Startup | Monthly Price |
|---:|---:|---:|
| 10 | $25 | $1,250 |
| 20 | $50 | $2,500 |
| 30 | $80 | $4,000 |
| 40 | $120 | $6,000 |

### 9.6 Why This Pricing Works

This pricing model is:

- Simple to explain.
- Directly tied to portfolio size.
- Directly tied to monitoring depth.
- Scalable for incubators.
- Better than confusing feature tiers.
- Aligned with infrastructure and AI usage costs.

---

## 10. Product Modules

---

### 10.1 Excel Startup Import

The first step is importing the incubator’s startup list from Excel.

#### Required Imported Fields

Minimum fields:

- Startup name
- Sector
- Stage
- Founder name
- Founder phone number
- Founder email
- Website
- LinkedIn URL
- Instagram URL
- Assigned QSTP owner

Optional fields:

- Description
- Cohort/program
- Funding stage
- Startup status
- Existing notes
- Resource bundle size

#### Import Flow

```text
QSTP uploads Excel file
↓
System parses rows
↓
System maps columns
↓
User confirms mapping
↓
Startups are created
↓
Default resources are generated from provided URLs
```

For hackathon MVP, column mapping can be simplified or mocked.

---

### 10.2 Startup Registry

Stores all startups being monitored.

Each startup has:

- Name
- Sector
- Stage
- Founder contact
- Assigned QSTP owner
- Monitored resources
- Portfolio updates
- Review cards
- Content history
- Founder validation history

---

### 10.3 Resource Registry

Stores monitored sources for startups and ecosystem-wide sources.

Resource fields:

- Resource type
- URL
- Category: startup-centered or ecosystem
- Related startup, if any
- Scan frequency
- Last checked date
- Last content hash
- Status

---

### 10.4 Source Monitoring Engine

The source monitoring engine checks known URLs.

This is not broad, uncontrolled scraping.

It is curated monitoring.

Core flow:

```text
Load active resources
↓
Fetch content
↓
Check if content changed
↓
Extract clean text
↓
Create signal candidate
```

For the MVP, this can be simulated with seeded signal examples.

---

### 10.5 Signal Detection Engine

A signal is a raw detected update.

Examples:

- A LinkedIn post announcing a pilot.
- An Instagram post about an event.
- A news article about a startup award.
- A careers page showing new hiring.
- A VC page mentioning funding.
- A founder manually requesting a repost.

Signal fields:

- Source
- Startup(s)
- Raw text
- Extracted summary
- URL
- Date
- Confidence
- Relevance status

---

### 10.6 Milestone Classification Engine

The AI classifies signals into milestone types.

Supported milestone types:

| Milestone Type | Meaning |
|---|---|
| Funding | Investment, grant, financial support |
| Revenue / traction | Revenue, customers, commercial activity |
| POC / pilot | Proof of concept, trial, test deployment |
| Partnership | Collaboration with company/institution |
| Product launch | New product, feature, or release |
| Hiring / growth | Team expansion, new roles |
| Award / recognition | Competition win, prize, public recognition |
| Media mention | News, podcast, article, interview |
| Event participation | Demo day, conference, exhibition |
| Expansion | New market, geography, segment |
| IP / patent | Patent or intellectual property filing |
| Grant / subsidy | Public support or subsidy |
| Risk / issue | Negative or concerning signal |
| Low activity | No meaningful public updates |
| Manual post request | Founder-submitted request |

---

### 10.7 Portfolio Update Record

This is a critical object.

A portfolio update is not just a post. It is a structured record of meaningful startup progress.

A portfolio update is created from:

- One signal, or
- Multiple deduplicated signals, or
- A manual founder request.

Portfolio update fields:

- Title
- Startup(s)
- Milestone type
- Summary
- Source evidence
- Importance score
- Validation status
- Public participation status
- Suggested action
- Timeline date
- Related review card

Example:

```json
{
  "title": "ExampleTech announces hospital pilot",
  "startup_ids": ["startup_001"],
  "milestone_type": "poc",
  "summary": "ExampleTech appears to have started a pilot with a healthcare partner.",
  "validation_status": "pending",
  "public_participation_status": "pending",
  "importance_score": 91
}
```

---

### 10.8 Importance Scoring Engine

The system ranks portfolio updates so QSTP can focus on what matters.

Suggested scoring factors:

| Factor | Weight |
|---|---:|
| Achievement importance | 30% |
| Strategic / national impact | 20% |
| Source reliability | 15% |
| Freshness | 10% |
| Startup stage relevance | 10% |
| Founder validation status | 10% |
| AI confidence | 5% |

Total score: 100.

Example high-value updates:

- Startup raised funding.
- Startup signed a POC.
- Startup launched product.
- Startup won award.
- Startup announced corporate partnership.
- Startup received grant.
- Startup got international media coverage.

Example lower-value updates:

- Generic event photo.
- Casual founder post.
- Non-specific motivational post.
- Repeated marketing repost.

---

### 10.9 Validation vs Public Participation

The system must separate two different questions:

#### Question 1: Is this milestone accurate?

This is the **validation status**.

Options:

| Status | Meaning |
|---|---|
| Pending | Founder has not responded |
| Confirmed | Founder confirms accuracy |
| Needs edits | Founder says details need correction |
| Inaccurate | Founder says signal is wrong |
| Internal only | True but not for public use |

#### Question 2: Can QSTP include this startup in public content?

This is the **public participation status**.

Options:

| Status | Meaning |
|---|---|
| Pending | Founder has not decided |
| Approved | Founder approves public mention |
| Approved with edits | Founder approves with restrictions |
| Rejected | Founder does not want public inclusion |
| Embargoed | Can be posted later, not now |
| Partial approval | Some details can be shared, others cannot |

This distinction is very important.

A startup may confirm the milestone but reject public posting.

Example:

> “Yes, the partnership is real, but do not mention the partner name until next month.”

---

### 10.10 WhatsApp AI Agent

The WhatsApp AI Agent is the founder-facing layer.

It is used because founders are unlikely to consistently log into a dashboard.

The agent should support three main flows:

1. Validate detected milestones.
2. Ask whether founders want to participate in public posts.
3. Receive manual post or repost requests.

#### Flow A: Detected Signal Validation

```text
System detects possible milestone
↓
WhatsApp AI contacts founder
↓
Founder confirms, edits, rejects, or marks private
↓
Portfolio update is updated
```

Example message:

```text
Hi [Founder Name], QSTP Radar detected a possible update for [Startup Name]:

"[Short summary]"

Can you confirm if this is accurate?

Reply with:
1. Confirmed
2. Needs edits
3. Not accurate
4. Accurate but private/internal only
```

#### Flow B: Public Participation Approval

After validation, the agent asks:

```text
Would you like QSTP to include this update in a LinkedIn or Instagram post?

Reply with:
1. Yes, approved
2. Yes, but I want to edit the wording
3. Not now
4. No, please do not post
```

#### Flow C: Manual Post / Repost Request

Founders can message the WhatsApp AI Agent directly.

Examples:

```text
Can QSTP repost our launch post tomorrow?
```

```text
We are announcing a partnership next Monday. Can QSTP prepare a LinkedIn post?
```

```text
Can you include us in the next AI startup spotlight?
```

The agent extracts:

- Startup name
- Request type
- Desired channel
- Desired date
- Source link
- Notes
- Required restrictions
- Attachments or media links
- Whether QSTP needs to write or repost

Structured output:

```json
{
  "intent": "manual_post_request",
  "startup_id": "startup_001",
  "request_type": "repost",
  "requested_channels": ["linkedin", "instagram"],
  "desired_date": "2026-05-10",
  "source_link": "https://linkedin.com/posts/example",
  "notes": "Founder wants QSTP to repost their launch announcement.",
  "status": "pending_qstp_review"
}
```

Manual post requests become portfolio updates and review cards.

---

### 10.11 Slack AI Agent

The Slack AI Agent is the QSTP-facing layer.

It helps the QSTP team interact with the system from Slack.

Core capabilities:

- Ask founder for validation.
- Ask founder if they want to join a post.
- Ask for missing details.
- Summarize this week’s top signals.
- Show pending founder approvals.
- Generate content drafts.
- Check status of manual post requests.
- Notify QSTP when founders respond.

Example Slack commands:

```text
Show me the top startup updates this week.
```

```text
Ask Startup X if they want to be included in the HealthTech post.
```

```text
Generate a LinkedIn post for the approved AI startup updates.
```

```text
Which founder approvals are still pending?
```

```text
What manual post requests came in today?
```

Slack Agent flow:

```text
QSTP sends request in Slack
↓
Slack AI parses intent
↓
If founder input needed, triggers WhatsApp AI
↓
Founder responds
↓
Slack AI summarizes response back to QSTP
↓
Review card updates
```

---

### 10.12 Review Card System

Review cards are the operational center of the product.

A review card tells QSTP:

- What happened.
- Why it matters.
- Which startup(s) are involved.
- Whether founder validation is complete.
- Whether public posting is approved.
- What action should happen next.

Review card types:

| Type | Description |
|---|---|
| Detected signal card | Created from external monitoring |
| Manual post request card | Created from founder WhatsApp request |
| Multi-startup narrative card | Groups multiple startups into one story |
| Content draft card | Stores generated content |
| Approval-needed card | Waiting for founder or QSTP action |

Review card statuses:

| Status | Meaning |
|---|---|
| Needs review | QSTP has not reviewed it |
| Pending founder validation | Waiting for founder accuracy confirmation |
| Pending public approval | Waiting for founder post approval |
| Ready for content | Approved for content generation |
| Content generated | Draft exists |
| Scheduled | Ready to post later |
| Published | Posted on LinkedIn/Instagram |
| Rejected | Not useful or inaccurate |
| Archived | No further action |

---

### 10.13 Multi-Startup Narrative Grouping

The system can group multiple portfolio updates into one public story.

This is important because incubators often want to show ecosystem momentum, not only individual wins.

Grouping criteria:

- Same sector
- Same milestone type
- Same week/month
- Same theme
- Same event
- Same national/strategic impact
- Same cohort/program

Examples:

```text
3 QSTP startups are advancing AI innovation in Qatar.
```

```text
This week’s QSTP HealthTech momentum: pilots, partnerships, and product launches.
```

```text
QSTP portfolio startups show strong growth through hiring, funding, and new collaborations.
```

Multi-startup narrative flow:

```text
Multiple related portfolio updates detected
↓
System suggests grouped narrative
↓
WhatsApp AI asks each founder for participation approval
↓
QSTP sees who approved/rejected
↓
Content is generated using approved startups only
```

---

### 10.14 Content Generation Engine

The content generation engine creates drafts from approved portfolio updates.

Supported outputs:

| Output | Purpose |
|---|---|
| LinkedIn post | Professional public announcement |
| Instagram caption | Short public/social post |
| Internal summary | Team/leadership understanding |
| Founder approval summary | Shows what will be said publicly |

Content can be:

- Single-startup post.
- Multi-startup post.
- Repost caption.
- Scheduled announcement.
- Highlight/spotlight post.

Content generation rules:

- Use only validated information.
- Respect public participation status.
- Exclude startups that rejected participation.
- Respect embargo dates.
- Mention restrictions clearly.
- Keep human approval before posting.

---

### 10.15 LinkedIn and Instagram Publishing

The product supports two publishing modes:

| Mode | Description |
|---|---|
| Copy/export | QSTP copies the generated post manually |
| Direct posting | System posts through integration after approval |

For hackathon MVP, direct posting can be mocked.

Required publishing fields:

- Channel: LinkedIn or Instagram
- Caption/body
- Included startups
- Media assets if available
- Scheduled date/time
- Approval status
- Published status

Publishing flow:

```text
Review card is approved
↓
Content is generated
↓
QSTP edits
↓
QSTP chooses LinkedIn/Instagram
↓
QSTP publishes, schedules, or copies
↓
System stores publishing outcome
```

---

## 11. Full System Flow

### 11.1 Main Weekly Monitoring Flow

```text
1. Import or load startup data from Excel
2. Load startup-centered and ecosystem resources
3. Fetch monitored sources
4. Detect new or changed content
5. Extract clean text and metadata
6. Create raw signal candidates
7. Deduplicate repeated signals
8. Classify milestones with AI
9. Create structured portfolio update records
10. Score portfolio updates by importance
11. Group related updates into possible multi-startup narratives
12. Create review cards
13. Trigger WhatsApp validation for relevant startups
14. Slack AI notifies QSTP of pending review cards
15. Founder responses update validation and participation statuses
16. QSTP reviews approved updates
17. AI generates LinkedIn / Instagram content
18. QSTP publishes, schedules, or copies content
19. Startup timeline and portfolio dashboard are updated
```

---

### 11.2 Manual Founder Request Flow

```text
1. Founder messages WhatsApp AI Agent
2. Agent identifies manual post/repost request
3. Agent extracts date, channel, link, and details
4. Agent asks follow-up questions if needed
5. System creates portfolio update + review card
6. Slack AI notifies QSTP team
7. QSTP reviews request
8. QSTP generates content
9. Founder optionally approves final wording
10. QSTP publishes/schedules/copies post
11. Request is marked completed
```

---

### 11.3 Slack-to-WhatsApp Coordination Flow

```text
1. QSTP asks Slack AI to contact a startup
2. Slack AI parses the request
3. System creates internal task
4. WhatsApp AI sends message to founder
5. Founder responds
6. Response is structured
7. Review card is updated
8. Slack AI summarizes response to QSTP
```

---

### 11.4 Multi-Startup Post Flow

```text
1. System detects several related portfolio updates
2. System suggests a grouped narrative
3. Review card is created for the group
4. WhatsApp AI asks each startup for public participation approval
5. Founder responses are tracked separately
6. QSTP reviews approved participants
7. AI generates LinkedIn / Instagram content
8. QSTP edits and publishes/schedules/copies
9. Each startup timeline is updated
```

---

## 12. User Flows

### 12.1 QSTP Admin / Operator Flow

```text
1. Upload Excel file
2. Confirm startup data
3. Review imported startup list
4. Add or edit monitored resources
5. Run or view weekly scan
6. Open dashboard
7. Review detected portfolio updates
8. Trigger founder validation if needed
9. Approve or reject review cards
10. Generate content for approved updates
11. Publish/schedule/copy content
```

---

### 12.2 QSTP Slack Flow

```text
1. QSTP team member asks Slack AI a question
2. Slack AI responds with portfolio data or pending tasks
3. If founder contact is needed, Slack AI triggers WhatsApp AI
4. Slack AI reports founder response
5. Review card updates automatically
```

Example:

```text
QSTP: Ask Startup A if they approve joining the AI startups LinkedIn post.

Slack AI: Done. I’ll ask Startup A through WhatsApp.

Founder replies on WhatsApp.

Slack AI: Startup A approved the post but asked not to mention revenue numbers.
```

---

### 12.3 Founder WhatsApp Flow

```text
1. Founder receives WhatsApp message
2. Founder validates or edits milestone
3. Founder approves/rejects public participation
4. Founder can submit a manual post/repost request
5. Founder receives confirmation when request is submitted
```

---

### 12.4 Marketing Flow

```text
1. Marketing opens Ready for Content section
2. Selects one or more review cards
3. Chooses LinkedIn or Instagram
4. AI generates draft
5. Marketing edits draft
6. Marketing publishes/schedules/copies
7. System marks content as completed
```

---

## 13. Dashboard Requirements

### 13.1 Main Dashboard

Dashboard widgets:

| Widget | Purpose |
|---|---|
| Top Portfolio Updates | Highest-scoring updates |
| Needs Validation | Updates waiting for founder accuracy confirmation |
| Needs Public Approval | Updates confirmed but not approved for posting |
| Manual Founder Requests | Founder-submitted post/repost requests |
| Ready for Content | Approved updates ready for content generation |
| Multi-Startup Opportunities | Grouped narrative suggestions |
| Published This Week | Completed amplification |
| Quiet Startups | Startups with low or no recent activity |

---

### 13.2 Review Inbox

Review inbox columns:

- Review card title
- Startup(s)
- Milestone type
- Source
- Importance score
- Validation status
- Public participation status
- QSTP status
- Suggested action
- Created date

---

### 13.3 Startup Profile

Startup profile sections:

- Basic startup information
- Founder contact
- Monitored resources
- Portfolio update timeline
- Manual requests
- Validation history
- Published content history
- Pending review cards

---

### 13.4 Content Studio

Content Studio should support:

- Selecting approved portfolio updates.
- Choosing LinkedIn or Instagram.
- Generating content.
- Editing content.
- Copying content.
- Mock publishing.
- Marking content as published.

---

## 14. Data Models

### 14.1 Startup

```ts
type Startup = {
  id: string
  name: string
  description?: string
  sector?: string
  stage?: string
  cohort?: string
  assignedOwnerName?: string
  founderName?: string
  founderPhone?: string
  founderEmail?: string
  websiteUrl?: string
  linkedinUrl?: string
  instagramUrl?: string
  resourceBundleSize: 10 | 20 | 30 | 40 | 50
  status: "active" | "inactive" | "graduated"
  createdAt: string
  updatedAt: string
}
```

### 14.2 Resource

```ts
type Resource = {
  id: string
  startupId?: string | null
  category: "startup_centered" | "ecosystem"
  type:
    | "linkedin"
    | "instagram"
    | "website"
    | "blog"
    | "careers"
    | "news"
    | "grant"
    | "vc"
    | "incubator"
    | "event"
    | "partner"
    | "other"
  url: string
  scanFrequency: "weekly" | "manual"
  lastCheckedAt?: string
  lastContentHash?: string
  status: "active" | "inactive"
  createdAt: string
  updatedAt: string
}
```

### 14.3 Signal

```ts
type Signal = {
  id: string
  startupIds: string[]
  resourceIds: string[]
  sourceUrls: string[]
  rawText: string
  extractedSummary: string
  relevanceScore: number
  detectedAt: string
  status: "candidate" | "deduplicated" | "converted_to_update" | "rejected"
  createdAt: string
  updatedAt: string
}
```

### 14.4 Portfolio Update

```ts
type PortfolioUpdate = {
  id: string
  startupIds: string[]
  signalIds: string[]
  title: string
  summary: string
  milestoneType:
    | "funding"
    | "revenue_traction"
    | "poc_pilot"
    | "partnership"
    | "product_launch"
    | "hiring_growth"
    | "award_recognition"
    | "media_mention"
    | "event_participation"
    | "expansion"
    | "ip_patent"
    | "grant_subsidy"
    | "risk_issue"
    | "low_activity"
    | "manual_post_request"
  importanceScore: number
  confidence: number
  evidence: string[]
  validationStatus:
    | "pending"
    | "confirmed"
    | "needs_edits"
    | "inaccurate"
    | "internal_only"
  publicParticipationStatus:
    | "pending"
    | "approved"
    | "approved_with_edits"
    | "rejected"
    | "embargoed"
    | "partial_approval"
  embargoUntil?: string
  suggestedAction?: string
  timelineDate: string
  createdAt: string
  updatedAt: string
}
```

### 14.5 Review Card

```ts
type ReviewCard = {
  id: string
  cardType:
    | "detected_update"
    | "manual_post_request"
    | "multi_startup_narrative"
    | "content_draft"
  title: string
  startupIds: string[]
  portfolioUpdateIds: string[]
  summary: string
  qstpStatus:
    | "needs_review"
    | "pending_founder_validation"
    | "pending_public_approval"
    | "ready_for_content"
    | "content_generated"
    | "scheduled"
    | "published"
    | "rejected"
    | "archived"
  suggestedAction?: string
  createdAt: string
  updatedAt: string
}
```

### 14.6 Founder Message

```ts
type FounderMessage = {
  id: string
  startupId: string
  channel: "whatsapp"
  direction: "inbound" | "outbound"
  messageText: string
  parsedIntent:
    | "validate_milestone"
    | "approve_public_participation"
    | "manual_post_request"
    | "request_edit"
    | "reject"
    | "question"
    | "other"
  relatedPortfolioUpdateId?: string
  relatedReviewCardId?: string
  createdAt: string
}
```

### 14.7 Slack Agent Request

```ts
type SlackAgentRequest = {
  id: string
  requestedBy: string
  requestText: string
  parsedIntent:
    | "ask_founder"
    | "summarize_updates"
    | "generate_content"
    | "check_status"
    | "show_pending"
    | "other"
  relatedStartupIds: string[]
  relatedReviewCardId?: string
  status: "pending" | "in_progress" | "completed" | "failed"
  createdAt: string
  updatedAt: string
}
```

### 14.8 Generated Content

```ts
type GeneratedContent = {
  id: string
  reviewCardId: string
  channel: "linkedin" | "instagram"
  title?: string
  body: string
  includedStartupIds: string[]
  excludedStartupIds: string[]
  status: "draft" | "approved" | "scheduled" | "published" | "rejected"
  scheduledAt?: string
  publishedAt?: string
  createdAt: string
  updatedAt: string
}
```

---

## 15. AI Requirements

### 15.1 Signal Classification AI

Input:

- Startup name
- Sector
- Clean text
- Source URL
- Source type
- Date

Output:

```json
{
  "is_relevant": true,
  "milestone_type": "partnership",
  "confidence": 0.87,
  "summary": "Startup X appears to have announced a partnership with Company Y.",
  "evidence": ["The source mentions a partnership", "Company Y is named"],
  "importance_score_suggestion": 85,
  "recommended_action": "Ask founder to confirm and approve public participation"
}
```

### 15.2 WhatsApp Message Parsing AI

Input:

- Founder message
- Related startup
- Related review card, if any

Output:

```json
{
  "intent": "manual_post_request",
  "startup_name": "Startup X",
  "requested_channels": ["linkedin", "instagram"],
  "desired_date": "2026-05-10",
  "source_link": "https://linkedin.com/posts/example",
  "notes": "Founder wants QSTP to repost their launch post.",
  "needs_follow_up": false,
  "follow_up_question": null
}
```

### 15.3 Slack Agent Parsing AI

Input:

- QSTP Slack message

Output:

```json
{
  "intent": "ask_founder",
  "target_startup": "Startup X",
  "task": "Ask whether they want to be included in the AI startups post.",
  "requires_whatsapp": true
}
```

### 15.4 Content Generation AI

Input:

- Approved portfolio updates
- Channel
- Startup names
- Founder restrictions
- Excluded startups
- Tone

Output:

```json
{
  "channel": "linkedin",
  "body": "...",
  "suggested_hashtags": ["#QSTP", "#Startups", "#Innovation"],
  "notes_for_editor": "Startup B requested not to mention partner name."
}
```

---

## 16. Functional Requirements

### 16.1 Excel Import

- User can upload Excel file.
- System can parse startup rows.
- System can create startups from rows.
- System can create default resources from website, LinkedIn, and Instagram columns.

### 16.2 Startup Management

- User can view startups.
- User can edit startup details.
- User can view startup timeline.
- User can view related review cards.

### 16.3 Resource Management

- User can view monitored resources.
- User can add/edit/delete resources.
- User can classify resources as startup-centered or ecosystem.

### 16.4 Signal and Portfolio Update Management

- System can create signals.
- System can classify signals into milestones.
- System can create portfolio updates.
- System can score portfolio updates.
- System can group related updates.

### 16.5 WhatsApp AI Agent

- Agent can send validation prompts.
- Agent can ask for public participation approval.
- Agent can receive manual post requests.
- Agent can parse founder replies.
- Agent can update review card statuses.

### 16.6 Slack AI Agent

- Agent can answer QSTP questions.
- Agent can summarize pending items.
- Agent can trigger WhatsApp founder follow-ups.
- Agent can notify QSTP of founder responses.
- Agent can help generate content.

### 16.7 Review Cards

- User can view all review cards.
- User can filter by status.
- User can approve/reject/archive.
- User can trigger founder validation.
- User can generate content.

### 16.8 LinkedIn / Instagram Content

- User can generate LinkedIn posts.
- User can generate Instagram captions.
- User can edit content.
- User can copy content.
- User can mark as published.
- Future/direct mode can publish through API.

---

## 17. Non-Functional Requirements

### 17.1 Accuracy

- AI outputs must be reviewable.
- Important posts require founder approval.
- Public content must not include rejected or embargoed startups.

### 17.2 Speed

For hackathon MVP:

- Dashboard should load immediately with seeded data.
- Review card transitions should be fast.
- AI generation can be mocked or real depending on time.

### 17.3 Safety

- No automatic public posting without QSTP approval.
- Founder restrictions must be visible.
- Embargoed content must not be posted early.

### 17.4 Auditability

Every public post should be traceable to:

- Source signals.
- Portfolio updates.
- Founder approvals.
- QSTP approval.
- Generated content version.
- Publishing status.

### 17.5 Scalability

The product should support:

- 50 startups in MVP demo.
- Hundreds of startups in production.
- 10–40 resources per startup.
- Weekly scans initially.
- Future daily or near-real-time scans.

---

## 18. MVP Scope for Hackathon

### 18.1 Must Build

Given the time constraint, build only what proves the idea.

Required MVP:

1. Excel import simulation or simple upload.
2. Startup list.
3. Seeded monitored resources.
4. Seeded detected signals.
5. AI/mock milestone classification.
6. Portfolio update records.
7. Importance score display.
8. Review card dashboard.
9. WhatsApp AI Agent simulation.
10. Slack AI Agent simulation.
11. Manual founder post request flow.
12. Multi-startup narrative grouping.
13. LinkedIn and Instagram content generation.
14. Copy or mock publish button.

### 18.2 Should Not Build for MVP

Avoid these unless everything else is complete:

- Real WhatsApp Business API.
- Real Slack bot API.
- Real LinkedIn API posting.
- Real Instagram API posting.
- Full real crawler.
- Full authentication.
- Billing system.
- Deep admin settings.

### 18.3 MVP Demo Story

The demo should show this exact flow:

```text
1. QSTP imports startups from Excel.
2. Dashboard shows detected startup signals.
3. System creates portfolio updates and scores them.
4. System suggests a multi-startup narrative.
5. WhatsApp AI asks founders for validation and public approval.
6. One founder approves, one asks for edits, one rejects.
7. Slack AI notifies QSTP of the responses.
8. QSTP generates a LinkedIn and Instagram post using only approved startups.
9. QSTP copies or mock-publishes the content.
10. Startup timelines and review cards update.
```

This proves the core product.

---

## 19. Recommended 5-Hour Build Plan

### Hour 1 — Data and Dashboard

- Create project UI and layout.
- Seed startup data.
- Add Excel import mock.
- Build dashboard cards.

### Hour 2 — Review Cards and Portfolio Updates

- Build review inbox.
- Build review card detail.
- Add importance score.
- Add validation/public participation statuses.

### Hour 3 — WhatsApp and Slack Simulations

- Build WhatsApp founder chat mock.
- Build Slack AI command mock.
- Connect responses to review card status changes.

### Hour 4 — Content Generation

- Generate LinkedIn and Instagram drafts.
- Add single-startup and multi-startup post modes.
- Add copy and mock publish buttons.

### Hour 5 — Demo Polish

- Add strong sample data.
- Add status transitions.
- Add final dashboard metrics.
- Polish UI.
- Prepare demo script.

---

## 20. Success Metrics

### 20.1 Product Metrics

| Metric | Meaning |
|---|---|
| Detected signals per week | Source monitoring effectiveness |
| Relevant signal rate | Quality of detection |
| Portfolio updates created | Conversion from signal to structured record |
| Founder validation response rate | Founder engagement |
| Public approval rate | Amplification readiness |
| Review cards completed | QSTP workflow efficiency |
| Posts generated | Content output |
| Posts published | Final amplification success |

### 20.2 Incubator Impact Metrics

| Metric | Meaning |
|---|---|
| Missed milestone reduction | Core value |
| Time from signal to post | Speed of amplification |
| Startup wins amplified | Marketing output |
| Quiet startups identified | Portfolio monitoring quality |
| Multi-startup stories created | Ecosystem storytelling strength |
| Founder satisfaction | Ease of participation |

---

## 21. Risks and Mitigations

| Risk | Explanation | Mitigation |
|---|---|---|
| Too much focus on agents | Product may look like chatbot instead of monitoring system | Frame agents as validation/coordination channels |
| Too much focus on content | Product may look like social media tool | Emphasize portfolio update records first |
| False positives | AI may misclassify weak signals | Human review + founder validation |
| Founder non-response | Founders may ignore WhatsApp | Pending status + reminders + internal-only handling |
| Public posting mistakes | Sensitive info could be posted | Approval workflow + restrictions + embargo status |
| LinkedIn/Instagram API complexity | Direct posting may be hard in hackathon | Use copy/mock publish for MVP |
| External monitoring complexity | Real scans may take time | Use seeded signals for MVP demo |
| Scope creep | Too much to build in 5 hours | Stick to demo story |

---

## 22. Final Positioning

QSTP Radar should be pitched as:

> A proactive portfolio signal intelligence and amplification platform for incubators.

Not as:

- a CRM
- a chatbot
- a social media scheduler
- a scraping tool
- a reporting form

The correct framing:

> QSTP Radar monitors startup and ecosystem sources, detects meaningful progress, validates it with founders through WhatsApp, coordinates action through Slack, and turns approved updates into LinkedIn and Instagram amplification.

---

## 23. Final MVP Definition

The MVP is complete when it can demonstrate:

```text
External startup signal
↓
Portfolio update
↓
Importance score
↓
Founder validation through WhatsApp simulation
↓
Internal coordination through Slack simulation
↓
Review card
↓
LinkedIn/Instagram content generation
↓
Mock publish/copy
```

---

## 24. Final Product Summary

QSTP Radar helps QSTP and similar incubators stay close to hundreds of startups by proactively monitoring startup progress, surfacing important milestones, validating them with founders, and turning approved updates into public amplification.

The strongest product sentence:

> QSTP Radar turns scattered startup activity into validated portfolio updates and amplified success stories.
