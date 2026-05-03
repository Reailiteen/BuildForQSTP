import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const fields = [
  ["Report Title", "Text", "Required", "Max 140 chars"],
  ["Source URL", "URL", "Required", "Valid domain"],
  ["Region", "Select", "Required", "Must match region map"],
  ["Evidence", "File", "Optional", "PDF/JPG <= 10MB"],
  ["Confidence", "Score", "Required", "1-100"],
];

export default function DataCollectionPage() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Form Sections & Fields</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {fields.map((field) => (
            <div key={field[0]} className="grid grid-cols-4 items-center gap-3 rounded-md border px-3 py-2 text-sm">
              <span className="font-medium">{field[0]}</span>
              <span>{field[1]}</span>
              <span>{field[2]}</span>
              <span className="text-muted-foreground">{field[3]}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Builder Actions</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="rounded-md border p-3 text-sm">Collection Progress: 11/14 fields configured</div>
          <Button className="w-full">Preview Mode</Button>
          <Button className="w-full" variant="outline">Save Draft</Button>
          <Button className="w-full" variant="outline">Publish Form</Button>
        </CardContent>
      </Card>
    </div>
  );
}
