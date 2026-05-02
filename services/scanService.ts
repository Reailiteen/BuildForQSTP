import { randomUUID } from "node:crypto";

import { getExtractionAdapter } from "@/adapters/extraction";
import { getAIAdapter } from "@/adapters/ai";
import type { Tables } from "@/lib/database.types";
import { serverEnv } from "@/lib/env";
import { normalizeAndHash } from "@/lib/hash";
import { computeImportanceScore } from "@/lib/scoring";
import { supabaseService } from "@/lib/supabase";
import type { MilestoneType } from "@/lib/zodSchemas";
import type { ServiceClient } from "@/services/types";

const HIGH_IMPACT_TYPES = new Set<MilestoneType>([
  "funding",
  "poc_pilot",
  "partnership",
  "expansion",
  "grant_subsidy",
]);

const SOURCE_RELIABILITY_BY_TYPE: Record<string, number> = {
  website: 0.9,
  linkedin: 0.85,
  instagram: 0.7,
  blog: 0.8,
  news: 0.8,
  partner: 0.75,
};

const SUGGESTED_ACTION_BY_TYPE: Record<MilestoneType, string> = {
  funding: "Verify amount with founder",
  revenue_traction: "Confirm the commercial milestone and timing",
  poc_pilot: "Confirm the pilot scope and customer name",
  partnership: "Verify partner approval and scope",
  product_launch: "Confirm the launch date and public link",
  hiring_growth: "Verify the hiring milestone and role count",
  award_recognition: "Confirm the award name and organizer",
  media_mention: "Review the coverage angle and publication",
  event_participation: "Confirm event participation details",
  expansion: "Verify the new market or office details",
  ip_patent: "Confirm filing or grant status",
  grant_subsidy: "Verify the grant amount and program",
  risk_issue: "Escalate for internal review",
  low_activity: "No action required unless there is missing context",
  manual_post_request: "Follow up with the founder for missing details",
};

type ScanJobStatus = Tables<"scan_jobs"> & {
  counts: Record<"processed" | "skipped" | "failed" | "pending", number>;
  total: number;
};

function arraysEqual(left: string[], right: string[]) {
  if (left.length !== right.length) return false;

  const sortedLeft = [...left].sort();
  const sortedRight = [...right].sort();

  return sortedLeft.every((value, index) => value === sortedRight[index]);
}

function getSourceReliability(resource: Tables<"resources"> | null) {
  return SOURCE_RELIABILITY_BY_TYPE[resource?.type ?? "other"] ?? 0.65;
}

function getStageRelevance(stage: string | null) {
  if (!stage) return 0.7;
  if (/series/i.test(stage)) return 0.9;
  if (/seed/i.test(stage)) return 0.8;
  if (/pre-seed/i.test(stage)) return 0.75;
  return 0.7;
}

function toReviewCardTitle(startupNames: string[], milestoneType: string) {
  const subject = startupNames.length > 1 ? startupNames.join(" + ") : startupNames[0] ?? "Startup";
  return `${subject} — ${milestoneType.replaceAll("_", " ")}`;
}

type RpcBundleArgs = Record<string, unknown>;

async function callScanBundleRpc(client: ServiceClient, args: RpcBundleArgs) {
  const rpc = client.rpc.bind(client) as unknown as (
    fn: string,
    params: RpcBundleArgs,
  ) => Promise<{ data: unknown; error: { message: string } | null }>;

  return rpc("create_scan_outcome_bundle", args);
}

async function recordFailedItem(
  client: ServiceClient,
  scanJobId: string,
  signal: Tables<"signals">,
  error: unknown,
) {
  const { error: insertError } = await client.from("scan_job_items").insert({
    id: randomUUID(),
    scan_job_id: scanJobId,
    resource_id: signal.resource_ids[0] ?? null,
    status: "failed",
    result_summary: "Signal processing failed",
    error_message: error instanceof Error ? error.message : "Unknown scan error",
  });

  if (insertError) {
    console.error("Failed to record failed scan item", insertError);
  }
}

