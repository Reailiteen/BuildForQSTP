import * as XLSX from "xlsx";

export type ParsedStartup = {
  name: string;
  description?: string;
  sector?: string;
  stage?: string;
  assigned_owner_name?: string;
  founder_name?: string;
  founder_phone?: string;
  founder_email?: string;
  website_url?: string;
  linkedin_url?: string;
  instagram_url?: string;
};

type ParseResult = {
  startups: ParsedStartup[];
  warnings: string[];
};

const OPTIONAL_COLUMNS = [
  "description",
  "sector",
  "stage",
  "assigned_owner_name",
  "founder_name",
  "founder_phone",
  "founder_email",
  "website_url",
  "linkedin_url",
  "instagram_url",
] as const;

const urlRegex = /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/[^\s]*)?$/i;

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "_");
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 8) {
    return `+974${digits}`;
  }
  return raw.trim();
}

function normalizeUrl(value: string, field: string, rowIndex: number, warnings: string[]): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    warnings.push(`Row ${rowIndex}: missing ${field}.`);
    return undefined;
  }
  if (!urlRegex.test(trimmed)) {
    warnings.push(`Row ${rowIndex}: invalid ${field} URL (${trimmed}), field set to null.`);
    return undefined;
  }
  return trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
}

export function parseStartupWorkbook(buffer: ArrayBuffer): ParseResult {
  const warnings: string[] = [];
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  if (rows.length === 0) {
    return { startups: [], warnings: ["Workbook has no rows."] };
  }

  const normalizedRows = rows.map((row) => {
    const normalized: Record<string, string> = {};
    for (const [key, value] of Object.entries(row)) {
      normalized[normalizeHeader(key)] = String(value ?? "").trim();
    }
    return normalized;
  });

  const availableColumns = new Set(Object.keys(normalizedRows[0]));
  if (!availableColumns.has("name")) {
    throw new Error("Missing required 'name' column.");
  }

  for (const column of OPTIONAL_COLUMNS) {
    if (!availableColumns.has(column)) {
      warnings.push(`Missing optional column: ${column}`);
    }
  }

  const startups: ParsedStartup[] = [];

  normalizedRows.forEach((row, index) => {
    const rowNumber = index + 2;
    const name = row.name?.trim();
    if (!name) {
      warnings.push(`Row ${rowNumber}: skipped because name is empty.`);
      return;
    }

    startups.push({
      name,
      description: row.description || undefined,
      sector: row.sector || undefined,
      stage: row.stage || undefined,
      assigned_owner_name: row.assigned_owner_name || undefined,
      founder_name: row.founder_name || undefined,
      founder_phone: row.founder_phone ? normalizePhone(row.founder_phone) : undefined,
      founder_email: row.founder_email || undefined,
      website_url: normalizeUrl(row.website_url ?? "", "website_url", rowNumber, warnings),
      linkedin_url: normalizeUrl(row.linkedin_url ?? "", "linkedin_url", rowNumber, warnings),
      instagram_url: normalizeUrl(row.instagram_url ?? "", "instagram_url", rowNumber, warnings),
    });
  });

  return { startups, warnings };
}
