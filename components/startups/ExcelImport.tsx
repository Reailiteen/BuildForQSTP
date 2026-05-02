"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type ImportResult = {
  created: number;
  skipped: number;
  warnings: string[];
};

export function ExcelImport() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onUpload() {
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/excel-import", {
        method: "POST",
        body: formData,
      });

      const json = (await response.json()) as ImportResult & { message?: string; error?: string };
      if (!response.ok) {
        throw new Error(json.message ?? json.error ?? "Upload failed");
      }

      setResult({ created: json.created, skipped: json.skipped, warnings: json.warnings });
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Excel Import</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input
          accept=".xlsx"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          type="file"
        />
        <Button disabled={!file || loading} onClick={onUpload}>
          {loading ? "Uploading..." : "Upload Workbook"}
        </Button>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        {result ? (
          <div className="space-y-2 text-sm">
            <p>Created: {result.created}</p>
            <p>Skipped: {result.skipped}</p>
            {result.warnings.map((warning) => (
              <p className="text-amber-700" key={warning}>
                {warning}
              </p>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
