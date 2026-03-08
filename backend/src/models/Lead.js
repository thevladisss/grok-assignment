import mongoose from "mongoose";
import { env } from "../config/env.js";
import { QUALIFICATION_STATUS, SCORE_LABEL } from "../enums/lead.enums.js";

const scoreSchema = new mongoose.Schema(
  {
    value: { type: Number, min: 0, max: 100 },
    label: { type: String, enum: Object.values(SCORE_LABEL) },
    rationale: { type: String },
    model: { type: String },
    tokens: { type: Number },
    estimatedCostUsd: { type: Number },
    evaluatedAt: { type: Date },
  },
  { _id: false },
);

const outreachSchema = new mongoose.Schema(
  {
    subject: String,
    body: String,
    tone: String,
    model: String,
    generatedAt: Date,
  },
  { _id: false },
);

const leadSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    company: { type: String, required: true },
    title: { type: String },
    industry: { type: String },
    companySize: { type: Number },
    website: { type: String },
    country: { type: String },
    source: { type: String, default: "manual" },
    notes: { type: String },
    tags: [{ type: String }],
    stage: {
      type: String,
      enum: env.PIPELINE_STAGES,
      default: env.PIPELINE_STAGES[0],
    },
    qualification: {
      status: {
        type: String,
        enum: Object.values(QUALIFICATION_STATUS),
        default: QUALIFICATION_STATUS.UNKNOWN,
      },
      reason: String,
      model: String,
      evaluatedAt: Date,
    },
    score: scoreSchema,
    outreach: outreachSchema,
    lastChainRunAt: Date,
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

leadSchema.index({ firstName: "text", lastName: "text", email: "text", company: "text" });
leadSchema.index({ email: 1 }, { unique: true });
leadSchema.index({ stage: 1, isDeleted: 1, createdAt: -1 });

export const Lead = mongoose.model("Lead", leadSchema);

