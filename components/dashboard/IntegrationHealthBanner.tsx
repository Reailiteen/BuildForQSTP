"use client";

import { useEffect, useState } from "react";

import { Card, CardContent } from "@/components/ui/card";

type HealthResponse = {
  status: "ok" | "degraded";
  checks: Array<{ name: string; status: "ok" | "degraded"; detail: string }>;
};

export function IntegrationHealthBanner() {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    void fetch("/api/health")
      .then((response) => response.json())
      .then((data: HealthResponse) => setHealth(data))
      .catch(() => {
        setHealth({
          status: "degraded",
          checks: [{ name: "system", status: "degraded", detail: "health_check_failed" }],
        });
      });
  }, []);

  if (!health || health.status === "ok") {
    return null;
  }

  const degraded = health.checks.filter((check) => check.status === "degraded");
  return (
    <Card className="border-amber-300 bg-amber-50/70">
      <CardContent className="pt-6 text-sm text-amber-950">
        External integrations are degraded: {degraded.map((check) => `${check.name} (${check.detail})`).join(", ")}.
      </CardContent>
    </Card>
  );
}
