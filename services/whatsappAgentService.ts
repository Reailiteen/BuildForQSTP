import { randomUUID } from "node:crypto";

import { serverEnv } from "@/lib/env";
import { getAIAdapter } from "@/adapters/ai";
import { getSlackAdapter } from "@/adapters/slack";
import { getWhatsAppAdapter } from "@/adapters/messaging";
import type { Tables } from "@/lib/database.types";
import { supabaseService } from "@/lib/supabase";
import type { ServiceClient } from "@/services/types";

function validationPrompt(
  founderName: string | null,
  startupName: string,
  summary: string,
) {
  return `Hi ${founderName ?? "Founder"}, QSTP Radar detected a possible update for ${startupName}:\n\n"${summary}"\n\nCan you confirm if this is accurate?\n\nReply with:\n1. Confirmed\n2. Needs edits\n3. Not accurate\n4. Accurate but private/internal only`;
}

export async function sendFounderMessage(
  startupId: string,
  body: string,
  relatedReviewCardId: string | null,
  relatedPortfolioUpdateId: string | null,
  client: ServiceClient = supabaseService(),
) {
  const { data: startup, error } = await client.from("startups").select("*").eq("id", startupId).maybeSingle();
  if (error) {
    throw new Error(`Failed to load startup for WhatsApp message: ${error.message}`);
  }

  if (!startup?.founder_phone) {
    throw new Error("Startup is missing founder phone information.");
  }

  const adapter = getWhatsAppAdapter();
  const result = await adapter.sendMessage(startup.founder_phone, body);

  const { error: insertError } = await client.from("agent_messages").insert({
    startup_id: startup.id,
    channel: "whatsapp",
    direction: "outbound",
    provider_message_id: result.providerMessageId,
    message_text: body,
    related_review_card_id: relatedReviewCardId,
    related_portfolio_update_id: relatedPortfolioUpdateId,
  });

  if (insertError) {
    throw new Error(`Failed to record outbound WhatsApp message: ${insertError.message}`);
  }
}

export async function sendValidationRequest(
  reviewCardId: string,
  client: ServiceClient = supabaseService(),
): Promise<void> {
  const { data: reviewCard, error: reviewCardError } = await client
    .from("review_cards")
    .select("*")
    .eq("id", reviewCardId)
    .maybeSingle();

  if (reviewCardError || !reviewCard) {
    throw new Error(reviewCardError?.message ?? "Review card not found.");
  }

  const [{ data: startup, error: startupError }, { data: updates, error: updatesError }] = await Promise.all([
    client.from("startups").select("*").eq("id", reviewCard.startup_ids[0] ?? "").maybeSingle(),
    client.from("portfolio_updates").select("*").in("id", reviewCard.portfolio_update_ids),
  ]);

  if (startupError || updatesError || !startup) {
    throw new Error(startupError?.message ?? updatesError?.message ?? "Failed to load validation request inputs.");
  }

  const primaryUpdate = updates[0];
  const message = validationPrompt(startup.founder_name, startup.name, primaryUpdate?.summary ?? reviewCard.summary ?? reviewCard.title);
  await sendFounderMessage(startup.id, message, reviewCard.id, primaryUpdate?.id ?? null, client);

  const { error: cardError } = await client
    .from("review_cards")
    .update({ qstp_status: "pending_founder_validation" })
    .eq("id", reviewCard.id);

  if (cardError) {
    throw new Error(`Failed to update review card status: ${cardError.message}`);
  }
}

type InboundPayload = {
  providerMessageId: string;
  from: string;
  body: string;
};

function normalizePhone(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("whatsapp:")) {
    return digits.replace("whatsapp:", "");
  }
  return digits.replace(/^whatsapp:/, "");
}

async function createManualPostRequest(
  startup: Tables<"startups">,
  payload: InboundPayload,
  client: ServiceClient,
) {
  const updateId = randomUUID();
  const reviewCardId = randomUUID();

  const { error: updateError } = await client.from("portfolio_updates").insert({
    id: updateId,
    startup_ids: [startup.id],
    signal_ids: [],
    title: `Founder request from ${startup.name}`,
    summary: payload.body,
    milestone_type: "manual_post_request",
    importance_score: 80,
    confidence: 1,
    evidence: [],
    validation_status: "confirmed",
    public_participation_status: "approved_with_edits",
    suggested_action: "Review founder-requested content details",
  });

  if (updateError) {
    throw new Error(`Failed creating manual post request update: ${updateError.message}`);
  }

  const { error: reviewError } = await client.from("review_cards").insert({
    id: reviewCardId,
    card_type: "manual_post_request",
    title: `Manual post request: ${startup.name}`,
    startup_ids: [startup.id],
    portfolio_update_ids: [updateId],
    summary: payload.body,
    qstp_status: "needs_review",
    suggested_action: "Review the founder's requested channel, timing, and wording.",
  });

  if (reviewError) {
    throw new Error(`Failed creating manual post request review card: ${reviewError.message}`);
  }

  return { updateId, reviewCardId };
}

