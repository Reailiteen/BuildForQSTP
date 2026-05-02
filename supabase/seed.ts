import { normalizeAndHash } from "@/lib/hash";
import { supabaseService } from "@/lib/supabase";

const IDS = {
  startups: [
    "11111111-1111-4111-8111-111111111111",
    "22222222-2222-4222-8222-222222222222",
    "33333333-3333-4333-8333-333333333333",
    "44444444-4444-4444-8444-444444444444",
    "55555555-5555-4555-8555-555555555555",
  ],
  resources: [
    "a1111111-1111-4111-8111-111111111111","a2222222-2222-4222-8222-222222222222","a3333333-3333-4333-8333-333333333333",
    "b1111111-1111-4111-8111-111111111111","b2222222-2222-4222-8222-222222222222","b3333333-3333-4333-8333-333333333333",
    "c1111111-1111-4111-8111-111111111111","c2222222-2222-4222-8222-222222222222","c3333333-3333-4333-8333-333333333333",
    "d1111111-1111-4111-8111-111111111111","d2222222-2222-4222-8222-222222222222","d3333333-3333-4333-8333-333333333333",
    "e1111111-1111-4111-8111-111111111111","e2222222-2222-4222-8222-222222222222","e3333333-3333-4333-8333-333333333333",
  ],
  signals: [
    "90000001-0000-4000-8000-000000000001",
    "90000001-0000-4000-8000-000000000002",
    "90000001-0000-4000-8000-000000000003",
    "90000001-0000-4000-8000-000000000004",
    "90000001-0000-4000-8000-000000000005",
    "90000001-0000-4000-8000-000000000006",
    "90000001-0000-4000-8000-000000000007",
    "90000001-0000-4000-8000-000000000008",
  ],
  updates: [
    "91000001-0000-4000-8000-000000000001",
    "91000001-0000-4000-8000-000000000002",
    "91000001-0000-4000-8000-000000000003",
    "91000001-0000-4000-8000-000000000004",
    "91000001-0000-4000-8000-000000000005",
    "91000001-0000-4000-8000-000000000006",
  ],
  reviewCards: [
    "92000001-0000-4000-8000-000000000001",
    "92000001-0000-4000-8000-000000000002",
    "92000001-0000-4000-8000-000000000003",
    "92000001-0000-4000-8000-000000000004",
  ],
  content: [
    "93000001-0000-4000-8000-000000000001",
    "93000001-0000-4000-8000-000000000002",
  ],
  scanJob: "94000001-0000-4000-8000-000000000001",
  scanItems: [
    "95000001-0000-4000-8000-000000000001",
    "95000001-0000-4000-8000-000000000002",
    "95000001-0000-4000-8000-000000000003",
    "95000001-0000-4000-8000-000000000004",
    "95000001-0000-4000-8000-000000000005",
  ],
} as const;

