import { Badge } from "@/components/ui/badge";

type Tone =
  | "bg-green-100 text-green-800"
  | "bg-amber-100 text-amber-800"
  | "bg-red-100 text-red-800"
  | "bg-blue-100 text-blue-800"
  | "bg-gray-100 text-gray-800";

export const STATUS_TONE_MAP: Record<string, Tone> = {
  confirmed: "bg-green-100 text-green-800",
  approved: "bg-green-100 text-green-800",
  approved_with_edits: "bg-green-100 text-green-800",
  published: "bg-green-100 text-green-800",
  ready_for_content: "bg-green-100 text-green-800",

  pending: "bg-amber-100 text-amber-800",
  pending_founder_validation: "bg-amber-100 text-amber-800",
  pending_public_approval: "bg-amber-100 text-amber-800",
  needs_review: "bg-amber-100 text-amber-800",
  needs_edits: "bg-amber-100 text-amber-800",

  rejected: "bg-red-100 text-red-800",
  inaccurate: "bg-red-100 text-red-800",

  in_progress: "bg-blue-100 text-blue-800",
  content_generated: "bg-blue-100 text-blue-800",
  scheduled: "bg-blue-100 text-blue-800",

  archived: "bg-gray-100 text-gray-800",
  internal_only: "bg-gray-100 text-gray-800",
};

function prettify(value: string) {
  return value.replaceAll("_", " ");
}

export function StatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) {
    return <Badge variant="secondary">unknown</Badge>;
  }

  const tone = STATUS_TONE_MAP[status] ?? "bg-gray-100 text-gray-800";

  return <Badge className={`${tone} border-transparent`}>{prettify(status)}</Badge>;
}
