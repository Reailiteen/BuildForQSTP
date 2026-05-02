"use client";

import { useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Tables } from "@/lib/database.types";

export function ContentStudioList({ items }: { items: Tables<"generated_content">[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);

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

  return (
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
        <CardContent>
          <pre className="whitespace-pre-wrap text-sm">{selected?.body ?? "No content selected."}</pre>
        </CardContent>
      </Card>
    </div>
  );
}
