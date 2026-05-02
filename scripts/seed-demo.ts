import { supabaseService } from "@/lib/supabase";

async function main() {
  const supabase = supabaseService();

  const reviewCardIds = [
    "92000001-0000-4000-8000-000000000001",
    "92000001-0000-4000-8000-000000000002",
    "92000001-0000-4000-8000-000000000003",
  ];

  const updateIds = [
    "91000001-0000-4000-8000-000000000001",
    "91000001-0000-4000-8000-000000000002",
    "91000001-0000-4000-8000-000000000003",
    "91000001-0000-4000-8000-000000000004",
  ];

  const reviewUpdate = await supabase
    .from("review_cards")
    .update({ qstp_status: "pending_founder_validation" })
    .in("id", reviewCardIds);
  if (reviewUpdate.error) throw reviewUpdate.error;

  const resetUpdates = await supabase
    .from("portfolio_updates")
    .update({ validation_status: "pending", public_participation_status: "pending", embargo_until: null })
    .in("id", updateIds);
  if (resetUpdates.error) throw resetUpdates.error;

  const partnershipOne = await supabase
    .from("portfolio_updates")
    .update({
      milestone_type: "partnership",
      title: "Partnership momentum update",
      summary: "Verified partnership momentum across the QSTP portfolio.",
      created_at: new Date().toISOString(),
      validation_status: "confirmed",
    })
    .eq("id", updateIds[2]);
  if (partnershipOne.error) throw partnershipOne.error;

  const partnershipTwo = await supabase
    .from("portfolio_updates")
    .update({
      milestone_type: "partnership",
      title: "Partnership momentum update",
      summary: "Verified partnership momentum across the QSTP portfolio.",
      created_at: new Date().toISOString(),
      validation_status: "confirmed",
    })
    .eq("id", updateIds[3]);
  if (partnershipTwo.error) throw partnershipTwo.error;

  const messageInsert = await supabase.from("agent_messages").insert([
    {
      startup_id: "11111111-1111-4111-8111-111111111111",
      channel: "whatsapp",
      direction: "inbound",
      provider_message_id: `demo-${crypto.randomUUID()}`,
      message_text: "Confirmed and happy to be included.",
      parsed_intent: "approve_public_participation",
      related_review_card_id: reviewCardIds[0],
      related_portfolio_update_id: updateIds[0],
    },
    {
      startup_id: "22222222-2222-4222-8222-222222222222",
      channel: "whatsapp",
      direction: "inbound",
      provider_message_id: `demo-${crypto.randomUUID()}`,
      message_text: "This is right but please edit the wording before posting.",
      parsed_intent: "request_edit",
      related_review_card_id: reviewCardIds[1],
      related_portfolio_update_id: updateIds[1],
    },
    {
      startup_id: "44444444-4444-4444-8444-444444444444",
      channel: "whatsapp",
      direction: "inbound",
      provider_message_id: `demo-${crypto.randomUUID()}`,
      message_text: "No, please do not post this one.",
      parsed_intent: "reject",
      related_review_card_id: reviewCardIds[2],
      related_portfolio_update_id: updateIds[3],
    },
  ]);
  if (messageInsert.error) throw messageInsert.error;

  console.log("Demo seed prepared");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
