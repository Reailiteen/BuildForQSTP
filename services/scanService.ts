import { randomUUID } from "node:crypto";

import { getAIAdapter } from "@/adapters/ai";
import { getExtractionAdapter } from "@/adapters/extraction";
import type { Tables, TablesInsert, TablesUpdate } from "@/lib/database.types";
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
  items: Array<{ id: string; status: string; result_summary: string | null }>;
};

type RpcBundleArgs = Record<string, unknown>;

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
  return `${subject} - ${milestoneType.replaceAll("_", " ")}`;
}

function isResourceDue(resource: Tables<"resources">) {
  if (resource.scan_frequency !== "weekly") return true;
  if (!resource.last_checked_at) return true;

  const weeklyMs = 7 * 24 * 60 * 60 * 1000;
  const dueAt = new Date(resource.last_checked_at).getTime() + weeklyMs;
  return dueAt <= Date.now();
}

async function callScanBundleRpc(client: ServiceClient, args: RpcBundleArgs) {
  const rpc = client.rpc.bind(client) as unknown as (
    fn: string,
    params: RpcBundleArgs,
  ) => Promise<{ data: unknown; error: { message: string } | null }>;

  return rpc("create_scan_outcome_bundle", args);
}

async function appendScanJobItem(
  client: ServiceClient,
  scanJobId: string,
  params: {
    resourceId: string | null;
    status: "processed" | "skipped" | "failed" | "pending";
    summary: string;
    error?: string | null;
  },
) {
  const { error } = await client.from("scan_job_items").insert({
    id: randomUUID(),
    scan_job_id: scanJobId,
    resource_id: params.resourceId,
    status: params.status,
    result_summary: params.summary,
    error_message: params.error ?? null,
  });

  if (error) {
    console.error("Failed to append scan job item", error);
  }
}

async function setScanJobStatus(
  client: ServiceClient,
  scanJobId: string,
  status: "in_progress" | "completed" | "failed",
  errorMessage?: string | null,
) {
  const payload: TablesUpdate<"scan_jobs"> = {
    status,
    error_message: errorMessage ?? null,
  };

  if (status === "in_progress") {
    payload.started_at = new Date().toISOString();
    payload.completed_at = null;
  }

  if (status === "completed" || status === "failed") {
    payload.completed_at = new Date().toISOString();
  }

  const { error } = await client.from("scan_jobs").update(payload).eq("id", scanJobId);
  if (error) {
    throw new Error(`Failed to update scan job status: ${error.message}`);
  }
}

async function recordFailedSignalItem(
  client: ServiceClient,
  scanJobId: string,
  signal: Tables<"signals">,
  error: unknown,
) {
  await appendScanJobItem(client, scanJobId, {
    resourceId: signal.resource_ids[0] ?? null,
    status: "failed",
    summary: "Signal processing failed",
    error: error instanceof Error ? error.message : "Unknown scan error",
  });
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

  processScanJob(scanJobId, client).catch(async (scanError) => {
    console.error("[scan] processScanJob crashed:", scanError);
    try {
      await setScanJobStatus(
        client,
        scanJobId,
        "failed",
        scanError instanceof Error ? scanError.message : "Unknown scan error",
      );
    } catch (statusError) {
      console.error("[scan] failed to set failed status:", statusError);
    }
  });

  return { scanJobId };
}

