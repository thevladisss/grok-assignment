import { Router } from "express";
import {
  createLeadController,
  deleteLeadController,
  getLeadByIdController,
  getLeadActivityController,
  listLeadsController,
  runLeadQualifyScoreOutreachChainController,
  transitionLeadController,
  updateLeadController,
} from "../controllers/leads.controller.js";
import {
  getLeadOutreachController,
  listLeadOutreachesController,
  updateLeadOutreachController,
} from "../controllers/lead-outreach.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const leadsRouter = Router();

leadsRouter.post("/", asyncHandler(createLeadController));

leadsRouter.get("/", asyncHandler(listLeadsController));

leadsRouter.get("/outreach", asyncHandler(listLeadOutreachesController));

leadsRouter.get("/:leadId/outreach", asyncHandler(getLeadOutreachController));

leadsRouter.patch(
  "/:leadId/outreach",
  asyncHandler(updateLeadOutreachController),
);

leadsRouter.get("/:leadId", asyncHandler(getLeadByIdController));

leadsRouter.patch("/:leadId", asyncHandler(updateLeadController));

leadsRouter.delete("/:leadId", asyncHandler(deleteLeadController));

leadsRouter.post("/:leadId/transition", asyncHandler(transitionLeadController));

leadsRouter.get("/:leadId/activity", asyncHandler(getLeadActivityController));

leadsRouter.post(
  "/:leadId/grok/chain",
  asyncHandler(runLeadQualifyScoreOutreachChainController),
);
