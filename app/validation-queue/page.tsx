import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/intel/status-pill";
import { REPORTS } from "@/lib/intel";

const report = REPORTS[0];

export default function ValidationQueuePage() {
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
      <Card>
        <CardHeader><CardTitle>Queue</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {REPORTS.slice(0, 4).map((row) => (
            <div key={row.id} className="rounded-md border p-3">
              <div className="flex items-center justify-between">
                <p className="font-medium">{row.title}</p>
                <StatusPill status={row.status} />
              </div>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{row.id} • {row.sourceCode}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Report Detail / Validation</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="font-medium">{report.title}</p>
          <p className="text-muted-foreground">Source: {report.source} ({report.sourceCode})</p>
          <div className="rounded-md border p-2">Evidence links: https://example.org/document/89423</div>
          <div className="rounded-md border p-2">Checklist: Source identity, timestamp, corroboration, metadata, anomaly flags</div>
          <div className="rounded-md border p-2">Reviewer notes: Initial source appears reliable; awaiting second source confirmation.</div>
          <div className="flex gap-2 pt-2">
            <Button size="sm">Verify</Button>
            <Button size="sm" variant="outline">Reject</Button>
            <Button size="sm" variant="outline">Request More Info</Button>
            <Button size="sm" variant="outline">Flag Source</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
