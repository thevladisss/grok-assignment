import { env } from "./env.js";

export function getPublicConfig() {
  return {
    pipelineStages: env.PIPELINE_STAGES,
    scoreThresholds: {
      mql: env.SCORE_MQL_THRESHOLD,
      sql: env.SCORE_SQL_THRESHOLD,
    },
    models: {
      primary: env.GROK_MODEL_PRIMARY,
      secondary: env.GROK_MODEL_SECONDARY,
      baseline: env.GROK_MODEL_BASELINE,
    },
    grok: {
      timeoutMs: env.GROK_REQUEST_TIMEOUT_MS,
      retries: env.GROK_RETRY_COUNT,
      fallbackEnabled: env.ENABLE_MOCK_FALLBACK,
    },
  };
}