export async function runScan(client: ServiceClient = supabaseService()): Promise<{ scanJobId: string }> {
  const scanJobId = randomUUID();
  const { error } = await client.from("scan_jobs").insert({
    id: scanJobId,
    job_type: "manual_radar_scan",
    status: "pending",
    started_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error(`Failed to create scan job: ${error.message}`);
  }

  void processScanJob(scanJobId, client);

  return { scanJobId };
}

export async function processScanJob(scanJobId: string, client: ServiceClient = supabaseService()) {
  const { error: startError } = await client
    .from("scan_jobs")
    .update({ status: "in_progress", started_at: new Date().toISOString(), completed_at: null, error_message: null })
    .eq("id", scanJobId);

  if (startError) {
    throw new Error(`Failed to start scan job: ${startError.message}`);
  }

  const [{ data: resources, error: resourcesError }, { data: startups, error: startupsError }] =
    await Promise.all([
      client.from("resources").select("*"),
      client.from("startups").select("*"),
    ]);

  if (startupsError || resourcesError) {
    const message =
      startupsError?.message ?? resourcesError?.message ?? "Failed to load scan data";
    await client
      .from("scan_jobs")
      .update({ status: "failed", completed_at: new Date().toISOString(), error_message: message })
      .eq("id", scanJobId);
    throw new Error(message);
  }

  const aiAdapter = getAIAdapter();
  const startupMap = new Map(startups.map((startup) => [startup.id, startup]));
  const resourceMap = new Map(resources.map((resource) => [resource.id, resource]));
  const shouldExtract = serverEnv.ENABLE_REAL_EXTRACTION === "true";

  if (shouldExtract) {
    const extractionAdapter = getExtractionAdapter();

    for (const resource of resources) {
      if (resource.status !== "active") continue;

      const weeklyMs = 7 * 24 * 60 * 60 * 1000;
      const dueAt = resource.last_checked_at ? new Date(resource.last_checked_at).getTime() + weeklyMs : 0;
      if (resource.scan_frequency === "weekly" && resource.last_checked_at && dueAt > Date.now()) {
        continue;
      }

      try {
        const extracted = await extractionAdapter.extract(resource.url);
        if (resource.last_content_hash && resource.last_content_hash === extracted.hash) {
          await client
            .from("resources")
            .update({
              last_checked_at: extracted.fetchedAt.toISOString(),
            })
            .eq("id", resource.id);
          continue;
        }

        if (extracted.text) {
          await client.from("signals").insert({
            id: randomUUID(),
            startup_ids: resource.startup_id ? [resource.startup_id] : [],
            resource_ids: [resource.id],
            source_urls: [resource.url],
            raw_text: extracted.text,
            extracted_summary: extracted.text.slice(0, 180),
            relevance_score: 0,
            content_hash: extracted.hash,
            detected_at: extracted.fetchedAt.toISOString(),
            status: "candidate",
          });
        }

        await client
          .from("resources")
          .update({
            last_checked_at: extracted.fetchedAt.toISOString(),
            last_content_hash: extracted.hash,
          })
          .eq("id", resource.id);
      } catch (error) {
        console.error("Extraction step failed for resource", { resourceId: resource.id, error });
      }
    }
  }

  const { data: signals, error: signalsError } = await client
    .from("signals")
    .select("*")
    .eq("status", "candidate")
    .order("detected_at", { ascending: false });

  if (signalsError) {
    await client
      .from("scan_jobs")
      .update({ status: "failed", completed_at: new Date().toISOString(), error_message: signalsError.message })
      .eq("id", scanJobId);
    throw new Error(signalsError.message);
  }

  for (const signal of signals) {
    try {
      const hash = normalizeAndHash(signal.raw_text);
      const { data: recentSignals, error: recentSignalsError } = await client
        .from("signals")
        .select("id,startup_ids,content_hash,detected_at")
        .eq("content_hash", hash)
        .gte("detected_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      if (recentSignalsError) {
        throw new Error(`Failed to check signal dedup: ${recentSignalsError.message}`);
      }

      const duplicate = recentSignals.some((candidate) => candidate.id !== signal.id && arraysEqual(candidate.startup_ids, signal.startup_ids));
      if (duplicate) {
        const { error: rpcError } = await callScanBundleRpc(client, {
          p_signal_id: signal.id,
          p_signal_status: "deduplicated",
          p_signal_content_hash: hash,
          p_scan_job_id: scanJobId,
          p_item_status: "skipped",
          p_result_summary: "Skipped duplicate signal",
          p_resource_id: signal.resource_ids[0] ?? null,
        });

        if (rpcError) {
          throw new Error(`Failed to persist duplicate outcome: ${rpcError.message}`);
        }

        continue;
      }

      const linkedStartups = signal.startup_ids
        .map((startupId) => startupMap.get(startupId))
        .filter((startup): startup is Tables<"startups"> => Boolean(startup));
      const primaryStartup = linkedStartups[0] ?? null;
      const resource = resourceMap.get(signal.resource_ids[0] ?? "") ?? null;
      const classification = await aiAdapter.classifySignal({
        startupName: linkedStartups.map((startup) => startup.name).join(", ") || "Unknown startup",
        sector: primaryStartup?.sector ?? null,
        text: signal.raw_text,
        sourceUrl: signal.source_urls[0] ?? null,
        sourceType: resource?.type ?? null,
        detectedAt: signal.detected_at,
      });

      if (!classification.is_relevant) {
        const { error: rpcError } = await callScanBundleRpc(client, {
          p_signal_id: signal.id,
          p_signal_status: "rejected",
          p_signal_content_hash: hash,
          p_scan_job_id: scanJobId,
          p_item_status: "processed",
          p_result_summary: "Rejected as not relevant",
          p_resource_id: signal.resource_ids[0] ?? null,
        });

        if (rpcError) {
          throw new Error(`Failed to persist rejected outcome: ${rpcError.message}`);
        }

        continue;
      }

      const importanceScore = computeImportanceScore({
        milestone_type: classification.milestone_type,
        ai_confidence: classification.confidence,
        source_reliability: getSourceReliability(resource),
        freshness_days: Math.max(
          0,
          Math.floor((Date.now() - new Date(signal.detected_at ?? signal.created_at ?? new Date().toISOString()).getTime()) / 86_400_000),
        ),
        stage_relevance: getStageRelevance(primaryStartup?.stage ?? null),
        validation_status: "pending",
        strategic_impact_flag: HIGH_IMPACT_TYPES.has(classification.milestone_type),
      });

      const startupNames = linkedStartups.map((startup) => startup.name);
      const suggestedAction = SUGGESTED_ACTION_BY_TYPE[classification.milestone_type];
      const { error: rpcError } = await callScanBundleRpc(client, {
        p_signal_id: signal.id,
        p_signal_status: "converted_to_update",
        p_signal_content_hash: hash,
        p_scan_job_id: scanJobId,
        p_item_status: "processed",
        p_result_summary: `Created ${classification.milestone_type} update`,
        p_resource_id: signal.resource_ids[0] ?? null,
        p_portfolio_startup_ids: signal.startup_ids,
        p_portfolio_signal_ids: [signal.id],
        p_portfolio_title: classification.summary,
        p_portfolio_summary: classification.summary,
        p_portfolio_milestone_type: classification.milestone_type,
        p_portfolio_importance_score: importanceScore,
        p_portfolio_confidence: classification.confidence,
        p_portfolio_evidence: classification.evidence.length > 0 ? classification.evidence : signal.source_urls,
        p_portfolio_validation_status: "pending",
        p_portfolio_public_participation_status: "pending",
        p_portfolio_suggested_action: suggestedAction,
        p_review_card_type: "detected_update",
        p_review_title: toReviewCardTitle(startupNames, classification.milestone_type),
        p_review_startup_ids: signal.startup_ids,
        p_review_summary: classification.summary,
        p_review_qstp_status: "needs_review",
        p_review_suggested_action: suggestedAction,
      });

      if (rpcError) {
        throw new Error(`Failed to persist converted outcome: ${rpcError.message}`);
      }
    } catch (error) {
      await recordFailedItem(client, scanJobId, signal, error);
    }
  }

  const { error: completeError } = await client
    .from("scan_jobs")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", scanJobId);

  if (completeError) {
    throw new Error(`Failed to complete scan job: ${completeError.message}`);
  }
}

export async function getScanJobStatus(
  jobId: string,
  client: ServiceClient = supabaseService(),
): Promise<ScanJobStatus | null> {
  const [{ data: job, error: jobError }, { data: items, error: itemsError }] = await Promise.all([
    client.from("scan_jobs").select("*").eq("id", jobId).maybeSingle(),
    client.from("scan_job_items").select("status").eq("scan_job_id", jobId),
  ]);

  if (jobError) {
    throw new Error(`Failed to load scan job: ${jobError.message}`);
  }

  if (!job) {
    return null;
  }

  if (itemsError) {
    throw new Error(`Failed to load scan job items: ${itemsError.message}`);
  }

  const counts = {
    pending: 0,
    processed: 0,
    skipped: 0,
    failed: 0,
  };

  for (const item of items) {
    const status = item.status as keyof typeof counts;
    counts[status] += 1;
  }

  return {
    ...job,
    counts,
    total: items.length,
  };
}
