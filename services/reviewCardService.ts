import { supabaseService } from "@/lib/supabase";

import type { Tables } from "@/lib/database.types";
import type { ServiceClient } from "@/services/types";

export type ReviewCardFilter = {
  qstpStatus?: string;
};

export type ReviewCardListItem = Tables<"review_cards"> & {
  top_milestone_type: string | null;
  top_importance_score: number | null;
  top_validation_status: string | null;
  top_public_participation_status: string | null;
};

export async function listReviewCards(
  filter?: ReviewCardFilter,
  client: ServiceClient = supabaseService(),
): Promise<ReviewCardListItem[]> {
  let query = client.from("review_cards").select("*").order("created_at", { ascending: false });

  if (filter?.qstpStatus) {
    query = query.eq("qstp_status", filter.qstpStatus);
  }

  const { data: cards, error } = await query;

  if (error) {
    throw new Error(`Failed to list review cards: ${error.message}`);
  }

  const { data: updates, error: updatesError } = await client
    .from("portfolio_updates")
    .select("id,milestone_type,importance_score,validation_status,public_participation_status");

  if (updatesError) {
    throw new Error(`Failed to fetch card updates: ${updatesError.message}`);
  }

  return cards.map((card) => {
    const linked = updates
      .filter((update) => card.portfolio_update_ids.includes(update.id))
      .sort((a, b) => b.importance_score - a.importance_score);
    const top = linked[0];

    return {
      ...card,
      top_milestone_type: top?.milestone_type ?? null,
      top_importance_score: top?.importance_score ?? null,
      top_validation_status: top?.validation_status ?? null,
      top_public_participation_status: top?.public_participation_status ?? null,
    };
  });
}

export async function getReviewCardById(
  id: string,
  client: ServiceClient = supabaseService(),
): Promise<Tables<"review_cards"> | null> {
  const { data, error } = await client.from("review_cards").select("*").eq("id", id).maybeSingle();

  if (error) {
    throw new Error(`Failed to get review card by id: ${error.message}`);
  }

  return data;
}
