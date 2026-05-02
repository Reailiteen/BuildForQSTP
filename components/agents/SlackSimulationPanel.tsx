"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function SlackSimulationPanel() {
  const [commandText, setCommandText] = useState("pending");
  const [loading, setLoading] = useState(false);

  const presets = [
    "pending",
    "top",
    "ask MediPulse please confirm the partnership",
    "generate linkedin",
  ];

  async function handleSimulate() {
    setLoading(true);
    try {
      const response = await fetch("/api/slack/simulate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: commandText }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Failed to simulate Slack command.");
      }

      toast.success(data.text ?? "Slack command simulated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to simulate Slack command.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Operator Command Simulator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Simulate `/qstp` requests from inside the website until the Slack app is live.
        </p>
        <Input onChange={(event) => setCommandText(event.target.value)} value={commandText} />
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset}
              onClick={() => setCommandText(preset)}
              type="button"
              variant="outline"
            >
              {preset}
            </Button>
          ))}
        </div>
        <Button disabled={loading} onClick={() => void handleSimulate()} type="button" variant="outline">
          {loading ? "Running..." : "Run Website Command"}
        </Button>
      </CardContent>
    </Card>
  );
}
