"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function AskFounderButton({ reviewCardId }: { reviewCardId: string }) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const response = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reviewCardId }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Failed to send founder request.");
      }
      toast.success("Founder validation request sent.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to send founder request.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button disabled={loading} onClick={() => void handleClick()} type="button">
      {loading ? "Queueing..." : "Queue Founder Request"}
    </Button>
  );
}
