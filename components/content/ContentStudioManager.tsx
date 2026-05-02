"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/review/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { Tables } from "@/lib/database.types";

type ReviewCardRecord = Tables<"review_cards"> & {
  startup_names: string[];
};

type ContentStudioManagerProps = {
  items: Tables<"generated_content">[];
  readyCards: ReviewCardRecord[];
};

export function ContentStudioManager({ items: initialItems, readyCards }: ContentStudioManagerProps) {
  const [items, setItems] = useState(initialItems);
  const [selectedId, setSelectedId] = useState<string | null>(initialItems[0]?.id ?? null);
  const [bodyDrafts, setBodyDrafts] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, Tables<"generated_content">[]>();
    for (const item of items) {
      const list = map.get(item.status) ?? [];
      list.push(item);
      map.set(item.status, list);
    }
    return Array.from(map.entries());
  }, [items]);

  const selected = items.find((item) => item.id === selectedId) ?? null;
  const selectedBody = selected ? bodyDrafts[selected.id] ?? selected.body : "";

  async function generate(reviewCardId: string, channel: "linkedin" | "instagram") {
    const actionKey = `${reviewCardId}:${channel}`;
    setBusyKey(actionKey);
    setError(null);

    try {
      const response = await fetch("/api/ai/generate-content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reviewCardId, channel }),
      });
      const data = (await response.json()) as Tables<"generated_content"> | { error?: string; message?: string };
      if (!response.ok) {
        throw new Error((data as { message?: string }).message ?? "Failed to generate content.");
      }

      const content = data as Tables<"generated_content">;
      setItems((current) => [content, ...current]);
      setSelectedId(content.id);
      setBodyDrafts((current) => ({ ...current, [content.id]: content.body }));
      toast.success(`${channel === "linkedin" ? "LinkedIn" : "Instagram"} draft generated.`);
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "Failed to generate content.");
      toast.error(generationError instanceof Error ? generationError.message : "Failed to generate content.");
    } finally {
      setBusyKey(null);
    }
  }

  async function markPublished(contentId: string) {
    setBusyKey(contentId);
    setError(null);

    try {
      const response = await fetch("/api/content/publish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ contentId }),
      });
      const data = (await response.json()) as Tables<"generated_content"> | { message?: string };
      if (!response.ok) {
        throw new Error((data as { message?: string }).message ?? "Failed to publish content.");
      }

      const published = data as Tables<"generated_content">;
      setItems((current) => current.map((item) => (item.id === published.id ? published : item)));
      toast.success("Content marked as published.");
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : "Failed to publish content.");
      toast.error(publishError instanceof Error ? publishError.message : "Failed to publish content.");
    } finally {
      setBusyKey(null);
    }
  }

  async function copySelected() {
    if (!selected) return;
    await navigator.clipboard.writeText(selectedBody);
    toast.success("Draft copied to clipboard.");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Ready For Content</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {readyCards.length === 0 ? (
            <p className="text-sm text-muted-foreground">No review cards are ready for content.</p>
          ) : (
            readyCards.map((card) => (
              <div className="rounded-md border p-3" key={card.id}>
                <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">{card.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {card.startup_names.join(", ") || "No linked startups"}
                    </p>
                    <StatusBadge status={card.qstp_status} />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      disabled={busyKey === `${card.id}:linkedin`}
                      onClick={() => void generate(card.id, "linkedin")}
                      type="button"
                      variant="outline"
                    >
                      Draft LinkedIn
                    </Button>
                    <Button
                      disabled={busyKey === `${card.id}:instagram`}
                      onClick={() => void generate(card.id, "instagram")}
                      type="button"
                      variant="outline"
                    >
                      Draft Instagram
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
        <div className="space-y-4">
          {grouped.map(([status, list]) => (
            <Card key={status}>
              <CardHeader>
                <CardTitle className="text-base">{status.replaceAll("_", " ")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {list.map((item) => (
                  <button
                    className="w-full rounded-md border px-3 py-2 text-left text-sm hover:bg-accent"
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    type="button"
                  >
                    {item.title ?? `Untitled (${item.channel})`}
                  </button>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{selected?.title ?? "Select content"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              onChange={(event) => {
                if (!selected) return;
                setBodyDrafts((current) => ({ ...current, [selected.id]: event.target.value }));
              }}
              rows={14}
              value={selectedBody}
            />
            {selected ? (
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => void copySelected()} type="button" variant="outline">
                  Copy
                </Button>
                <Button
                  disabled={busyKey === selected.id || selected.status === "published"}
                  onClick={() => void markPublished(selected.id)}
                  type="button"
                >
                  Mark as Published
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
