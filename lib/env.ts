import { z } from "zod";

const serverSchema = z.object({
  // Use safe defaults so build-time route analysis does not crash on hosts where
  // env vars are not configured yet (e.g. new Vercel previews).
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().default("https://example.supabase.co"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().default("dummy"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().default("dummy"),
  FIREWORKS_API_KEY: z.string().default("dummy"),
  FIREWORKS_MODEL: z
    .string()
    .default("accounts/fireworks/models/llama-v3p1-70b-instruct"),
  FIRECRAWL_API_KEY: z.string().default("dummy"),
  TWILIO_ACCOUNT_SID: z.string().default("dummy"),
  TWILIO_AUTH_TOKEN: z.string().default("dummy"),
  TWILIO_WHATSAPP_FROM: z.string().default("whatsapp:+10000000000"),
  SLACK_SIGNING_SECRET: z.string().default("dummy"),
  SLACK_BOT_TOKEN: z.string().default("dummy"),
  SLACK_QSTP_CHANNEL_ID: z.string().optional().default(""),
  SIMULATE_AGENTS: z.enum(["true", "false"]).default("true"),
  APP_BASE_URL: z.string().url("APP_BASE_URL must be a valid URL").default("http://localhost:3000"),
  APIFY_API_TOKEN: z.string().optional(),
  SCRAPINGBEE_API_KEY: z.string().optional(),
  LINKEDIN_CLIENT_ID: z.string().optional(),
  LINKEDIN_CLIENT_SECRET: z.string().optional(),
  LINKEDIN_ACCESS_TOKEN: z.string().optional(),
  INSTAGRAM_ACCESS_TOKEN: z.string().optional(),
  INSTAGRAM_BUSINESS_ACCOUNT_ID: z.string().optional(),
  USE_MOCK_AI: z.string().optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().default("https://example.supabase.co"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().default("dummy"),
});

const parsedServer = serverSchema.parse(process.env);
const parsedClient = clientSchema.parse(process.env);

export const serverEnv = parsedServer;
export const clientEnv = parsedClient;
