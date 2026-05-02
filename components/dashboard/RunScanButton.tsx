"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

type ScanJobResponse = {
  id: string;
  status: string;
  counts: Record<"processed" | "skipped" | "failed" | "pending", number>;
  total: number;
};

export function RunScanButton() {
  const [job, setJob] = useState<ScanJobResponse | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  async function poll(jobId: string) {
    const response = await fetch(`/api/scan/${jobId}`);
    const data = (await response.json()) as ScanJobResponse | { error?: string; message?: string };

    if (!response.ok) {
      setError("Failed to poll scan status.");
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
      }
      return;
    }

      setJob(data as ScanJobResponse);
      if ((data as ScanJobResponse).status === "completed") {
        toast.success("Radar scan completed.");
      }
      if ((data as ScanJobResponse).status === "failed") {
        toast.error("Radar scan failed.");
      }
      if ((data as ScanJobResponse).status === "completed" || (data as ScanJobResponse).status === "failed") {
        if (intervalRef.current) {
          window.clearInterval(intervalRef.current);
      }
    }
  }

  async function handleRunScan() {
    setStarting(true);
    setError(null);

    try {
      const response = await fetch("/api/scan/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-qstp-operator": "true",
        },
      });

      const data = (await response.json()) as { scanJobId?: string; message?: string };
      if (!response.ok || !data.scanJobId) {
        throw new Error(data.message ?? "Failed to start scan.");
      }

      await poll(data.scanJobId);
      intervalRef.current = window.setInterval(() => {
        void poll(data.scanJobId as string);
      }, 2000);
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "Failed to start scan.");
      toast.error(scanError instanceof Error ? scanError.message : "Failed to start scan.");
    } finally {
      setStarting(false);
    }
  }

  const processed = (job?.counts.processed ?? 0) + (job?.counts.skipped ?? 0) + (job?.counts.failed ?? 0);

  return (
    <div className="space-y-2">
      <Button disabled={starting || job?.status === "in_progress"} onClick={handleRunScan} type="button">
        {starting || job?.status === "in_progress" ? "Running Scan..." : "Run Radar Scan"}
      </Button>
      {job ? (
        <p className="text-sm text-muted-foreground">
          Status: {job.status.replaceAll("_", " ")}. Progress: {processed} / {job.total}.
        </p>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
