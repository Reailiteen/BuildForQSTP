import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusPill } from "@/components/intel/status-pill";
import { REPORTS } from "@/lib/intel";

export default function NewsMonitorPage() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Live Signal Feed</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {REPORTS.map((report) => (
            <div key={report.id} className="rounded-md border p-3">
              <div className="flex items-center justify-between">
                <p className="font-medium">{report.title}</p>
                <StatusPill status={report.status} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{report.source} • {report.region} • {report.submittedAt}</p>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Triage Controls</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <button className="w-full rounded-md border px-3 py-2 text-left">Filter: High confidence only</button>
          <button className="w-full rounded-md border px-3 py-2 text-left">Filter: Flagged sources</button>
          <button className="w-full rounded-md border px-3 py-2 text-left">Bulk route to validation queue</button>
          <button className="w-full rounded-md border px-3 py-2 text-left">Create watchlist rule</button>
        </CardContent>
      </Card>
    </div>
  );
}
