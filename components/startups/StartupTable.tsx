"use client";

import { useMemo, useState } from "react";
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

  return (
    <Table>
      <TableHeader>
        <TableRow>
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
          <TableRow key={startup.id}>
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
  );
}
