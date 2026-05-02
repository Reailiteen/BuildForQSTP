export const dynamic = "force-dynamic";

import { ReviewCardsTabs } from "@/components/review/ReviewCardsTabs";
import { listReviewCards } from "@/services/reviewCardService";
import { listStartups } from "@/services/startupService";

export default async function ReviewCardsPage() {
  const [cards, startups] = await Promise.all([listReviewCards(), listStartups()]);

  const startupNameById = Object.fromEntries(startups.map((startup) => [startup.id, startup.name]));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Review Cards</h1>
      <ReviewCardsTabs cards={cards} startupNameById={startupNameById} />
    </div>
  );
}
