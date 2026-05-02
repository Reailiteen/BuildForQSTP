import { randomUUID } from "node:crypto";

import type { Tables } from "@/lib/database.types";
import { supabaseService } from "@/lib/supabase";
import type { ServiceClient } from "@/services/types";

export type NarrativeSuggestion = {
  title: string;
  milestone_type: string;
  included_startup_ids: string[];
  portfolio_update_ids: string[];
};

export async function findNarrativeOpportunities(
  client: ServiceClient = supabaseService(),
): Promise<NarrativeSuggestion[]> {
  const { data: updates, error } = await client
    .from("portfolio_updates")
    .select("*")
    .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
    .in("validation_status", ["confirmed", "pending"])
    .order("importance_score", { ascending: false });

  if (error) {
    throw new Error(`Failed to load updates for narrative opportunities: ${error.message}`);
  }

  const { data: startups, error: startupsError } = await client.from("startups").select("id,name");
  if (startupsError) {
    throw new Error(`Failed to load startups for narrative opportunities: ${startupsError.message}`);
  }

  const startupNameById = new Map(startups.map((startup) => [startup.id, startup.name]));
  const grouped = new Map<string, Tables<"portfolio_updates">[]>();

  for (const update of updates) {
    const key = update.milestone_type ?? "other";
    const bucket = grouped.get(key) ?? [];
    bucket.push(update);
    grouped.set(key, bucket);
  }

  return Array.from(grouped.entries())
    .map(([milestoneType, bucket]) => {
      const startupIds = Array.from(new Set(bucket.flatMap((update) => update.startup_ids)));
      if (startupIds.length < 2) {
        return null;
      }

      const names = startupIds.map((id) => startupNameById.get(id) ?? id);
      return {
        title: `${milestoneType.replaceAll("_", " ")} momentum across ${names.join(", ")}`,
        milestone_type: milestoneType,
        included_startup_ids: startupIds,
        portfolio_update_ids: bucket.map((update) => update.id),
      };
    })
    .filter((item): item is NarrativeSuggestion => Boolean(item))
    .slice(0, 3);
}

export async function createNarrativeReviewCard(
  suggestion: NarrativeSuggestion,
  client: ServiceClient = supabaseService(),
) {
  const { data, error } = await client
    .from("review_cards")
    .insert({
      id: randomUUID(),
      card_type: "multi_startup_narrative",
      title: suggestion.title,
      startup_ids: suggestion.included_startup_ids,
      portfolio_update_ids: suggestion.portfolio_update_ids,
      summary: `Narrative opportunity for ${suggestion.milestone_type.replaceAll("_", " ")} momentum.`,
      qstp_status: "needs_review",
      suggested_action: "Review included startups and request public participation approval.",
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to create narrative review card: ${error.message}`);
  }

  return data;
}
