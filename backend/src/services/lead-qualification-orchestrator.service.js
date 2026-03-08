import { env } from "../config/env.js";
import { findActiveLeadById } from "../repositories/lead.repository.js";
import { HttpError } from "../utils/http-error.js";
import { logger } from "../utils/logger.js";
import { validate } from "../utils/validate.js";
import {
  grokChainRequestSchema,
  outreachResponseSchema,
  qualificationResponseSchema,
  scoreResponseSchema,
} from "../validators/grok.schemas.js";
import {
  ENTERPRISE_SIGNAL_TITLES,
  LEAD_ACTIVITY_ACTOR,
  LEAD_ACTIVITY_TYPE,
  OUTREACH_TONE,
  QUALIFICATION_STATUS,
} from "../enums/lead.enums.js";
import { FALLBACK_QUALIFICATION_REASON } from "../constants/lead.constants.js";
import { upsertLeadOutreachByLeadId } from "../repositories/lead-outreach.repository.js";
import { buildScoreLabel } from "./lead.service.js";
import { logLeadActivity } from "./lead-activity.service.js";
import { callGrokModelJson } from "./grok.service.js";

function buildFallbackChain(lead) {
  const hasEnterpriseSignals = ENTERPRISE_SIGNAL_TITLES.some((key) =>
    (lead.title || "").toLowerCase().includes(key),
  );
  const scoreValue = hasEnterpriseSignals ? 78 : 52;
  const qualificationStatus =
    scoreValue >= env.SCORE_MQL_THRESHOLD
      ? QUALIFICATION_STATUS.QUALIFIED
      : QUALIFICATION_STATUS.NOT_QUALIFIED;
  const scoreLabel = buildScoreLabel(scoreValue);

  return {
    qualification: {
      status: qualificationStatus,
      reason: FALLBACK_QUALIFICATION_REASON[qualificationStatus],
    },
    score: {
      score: scoreValue,
      rationale: "Fallback scoring based on role seniority heuristics.",
    },
    outreach: {
      subject: `Quick idea for ${lead.company}`,
      body: `Hi ${lead.firstName}, noticed your work as ${lead.title || "a leader"} at ${lead.company}. We help teams like yours qualify inbound and outbound opportunities faster using Grok-powered SDR workflows. Open to a short 15-minute chat this week?`,
      tone: OUTREACH_TONE.PROFESSIONAL,
    },
    meta: {
      model: "fallback-engine",
      scoreLabel,
      tokens: 0,
      promptTokens: 0,
      completionTokens: 0,
      estimatedCostUsd: 0,
      fallbackUsed: true,
      retries: 0,
      latencyMs: 0,
    },
  };
}

