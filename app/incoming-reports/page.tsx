import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReportTable } from "@/components/intel/report-table";
import { REPORTS } from "@/lib/intel";

export default function IncomingReportsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Incoming Reports</CardTitle>
      </CardHeader>
      <CardContent>
        <ReportTable rows={REPORTS} />
      </CardContent>
    </Card>
  );
}
