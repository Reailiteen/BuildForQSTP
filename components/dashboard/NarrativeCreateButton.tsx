"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { NarrativeSuggestion } from "@/services/narrativeService";

export function NarrativeCreateButton({ suggestion }: { suggestion: NarrativeSuggestion }) {
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    setLoading(true);
    try {
      const response = await fetch("/api/narratives/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(suggestion),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Failed to create narrative card.");
      }

      toast.success("Narrative review card created.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create narrative card.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button disabled={loading} onClick={() => void handleCreate()} type="button" variant="outline">
      Create Narrative Card
    </Button>
  );
}
