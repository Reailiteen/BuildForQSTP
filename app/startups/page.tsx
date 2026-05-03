import { ExcelImport } from "@/components/startups/ExcelImport";
import { StartupTable } from "@/components/startups/StartupTable";
import { listStartups } from "@/services/startupService";

export const dynamic = "force-dynamic";

export default async function StartupsPage() {
  const startups = await listStartups();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Startups</h1>
      <ExcelImport />
      <StartupTable startups={startups} />
    </div>
  );
}
