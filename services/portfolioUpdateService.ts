import { supabaseService } from "@/lib/supabase";

import type { Tables } from "@/lib/database.types";
import type { ServiceClient } from "@/services/types";

export type PortfolioUpdateFilter = {
  startupId?: string;
  milestoneType?: string;
};

export async function listPortfolioUpdates(
  filter?: PortfolioUpdateFilter,
  client: ServiceClient = supabaseService(),
): Promise<Tables<"portfolio_updates">[]> {
  let query = client
    .from("portfolio_updates")
    .select("*")
    .order("importance_score", { ascending: false })
    .order("created_at", { ascending: false });

  if (filter?.milestoneType) {
    query = query.eq("milestone_type", filter.milestoneType);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to list portfolio updates: ${error.message}`);
  }

  if (!filter?.startupId) {
    return data;
  }

  return data.filter((update) => update.startup_ids.includes(filter.startupId as string));
}

export async function getPortfolioUpdateById(
  id: string,
  client: ServiceClient = supabaseService(),
): Promise<Tables<"portfolio_updates"> | null> {
  const { data, error } = await client
    .from("portfolio_updates")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to get portfolio update by id: ${error.message}`);
  }

  return data;
}
