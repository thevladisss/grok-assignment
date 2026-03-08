import mongoose from "mongoose";
import { LEAD_ACTIVITY_ACTOR, LEAD_ACTIVITY_TYPE } from "../enums/lead.enums.js";

const leadActivitySchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: Object.values(LEAD_ACTIVITY_TYPE),
      required: true,
    },
    actor: {
      type: String,
      enum: Object.values(LEAD_ACTIVITY_ACTOR),
      default: LEAD_ACTIVITY_ACTOR.SYSTEM,
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true },
);

leadActivitySchema.index({ leadId: 1, createdAt: -1 });

export const LeadActivity = mongoose.model("LeadActivity", leadActivitySchema);

