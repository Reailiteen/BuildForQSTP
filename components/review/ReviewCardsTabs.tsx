"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatQatarDate } from "@/lib/date";
import type { ReviewCardListItem } from "@/services/reviewCardService";

import { StatusBadge } from "./StatusBadge";

const tabValues = [
  "all",
  "needs_review",
  "pending_founder_validation",
  "pending_public_approval",
  "ready_for_content",
  "published",
] as const;

type TabValue = (typeof tabValues)[number];

export function ReviewCardsTabs({
  cards,
  startupNameById,
}: {
  cards: ReviewCardListItem[];
  startupNameById: Record<string, string>;
}) {
  const [activeTab, setActiveTab] = useState<TabValue>("all");

  const filtered = useMemo(() => {
    if (activeTab === "all") return cards;
    return cards.filter((card) => card.qstp_status === activeTab);
  }, [activeTab, cards]);

  return (
    <div className="space-y-4">
      <Tabs onValueChange={(value) => setActiveTab(value as TabValue)} value={activeTab}>
        <TabsList className="flex w-full flex-wrap justify-start gap-2">
          {tabValues.map((tab) => (
            <TabsTrigger key={tab} value={tab}>
              {tab.replaceAll("_", " ")}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Startups</TableHead>
            <TableHead>Milestone</TableHead>
            <TableHead>Importance</TableHead>
            <TableHead>Validation</TableHead>
            <TableHead>Public</TableHead>
            <TableHead>Suggested Action</TableHead>
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((card) => (
            <TableRow key={card.id}>
              <TableCell>
                <Link className="underline-offset-4 hover:underline" href={`/review-cards/${card.id}`}>
                  {card.title}
                </Link>
              </TableCell>
              <TableCell className="space-x-2">
                {card.startup_ids.map((id) => (
                  <Badge key={id} variant="secondary">
                    {startupNameById[id] ?? id.slice(0, 8)}
                  </Badge>
                ))}
              </TableCell>
              <TableCell>{card.top_milestone_type ?? "-"}</TableCell>
              <TableCell>
                {card.top_importance_score === null ? "-" : card.top_importance_score.toFixed(1)}
              </TableCell>
              <TableCell><StatusBadge status={card.top_validation_status} /></TableCell>
              <TableCell><StatusBadge status={card.top_public_participation_status} /></TableCell>
              <TableCell>{card.suggested_action ?? "-"}</TableCell>
              <TableCell>{formatQatarDate(card.created_at)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