export async function handleInboundMessage(
  payload: InboundPayload,
  client: ServiceClient = supabaseService(),
): Promise<void> {
  const normalizedPhone = normalizePhone(payload.from);
  const { data: existingMessage } = await client
    .from("agent_messages")
    .select("id")
    .eq("provider_message_id", payload.providerMessageId)
    .maybeSingle();

  if (existingMessage) {
    return;
  }

  const { data: startup, error: startupError } = await client
    .from("startups")
    .select("*")
    .eq("founder_phone", normalizedPhone)
    .maybeSingle();

  if (startupError) {
    throw new Error(`Failed to find startup by founder phone: ${startupError.message}`);
  }

  if (!startup) {
    return;
  }

  const { data: outboundMessage, error: outboundError } = await client
    .from("agent_messages")
    .select("*")
    .eq("startup_id", startup.id)
    .eq("channel", "whatsapp")
    .eq("direction", "outbound")
    .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (outboundError) {
    throw new Error(`Failed to load outbound founder thread: ${outboundError.message}`);
  }

  const aiAdapter = getAIAdapter();
  const parsed = await aiAdapter.parseFounderMessage({
    founderMessage: payload.body,
    startupName: startup.name,
    relatedReviewCardTitle: outboundMessage?.related_review_card_id ?? null,
  });

  const { error: inboundInsertError } = await client.from("agent_messages").insert({
    startup_id: startup.id,
    channel: "whatsapp",
    direction: "inbound",
    provider_message_id: payload.providerMessageId,
    message_text: payload.body,
    parsed_intent: parsed.intent,
    related_review_card_id: outboundMessage?.related_review_card_id ?? null,
    related_portfolio_update_id: outboundMessage?.related_portfolio_update_id ?? null,
  });

  if (inboundInsertError) {
    throw new Error(`Failed to record inbound WhatsApp message: ${inboundInsertError.message}`);
  }

  let relatedReviewCardId = outboundMessage?.related_review_card_id ?? null;
  let relatedUpdateId = outboundMessage?.related_portfolio_update_id ?? null;

  if (parsed.intent === "manual_post_request") {
    const created = await createManualPostRequest(startup, payload, client);
    relatedReviewCardId = created.reviewCardId;
    relatedUpdateId = created.updateId;
  } else if (relatedUpdateId) {
    const updatePatch: Partial<Tables<"portfolio_updates">> = {};
    const reviewPatch: Partial<Tables<"review_cards">> = {};

    if (parsed.intent === "validate_milestone") {
      updatePatch.validation_status = parsed.notes?.toLowerCase().includes("private") ? "confirmed" : "confirmed";
      reviewPatch.qstp_status = parsed.notes?.toLowerCase().includes("private")
        ? "pending_public_approval"
        : "pending_public_approval";
      if (parsed.notes?.toLowerCase().includes("private")) {
        updatePatch.public_participation_status = "embargoed";
      }
    }

    if (parsed.intent === "approve_public_participation") {
      updatePatch.validation_status = "confirmed";
      updatePatch.public_participation_status = "approved";
      reviewPatch.qstp_status = "ready_for_content";
    }

    if (parsed.intent === "request_edit") {
      updatePatch.validation_status = "needs_edits";
      updatePatch.public_participation_status = "approved_with_edits";
      reviewPatch.qstp_status = "pending_public_approval";
    }

    if (parsed.intent === "reject") {
      updatePatch.validation_status = "inaccurate";
      updatePatch.public_participation_status = "rejected";
      reviewPatch.qstp_status = "rejected";
    }

    if (Object.keys(updatePatch).length > 0) {
      const { error: updateError } = await client
        .from("portfolio_updates")
        .update(updatePatch)
        .eq("id", relatedUpdateId);

      if (updateError) {
        throw new Error(`Failed to update related portfolio update: ${updateError.message}`);
      }
    }

    if (relatedReviewCardId && Object.keys(reviewPatch).length > 0) {
      const { error: reviewError } = await client
        .from("review_cards")
        .update(reviewPatch)
        .eq("id", relatedReviewCardId);

      if (reviewError) {
        throw new Error(`Failed to update related review card: ${reviewError.message}`);
      }
    }
  }

  if (serverEnv.SLACK_QSTP_CHANNEL_ID) {
    try {
      await getSlackAdapter().postMessage(
        serverEnv.SLACK_QSTP_CHANNEL_ID,
        `Founder response received for ${startup.name}: ${parsed.intent}.`,
      );
    } catch (error) {
      console.error("Failed to notify Slack about founder response", error);
    }
  }
}
