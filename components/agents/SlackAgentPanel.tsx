import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatQatarDate } from "@/lib/date";
import type { Tables } from "@/lib/database.types";

export function SlackAgentPanel({ requests }: { requests: Tables<"slack_agent_requests">[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Operator Request Log</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {requests.length === 0 ? (
          <p className="text-sm text-muted-foreground">No operator console activity yet.</p>
        ) : (
          requests.map((request) => (
            <div className="rounded-md border p-3" key={request.id}>
              <p className="text-xs text-muted-foreground">
                {request.requested_by ?? "unknown"} • {request.status} • {formatQatarDate(request.created_at)}
              </p>
              <p className="mt-1 text-sm">{request.request_text}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
