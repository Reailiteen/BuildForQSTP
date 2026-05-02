import { ContentStudioManager } from "@/components/content/ContentStudioManager";
import { supabaseService } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function ContentStudioPage() {
  const supabase = supabaseService();
  const [{ data: content, error: contentError }, { data: reviewCards, error: reviewCardsError }, { data: startups, error: startupsError }] =
    await Promise.all([
      supabase.from("generated_content").select("*").order("created_at", { ascending: false }),
      supabase
        .from("review_cards")
        .select("*")
        .in("qstp_status", ["ready_for_content", "content_generated"])
        .order("created_at", { ascending: false }),
      supabase.from("startups").select("id,name"),
    ]);

  if (contentError || reviewCardsError || startupsError) {
    throw new Error(
      `Failed to load content studio: ${contentError?.message ?? reviewCardsError?.message ?? startupsError?.message}`,
    );
  }

  const startupMap = new Map(startups.map((startup) => [startup.id, startup.name]));
  const readyCards = reviewCards.map((card) => ({
    ...card,
    startup_names: card.startup_ids.map((startupId) => startupMap.get(startupId) ?? startupId),
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Content Studio</h1>
      <ContentStudioManager items={content} readyCards={readyCards} />
    </div>
  );
}
