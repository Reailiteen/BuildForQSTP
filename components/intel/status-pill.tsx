import { cn } from "@/lib/utils";
import type { ReportStatus } from "@/lib/intel";

const tone: Record<ReportStatus, string> = {
  new: "bg-slate-100 text-slate-700",
  under_review: "bg-amber-100 text-amber-800",
  verified: "bg-emerald-100 text-emerald-800",
  rejected: "bg-rose-100 text-rose-800",
  flagged: "bg-red-100 text-red-700",
  needs_evidence: "bg-blue-100 text-blue-800",
};

export function StatusPill({ status }: { status: ReportStatus }) {
  return (
    <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize", tone[status])}>
      {status.replaceAll("_", " ")}
    </span>
  );
}
