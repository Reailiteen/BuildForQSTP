"use client";

import { useMemo, useState } from "react";
import { MoreHorizontal } from "lucide-react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/intel/status-pill";
import type { ReportRow, ReportStatus } from "@/lib/intel";

export function ReportTable({ rows }: { rows: ReportRow[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [statusFilter, setStatusFilter] = useState<"all" | ReportStatus>("all");

  const filtered = useMemo(
    () => (statusFilter === "all" ? rows : rows.filter((r) => r.status === statusFilter)),
    [rows, statusFilter],
  );

  const allSelected = filtered.length > 0 && filtered.every((r) => selected.has(r.id));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "new", "under_review", "verified", "flagged", "needs_evidence"] as const).map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => setStatusFilter(chip)}
            className={`rounded-md border px-2.5 py-1 text-xs ${
              statusFilter === chip ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground"
            }`}
          >
            {chip.replaceAll("_", " ")}
          </button>
        ))}
      </div>

      {selected.size > 0 && (
        <div className="flex items-center gap-3 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm">
          <span>{selected.size} selected</span>
          <button className="text-muted-foreground underline" onClick={() => setSelected(new Set())} type="button">Clear</button>
          <div className="ml-auto flex items-center gap-2">
            <Button size="sm" variant="outline">Assign reviewer</Button>
            <Button size="sm" variant="outline">Mark under review</Button>
          </div>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <input
                aria-label="Select all"
                checked={allSelected}
                onChange={() => setSelected(allSelected ? new Set() : new Set(filtered.map((r) => r.id)))}
                type="checkbox"
              />
            </TableHead>
            <TableHead>Report Title</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Region</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Confidence</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead>Reviewer</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <input
                  aria-label={`Select ${row.id}`}
                  checked={selected.has(row.id)}
                  onChange={() => {
                    const next = new Set(selected);
                    if (next.has(row.id)) next.delete(row.id);
                    else next.add(row.id);
                    setSelected(next);
                  }}
                  type="checkbox"
                />
              </TableCell>
              <TableCell>
                <div className="font-medium text-[13px]">{row.title}</div>
                <div className="font-mono text-xs text-muted-foreground">{row.id}</div>
              </TableCell>
              <TableCell>
                <div className="text-sm">{row.source}</div>
                <div className="font-mono text-xs text-muted-foreground">{row.sourceCode}</div>
              </TableCell>
              <TableCell>{row.region}</TableCell>
              <TableCell>{row.category}</TableCell>
              <TableCell><StatusPill status={row.status} /></TableCell>
              <TableCell>{row.confidence}%</TableCell>
              <TableCell>{row.submittedAt}</TableCell>
              <TableCell>{row.reviewer}</TableCell>
              <TableCell className="text-right">
                <button className="rounded-md p-1 hover:bg-muted" type="button" aria-label="Open actions">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
