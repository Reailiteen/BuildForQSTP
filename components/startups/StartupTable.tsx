"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatQatarDate } from "@/lib/date";
import type { StartupListItem } from "@/services/startupService";

type SortKey = "name" | "sector" | "stage" | "owner" | "updates" | "last";

export function StartupTable({ startups }: { startups: StartupListItem[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [ascending, setAscending] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const sorted = useMemo(() => {
    const copy = [...startups];
    copy.sort((a, b) => {
      const order = ascending ? 1 : -1;

      if (sortKey === "updates") {
        return (a.updates_count - b.updates_count) * order;
      }

      if (sortKey === "last") {
        const aTime = a.last_activity_at ? new Date(a.last_activity_at).getTime() : 0;
        const bTime = b.last_activity_at ? new Date(b.last_activity_at).getTime() : 0;
        return (aTime - bTime) * order;
      }

      const values: Record<Exclude<SortKey, "updates" | "last">, [string, string]> = {
        name: [a.name, b.name],
        sector: [a.sector ?? "", b.sector ?? ""],
        stage: [a.stage ?? "", b.stage ?? ""],
        owner: [a.assigned_owner_name ?? "", b.assigned_owner_name ?? ""],
      };

      const [aValue, bValue] = values[sortKey as Exclude<SortKey, "updates" | "last">];
      return aValue.localeCompare(bValue) * order;
    });
    return copy;
  }, [ascending, sortKey, startups]);

  function onSort(nextKey: SortKey) {
    if (nextKey === sortKey) {
      setAscending((value) => !value);
      return;
    }
    setSortKey(nextKey);
    setAscending(true);
  }

  const allSelected = sorted.length > 0 && sorted.every((s) => selected.has(s.id));
  const someSelected = sorted.some((s) => selected.has(s.id));

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(sorted.map((s) => s.id)));
    }
  }

  function deleteSelected() {
    if (!confirm(`Delete ${selected.size} startup${selected.size === 1 ? "" : "s"}? This cannot be undone.`)) return;
    startTransition(async () => {
      await fetch("/api/startups/bulk-delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selected) }),
      });
      setSelected(new Set());
      router.refresh();
    });
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <div className="space-y-2">
      {selected.size > 0 && (
        <div className="flex items-center gap-3 rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
          <span className="text-muted-foreground">{selected.size} selected</span>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            className="text-muted-foreground hover:text-foreground underline underline-offset-4"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={deleteSelected}
            disabled={isPending}
            className="ml-auto rounded-md bg-destructive px-3 py-1 text-xs font-medium text-destructive-foreground hover:bg-destructive/90 disabled:opacity-50"
          >
            {isPending ? "Deleting…" : `Delete ${selected.size}`}
          </button>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <input
                type="checkbox"
                aria-label="Select all"
                checked={allSelected}
                ref={(el) => { if (el) el.indeterminate = someSelected && !allSelected; }}
                onChange={toggleAll}
                className="cursor-pointer accent-foreground"
              />
            </TableHead>
            <TableHead><button onClick={() => onSort("name")} type="button">Name</button></TableHead>
            <TableHead><button onClick={() => onSort("sector")} type="button">Sector</button></TableHead>
            <TableHead><button onClick={() => onSort("stage")} type="button">Stage</button></TableHead>
            <TableHead><button onClick={() => onSort("owner")} type="button">Owner</button></TableHead>
            <TableHead><button onClick={() => onSort("updates")} type="button"># Updates</button></TableHead>
            <TableHead><button onClick={() => onSort("last")} type="button">Last Activity</button></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((startup) => (
            <TableRow
              key={startup.id}
              data-selected={selected.has(startup.id)}
              className="data-[selected=true]:bg-muted/40"
            >
              <TableCell>
                <input
                  type="checkbox"
                  aria-label={`Select ${startup.name}`}
                  checked={selected.has(startup.id)}
                  onChange={() => toggleOne(startup.id)}
                  className="cursor-pointer accent-foreground"
                />
              </TableCell>
              <TableCell>
                <Link className="font-medium underline-offset-4 hover:underline" href={`/startups/${startup.id}`}>
                  {startup.name}
                </Link>
              </TableCell>
              <TableCell>{startup.sector ?? "-"}</TableCell>
              <TableCell>{startup.stage ?? "-"}</TableCell>
              <TableCell>{startup.assigned_owner_name ?? "-"}</TableCell>
              <TableCell>{startup.updates_count}</TableCell>
              <TableCell>{formatQatarDate(startup.last_activity_at)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