export async function runLeadGrokChain(leadId, payload) {
  const _input = validate(grokChainRequestSchema, payload ?? {});
  const lead = await findActiveLeadById(leadId);
  if (!lead) throw new HttpError(404, "Lead not found");

  let qualificationResult;
  let scoreResult;
  let outreachResult;

  try {
    const qualification = await callGrokModelJson({
      model: env.GROK_MODEL_PRIMARY,
      systemPrompt:
        "You are an SDR qualification assistant. Return strict JSON only.",
      userPrompt: `Lead profile:
Name: ${lead.firstName} ${lead.lastName}
Company: ${lead.company}
Role: ${lead.title || "Unknown"}
Industry: ${lead.industry || "Unknown"}
Task: Decide if this lead is qualified.
Response JSON:
{"status":"qualified|not_qualified","reason":"short reason"}`,
      schema: qualificationResponseSchema,
    });

    const score = await callGrokModelJson({
      model: env.GROK_MODEL_PRIMARY,
      systemPrompt:
        "You are an SDR scoring assistant. Return strict JSON only.",
      userPrompt: `Lead profile:
${lead.firstName} ${lead.lastName} at ${lead.company}, title: ${lead.title || "Unknown"}, industry: ${lead.industry || "Unknown"}.
Qualification result: ${qualification.data.status}. Reason: ${qualification.data.reason}
Give score 0-100 and rationale.
Response JSON:
{"score":0,"rationale":"short reason"}`,
      schema: scoreResponseSchema,
    });

    const outreach = await callGrokModelJson({
      model: env.GROK_MODEL_SECONDARY,
      systemPrompt:
        "You are an SDR outreach assistant. Return strict JSON only and avoid placeholders.",
      userPrompt: `Generate first-touch personalized outreach.
Lead: ${lead.firstName} ${lead.lastName}, ${lead.title || "leader"} at ${lead.company}.
Qualification: ${qualification.data.status}
Score: ${score.data.score}
Response JSON:
{"subject":"...","body":"...","tone":"${OUTREACH_TONE.PROFESSIONAL}|${OUTREACH_TONE.FRIENDLY}|${OUTREACH_TONE.DIRECT}"}`,
      schema: outreachResponseSchema,
    });

    qualificationResult = qualification;
    scoreResult = score;
    outreachResult = outreach;
  } catch (error) {
    logger.warn({ err: error, leadId }, "Using fallback Grok chain");
    if (!env.ENABLE_MOCK_FALLBACK) {
      throw new HttpError(502, "Grok call failed and fallback is disabled");
    }

    const fallback = buildFallbackChain(lead);
    qualificationResult = {
      data: fallback.qualification,
      meta: fallback.meta,
    };
    scoreResult = {
      data: fallback.score,
      meta: fallback.meta,
    };
    outreachResult = {
      data: fallback.outreach,
      meta: fallback.meta,
    };
  }

  const scoreLabel = buildScoreLabel(scoreResult.data.score);

  const totalTokens =
    qualificationResult.meta.tokens +
    scoreResult.meta.tokens +
    outreachResult.meta.tokens;
  const totalCost =
    qualificationResult.meta.estimatedCostUsd +
    scoreResult.meta.estimatedCostUsd +
    outreachResult.meta.estimatedCostUsd;
  const fallbackUsed =
    qualificationResult.meta.fallbackUsed ||
    scoreResult.meta.fallbackUsed ||
    outreachResult.meta.fallbackUsed;

  lead.qualification = {
    status: qualificationResult.data.status,
    reason: qualificationResult.data.reason,
    model: qualificationResult.meta.model,
    evaluatedAt: new Date(),
  };

  lead.score = {
    value: scoreResult.data.score,
    label: scoreLabel,
    rationale: scoreResult.data.rationale,
    model: scoreResult.meta.model,
    tokens: scoreResult.meta.tokens,
    estimatedCostUsd: scoreResult.meta.estimatedCostUsd,
    evaluatedAt: new Date(),
  };

  const outreachGeneratedAt = new Date();

  lead.outreach = {
    subject: outreachResult.data.subject,
    body: outreachResult.data.body,
    tone: outreachResult.data.tone,
    model: outreachResult.meta.model,
    generatedAt: outreachGeneratedAt,
  };

  lead.lastChainRunAt = new Date();

  await lead.save();

  await Promise.all([
    upsertLeadOutreachByLeadId(lead._id, {
      subject: outreachResult.data.subject,
      body: outreachResult.data.body,
      tone: outreachResult.data.tone,
      model: outreachResult.meta.model,
      generatedAt: outreachGeneratedAt,
    }),
    logLeadActivity({
      leadId: lead._id,
      type: LEAD_ACTIVITY_TYPE.GROK_QUALIFIED,
      actor: fallbackUsed ? LEAD_ACTIVITY_ACTOR.SYSTEM : LEAD_ACTIVITY_ACTOR.GROK,
      payload: qualificationResult.data,
    }),
    logLeadActivity({
      leadId: lead._id,
      type: LEAD_ACTIVITY_TYPE.GROK_SCORED,
      actor: fallbackUsed ? LEAD_ACTIVITY_ACTOR.SYSTEM : LEAD_ACTIVITY_ACTOR.GROK,
      payload: { ...scoreResult.data, scoreLabel },
    }),
    logLeadActivity({
      leadId: lead._id,
      type: LEAD_ACTIVITY_TYPE.GROK_MESSAGE_GENERATED,
      actor: fallbackUsed ? LEAD_ACTIVITY_ACTOR.SYSTEM : LEAD_ACTIVITY_ACTOR.GROK,
      payload: outreachResult.data,
    }),
  ]);

  return {
    lead: lead.toObject(),
    chain: {
      qualification: qualificationResult.data,
      score: { ...scoreResult.data, label: scoreLabel },
      outreach: outreachResult.data,
      meta: {
        steps: {
          qualification: {
            model: qualificationResult.meta.model,
            retries: qualificationResult.meta.retries,
            latencyMs: qualificationResult.meta.latencyMs,
            tokens: qualificationResult.meta.tokens,
            promptTokens: qualificationResult.meta.promptTokens ?? 0,
            completionTokens: qualificationResult.meta.completionTokens ?? 0,
            estimatedCostUsd: qualificationResult.meta.estimatedCostUsd,
            fallbackUsed: qualificationResult.meta.fallbackUsed,
          },
          score: {
            model: scoreResult.meta.model,
            retries: scoreResult.meta.retries,
            latencyMs: scoreResult.meta.latencyMs,
            tokens: scoreResult.meta.tokens,
            promptTokens: scoreResult.meta.promptTokens ?? 0,
            completionTokens: scoreResult.meta.completionTokens ?? 0,
            estimatedCostUsd: scoreResult.meta.estimatedCostUsd,
            fallbackUsed: scoreResult.meta.fallbackUsed,
          },
          outreach: {
            model: outreachResult.meta.model,
            retries: outreachResult.meta.retries,
            latencyMs: outreachResult.meta.latencyMs,
            tokens: outreachResult.meta.tokens,
            promptTokens: outreachResult.meta.promptTokens ?? 0,
            completionTokens: outreachResult.meta.completionTokens ?? 0,
            estimatedCostUsd: outreachResult.meta.estimatedCostUsd,
            fallbackUsed: outreachResult.meta.fallbackUsed,
          },
        },
        models: {
          qualification: qualificationResult.meta.model,
          score: scoreResult.meta.model,
          outreach: outreachResult.meta.model,
        },
        retries: {
          qualification: qualificationResult.meta.retries,
          score: scoreResult.meta.retries,
          outreach: outreachResult.meta.retries,
        },
        latenciesMs: {
          qualification: qualificationResult.meta.latencyMs,
          score: scoreResult.meta.latencyMs,
          outreach: outreachResult.meta.latencyMs,
        },
        totalTokens,
        estimatedCostUsd: Number(totalCost.toFixed(6)),
        fallbackUsed,
      },
    },
  };
}
