import { z } from "zod";

const requiredMessage =
  "Missing required environment variable. Check .env.example and set all required keys.";

const serverSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().min(1, requiredMessage),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, requiredMessage),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, requiredMessage),
  FIREWORKS_API_KEY: z.string().min(1, requiredMessage),
  FIREWORKS_MODEL: z.string().min(1, requiredMessage),
  FIRECRAWL_API_KEY: z.string().min(1, requiredMessage),
  ENABLE_REAL_EXTRACTION: z.enum(["true", "false"]).default("false"),
  TWILIO_ACCOUNT_SID: z.string().min(1, requiredMessage),
  TWILIO_AUTH_TOKEN: z.string().min(1, requiredMessage),
  TWILIO_WHATSAPP_FROM: z.string().min(1, requiredMessage),
  SLACK_SIGNING_SECRET: z.string().min(1, requiredMessage),
  SLACK_BOT_TOKEN: z.string().min(1, requiredMessage),
  SLACK_QSTP_CHANNEL_ID: z.string().optional().default(""),
  SIMULATE_AGENTS: z.enum(["true", "false"]).default("true"),
  APP_BASE_URL: z.string().url("APP_BASE_URL must be a valid URL"),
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
  NEXT_PUBLIC_SUPABASE_URL: z.string().min(1, requiredMessage),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, requiredMessage),
});

const parsedServer = serverSchema.safeParse(process.env);
if (!parsedServer.success) {
  const issues = parsedServer.error.issues
    .map((issue) => issue.path.join("."))
    .filter(Boolean)
    .join(", ");
  throw new Error(`Environment validation failed. Missing or invalid: ${issues}`);
}

const parsedClient = clientSchema.safeParse(process.env);
if (!parsedClient.success) {
  const issues = parsedClient.error.issues
    .map((issue) => issue.path.join("."))
    .filter(Boolean)
    .join(", ");
  throw new Error(
    `Client environment validation failed. Missing or invalid: ${issues}`,
  );
}

export const serverEnv = parsedServer.data;
export const clientEnv = parsedClient.data;
