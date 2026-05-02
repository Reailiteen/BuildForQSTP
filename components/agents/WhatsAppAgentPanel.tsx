import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatQatarDate } from "@/lib/date";
import type { Tables } from "@/lib/database.types";

export function WhatsAppAgentPanel({ messages }: { messages: Tables<"agent_messages">[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Founder Conversation Log</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">No founder conversation activity yet.</p>
        ) : (
          messages.map((message) => (
            <div className="rounded-md border p-3" key={message.id}>
              <p className="text-xs text-muted-foreground">
                {message.direction} • {message.parsed_intent ?? "unparsed"} • {formatQatarDate(message.created_at)}
              </p>
              <p className="mt-1 text-sm">{message.message_text}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
