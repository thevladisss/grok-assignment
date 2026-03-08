import { z } from "zod";
import {
  GROK_CHAIN_OBJECTIVE,
  OUTREACH_TONE,
  QUALIFICATION_STATUS,
} from "../enums/lead.enums.js";

export const grokChainRequestSchema = z.object({
  objective: z
    .enum([
      GROK_CHAIN_OBJECTIVE.QUALIFY_AND_OUTREACH,
      GROK_CHAIN_OBJECTIVE.QUALIFICATION_ONLY,
      GROK_CHAIN_OBJECTIVE.OUTREACH_ONLY,
    ])
    .default(GROK_CHAIN_OBJECTIVE.QUALIFY_AND_OUTREACH)
    .optional(),
});

export const qualificationResponseSchema = z.object({
  status: z.enum([
    QUALIFICATION_STATUS.QUALIFIED,
    QUALIFICATION_STATUS.NOT_QUALIFIED,
  ]),
  reason: z.string().min(5),
});

export const scoreResponseSchema = z.object({
  score: z.number().min(0).max(100),
  rationale: z.string().min(5),
});

export const outreachResponseSchema = z.object({
  subject: z.string().min(3),
  body: z.string().min(10),
  tone: z.enum([
    OUTREACH_TONE.PROFESSIONAL,
    OUTREACH_TONE.FRIENDLY,
    OUTREACH_TONE.DIRECT,
  ]),
});

