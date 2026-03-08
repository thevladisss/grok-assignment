import OpenAI from "openai";
import { env } from "../config/env.js";
import { validate } from "../utils/validate.js";

const xaiClient = env.GROK_API_KEY
  ? new OpenAI({
      apiKey: env.GROK_API_KEY,
      baseURL: env.GROK_BASE_URL,
    })
  : null;

function safeParseJson(content) {
  const cleaned = content
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

export function isXaiClientAvailable() {
  return Boolean(xaiClient);
}

export function getGrokStatus() {
  return {
    configured: Boolean(env.GROK_API_KEY),
    baseUrl: env.GROK_BASE_URL,
    circuit: { ...circuitState },
    fallbackEnabled: env.ENABLE_MOCK_FALLBACK,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(error) {
  const status = error?.status;
  return status === 429 || (status >= 500 && status <= 599);
}

const circuitState = {
  status: "closed",
  failures: 0,
  openedAt: null,
};

function canAttemptLiveCall() {
  if (circuitState.status !== "open") return true;
  if (!circuitState.openedAt) return false;
  const elapsed = Date.now() - circuitState.openedAt;
  if (elapsed >= env.GROK_BREAKER_RESET_MS) {
    circuitState.status = "half-open";
    return true;
  }
  return false;
}

function onLiveCallSuccess() {
  circuitState.status = "closed";
  circuitState.failures = 0;
  circuitState.openedAt = null;
}

function onLiveCallFailure() {
  circuitState.failures += 1;
  if (circuitState.failures >= env.GROK_BREAKER_FAILURE_THRESHOLD) {
    circuitState.status = "open";
    circuitState.openedAt = Date.now();
  }
}

export async function createXaiJsonCompletion({
  model,
  systemPrompt,
  userPrompt,
  temperature = 0.2,
}) {
  if (!xaiClient) {
    throw new Error("LIVE_CALL_UNAVAILABLE");
  }

  const response = await xaiClient.chat.completions.create({
    model,
    temperature,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const content = response.choices?.[0]?.message?.content ?? "{}";

  return {
    parsed: safeParseJson(content),
    usage: {
      totalTokens: response.usage?.total_tokens ?? 0,
      promptTokens: response.usage?.prompt_tokens ?? 0,
      completionTokens: response.usage?.completion_tokens ?? 0,
    },
  };
}

export async function callModelJson({
  model,
  systemPrompt,
  userPrompt,
  schema,
  temperature = 0.2,
  validationMessage = "Invalid Grok JSON response",
}) {
  if (!xaiClient) {
    throw new Error("LIVE_CALL_UNAVAILABLE");
  }

  let lastError = null;

  for (let attempt = 0; attempt <= env.GROK_RETRY_COUNT; attempt += 1) {
    const startedAt = Date.now();
    try {
      const completion = await createXaiJsonCompletion({
        model,
        systemPrompt,
        userPrompt,
        temperature,
      });
      const data = validate(schema, completion.parsed, validationMessage);

      return {
        data,
        meta: {
          model,
          latencyMs: Date.now() - startedAt,
          tokens: completion.usage.totalTokens,
          promptTokens: completion.usage.promptTokens,
          completionTokens: completion.usage.completionTokens,
          estimatedCostUsd: 0,
          fallbackUsed: false,
          retries: attempt,
        },
      };
    } catch (error) {
      lastError = error;
      if (!isRetryableError(error) || attempt === env.GROK_RETRY_COUNT) {
        break;
      }
      const backoffMs = 300 * 2 ** attempt;
      await sleep(backoffMs);
    }
  }

  throw lastError || new Error("GROK_CALL_FAILED");
}

export async function callGrokModelJson({
  model,
  systemPrompt,
  userPrompt,
  schema,
  temperature = 0.2,
  validationMessage = "Invalid Grok JSON response",
}) {
  if (!isXaiClientAvailable() || !canAttemptLiveCall()) {
    throw new Error("LIVE_CALL_UNAVAILABLE");
  }

  try {
    const result = await callModelJson({
      model,
      systemPrompt,
      userPrompt,
      schema,
      temperature,
      validationMessage,
    });
    onLiveCallSuccess();
    return result;
  } catch (error) {
    onLiveCallFailure();
    throw error;
  }
}
