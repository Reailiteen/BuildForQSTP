import { z } from "zod";

/**
 * Enum source of truth for SQL CHECK constraints in supabase/migrations/0001_initial_schema.sql.
 */
export const MILESTONE_TYPES = [
  "funding",
  "revenue_traction",
  "poc_pilot",
  "partnership",
  "product_launch",
  "hiring_growth",
  "award_recognition",
  "media_mention",
  "event_participation",
  "expansion",
  "ip_patent",
  "grant_subsidy",
  "risk_issue",
  "low_activity",
  "manual_post_request",
] as const;

export const VALIDATION_STATUSES = [
  "pending",
  "confirmed",
  "needs_edits",
  "inaccurate",
  "internal_only",
] as const;

export const PUBLIC_PARTICIPATION_STATUSES = [
  "pending",
  "approved",
  "approved_with_edits",
  "rejected",
  "embargoed",
  "partial_approval",
] as const;

export const QSTP_STATUSES = [
  "needs_review",
  "pending_founder_validation",
  "pending_public_approval",
  "ready_for_content",
  "content_generated",
  "scheduled",
  "published",
  "rejected",
  "archived",
] as const;

export const CARD_TYPES = [
  "detected_update",
  "manual_post_request",
  "multi_startup_narrative",
  "content_draft",
] as const;

export const CHANNELS = ["linkedin", "instagram"] as const;

export const MilestoneTypeSchema = z.enum(MILESTONE_TYPES);
export const ValidationStatusSchema = z.enum(VALIDATION_STATUSES);
export const PublicParticipationStatusSchema = z.enum(PUBLIC_PARTICIPATION_STATUSES);
export const QstpStatusSchema = z.enum(QSTP_STATUSES);
export const CardTypeSchema = z.enum(CARD_TYPES);
export const ChannelSchema = z.enum(CHANNELS);

export type MilestoneType = z.infer<typeof MilestoneTypeSchema>;
export type ValidationStatus = z.infer<typeof ValidationStatusSchema>;
export type PublicParticipationStatus = z.infer<typeof PublicParticipationStatusSchema>;
export type QstpStatus = z.infer<typeof QstpStatusSchema>;
export type CardType = z.infer<typeof CardTypeSchema>;
export type Channel = z.infer<typeof ChannelSchema>;

export const ClassifiedSignalSchema = z.object({
  is_relevant: z.boolean(),
  milestone_type: MilestoneTypeSchema,
  confidence: z.number().min(0).max(1),
  summary: z.string(),
  evidence: z.array(z.string()),
  importance_score_suggestion: z.number().min(0).max(100),
  recommended_action: z.string(),
});

export const ParsedFounderMessageSchema = z.object({
  intent: z.enum([
    "validate_milestone",
    "approve_public_participation",
    "manual_post_request",
    "request_edit",
    "reject",
    "question",
    "other",
  ]),
  startup_name: z.string().nullable().optional(),
  requested_channels: z.array(ChannelSchema).default([]),
  desired_date: z.string().nullable().optional(),
  source_link: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  needs_follow_up: z.boolean().default(false),
  follow_up_question: z.string().nullable().optional(),
});

export const ParsedSlackCommandSchema = z.object({
  intent: z.enum([
    "ask_founder",
    "summarize_updates",
    "generate_content",
    "check_status",
    "show_pending",
    "other",
  ]),
  target_startup: z.string().nullable().optional(),
  task: z.string(),
  requires_whatsapp: z.boolean().default(false),
});

export const GeneratedContentDraftSchema = z.object({
  title: z.string(),
  body: z.string(),
  hashtags: z.array(z.string()).default([]),
});
