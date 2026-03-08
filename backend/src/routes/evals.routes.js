import { Router } from "express";
import {
  createEvalRunController,
  getEvalRunController,
  getLatestEvalReportController,
  listEvalRunsController,
} from "../controllers/evals.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const evalsRouter = Router();

evalsRouter.post(
  "/runs",
  asyncHandler(createEvalRunController),
);

evalsRouter.get(
  "/runs",
  asyncHandler(listEvalRunsController),
);

evalsRouter.get(
  "/runs/:runId",
  asyncHandler(getEvalRunController),
);

evalsRouter.get(
  "/reports/latest",
  asyncHandler(getLatestEvalReportController),
);

