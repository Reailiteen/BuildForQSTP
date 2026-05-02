"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Tables } from "@/lib/database.types";

type StartupEditFormProps = {
  startup: Tables<"startups">;
};

type FormState = {
  name: string;
  description: string;
  sector: string;
  stage: string;
  cohort: string;
  assigned_owner_name: string;
  founder_name: string;
  founder_phone: string;
  founder_email: string;
  website_url: string;
  linkedin_url: string;
  instagram_url: string;
  status: string;
};

function initialState(startup: Tables<"startups">): FormState {
  return {
    name: startup.name,
    description: startup.description ?? "",
    sector: startup.sector ?? "",
    stage: startup.stage ?? "",
    cohort: startup.cohort ?? "",
    assigned_owner_name: startup.assigned_owner_name ?? "",
    founder_name: startup.founder_name ?? "",
    founder_phone: startup.founder_phone ?? "",
    founder_email: startup.founder_email ?? "",
    website_url: startup.website_url ?? "",
    linkedin_url: startup.linkedin_url ?? "",
    instagram_url: startup.instagram_url ?? "",
    status: startup.status,
  };
}

export function StartupEditForm({ startup }: StartupEditFormProps) {
  const [form, setForm] = useState<FormState>(() => initialState(startup));
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const response = await fetch(`/api/startups/${startup.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message ?? "Failed to save startup.");
      }

      toast.success("Startup updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save startup.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Startup</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-2">
        <Input
          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          placeholder="Startup name"
          value={form.name}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, sector: event.target.value }))}
          placeholder="Sector"
          value={form.sector}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, stage: event.target.value }))}
          placeholder="Stage"
          value={form.stage}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, cohort: event.target.value }))}
          placeholder="Cohort"
          value={form.cohort}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, assigned_owner_name: event.target.value }))}
          placeholder="Assigned owner"
          value={form.assigned_owner_name}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, founder_name: event.target.value }))}
          placeholder="Founder name"
          value={form.founder_name}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, founder_phone: event.target.value }))}
          placeholder="Founder phone"
          value={form.founder_phone}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, founder_email: event.target.value }))}
          placeholder="Founder email"
          value={form.founder_email}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, website_url: event.target.value }))}
          placeholder="Website URL"
          value={form.website_url}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, linkedin_url: event.target.value }))}
          placeholder="LinkedIn URL"
          value={form.linkedin_url}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, instagram_url: event.target.value }))}
          placeholder="Instagram URL"
          value={form.instagram_url}
        />
        <Input
          onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
          placeholder="Status"
          value={form.status}
        />
        <div className="md:col-span-2">
          <Input
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            placeholder="Description"
            value={form.description}
          />
        </div>
        <div className="md:col-span-2">
          <Button disabled={saving} onClick={() => void handleSave()} type="button">
            {saving ? "Saving..." : "Save Startup"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
