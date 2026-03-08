import { z } from "zod";
import { env } from "../config/env.js";

export const leadCreateSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  company: z.string().min(1),
  title: z.string().optional(),
  industry: z.string().optional(),
  companySize: z.number().int().positive().optional(),
  website: z.string().url().optional(),
  country: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const leadUpdateSchema = leadCreateSchema.partial();

export const leadListQuerySchema = z.object({
  q: z.string().optional(),
  stage: z.string().optional(),
  minScore: z.coerce.number().min(0).max(100).optional(),
  maxScore: z.coerce.number().min(0).max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const transitionSchema = z.object({
  stage: z.enum(env.PIPELINE_STAGES),
  reason: z.string().min(1).max(500),
});

