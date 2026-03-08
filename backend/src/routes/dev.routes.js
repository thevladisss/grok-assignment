import { Router } from "express";
import { seedLeadsController } from "../controllers/dev.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const devRouter = Router();

devRouter.post(
  "/seed",
  asyncHandler(seedLeadsController),
);

