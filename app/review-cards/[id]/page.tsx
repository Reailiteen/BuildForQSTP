export const dynamic = "force-dynamic";

import { AskFounderButton } from "@/components/review/AskFounderButton";
import { notFound } from "next/navigation";

import { StatusBadge } from "@/components/review/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatQatarDate } from "@/lib/date";
import { supabaseService } from "@/lib/supabase";
import { getReviewCardById } from "@/services/reviewCardService";

export default async function ReviewCardDetailPage({ params }: { params: { id: string } }) {
  const reviewCard = await getReviewCardById(params.id);
  if (!reviewCard) {
    notFound();
  }

  const supabase = supabaseService();
  const [updatesResult, agentMessagesResult] = await Promise.all([
    supabase
      .from("portfolio_updates")
      .select("*")
      .in("id", reviewCard.portfolio_update_ids)
      .order("importance_score", { ascending: false }),
    supabase
      .from("agent_messages")
      .select("*")
      .eq("related_review_card_id", reviewCard.id)
      .order("created_at", { ascending: false }),
  ]);

  if (updatesResult.error || agentMessagesResult.error) {
    throw new Error("Failed to load review card details.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-semibold">{reviewCard.title}</h1>
        <AskFounderButton reviewCardId={reviewCard.id} />
      </div>

      <Card>
        <CardHeader><CardTitle>Card Overview</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <p><span className="font-medium">Type:</span> {reviewCard.card_type}</p>
          <p><span className="font-medium">Status:</span> <StatusBadge status={reviewCard.qstp_status} /></p>
          <p><span className="font-medium">Suggested Action:</span> {reviewCard.suggested_action ?? "-"}</p>
          <p><span className="font-medium">Created:</span> {formatQatarDate(reviewCard.created_at)}</p>
          <p><span className="font-medium">Summary:</span> {reviewCard.summary ?? "-"}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Portfolio Update Breakdown</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {updatesResult.data.map((update) => (
            <div className="rounded-md border p-3" key={update.id}>
              <p className="font-medium">{update.title}</p>
              <p className="text-sm text-muted-foreground">
                {update.milestone_type ?? "-"} • importance {update.importance_score.toFixed(1)}
              </p>
              <div className="mt-2 flex gap-2">
                <StatusBadge status={update.validation_status} />
                <StatusBadge status={update.public_participation_status} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Related Agent Messages</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {agentMessagesResult.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No related messages.</p>
          ) : (
            agentMessagesResult.data.map((message) => (
              <div className="rounded-md border p-3" key={message.id}>
                <p className="text-xs text-muted-foreground">
                  {message.channel} • {message.direction} • {formatQatarDate(message.created_at)}
                </p>
                <p className="mt-1 text-sm">{message.message_text}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
