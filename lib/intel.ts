export type ReportStatus = "new" | "under_review" | "verified" | "rejected" | "flagged" | "needs_evidence";

export type ReportRow = {
  id: string;
  title: string;
  source: string;
  sourceCode: string;
  region: string;
  category: string;
  status: ReportStatus;
  confidence: number;
  submittedAt: string;
  reviewer: string;
};

export type ValidationTask = {
  id: string;
  reportId: string;
  title: string;
  age: string;
  status: ReportStatus;
  priority: "p1" | "p2" | "p3";
};

export const REPORTS: ReportRow[] = [
  {
    id: "RPT-89423",
    title: "Port customs delay affecting pharma imports",
    source: "Qatar Logistics Watch",
    sourceCode: "SRC-011",
    region: "Doha",
    category: "Supply Chain",
    status: "under_review",
    confidence: 78,
    submittedAt: "08:42",
    reviewer: "M. Karim",
  },
  {
    id: "RPT-89424",
    title: "Water utility outage restored across Zone 42",
    source: "Municipal Bulletin",
    sourceCode: "SRC-003",
    region: "Al Wakrah",
    category: "Infrastructure",
    status: "verified",
    confidence: 92,
    submittedAt: "08:16",
    reviewer: "A. Youssef",
  },
  {
    id: "RPT-89425",
    title: "Unverified claim on fuel station closures",
    source: "Open Social Feed",
    sourceCode: "SRC-271",
    region: "North",
    category: "Energy",
    status: "flagged",
    confidence: 39,
    submittedAt: "07:57",
    reviewer: "L. Farah",
  },
  {
    id: "RPT-89426",
    title: "Hospital procurement bid issued for imaging units",
    source: "Health Procurement Desk",
    sourceCode: "SRC-099",
    region: "Doha",
    category: "Healthcare",
    status: "needs_evidence",
    confidence: 64,
    submittedAt: "07:41",
    reviewer: "N. Sami",
  },
  {
    id: "RPT-89427",
    title: "School transport policy update delayed",
    source: "Education Circulars",
    sourceCode: "SRC-145",
    region: "Rayyan",
    category: "Education",
    status: "new",
    confidence: 57,
    submittedAt: "07:30",
    reviewer: "Unassigned",
  },
  {
    id: "RPT-89428",
    title: "Rumor of telecom breach denied by regulator",
    source: "Regulatory Press Room",
    sourceCode: "SRC-022",
    region: "National",
    category: "Cybersecurity",
    status: "rejected",
    confidence: 84,
    submittedAt: "07:12",
    reviewer: "D. Hadi",
  },
];

export const VALIDATION_QUEUE: ValidationTask[] = [
  { id: "VAL-1031", reportId: "RPT-89423", title: "Cross-check customs memo reference", age: "24m", status: "under_review", priority: "p1" },
  { id: "VAL-1032", reportId: "RPT-89426", title: "Attach procurement document source", age: "41m", status: "needs_evidence", priority: "p1" },
  { id: "VAL-1033", reportId: "RPT-89427", title: "Assign reviewer and classify urgency", age: "55m", status: "new", priority: "p2" },
];

export const KPI = [
  { label: "Total Reports", value: "12,842" },
  { label: "Verified Reports", value: "9,416" },
  { label: "Pending Validation", value: "184" },
  { label: "Flagged Sources", value: "23" },
  { label: "Active Regions", value: "17" },
  { label: "Collection Completion", value: "91.4%" },
];
