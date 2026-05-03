import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReportTable } from "@/components/intel/report-table";
import { StatusPill } from "@/components/intel/status-pill";
import { KPI, REPORTS, VALIDATION_QUEUE } from "@/lib/intel";

export default function OverviewPage() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-6">
        {KPI.map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground">{kpi.label}</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-semibold">{kpi.value}</p></CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Real-time Incoming Reports</CardTitle></CardHeader>
          <CardContent><ReportTable rows={REPORTS.slice(0, 5)} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Validation Queue Preview</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {VALIDATION_QUEUE.map((item) => (
              <div className="rounded-md border p-3" key={item.id}>
                <div className="flex items-center justify-between">
                  <p className="font-mono text-xs text-muted-foreground">{item.id}</p>
                  <StatusPill status={item.status} />
                </div>
                <p className="mt-1 text-sm font-medium">{item.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{item.reportId} • age {item.age} • {item.priority.toUpperCase()}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Report Volume Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="h-48 rounded-md border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">Time-series chart placeholder (24h, 7d, 30d)</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Source Reliability</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Regulatory Press Room</span><span className="font-medium">96 / 100</span></div>
            <div className="flex justify-between"><span>Municipal Bulletin</span><span className="font-medium">92 / 100</span></div>
            <div className="flex justify-between"><span>Open Social Feed</span><span className="font-medium text-red-700">42 / 100</span></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
