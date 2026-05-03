import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const sources = [
  ["SRC-003", "Municipal Bulletin", "0.92", "Stable", "2"],
  ["SRC-011", "Qatar Logistics Watch", "0.81", "Declining", "5"],
  ["SRC-271", "Open Social Feed", "0.42", "Flagged", "13"],
  ["SRC-099", "Health Procurement Desk", "0.88", "Stable", "1"],
];

export default function SourcesPage() {
  return (
    <Card>
      <CardHeader><CardTitle>Sources & Reliability</CardTitle></CardHeader>
      <CardContent>
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr><th className="py-2">Source Code</th><th>Name</th><th>Reliability</th><th>Trend</th><th>Flags</th></tr>
          </thead>
          <tbody>
            {sources.map((row) => (
              <tr key={row[0]} className="border-t">
                <td className="py-2 font-mono">{row[0]}</td>
                <td>{row[1]}</td>
                <td>{row[2]}</td>
                <td>{row[3]}</td>
                <td>{row[4]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
