-- Enum source of truth is mirrored from lib/zodSchemas.ts (Phase 1 requirement).
-- Keep SQL CHECK values in sync with the arrays in that file.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists startups (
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
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists resources (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid references startups(id) on delete cascade,
  category text not null check (category in ('startup_centered', 'ecosystem')),
  type text not null check (type in ('linkedin', 'instagram', 'website', 'blog', 'careers', 'news', 'grant', 'vc', 'incubator', 'event', 'partner', 'other')),
  url text not null,
  scan_frequency text not null default 'weekly' check (scan_frequency in ('weekly', 'manual')),
  last_checked_at timestamptz,
  last_content_hash text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists signals (
  id uuid primary key default gen_random_uuid(),
  startup_ids uuid[] not null default '{}',
  resource_ids uuid[] not null default '{}',
  source_urls text[] not null default '{}',
  raw_text text not null,
  extracted_summary text,
  relevance_score numeric not null default 0,
  content_hash text,
  detected_at timestamptz default now(),
  status text not null default 'candidate' check (status in ('candidate', 'deduplicated', 'converted_to_update', 'rejected')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists portfolio_updates (
  id uuid primary key default gen_random_uuid(),
  startup_ids uuid[] not null default '{}',
  signal_ids uuid[] not null default '{}',
  title text not null,
  summary text,
  milestone_type text check (milestone_type in (
    'funding', 'revenue_traction', 'poc_pilot', 'partnership', 'product_launch',
    'hiring_growth', 'award_recognition', 'media_mention', 'event_participation',
    'expansion', 'ip_patent', 'grant_subsidy', 'risk_issue', 'low_activity',
    'manual_post_request'
  )),
  importance_score numeric not null default 0,
  confidence numeric not null default 0,
  evidence text[] not null default '{}',
  validation_status text not null default 'pending' check (validation_status in ('pending', 'confirmed', 'needs_edits', 'inaccurate', 'internal_only')),
  public_participation_status text not null default 'pending' check (public_participation_status in ('pending', 'approved', 'approved_with_edits', 'rejected', 'embargoed', 'partial_approval')),
  embargo_until timestamptz,
  suggested_action text,
  timeline_date timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists review_cards (
  id uuid primary key default gen_random_uuid(),
  card_type text not null check (card_type in ('detected_update', 'manual_post_request', 'multi_startup_narrative', 'content_draft')),
  title text not null,
  startup_ids uuid[] not null default '{}',
  portfolio_update_ids uuid[] not null default '{}',
  summary text,
  qstp_status text not null default 'needs_review' check (qstp_status in ('needs_review', 'pending_founder_validation', 'pending_public_approval', 'ready_for_content', 'content_generated', 'scheduled', 'published', 'rejected', 'archived')),
  suggested_action text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists agent_messages (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid references startups(id) on delete set null,
  channel text not null check (channel in ('whatsapp', 'slack')),
  direction text not null check (direction in ('inbound', 'outbound')),
  provider_message_id text unique,
  message_text text not null,
  parsed_intent text check (parsed_intent in ('validate_milestone', 'approve_public_participation', 'manual_post_request', 'request_edit', 'reject', 'question', 'other')),
  related_portfolio_update_id uuid references portfolio_updates(id) on delete set null,
  related_review_card_id uuid references review_cards(id) on delete set null,
  created_at timestamptz default now()
);

create table if not exists slack_agent_requests (
  id uuid primary key default gen_random_uuid(),
  requested_by text,
  request_text text not null,
  parsed_intent text check (parsed_intent in ('ask_founder', 'summarize_updates', 'generate_content', 'check_status', 'show_pending', 'other')),
  related_startup_ids uuid[] not null default '{}',
  related_review_card_id uuid references review_cards(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'failed')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists generated_content (
  id uuid primary key default gen_random_uuid(),
  review_card_id uuid references review_cards(id) on delete cascade,
  channel text not null check (channel in ('linkedin', 'instagram')),
  title text,
  body text not null,
  included_startup_ids uuid[] not null default '{}',
  excluded_startup_ids uuid[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'approved', 'scheduled', 'published', 'rejected', 'mock_published')),
  scheduled_at timestamptz,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists scan_jobs (
  id uuid primary key default gen_random_uuid(),
  job_type text not null check (job_type in ('weekly_radar_scan', 'manual_radar_scan', 'daily_founder_reminders', 'scheduled_content_check')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'failed')),
  started_at timestamptz,
  completed_at timestamptz,
  error_message text,
  created_at timestamptz default now()
);

create table if not exists scan_job_items (
  id uuid primary key default gen_random_uuid(),
  scan_job_id uuid references scan_jobs(id) on delete cascade,
  resource_id uuid references resources(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'processed', 'skipped', 'failed')),
  result_summary text,
  error_message text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_agent_messages_startup_created_at_desc
  on agent_messages(startup_id, created_at desc);

create index if not exists idx_review_cards_qstp_status_created_at_desc
  on review_cards(qstp_status, created_at desc);

create index if not exists idx_portfolio_updates_importance_created_at_desc
  on portfolio_updates(importance_score desc, created_at desc);

create index if not exists idx_resources_status_last_checked_at
  on resources(status, last_checked_at asc nulls first);

create or replace trigger set_startups_updated_at
before update on startups
for each row execute function public.set_updated_at();

create or replace trigger set_resources_updated_at
before update on resources
for each row execute function public.set_updated_at();

create or replace trigger set_signals_updated_at
before update on signals
for each row execute function public.set_updated_at();

create or replace trigger set_portfolio_updates_updated_at
before update on portfolio_updates
for each row execute function public.set_updated_at();

create or replace trigger set_review_cards_updated_at
before update on review_cards
for each row execute function public.set_updated_at();

create or replace trigger set_slack_agent_requests_updated_at
before update on slack_agent_requests
for each row execute function public.set_updated_at();

create or replace trigger set_generated_content_updated_at
before update on generated_content
for each row execute function public.set_updated_at();

create or replace trigger set_scan_job_items_updated_at
before update on scan_job_items
for each row execute function public.set_updated_at();
