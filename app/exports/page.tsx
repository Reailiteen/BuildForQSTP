import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ExportsPage() {
  return (
    <Card>
      <CardHeader><CardTitle>Exportable Reports</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="rounded-md border p-3 text-sm">Daily Incident Digest (CSV + JSON)</div>
        <div className="rounded-md border p-3 text-sm">Validation Performance (PDF)</div>
        <div className="rounded-md border p-3 text-sm">Source Reliability Ranking (CSV)</div>
        <div className="flex gap-2"><Button>Generate Export</Button><Button variant="outline">Schedule Export</Button></div>
      </CardContent>
    </Card>
  );
}
