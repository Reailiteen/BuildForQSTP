import { getAIAdapter } from "@/adapters/ai";
import type { Tables } from "@/lib/database.types";
import {
  EmbargoActiveError,
  evaluatePublishGuards,
  NoEligibleStartupsError,
  NotValidatedError,
} from "@/lib/publishGuards";
import { supabaseService } from "@/lib/supabase";
import type { Channel } from "@/lib/zodSchemas";
import type { ServiceClient } from "@/services/types";

export { EmbargoActiveError, NoEligibleStartupsError, NotValidatedError };

export async function generateDraftForReviewCard(
  reviewCardId: string,
  channel: Channel,
  client: ServiceClient = supabaseService(),
): Promise<Tables<"generated_content">> {
  const { data: reviewCard, error: reviewCardError } = await client
    .from("review_cards")
    .select("*")
    .eq("id", reviewCardId)
    .maybeSingle();

  if (reviewCardError) {
    throw new Error(`Failed to load review card: ${reviewCardError.message}`);
  }

  if (!reviewCard) {
    throw new Error("Review card not found.");
  }

  const [{ data: updates, error: updatesError }, { data: startups, error: startupsError }] = await Promise.all([
    client.from("portfolio_updates").select("*").in("id", reviewCard.portfolio_update_ids),
    client.from("startups").select("*").in("id", reviewCard.startup_ids),
  ]);

  if (updatesError || startupsError) {
    throw new Error(updatesError?.message ?? startupsError?.message ?? "Failed to load content generation inputs");
  }

  const { includedStartupIds, excludedStartupIds } = evaluatePublishGuards({
    reviewCard,
    updates,
  });

  const includedStartups = startups.filter((startup) => includedStartupIds.includes(startup.id));
  const excludedStartups = startups.filter((startup) => excludedStartupIds.includes(startup.id));
  const aiAdapter = getAIAdapter();
  const draft = await aiAdapter.generateContent({
    channel,
    titleHint: reviewCard.title,
    summary: updates.map((update) => update.summary ?? update.title).join("\n\n"),
    startupNames: includedStartups.map((startup) => startup.name),
    founderRestrictions: excludedStartups.length === 0
      ? []
      : [`Omit these startups from public content: ${excludedStartups.map((startup) => startup.name).join(", ")}`],
    mode: reviewCard.card_type === "multi_startup_narrative" ? "multi_startup_narrative" : "single_startup",
  });

  const { data: inserted, error: insertError } = await client
    .from("generated_content")
    .insert({
      review_card_id: reviewCard.id,
      channel,
      title: draft.title,
      body: draft.body,
      included_startup_ids: includedStartupIds,
      excluded_startup_ids: excludedStartupIds,
      status: "draft",
    })
    .select("*")
    .single();

  if (insertError) {
    throw new Error(`Failed to store generated content: ${insertError.message}`);
  }

  const { error: updateReviewCardError } = await client
    .from("review_cards")
    .update({ qstp_status: "content_generated" })
    .eq("id", reviewCard.id);

  if (updateReviewCardError) {
    throw new Error(`Failed to update review card status: ${updateReviewCardError.message}`);
  }

  return inserted;
}

export async function markGeneratedContentPublished(
  contentId: string,
  client: ServiceClient = supabaseService(),
): Promise<Tables<"generated_content">> {
  const { data: content, error: contentError } = await client
    .from("generated_content")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
    })
    .eq("id", contentId)
    .select("*")
    .single();

  if (contentError) {
    throw new Error(`Failed to mark content as published: ${contentError.message}`);
  }

  if (content.review_card_id) {
    const { error: reviewCardError } = await client
      .from("review_cards")
      .update({ qstp_status: "published" })
      .eq("id", content.review_card_id);

    if (reviewCardError) {
      throw new Error(`Failed to mark review card as published: ${reviewCardError.message}`);
    }
  }

  return content;
}
