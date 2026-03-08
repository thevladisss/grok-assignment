import { z } from "zod";
import { env } from "../config/env.js";

export const evalRunCreateSchema = z.object({
  models: z.array(z.string()).min(1).default([
    env.GROK_MODEL_BASELINE,
    env.GROK_MODEL_PRIMARY,
    env.GROK_MODEL_SECONDARY,
  ]),
});

