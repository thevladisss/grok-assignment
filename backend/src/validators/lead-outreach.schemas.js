import { z } from "zod";
import { OUTREACH_TONE } from "../enums/lead.enums.js";

export const leadOutreachListQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const leadOutreachUpdateSchema = z
  .object({
    subject: z.string().min(1).optional(),
    body: z.string().min(1).optional(),
    tone: z.enum(Object.values(OUTREACH_TONE)).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one outreach field must be provided",
  });
