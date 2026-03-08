import mongoose from "mongoose";
import { OUTREACH_TONE } from "../enums/lead.enums.js";

const leadOutreachSchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      required: true,
      unique: true,
      index: true,
    },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    tone: {
      type: String,
      enum: Object.values(OUTREACH_TONE),
      required: true,
    },
    model: { type: String },
    generatedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

export const LeadOutreach = mongoose.model("LeadOutreach", leadOutreachSchema);
