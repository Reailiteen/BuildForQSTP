import { supabaseService } from "@/lib/supabase";

import type { Tables, TablesUpdate } from "@/lib/database.types";
import type { ParsedStartup } from "@/lib/excel";
import type { ServiceClient } from "@/services/types";

export type StartupListItem = Tables<"startups"> & {
  updates_count: number;
  last_activity_at: string | null;
};

export async function listStartups(client: ServiceClient = supabaseService()): Promise<StartupListItem[]> {
  const { data: startups, error } = await client
    .from("startups")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to list startups: ${error.message}`);
  }

  const { data: updates, error: updatesError } = await client
    .from("portfolio_updates")
    .select("startup_ids,created_at");

  if (updatesError) {
    throw new Error(`Failed to list startup updates: ${updatesError.message}`);
  }

  return startups.map((startup) => {
    const matches = updates.filter((update) => update.startup_ids.includes(startup.id));
    const lastActivityAt = matches
      .map((match) => match.created_at)
      .filter((value): value is string => Boolean(value))
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0] ?? null;

    return {
      ...startup,
      updates_count: matches.length,
      last_activity_at: lastActivityAt,
    };
  });
}

export async function getStartupById(
  id: string,
  client: ServiceClient = supabaseService(),
): Promise<Tables<"startups"> | null> {
  const { data, error } = await client.from("startups").select("*").eq("id", id).maybeSingle();

  if (error) {
    throw new Error(`Failed to get startup by id: ${error.message}`);
  }

  return data;
}

export async function bulkCreateStartups(
  parsed: ParsedStartup[],
  client: ServiceClient = supabaseService(),
): Promise<{ created: number; skipped: number; rows: Tables<"startups">[] }> {
  if (parsed.length === 0) {
    return { created: 0, skipped: 0, rows: [] };
  }

  const { data: existing, error: existingError } = await client
    .from("startups")
    .select("name")
    .in("name", parsed.map((row) => row.name));

  if (existingError) {
    throw new Error(`Failed checking existing startups: ${existingError.message}`);
  }

  const existingLower = new Set(existing.map((item) => item.name.toLowerCase()));

  const rowsToCreate = parsed.filter((row) => !existingLower.has(row.name.toLowerCase()));
  const skipped = parsed.length - rowsToCreate.length;

  if (rowsToCreate.length === 0) {
    return { created: 0, skipped, rows: [] };
  }

  const { data: inserted, error: insertError } = await client
    .from("startups")
    .insert(rowsToCreate)
    .select("*");

  if (insertError) {
    throw new Error(`Failed creating startups: ${insertError.message}`);
  }

  return { created: inserted.length, skipped, rows: inserted };
}

export type StartupUpdateInput = Pick<
  TablesUpdate<"startups">,
  | "name"
  | "description"
  | "sector"
  | "stage"
  | "cohort"
  | "assigned_owner_name"
  | "founder_name"
  | "founder_phone"
  | "founder_email"
  | "website_url"
  | "linkedin_url"
  | "instagram_url"
  | "status"
>;

export async function updateStartup(
  id: string,
  input: StartupUpdateInput,
  client: ServiceClient = supabaseService(),
): Promise<Tables<"startups">> {
  const payload: StartupUpdateInput = Object.fromEntries(
    Object.entries(input).map(([key, value]) => [
      key,
      typeof value === "string" ? (value.trim() === "" ? null : value.trim()) : value,
    ]),
  ) as StartupUpdateInput;

  if (!payload.name) {
    throw new Error("Startup name is required.");
  }

  const { data, error } = await client
    .from("startups")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed updating startup: ${error.message}`);
  }

  return data;
}

export async function deleteStartups(
  ids: string[],
  client: ServiceClient = supabaseService(),
): Promise<void> {
  if (ids.length === 0) return;

  const { error } = await client
    .from("startups")
    .delete()
    .in("id", ids);

  if (error) {
    throw new Error(`Failed deleting startups: ${error.message}`);
  }
}
