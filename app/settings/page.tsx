import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Workspace & Access</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="rounded-md border p-3">Role Permissions: Analyst, Validator, Supervisor, Admin</div>
          <div className="rounded-md border p-3">Audit Logs Retention: 365 days</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Validation Defaults</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="rounded-md border p-3">Auto-flag threshold: confidence &lt; 45</div>
          <div className="rounded-md border p-3">Require evidence for critical categories: Enabled</div>
          <Button variant="outline">Save Settings</Button>
        </CardContent>
      </Card>
    </div>
  );
}
