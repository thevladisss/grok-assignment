import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
  MONGODB_URI: z.string().default("mongodb://localhost:27017/grok_sdr"),
  MONGODB_DB_NAME: z.string().default("grok_sdr"),
  GROK_API_KEY: z.string().optional(),
  GROK_BASE_URL: z.string().url().default("https://api.x.ai/v1"),
  GROK_MODEL_PRIMARY: z.string().default("grok-4-fast-reasoning"),
  GROK_MODEL_SECONDARY: z.string().default("grok-4-fast-non-reasoning"),
  GROK_MODEL_BASELINE: z.string().default("grok-3"),
  GROK_REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  GROK_RETRY_COUNT: z.coerce.number().int().min(0).max(5).default(2),
  GROK_BREAKER_FAILURE_THRESHOLD: z.coerce.number().int().min(1).default(3),
  GROK_BREAKER_RESET_MS: z.coerce.number().int().positive().default(30000),
  ENABLE_MOCK_FALLBACK: z
    .string()
    .default("true")
    .transform((value) => value.toLowerCase() === "true"),
  PIPELINE_STAGES: z
    .string()
    .default("new,qualified,proposal_sent,meeting_booked,closed_won,closed_lost"),
  SCORE_MQL_THRESHOLD: z.coerce.number().min(0).max(100).default(60),
  SCORE_SQL_THRESHOLD: z.coerce.number().min(0).max(100).default(80),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment variables: ${details}`);
}

export const env = {
  ...parsed.data,
  PIPELINE_STAGES: parsed.data.PIPELINE_STAGES.split(",").map((stage) =>
    stage.trim(),
  ),
};

