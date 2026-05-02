import { readFile } from "node:fs/promises";
import { join } from "node:path";

import type {
  AIAdapter,
  ClassifySignalInput,
  ClassifiedSignal,
  GenerateContentInput,
  GeneratedContentDraft,
  ParseFounderMessageInput,
  ParseSlackCommandInput,
  ParsedFounderMessage,
  ParsedSlackCommand,
} from "./types";

async function readFixture<T>(name: string): Promise<T> {
  const path = join(process.cwd(), "fixtures", "ai", `${name}.json`);
  const content = await readFile(path, "utf8");
  return JSON.parse(content) as T;
}

function keyword(input: string, words: string[]) {
  const normalized = input.toLowerCase();
  return words.some((word) => normalized.includes(word));
}

export class MockFireworksAdapter implements AIAdapter {
  async classifySignal(_: ClassifySignalInput): Promise<ClassifiedSignal> {
    return readFixture<ClassifiedSignal>("classification");
  }

  async parseFounderMessage(input: ParseFounderMessageInput): Promise<ParsedFounderMessage> {
    const message = input.founderMessage.toLowerCase();

    if (keyword(message, ["not accurate", "incorrect", "reject", "no"])) {
      return {
        intent: "reject",
        startup_name: input.startupName,
        requested_channels: [],
        desired_date: null,
        source_link: null,
        notes: "Founder rejected the detected update.",
        needs_follow_up: false,
        follow_up_question: null,
      };
    }

    if (keyword(message, ["private", "internal only", "embargo"])) {
      return {
        intent: "validate_milestone",
        startup_name: input.startupName,
        requested_channels: [],
        desired_date: null,
        source_link: null,
        notes: "Founder confirmed accuracy but wants it kept private.",
        needs_follow_up: false,
        follow_up_question: null,
      };
    }

    if (keyword(message, ["edit", "needs edits", "wording"])) {
      return {
        intent: "request_edit",
        startup_name: input.startupName,
        requested_channels: [],
        desired_date: null,
        source_link: null,
        notes: "Founder requested edits before publication.",
        needs_follow_up: false,
        follow_up_question: null,
      };
    }

    if (keyword(message, ["repost", "prepare a linkedin post", "include us"])) {
      return {
        intent: "manual_post_request",
        startup_name: input.startupName,
        requested_channels: keyword(message, ["instagram"]) ? ["linkedin", "instagram"] : ["linkedin"],
        desired_date: null,
        source_link: null,
        notes: "Founder requested a manual post or repost.",
        needs_follow_up: false,
        follow_up_question: null,
      };
    }

    if (keyword(message, ["approved", "yes", "confirm", "confirmed"])) {
      return readFixture<ParsedFounderMessage>("founder-parse");
    }

    return {
      intent: "other",
      startup_name: input.startupName,
      requested_channels: [],
      desired_date: null,
      source_link: null,
      notes: "Mock parser could not confidently categorize the founder message.",
      needs_follow_up: true,
      follow_up_question: "Can you clarify whether this is confirmed, needs edits, or should stay private?",
    };
  }

  async parseSlackCommand(_: ParseSlackCommandInput): Promise<ParsedSlackCommand> {
    return readFixture<ParsedSlackCommand>("slack-parse");
  }

  async generateContent(input: GenerateContentInput): Promise<GeneratedContentDraft> {
    if (input.mode === "multi_startup_narrative") {
      return readFixture<GeneratedContentDraft>("demo-fallback-content");
    }

    return readFixture<GeneratedContentDraft>("content");
  }
}
