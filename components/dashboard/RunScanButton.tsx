"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

type ScanItem = { id: string; status: string; result_summary: string | null };

type ScanJobResponse = {
  id: string;
  status: string;
  counts: Record<"processed" | "skipped" | "failed" | "pending", number>;
  total: number;
  items: ScanItem[];
  started_at: string | null;
  completed_at: string | null;
};

// Module-level so it survives React Fast Refresh hot-reloads
let _interval: ReturnType<typeof setInterval> | null = null;
function clearScanInterval() {
  if (_interval !== null) { clearInterval(_interval); _interval = null; }
}

const STATUS_ICON: Record<string, string> = {
  processed: "✓",
  skipped: "↷",
  failed: "✗",
  pending: "·",
};

const STATUS_COLOR: Record<string, string> = {
  processed: "text-emerald-600 dark:text-emerald-400",
  skipped: "text-muted-foreground",
  failed: "text-destructive",
  pending: "text-muted-foreground",
};

function PhaseStep({ label, done, active }: { label: string; done: boolean; active: boolean }) {
  return (
    <div className={`flex items-center gap-2 text-sm ${done ? "text-foreground" : active ? "text-foreground" : "text-muted-foreground/50"}`}>
      {done ? (
        <span className="text-emerald-500 w-4">✓</span>
      ) : active ? (
        <span className="w-4 inline-block animate-spin text-center">⟳</span>
      ) : (
        <span className="w-4 text-muted-foreground/40">○</span>
      )}
      {label}
    </div>
  );
}

export function RunScanButton() {
  const [job, setJob] = useState<ScanJobResponse | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [visibleItems, setVisibleItems] = useState<ScanItem[]>([]);
  const seenItemIdsRef = useRef<Set<string>>(new Set());
  const pollStartedAtRef = useRef<number>(0);
  const pollTimeoutMs = 180_000;

  async function poll(jobId: string) {
    if (pollStartedAtRef.current > 0 && Date.now() - pollStartedAtRef.current > pollTimeoutMs) {
      clearScanInterval();
      setError("Scan status polling timed out after 3 minutes.");
      toast.error("Scan status polling timed out.");
      return;
    }

    const response = await fetch(`/api/scan/${jobId}`);
    if (!response.ok) {
      setError("Failed to poll scan status.");
      clearScanInterval();
      return;
    }

    const data = (await response.json()) as ScanJobResponse;
    setJob(data);

    const newItems = (data.items ?? []).filter((item) => !seenItemIdsRef.current.has(item.id));
    if (newItems.length > 0) {
      newItems.forEach((item) => seenItemIdsRef.current.add(item.id));
      setVisibleItems((prev) => [...prev, ...newItems]);
    }

    if (data.status === "completed" || data.status === "failed") {
      if (data.status === "completed") toast.success("Radar scan complete.");
      else toast.error("Radar scan failed.");
      clearScanInterval();
    }
  }

  async function handleRunScan() {
    clearScanInterval();
    setStarting(true);
    setError(null);
    setJob(null);
    setVisibleItems([]);
    seenItemIdsRef.current.clear();
    pollStartedAtRef.current = Date.now();

    try {
      const response = await fetch("/api/scan/run", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-qstp-operator": "true" },
      });

      const data = (await response.json()) as { scanJobId?: string; message?: string };
      if (!response.ok || !data.scanJobId) throw new Error(data.message ?? "Failed to start scan.");

      const jobId = data.scanJobId;
      _interval = setInterval(() => void poll(jobId), 1500);
      void poll(jobId);
    } catch (scanError) {
      setError(scanError instanceof Error ? scanError.message : "Failed to start scan.");
      toast.error(scanError instanceof Error ? scanError.message : "Failed to start scan.");
    } finally {
      setStarting(false);
    }
  }

  useEffect(() => {
    return () => {
      clearScanInterval();
    };
  }, []);

  const isRunning = starting || job?.status === "in_progress";
  const isDone = job?.status === "completed" || job?.status === "failed";
  const hasStarted = job !== null || starting;

  const phaseSignals = job !== null;
  const phaseClassify = (job?.total ?? 0) > 0 || isDone;
  const phaseDone = isDone;

  const totalDone = (job?.counts.processed ?? 0) + (job?.counts.skipped ?? 0) + (job?.counts.failed ?? 0);

  return (
    <div className="space-y-3">
      <Button disabled={isRunning} onClick={handleRunScan} type="button">
        {isRunning ? "Running Scan…" : isDone ? "Run Scan Again" : "Run Radar Scan"}
      </Button>

      {hasStarted && (
        <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3 text-sm min-w-[280px]">
          <div className="space-y-1.5">
            <PhaseStep label="Initializing scan" done={phaseSignals} active={starting && !phaseSignals} />
            <PhaseStep label="Loading resources & startups" done={phaseSignals} active={starting} />
            <PhaseStep
              label={
                job && job.total > 0
                  ? `Classifying ${job.total} signal${job.total === 1 ? "" : "s"} with AI`
                  : "Checking candidate signals"
              }
              done={phaseDone}
              active={isRunning && phaseSignals}
            />
            <PhaseStep label="Writing review cards" done={phaseDone} active={isRunning && phaseClassify} />
          </div>

          {visibleItems.length > 0 && (
            <div className="border-t border-border pt-3 space-y-1 max-h-48 overflow-y-auto">
              {visibleItems.map((item) => (
                <div key={item.id} className="flex items-start gap-2 animate-in fade-in slide-in-from-bottom-1 duration-300">
                  <span className={`shrink-0 font-mono text-xs mt-0.5 ${STATUS_COLOR[item.status] ?? ""}`}>
                    {STATUS_ICON[item.status] ?? "·"}
                  </span>
                  <span className="text-xs text-muted-foreground leading-snug">
                    {item.result_summary ?? item.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {isDone && visibleItems.length === 0 && (
            <p className="text-xs text-muted-foreground border-t border-border pt-3">
              No new signals to classify — resources unchanged since last scan.
            </p>
          )}

          {isDone && (
            <p className={`text-xs font-medium ${job?.status === "failed" ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"}`}>
              {job?.status === "completed"
                ? `Done — ${totalDone} signal${totalDone === 1 ? "" : "s"} processed`
                : "Scan failed"}
            </p>
          )}
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
