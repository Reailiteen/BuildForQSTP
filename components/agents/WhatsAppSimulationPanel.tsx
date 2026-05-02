"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Tables } from "@/lib/database.types";

export function WhatsAppSimulationPanel({ startups }: { startups: Tables<"startups">[] }) {
  const [phone, setPhone] = useState(startups[0]?.founder_phone ?? "");
  const [message, setMessage] = useState("yes confirmed");
  const [loading, setLoading] = useState(false);

  const presets = [
    "yes confirmed",
    "this is right but please edit the wording before posting",
    "no please do not post this one",
    "accurate but private for now",
    "can qstp repost our launch post tomorrow on linkedin?",
  ];

  async function handleSimulate() {
    setLoading(true);
    try {
      const response = await fetch("/api/whatsapp/simulate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from: phone, message }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Failed to simulate WhatsApp reply.");
      }
      toast.success("Simulated founder reply processed.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to simulate founder reply.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Founder Reply Simulator</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Pick a founder phone and simulate the reply that would normally arrive from WhatsApp.
        </p>
        <Input onChange={(event) => setPhone(event.target.value)} placeholder="+97450000001" value={phone} />
        <div className="flex flex-wrap gap-2">
          {startups.map((startup) => (
            <Button
              key={startup.id}
              onClick={() => setPhone(startup.founder_phone ?? "")}
              type="button"
              variant="outline"
            >
              {startup.name}
            </Button>
          ))}
        </div>
        <Textarea onChange={(event) => setMessage(event.target.value)} rows={4} value={message} />
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <Button
              key={preset}
              onClick={() => setMessage(preset)}
              type="button"
              variant="outline"
            >
              {preset.length > 28 ? `${preset.slice(0, 28)}...` : preset}
            </Button>
          ))}
        </div>
        <Button disabled={loading} onClick={() => void handleSimulate()} type="button" variant="outline">
          {loading ? "Processing..." : "Process Founder Reply"}
        </Button>
      </CardContent>
    </Card>
  );
}
