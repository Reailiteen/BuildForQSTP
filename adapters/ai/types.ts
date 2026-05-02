import type { z } from "zod";

import {
  ClassifiedSignalSchema,
  GeneratedContentDraftSchema,
  ParsedFounderMessageSchema,
  ParsedSlackCommandSchema,
} from "@/lib/zodSchemas";

export type ClassifySignalInput = {
  startupName: string;
  sector: string | null;
  text: string;
  sourceUrl: string | null;
  sourceType: string | null;
  detectedAt: string | null;
};

export type ParseFounderMessageInput = {
  founderMessage: string;
  startupName: string | null;
  relatedReviewCardTitle: string | null;
};

export type ParseSlackCommandInput = {
  commandText: string;
  requestedBy: string | null;
};

export type GenerateContentInput = {
  channel: "linkedin" | "instagram";
  titleHint: string;
  summary: string;
  startupNames: string[];
  founderRestrictions: string[];
  mode?: "single_startup" | "multi_startup_narrative";
};

export type ClassifiedSignal = z.infer<typeof ClassifiedSignalSchema>;
export type ParsedFounderMessage = z.infer<typeof ParsedFounderMessageSchema>;
export type ParsedSlackCommand = z.infer<typeof ParsedSlackCommandSchema>;
export type GeneratedContentDraft = z.infer<typeof GeneratedContentDraftSchema>;

export interface AIAdapter {
  classifySignal(input: ClassifySignalInput): Promise<ClassifiedSignal>;
  parseFounderMessage(input: ParseFounderMessageInput): Promise<ParsedFounderMessage>;
  parseSlackCommand(input: ParseSlackCommandInput): Promise<ParsedSlackCommand>;
  generateContent(input: GenerateContentInput): Promise<GeneratedContentDraft>;
}
