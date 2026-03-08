import { Router } from "express";
import {
  getLeadOutreachController,
  listLeadOutreachesController,
  updateLeadOutreachController,
} from "../controllers/lead-outreach.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const leadOutreachRouter = Router();

leadOutreachRouter.get(
  "/outreach",
  asyncHandler(listLeadOutreachesController),
);

leadOutreachRouter.get(
  "/:leadId/outreach",
  asyncHandler(getLeadOutreachController),
);

leadOutreachRouter.patch(
  "/:leadId/outreach",
  asyncHandler(updateLeadOutreachController),
);
