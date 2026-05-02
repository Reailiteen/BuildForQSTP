import { serverEnv } from "@/lib/env";

import { MockSlackAdapter } from "./mockSlackAdapter";
import { RealSlackAdapter } from "./slackAdapter";
import type { SlackAdapter } from "./types";

let adapter: SlackAdapter | null = null;

function hasRealSlackConfig() {
  if (serverEnv.SIMULATE_AGENTS === "true") {
    return false;
  }

  return [serverEnv.SLACK_BOT_TOKEN, serverEnv.SLACK_SIGNING_SECRET].every(
    (value) => value && value !== "dummy",
  );
}

export function getSlackAdapter(): SlackAdapter {
  if (!adapter) {
    adapter = hasRealSlackConfig() ? new RealSlackAdapter() : new MockSlackAdapter();
  }
  return adapter;
}
