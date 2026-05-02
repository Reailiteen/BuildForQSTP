import { StartupEditForm } from "@/components/startups/StartupEditForm";
import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatQatarDate } from "@/lib/date";
import { supabaseService } from "@/lib/supabase";
import { listPortfolioUpdates } from "@/services/portfolioUpdateService";
import { getStartupById } from "@/services/startupService";

export default async function StartupDetailPage({ params }: { params: { id: string } }) {
  const startup = await getStartupById(params.id);
  if (!startup) {
    notFound();
  }

  const supabase = supabaseService();
  const [resourcesResult, updates, reviewCardsResult, contentResult] = await Promise.all([
    supabase.from("resources").select("*").eq("startup_id", startup.id).order("created_at", { ascending: false }),
    listPortfolioUpdates({ startupId: startup.id }),
    supabase.from("review_cards").select("*").contains("startup_ids", [startup.id]).order("created_at", { ascending: false }),
    supabase
      .from("generated_content")
      .select("*")
      .contains("included_startup_ids", [startup.id])
      .order("created_at", { ascending: false }),
  ]);

  if (resourcesResult.error || reviewCardsResult.error || contentResult.error) {
    throw new Error("Failed to load startup detail data.");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{startup.name}</h1>

      <StartupEditForm startup={startup} />

      <Card>
        <CardHeader>
          <CardTitle>Startup Info</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-2">
          <p><span className="font-medium">Sector:</span> {startup.sector ?? "-"}</p>
          <p><span className="font-medium">Stage:</span> {startup.stage ?? "-"}</p>
          <p><span className="font-medium">Owner:</span> {startup.assigned_owner_name ?? "-"}</p>
          <p><span className="font-medium">Founder:</span> {startup.founder_name ?? "-"}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Resources</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {resourcesResult.data.map((resource) => (
            <p key={resource.id}>
              <span className="font-medium">{resource.type}:</span> {resource.url}
            </p>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Portfolio Update Timeline</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {updates.map((update) => (
            <div key={update.id}>
              <p className="font-medium">{update.title}</p>
              <p className="text-sm text-muted-foreground">
                {update.milestone_type ?? "-"} • {update.importance_score.toFixed(1)} • {formatQatarDate(update.created_at)}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Content History</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {contentResult.data.map((content) => (
            <div key={content.id}>
              <p className="font-medium">{content.title ?? content.channel}</p>
              <p className="text-sm text-muted-foreground">{content.status} • {formatQatarDate(content.created_at)}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Pending Review Cards</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {reviewCardsResult.data
            .filter((card) => ["needs_review", "pending_founder_validation", "pending_public_approval"].includes(card.qstp_status))
            .map((card) => (
              <div key={card.id}>
                <p className="font-medium">{card.title}</p>
                <p className="text-sm text-muted-foreground">{card.qstp_status.replaceAll("_", " ")}</p>
              </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