export async function processScanJob(scanJobId: string, client: ServiceClient = supabaseService()) {
  await setScanJobStatus(client, scanJobId, "in_progress");

  const [{ data: resources, error: resourcesError }, { data: startups, error: startupsError }] =
    await Promise.all([
      client.from("resources").select("*"),
      client.from("startups").select("*"),
    ]);

  if (startupsError || resourcesError || !resources || !startups) {
    const message = startupsError?.message ?? resourcesError?.message ?? "Failed to load scan data";
    await setScanJobStatus(client, scanJobId, "failed", message);
    throw new Error(message);
  }

  const startupMap = new Map(startups.map((startup) => [startup.id, startup]));
  const resourceMap = new Map(resources.map((resource) => [resource.id, resource]));
  const activeResources = resources.filter((resource) => resource.status === "active");
  const extractionAdapter = getExtractionAdapter();

  console.log(`[scan] job=${scanJobId} resources=${activeResources.length} startups=${startups.length}`);
  console.log(
    "[scan] resources:",
    activeResources.map((resource) => ({
      id: resource.id,
      url: resource.url,
      type: resource.type,
      status: resource.status,
      frequency: resource.scan_frequency,
    })),
  );

  const extractedSignals: Tables<"signals">[] = [];

  for (const resource of activeResources) {
    if (!isResourceDue(resource)) {
      await appendScanJobItem(client, scanJobId, {
        resourceId: resource.id,
        status: "skipped",
        summary: "Skipped resource (weekly schedule not due)",
      });
      continue;
    }

    try {
      console.log(`[scan] extracting: ${resource.url}`);
      const extracted = await extractionAdapter.extract(resource.url);

      if (extracted.unsupported) {
        await client
          .from("resources")
          .update({ last_checked_at: extracted.fetchedAt.toISOString() })
          .eq("id", resource.id);

        await appendScanJobItem(client, scanJobId, {
          resourceId: resource.id,
          status: "skipped",
          summary: extracted.note ?? "Skipped unsupported source platform",
        });
        continue;
      }

      if (!extracted.text) {
        await client
          .from("resources")
          .update({ last_checked_at: extracted.fetchedAt.toISOString() })
          .eq("id", resource.id);

        await appendScanJobItem(client, scanJobId, {
          resourceId: resource.id,
          status: "failed",
          summary: extracted.note ?? "Extraction returned no text",
        });
        continue;
      }

      if (resource.last_content_hash && resource.last_content_hash === extracted.hash) {
        await client
          .from("resources")
          .update({ last_checked_at: extracted.fetchedAt.toISOString() })
          .eq("id", resource.id);

        await appendScanJobItem(client, scanJobId, {
          resourceId: resource.id,
          status: "skipped",
          summary: "No content change detected",
        });
        continue;
      }

      const signalPayload: TablesInsert<"signals"> = {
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
      };

      const { data: insertedSignal, error: signalInsertError } = await client
        .from("signals")
        .insert(signalPayload)
        .select("*")
        .single();

      if (signalInsertError || !insertedSignal) {
        throw new Error(`Failed to insert signal: ${signalInsertError?.message ?? "Unknown insert error"}`);
      }

      extractedSignals.push(insertedSignal);

      await client
        .from("resources")
        .update({
          last_checked_at: extracted.fetchedAt.toISOString(),
          last_content_hash: extracted.hash,
        })
        .eq("id", resource.id);

      await appendScanJobItem(client, scanJobId, {
        resourceId: resource.id,
        status: "processed",
        summary: "Detected content change and created candidate signal",
      });
    } catch (error) {
      console.error("Extraction step failed for resource", { resourceId: resource.id, error });
      await appendScanJobItem(client, scanJobId, {
        resourceId: resource.id,
        status: "failed",
        summary: "Resource extraction failed",
        error: error instanceof Error ? error.message : "Unknown extraction error",
      });
    }
  }

  console.log(`[scan] candidate signals extracted in this run: ${extractedSignals.length}`);
  if (extractedSignals.length === 0) {
    await setScanJobStatus(client, scanJobId, "completed");
    return;
  }

  const aiAdapter = getAIAdapter();

  for (const signal of extractedSignals) {
    try {
      const hash = signal.content_hash ?? normalizeAndHash(signal.raw_text);
      const { data: recentSignals, error: recentSignalsError } = await client
        .from("signals")
        .select("id,startup_ids,content_hash,detected_at")
        .eq("content_hash", hash)
        .gte("detected_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      if (recentSignalsError || !recentSignals) {
        throw new Error(`Failed to check signal dedup: ${recentSignalsError?.message ?? "Unknown dedup error"}`);
      }

      const duplicate = recentSignals.some(
        (candidate) => candidate.id !== signal.id && arraysEqual(candidate.startup_ids, signal.startup_ids),
      );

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

      console.log(
        `[scan] classifying signal ${signal.id} for startup="${linkedStartups.map((startup) => startup.name).join(", ")}"`,
      );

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
          Math.floor(
            (Date.now() - new Date(signal.detected_at ?? signal.created_at ?? new Date().toISOString()).getTime()) /
              86_400_000,
          ),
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
      await recordFailedSignalItem(client, scanJobId, signal, error);
    }
  }

  await setScanJobStatus(client, scanJobId, "completed");
}

export async function getScanJobStatus(
  jobId: string,
  client: ServiceClient = supabaseService(),
): Promise<ScanJobStatus | null> {
  const [{ data: job, error: jobError }, { data: items, error: itemsError }] = await Promise.all([
    client.from("scan_jobs").select("*").eq("id", jobId).maybeSingle(),
    client.from("scan_job_items").select("id,status,result_summary").eq("scan_job_id", jobId).order("created_at", { ascending: true }),
  ]);

  if (jobError) {
    throw new Error(`Failed to load scan job: ${jobError.message}`);
  }

  if (!job) {
    return null;
  }

  if (itemsError || !items) {
    throw new Error(`Failed to load scan job items: ${itemsError?.message ?? "Unknown scan job items error"}`);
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
    items: items.map((item) => ({
      id: item.id,
      status: item.status,
      result_summary: item.result_summary,
    })),
  };
}
