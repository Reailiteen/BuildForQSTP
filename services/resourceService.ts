import { supabaseService } from "@/lib/supabase";

import type { ServiceClient } from "@/services/types";

export async function createDefaultResourcesForStartup(
  startupId: string,
  urls: { website?: string; linkedin?: string; instagram?: string },
  client: ServiceClient = supabaseService(),
): Promise<void> {
  const resources = [
    urls.website
      ? {
          startup_id: startupId,
          category: "startup_centered",
          type: "website",
          url: urls.website,
        }
      : null,
    urls.linkedin
      ? {
          startup_id: startupId,
          category: "startup_centered",
          type: "linkedin",
          url: urls.linkedin,
        }
      : null,
    urls.instagram
      ? {
          startup_id: startupId,
          category: "startup_centered",
          type: "instagram",
          url: urls.instagram,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  if (resources.length === 0) return;

  const { error } = await client.from("resources").insert(resources);
  if (error) {
    throw new Error(`Failed creating startup resources: ${error.message}`);
  }
}
