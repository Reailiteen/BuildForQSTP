import { z } from "zod";

import { serverEnv } from "@/lib/env";
import {
  ClassifiedSignalSchema,
  GeneratedContentDraftSchema,
  ParsedFounderMessageSchema,
  ParsedSlackCommandSchema,
} from "@/lib/zodSchemas";

import {
  buildGenerateContentPrompt,
  CLASSIFY_SIGNAL_PROMPT,
  PARSE_FOUNDER_MESSAGE_PROMPT,
  PARSE_SLACK_COMMAND_PROMPT,
} from "./prompts";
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

const FIREWORKS_URL = "https://api.fireworks.ai/inference/v1/chat/completions";
const FALLBACK_MODELS = [
  "accounts/fireworks/models/llama-v3p1-70b-instruct",
  "accounts/fireworks/models/deepseek-v3p1",
] as const;

const classifyFallback: ClassifiedSignal = {
  is_relevant: false,
  milestone_type: "low_activity",
  confidence: 0,
  summary: "Fallback: unable to classify signal.",
  evidence: [],
  importance_score_suggestion: 0,
  recommended_action: "Manual review required",
};

const founderFallback: ParsedFounderMessage = {
  intent: "other",
  startup_name: null,
  requested_channels: [],
  desired_date: null,
  source_link: null,
  notes: "Fallback: parser unavailable.",
  needs_follow_up: true,
  follow_up_question: "Can you rephrase your request?",
};

const slackFallback: ParsedSlackCommand = {
  intent: "other",
  target_startup: null,
  task: "Fallback: parse failed",
  requires_whatsapp: false,
};

const contentFallback: GeneratedContentDraft = {
  title: "Startup Update",
  body: "We have an update to share. Please review details manually before publishing.",
  hashtags: ["#QSTP"],
};

export class FireworksAdapter implements AIAdapter {
  private async callFireworksJson<T>(
    prompt: string,
    schema: z.ZodSchema<T>,
    fallback: T,
  ): Promise<T> {
    const firstAttempt = await this.requestJson(prompt);
    const firstParsed = this.parseWithSchema(firstAttempt, schema);
    if (firstParsed.success) {
      return firstParsed.data;
    }

    const retryPrompt = `${prompt}\n\nYour previous response failed JSON validation. Return ONLY valid JSON matching this exact shape:\n${JSON.stringify(fallback, null, 2)}`;
    const secondAttempt = await this.requestJson(retryPrompt);
    const secondParsed = this.parseWithSchema(secondAttempt, schema);
    if (secondParsed.success) {
      return secondParsed.data;
    }

    console.error("Fireworks validation failed after retry, returning fallback.", {
      firstError: firstParsed.error,
      secondError: secondParsed.error,
    });

    return fallback;
  }

  private async requestJson(prompt: string): Promise<string | null> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    const candidateModels = Array.from(
      new Set([serverEnv.FIREWORKS_MODEL, ...FALLBACK_MODELS].filter((model) => Boolean(model))),
    );

    try {
      for (const model of candidateModels) {
        const response = await fetch(FIREWORKS_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${serverEnv.FIREWORKS_API_KEY}`,
          },
          body: JSON.stringify({
            model,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: "Return valid JSON only." },
              { role: "user", content: prompt },
            ],
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          if (response.status === 404) {
            console.warn(`Fireworks model not found: ${model}. Trying next fallback model.`);
            continue;
          }
          const body = await response.text();
          throw new Error(`Fireworks HTTP ${response.status}: ${body.slice(0, 200)}`);
        }

        const data = (await response.json()) as {
          choices?: Array<{ message?: { content?: string | null } }>;
        };
        return data.choices?.[0]?.message?.content ?? null;
      }

      console.error("All Fireworks models returned 404", { candidateModels });
      return null;
    } catch (error) {
      console.error("Fireworks request failed", error);
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  private parseWithSchema<T>(content: string | null, schema: z.ZodSchema<T>) {
    if (!content) {
      return { success: false as const, error: "empty_response" };
    }

    try {
      const json = JSON.parse(content) as unknown;
      const parsed = schema.safeParse(json);
      if (!parsed.success) {
        return {
          success: false as const,
          error: parsed.error.flatten(),
        };
      }

      return { success: true as const, data: parsed.data };
    } catch (error) {
      return {
        success: false as const,
        error: error instanceof Error ? error.message : "invalid_json",
      };
    }
  }

  async classifySignal(input: ClassifySignalInput): Promise<ClassifiedSignal> {
    const prompt = `${CLASSIFY_SIGNAL_PROMPT}\nStartup: ${input.startupName}\nSector: ${input.sector ?? "unknown"}\nSource: ${input.sourceUrl ?? "unknown"}\nText:\n${input.text}`;
    return this.callFireworksJson(prompt, ClassifiedSignalSchema, classifyFallback);
  }

  async parseFounderMessage(input: ParseFounderMessageInput): Promise<ParsedFounderMessage> {
    const prompt = `${PARSE_FOUNDER_MESSAGE_PROMPT}\nStartup: ${input.startupName ?? "unknown"}\nReview Card: ${input.relatedReviewCardTitle ?? "none"}\nMessage:\n${input.founderMessage}`;
    return this.callFireworksJson(prompt, ParsedFounderMessageSchema, founderFallback);
  }

  async parseSlackCommand(input: ParseSlackCommandInput): Promise<ParsedSlackCommand> {
    const prompt = `${PARSE_SLACK_COMMAND_PROMPT}\nRequested By: ${input.requestedBy ?? "unknown"}\nCommand:\n${input.commandText}`;
    return this.callFireworksJson(prompt, ParsedSlackCommandSchema, slackFallback);
  }

  async generateContent(input: GenerateContentInput): Promise<GeneratedContentDraft> {
    const generated = buildGenerateContentPrompt(input);
    const prompt = `${generated.systemPrompt}\n${generated.prompt}`;
    return this.callFireworksJson(prompt, GeneratedContentDraftSchema, contentFallback);
  }
}
