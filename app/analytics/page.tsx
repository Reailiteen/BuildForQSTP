import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AnalyticsPage() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Report Volume (Time Series)</CardTitle></CardHeader>
        <CardContent><div className="h-48 rounded-md border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">Time series chart</div></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Category Breakdown</CardTitle></CardHeader>
        <CardContent><div className="h-48 rounded-md border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">Category chart</div></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Validation Speed Metrics</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm"><p>Median Time to Verify: 42m</p><p>P95 Verification Time: 3h 18m</p><p>Needs Evidence Ratio: 12.3%</p></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Reviewer Workload</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm"><p>M. Karim: 21 open</p><p>A. Youssef: 16 open</p><p>L. Farah: 14 open</p></CardContent>
      </Card>
    </div>
  );
}
