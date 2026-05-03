import { normalizeAndHash } from "@/lib/hash";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

function supabaseService() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient<Database>(url, key);
}

const IDS = {
  startups: [
    "11111111-1111-4111-8111-111111111111",
    "22222222-2222-4222-8222-222222222222",
    "33333333-3333-4333-8333-333333333333",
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
  // Delete all startups (not just IDS.startups) so orphaned rows from prior seeds are cleaned up
  await supabase.from("startups").delete().neq("id", "00000000-0000-0000-0000-000000000000");

  const startups = [
    {
      id: IDS.startups[0],
      name: "KARTY",
      description: "Qatar-based lifestyle finance app for spending, budgeting, cards, rewards, and money management.",
      sector: "FinTech",
      stage: "Seed",
      assigned_owner_name: "Aisha",
      founder_name: "KARTY Team",
      founder_phone: "+97450000001",
      website_url: "https://karty.qa/",
      linkedin_url: "https://www.linkedin.com/company/kartyqa",
      instagram_url: "https://www.instagram.com/karty.qa/",
    },
    {
      id: IDS.startups[1],
      name: "Qnar",
      description: "AI-powered edutainment platform helping teachers create interactive educational games and learning activities.",
      sector: "EdTech",
      stage: "Seed",
      assigned_owner_name: "Khalid",
      founder_name: "Qnar Team",
      founder_phone: "+97450000002",
      website_url: "https://www.qnarweb.com/",
      linkedin_url: "https://www.linkedin.com/company/qnarweb",
      instagram_url: "https://www.instagram.com/qnar_web/",
    },
    {
      id: IDS.startups[2],
      name: "Naseh",
      description: "Qatari legal-tech platform connecting users with certified lawyers for legal consultations and legal services.",
      sector: "LegalTech",
      stage: "Pre-Seed",
      assigned_owner_name: "Sara",
      founder_name: "Naseh Team",
      founder_phone: "+97450000003",
      website_url: "https://naseh.qa/",
      linkedin_url: "https://www.linkedin.com/company/naseh/",
      instagram_url: "https://www.instagram.com/naseh.qa/",
    },
  ];

  const { error: startupError } = await supabase.from("startups").insert(startups);
  if (startupError) throw startupError;

  const resourceRows = [
    { id: IDS.resources[0], startup_id: IDS.startups[0], category: "startup_centered", type: "website", url: "https://karty.qa/" },
    { id: IDS.resources[1], startup_id: IDS.startups[0], category: "startup_centered", type: "linkedin", url: "https://www.linkedin.com/company/kartyqa" },
    { id: IDS.resources[2], startup_id: IDS.startups[0], category: "startup_centered", type: "instagram", url: "https://www.instagram.com/karty.qa/" },
    { id: IDS.resources[3], startup_id: IDS.startups[1], category: "startup_centered", type: "website", url: "https://www.qnarweb.com/" },
    { id: IDS.resources[4], startup_id: IDS.startups[1], category: "startup_centered", type: "linkedin", url: "https://www.linkedin.com/company/qnarweb" },
    { id: IDS.resources[5], startup_id: IDS.startups[1], category: "startup_centered", type: "instagram", url: "https://www.instagram.com/qnar_web/" },
    { id: IDS.resources[6], startup_id: IDS.startups[2], category: "startup_centered", type: "website", url: "https://naseh.qa/" },
    { id: IDS.resources[7], startup_id: IDS.startups[2], category: "startup_centered", type: "linkedin", url: "https://www.linkedin.com/company/naseh/" },
    { id: IDS.resources[8], startup_id: IDS.startups[2], category: "startup_centered", type: "instagram", url: "https://www.instagram.com/naseh.qa/" },
  ];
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
      source_urls: [resourceRows[i].url],
      raw_text: rawText,
      extracted_summary: `Summary ${i + 1} for ${startups[i % startups.length]?.name}`,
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
      title: `${startups[i % startups.length]?.name} ${milestoneTypes[i]} update`,
      summary: `Detected ${milestoneTypes[i]} event for ${startups[i % startups.length]?.name}`,
      milestone_type: milestoneTypes[i],
      importance_score: 65 + i * 5,
      confidence: 0.8,
      evidence: [resourceRows[i].url],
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
      title: "Embargoed Qnar update",
      startup_ids: [IDS.startups[1]],
      portfolio_update_ids: [IDS.updates[4]],
      qstp_status: "ready_for_content",
      summary: "Ready for content once the embargo clears.",
    },
    {
      id: IDS.reviewCards[2],
      card_type: "multi_startup_narrative",
      title: "FinTech and EdTech traction across the portfolio",
      startup_ids: [IDS.startups[0], IDS.startups[1]],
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
      body: "Draft content body focused only on KARTY.",
      included_startup_ids: [IDS.startups[0]],
      excluded_startup_ids: [IDS.startups[1]],
      status: "draft",
    },
    {
      id: IDS.content[1],
      review_card_id: IDS.reviewCards[3],
      channel: "instagram",
      title: "Published mock post",
      body: "Mock published content",
      included_startup_ids: [IDS.startups[2]],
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
