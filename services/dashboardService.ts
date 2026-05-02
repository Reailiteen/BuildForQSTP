import { supabaseService } from "@/lib/supabase";

import type { Tables } from "@/lib/database.types";
import type { ServiceClient } from "@/services/types";

export type DashboardMetrics = {
  active_startups: number;
  updates_this_week: number;
  pending_founder_items: number;
  ready_for_content: number;
  posts_published: number;
};

export async function getDashboardMetrics(
  client: ServiceClient = supabaseService(),
): Promise<DashboardMetrics> {
  const { data, error } = await client.from("dashboard_metrics").select("*").maybeSingle();

  if (error) {
    throw new Error(`Failed to get dashboard metrics: ${error.message}`);
  }

  return {
    active_startups: data?.active_startups ?? 0,
    updates_this_week: data?.updates_this_week ?? 0,
    pending_founder_items: data?.pending_founder_items ?? 0,
    ready_for_content: data?.ready_for_content ?? 0,
    posts_published: data?.posts_published ?? 0,
  };
}

export async function getTopUpdates(
  limit: number,
  client: ServiceClient = supabaseService(),
): Promise<Tables<"portfolio_updates">[]> {
  const { data, error } = await client
    .from("portfolio_updates")
    .select("*")
    .order("importance_score", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to get top updates: ${error.message}`);
  }

  return data;
}

export async function getPendingApprovals(
  client: ServiceClient = supabaseService(),
): Promise<Tables<"review_cards">[]> {
  const { data, error } = await client
    .from("review_cards")
    .select("*")
    .in("qstp_status", ["pending_founder_validation", "pending_public_approval"])
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to get pending approvals: ${error.message}`);
  }

  return data;
}
