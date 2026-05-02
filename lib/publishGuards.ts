import type { Tables } from "@/lib/database.types";

export class EmbargoActiveError extends Error {
  code = "EMBARGO_ACTIVE" as const;

  constructor() {
    super("One or more updates are still under embargo.");
  }
}

export class NotValidatedError extends Error {
  code = "NOT_VALIDATED" as const;

  constructor() {
    super("All linked updates must be confirmed before generating content.");
  }
}

export class NoEligibleStartupsError extends Error {
  code = "NO_ELIGIBLE_STARTUPS" as const;

  constructor() {
    super("No startups are eligible for public content.");
  }
}

type PublishGuardInput = {
  now?: Date;
  reviewCard: Tables<"review_cards">;
  updates: Tables<"portfolio_updates">[];
};

export type PublishGuardResult = {
  includedStartupIds: string[];
  excludedStartupIds: string[];
};

export function evaluatePublishGuards({
  now = new Date(),
  reviewCard,
  updates,
}: PublishGuardInput): PublishGuardResult {
  for (const update of updates) {
    if (update.validation_status !== "confirmed") {
      throw new NotValidatedError();
    }

    if (update.embargo_until && new Date(update.embargo_until).getTime() > now.getTime()) {
      throw new EmbargoActiveError();
    }
  }

  const excludedStartupIds = new Set<string>();

  for (const update of updates) {
    if (update.public_participation_status === "rejected") {
      for (const startupId of update.startup_ids) {
        excludedStartupIds.add(startupId);
      }
    }
  }

  const includedStartupIds = reviewCard.startup_ids.filter((startupId) => !excludedStartupIds.has(startupId));

  if (includedStartupIds.length === 0) {
    throw new NoEligibleStartupsError();
  }

  return {
    includedStartupIds,
    excludedStartupIds: Array.from(excludedStartupIds),
  };
}
