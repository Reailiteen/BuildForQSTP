import { createHash } from "node:crypto";

import { getAIAdapter } from "@/adapters/ai";
import { getSlackAdapter } from "@/adapters/slack";
import { supabaseService } from "@/lib/supabase";
import { generateDraftForReviewCard } from "@/services/contentService";
import { listReviewCards } from "@/services/reviewCardService";
import { listStartups } from "@/services/startupService";
import { sendFounderMessage, sendValidationRequest } from "@/services/whatsappAgentService";
import type { ServiceClient } from "@/services/types";

type SlackResponse = {
  response_type: "ephemeral";
  text: string;
  blocks?: Array<Record<string, unknown>>;
};

function parseDeterministicCommand(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  if (/^pending$/i.test(trimmed)) return { intent: "show_pending" as const };
  if (/^top$/i.test(trimmed)) return { intent: "summarize_updates" as const };

  const askMatch = trimmed.match(/^ask\s+(.+?)\s+(.+)$/i);
  if (askMatch) {
    return {
      intent: "ask_founder" as const,
      targetStartup: askMatch[1].trim(),
      task: askMatch[2].trim(),
    };
  }

  const generateMatch = trimmed.match(/^generate\s+(linkedin|instagram)\s*(.*)$/i);
  if (generateMatch) {
    return {
      intent: "generate_content" as const,
      channel: generateMatch[1].toLowerCase() as "linkedin" | "instagram",
      theme: generateMatch[2].trim(),
    };
  }

  return null;
}

function requestFingerprint(
  userId: string | null,
  command: string,
  text: string,
  timestamp: string | null,
) {
  return createHash("sha256")
    .update([userId ?? "unknown", command, text, timestamp?.slice(0, 10) ?? "0"].join("|"))
    .digest("hex");
}

export async function handleSlashCommand(
  rawBody: string,
  headers: Headers,
  client: ServiceClient = supabaseService(),
): Promise<{ status: number; body: SlackResponse }> {
  const slackAdapter = getSlackAdapter();
  if (!slackAdapter.verifySignature(rawBody, headers)) {
    return {
      status: 401,
      body: {
        response_type: "ephemeral",
        text: "Invalid Slack signature.",
      },
    };
  }

  const form = new URLSearchParams(rawBody);
  const command = form.get("command") ?? "/qstp";
  const text = form.get("text") ?? "";
  const requestedBy = form.get("user_name");
  const requestedByName = requestedBy ?? "unknown";
  const userId = form.get("user_id");
  const fingerprint = requestFingerprint(userId, command, text, headers.get("x-slack-request-timestamp"));

  const { data: duplicate } = await client
    .from("slack_agent_requests")
    .select("id")
    .eq("request_text", `${command} ${text}`.trim())
    .eq("requested_by", requestedByName)
    .gte("created_at", new Date(Date.now() - 10 * 1000).toISOString())
    .maybeSingle();

  if (duplicate) {
    return {
      status: 200,
      body: {
        response_type: "ephemeral",
        text: "Duplicate command ignored.",
      },
    };
  }

  const parsedCommand = parseDeterministicCommand(text);
  const aiParsed = parsedCommand
    ? null
    : await getAIAdapter().parseSlackCommand({ commandText: text, requestedBy: requestedByName });

  const startups = await listStartups(client);
  let requestStatus = "completed";
  let responseText = "Command processed.";
  let relatedStartupIds: string[] = [];
  let relatedReviewCardId: string | null = null;

  if ((parsedCommand?.intent ?? aiParsed?.intent) === "show_pending") {
    const pendingCards = await listReviewCards({ qstpStatus: "pending_founder_validation" }, client);
    responseText = pendingCards.length === 0
      ? "No founder approvals are pending."
      : `Pending founder approvals: ${pendingCards.map((card) => card.title).join(", ")}`;
  }

  if ((parsedCommand?.intent ?? aiParsed?.intent) === "summarize_updates") {
    const topCards = (await listReviewCards(undefined, client)).slice(0, 5);
    responseText = topCards.length === 0
      ? "No review cards available."
      : `Top review cards: ${topCards.map((card) => card.title).join(", ")}`;
  }

  if ((parsedCommand?.intent ?? aiParsed?.intent) === "ask_founder") {
    const targetStartupNameRaw = parsedCommand && "targetStartup" in parsedCommand
      ? parsedCommand.targetStartup
      : aiParsed?.target_startup ?? "";
    const targetStartupName = targetStartupNameRaw ?? "";
    const startup = startups.find((item) => item.name.toLowerCase() === targetStartupName.toLowerCase());

    if (startup) {
      relatedStartupIds = [startup.id];
      const reviewCards = await listReviewCards(undefined, client);
      const reviewCard = reviewCards.find((card) => card.startup_ids.includes(startup.id));
      if (reviewCard) {
        relatedReviewCardId = reviewCard.id;
        await sendValidationRequest(reviewCard.id, client);
      } else {
        const taskRaw = parsedCommand && "task" in parsedCommand
          ? parsedCommand.task
          : aiParsed?.task ?? "Please confirm the latest update.";
        const task = taskRaw ?? "Please confirm the latest update.";
        await sendFounderMessage(startup.id, task, null, null, client);
      }
      responseText = `Sent a WhatsApp request to ${startup.name}.`;
    } else {
      requestStatus = "failed";
      responseText = `Could not find startup "${targetStartupName}".`;
    }
  }

  if ((parsedCommand?.intent ?? aiParsed?.intent) === "generate_content") {
    const channelRaw = parsedCommand && "channel" in parsedCommand
      ? parsedCommand.channel
      : "linkedin";
    const channel: "linkedin" | "instagram" = channelRaw ?? "linkedin";
    const reviewCards = await listReviewCards({ qstpStatus: "ready_for_content" }, client);
    const target = reviewCards[0];
    if (target) {
      relatedReviewCardId = target.id;
      await generateDraftForReviewCard(target.id, channel, client);
      responseText = `Generated a ${channel} draft for ${target.title}.`;
    } else {
      requestStatus = "failed";
      responseText = `No review cards are ready for ${channel} content generation.`;
    }
  }

  const { error: insertError } = await client.from("slack_agent_requests").insert({
    requested_by: requestedByName,
    request_text: `${command} ${text}`.trim(),
    parsed_intent: parsedCommand?.intent ?? aiParsed?.intent ?? "other",
    related_startup_ids: relatedStartupIds,
    related_review_card_id: relatedReviewCardId,
    status: requestStatus,
  });

  if (insertError) {
    throw new Error(`Failed to record Slack request ${fingerprint}: ${insertError.message}`);
  }

  return {
    status: 200,
    body: {
      response_type: "ephemeral",
      text: responseText,
      blocks: [
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: responseText,
          },
        },
      ],
    },
  };
}