async function main() {
  const supabase = supabaseService();

  await supabase.from("scan_job_items").delete().in("id", [...IDS.scanItems]);
  await supabase.from("scan_jobs").delete().eq("id", IDS.scanJob);
  await supabase.from("generated_content").delete().in("id", [...IDS.content]);
  await supabase.from("review_cards").delete().in("id", [...IDS.reviewCards]);
  await supabase.from("portfolio_updates").delete().in("id", [...IDS.updates]);
  await supabase.from("signals").delete().in("id", [...IDS.signals]);
  await supabase.from("resources").delete().in("id", [...IDS.resources]);
  await supabase.from("startups").delete().in("id", [...IDS.startups]);

  const startups = [
    { id: IDS.startups[0], name: "MediPulse", sector: "HealthTech", stage: "Seed", assigned_owner_name: "Aisha", founder_name: "Noor", founder_phone: "+97450000001" },
    { id: IDS.startups[1], name: "FinOrbit", sector: "FinTech", stage: "Series A", assigned_owner_name: "Khalid", founder_name: "Yousef", founder_phone: "+97450000002" },
    { id: IDS.startups[2], name: "NexaMind", sector: "AI", stage: "Pre-Seed", assigned_owner_name: "Sara", founder_name: "Mona", founder_phone: "+97450000003" },
    { id: IDS.startups[3], name: "GreenCurrent", sector: "ClimateTech", stage: "Seed", assigned_owner_name: "Omar", founder_name: "Layan", founder_phone: "+97450000004" },
    { id: IDS.startups[4], name: "EduSpark", sector: "EdTech", stage: "Seed", assigned_owner_name: "Fatima", founder_name: "Hamad", founder_phone: "+97450000005" },
  ];

  const { error: startupError } = await supabase.from("startups").insert(startups);
  if (startupError) throw startupError;

  const resourceRows = IDS.startups.flatMap((startupId, i) => {
    const base = i * 3;
    return [
      { id: IDS.resources[base], startup_id: startupId, category: "startup_centered", type: "website", url: `https://startup${i + 1}.example.com` },
      { id: IDS.resources[base + 1], startup_id: startupId, category: "startup_centered", type: "linkedin", url: `https://linkedin.com/company/startup${i + 1}` },
      { id: IDS.resources[base + 2], startup_id: startupId, category: "startup_centered", type: "instagram", url: `https://instagram.com/startup${i + 1}` },
    ];
  });
  const { error: resourceError } = await supabase.from("resources").insert(resourceRows);
  if (resourceError) throw resourceError;

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const signalRows = IDS.signals.map((id, i) => {
    const rawText = `Signal ${i + 1} about startup progress`;

    return {
      id,
      startup_ids: [IDS.startups[i % IDS.startups.length]],
      resource_ids: [IDS.resources[i]],
      source_urls: [`https://source${i + 1}.example.com/post`],
      raw_text: rawText,
      extracted_summary: `Summary ${i + 1}`,
      relevance_score: 0.6 + i * 0.03,
      content_hash: i < 6 ? normalizeAndHash(rawText) : null,
      status: i < 6 ? "converted_to_update" : "candidate",
      detected_at: new Date(now - (i < 5 ? i : i + 7) * day).toISOString(),
    };
  });
  const { error: signalError } = await supabase.from("signals").insert(signalRows);
  if (signalError) throw signalError;

  const milestoneTypes = ["funding", "poc_pilot", "partnership", "product_launch", "award_recognition", "hiring_growth"];
  const updateRows = IDS.updates.map((id, i) => {
    const base = {
      id,
      startup_ids: [IDS.startups[i % IDS.startups.length]],
      signal_ids: [IDS.signals[i]],
      title: `${milestoneTypes[i]} update`,
      summary: `Detected ${milestoneTypes[i]} event`,
      milestone_type: milestoneTypes[i],
      importance_score: 65 + i * 5,
      confidence: 0.8,
      evidence: [`https://source${i + 1}.example.com/post`],
      validation_status: "pending",
      public_participation_status: "pending",
    };

    if (i === 2) {
      return {
        ...base,
        validation_status: "confirmed",
        public_participation_status: "approved",
      };
    }

    if (i === 3) {
      return {
        ...base,
        validation_status: "confirmed",
        public_participation_status: "rejected",
      };
    }

    if (i === 4) {
      return {
        ...base,
        validation_status: "confirmed",
        public_participation_status: "approved",
        embargo_until: new Date(now + 2 * day).toISOString(),
      };
    }

    return base;
  });
  const { error: updateError } = await supabase.from("portfolio_updates").insert(updateRows);
  if (updateError) throw updateError;

  const reviewRows = [
    {
      id: IDS.reviewCards[0],
      card_type: "detected_update",
      title: "Review Card 1",
      startup_ids: [IDS.startups[0]],
      portfolio_update_ids: [IDS.updates[0]],
      qstp_status: "needs_review",
      summary: "Action for needs_review",
    },
    {
      id: IDS.reviewCards[1],
      card_type: "detected_update",
      title: "Embargoed funding update",
      startup_ids: [IDS.startups[4]],
      portfolio_update_ids: [IDS.updates[4]],
      qstp_status: "ready_for_content",
      summary: "Ready for content once the embargo clears.",
    },
    {
      id: IDS.reviewCards[2],
      card_type: "multi_startup_narrative",
      title: "AI and climate traction across the portfolio",
      startup_ids: [IDS.startups[2], IDS.startups[3]],
      portfolio_update_ids: [IDS.updates[2], IDS.updates[3]],
      qstp_status: "ready_for_content",
      summary: "One startup can be featured publicly; the rejected one must be excluded.",
    },
    {
      id: IDS.reviewCards[3],
      card_type: "detected_update",
      title: "Published review card",
      startup_ids: [IDS.startups[0]],
      portfolio_update_ids: [IDS.updates[5]],
      qstp_status: "published",
      summary: "Already published.",
    },
  ];
  const { error: reviewError } = await supabase.from("review_cards").insert(reviewRows);
  if (reviewError) throw reviewError;

  const contentRows = [
    {
      id: IDS.content[0],
      review_card_id: IDS.reviewCards[2],
      channel: "linkedin",
      title: "Draft post",
      body: "Draft content body focused only on NexaMind.",
      included_startup_ids: [IDS.startups[2]],
      excluded_startup_ids: [IDS.startups[3]],
      status: "draft",
    },
    {
      id: IDS.content[1],
      review_card_id: IDS.reviewCards[3],
      channel: "instagram",
      title: "Published mock post",
      body: "Mock published content",
      included_startup_ids: [IDS.startups[3]],
      excluded_startup_ids: [],
      status: "mock_published",
      published_at: new Date().toISOString(),
    },
  ];
  const { error: contentError } = await supabase.from("generated_content").insert(contentRows);
  if (contentError) throw contentError;

  const { error: scanJobError } = await supabase.from("scan_jobs").insert({
    id: IDS.scanJob,
    job_type: "manual_radar_scan",
    status: "completed",
    started_at: new Date(now - 5 * 60 * 1000).toISOString(),
    completed_at: new Date(now - 2 * 60 * 1000).toISOString(),
  });
  if (scanJobError) throw scanJobError;

  const scanItemRows = IDS.scanItems.map((id, i) => ({
    id,
    scan_job_id: IDS.scanJob,
    resource_id: IDS.resources[i],
    status: i === 4 ? "skipped" : "processed",
    result_summary: i === 4 ? "No changes detected" : "Signal created",
  }));
  const { error: scanItemError } = await supabase.from("scan_job_items").insert(scanItemRows);
  if (scanItemError) throw scanItemError;

  console.log("Seed complete");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
