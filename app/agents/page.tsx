import { serverEnv } from "@/lib/env";
import { SlackAgentPanel } from "@/components/agents/SlackAgentPanel";
import { SlackSimulationPanel } from "@/components/agents/SlackSimulationPanel";
import { WhatsAppAgentPanel } from "@/components/agents/WhatsAppAgentPanel";
import { WhatsAppSimulationPanel } from "@/components/agents/WhatsAppSimulationPanel";
import { supabaseService } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AgentsPage() {
  const supabase = supabaseService();

  const [whatsappResult, slackResult, startupsResult] = await Promise.all([
    supabase
      .from("agent_messages")
      .select("*")
      .eq("channel", "whatsapp")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("slack_agent_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase.from("startups").select("*").order("name", { ascending: true }),
  ]);

  if (whatsappResult.error || slackResult.error || startupsResult.error) {
    throw new Error("Failed to load agent data.");
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Founder And Operator Simulation</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Twilio and Slack are temporarily parked. The website is currently the main place to queue founder requests,
          simulate founder replies, and simulate `/qstp` operator commands.
        </p>
        {serverEnv.SIMULATE_AGENTS === "true" ? (
          <p className="text-sm font-medium text-amber-700">
            Website simulation mode is active.
          </p>
        ) : null}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <WhatsAppAgentPanel messages={whatsappResult.data} />
        <SlackAgentPanel requests={slackResult.data} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <WhatsAppSimulationPanel startups={startupsResult.data} />
        <SlackSimulationPanel />
      </div>
    </div>
  );
}
