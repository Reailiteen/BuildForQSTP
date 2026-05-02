export const dynamic = "force-dynamic";

import { IntegrationHealthBanner } from "@/components/dashboard/IntegrationHealthBanner";
import { NarrativeCreateButton } from "@/components/dashboard/NarrativeCreateButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RunScanButton } from "@/components/dashboard/RunScanButton";
import { formatQatarDate } from "@/lib/date";
import { findNarrativeOpportunities } from "@/services/narrativeService";
import { getDashboardMetrics, getPendingApprovals, getTopUpdates } from "@/services/dashboardService";
import { listPortfolioUpdates } from "@/services/portfolioUpdateService";
import { listStartups } from "@/services/startupService";

export default async function DashboardPage() {
  const [metrics, topUpdates, pendingApprovals, startups, updates, narrativeSuggestions] = await Promise.all([
    getDashboardMetrics(),
    getTopUpdates(5),
    getPendingApprovals(),
    listStartups(),
    listPortfolioUpdates(),
    findNarrativeOpportunities(),
  ]);

  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  const quietStartups = startups.filter((startup) => {
    const hasRecent = updates.some((update) => {
      if (!update.startup_ids.includes(startup.id) || !update.created_at) return false;
      return now - new Date(update.created_at).getTime() <= thirtyDaysMs;
    });
    return !hasRecent;
  });

  const metricCards = [
    { label: "Active Startups", value: metrics.active_startups },
    { label: "Updates This Week", value: metrics.updates_this_week },
    { label: "Pending Founder Items", value: metrics.pending_founder_items },
    { label: "Ready For Content", value: metrics.ready_for_content },
    { label: "Posts Published", value: metrics.posts_published },
  ];

  return (
    <div className="space-y-6">
      <IntegrationHealthBanner />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <RunScanButton />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {metricCards.map((metric) => (
          <Card key={metric.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{metric.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Updates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topUpdates.map((update) => (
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
          <CardHeader>
            <CardTitle>Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingApprovals.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending approvals.</p>
            ) : (
              pendingApprovals.map((card) => (
                <div key={card.id}>
                  <p className="font-medium">{card.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {card.qstp_status.replaceAll("_", " ")} • {formatQatarDate(card.created_at)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quiet Startups (No Update In 30 Days)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {quietStartups.length === 0 ? (
            <p className="text-sm text-muted-foreground">No quiet startups.</p>
          ) : (
            quietStartups.map((startup) => (
              <div key={startup.id}>
                <p className="font-medium">{startup.name}</p>
                <p className="text-sm text-muted-foreground">{startup.sector ?? "Unknown sector"}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Multi-Startup Opportunities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {narrativeSuggestions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No narrative opportunities this week.</p>
          ) : (
            narrativeSuggestions.map((suggestion) => (
              <div className="flex flex-col gap-3 rounded-md border p-3 lg:flex-row lg:items-center lg:justify-between" key={suggestion.title}>
                <div>
                  <p className="font-medium">{suggestion.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {suggestion.included_startup_ids.length} startups • {suggestion.milestone_type.replaceAll("_", " ")}
                  </p>
                </div>
                <NarrativeCreateButton suggestion={suggestion} />
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
