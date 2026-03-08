import mongoose from "mongoose";
import { EVAL_RUN_STATUS } from "../enums/eval.enums.js";

const evalResultSchema = new mongoose.Schema(
  {
    caseId: { type: String, required: true },
    model: { type: String, required: true },
    latencyMs: { type: Number, required: true },
    qualificationCorrect: { type: Boolean, required: true },
    scoreDelta: { type: Number, required: true },
    relevanceScore: { type: Number, required: true },
    failureTags: [{ type: String }],
    output: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false },
);

const evalRunSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: Object.values(EVAL_RUN_STATUS),
      default: EVAL_RUN_STATUS.QUEUED,
    },
    models: [{ type: String, required: true }],
    datasetSize: { type: Number, required: true },
    metrics: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    recommendation: { type: String },
    failureSummary: [{ type: String }],
    results: [evalResultSchema],
    startedAt: Date,
    completedAt: Date,
  },
  { timestamps: true },
);

evalRunSchema.index({ createdAt: -1 });

export const EvalRun = mongoose.model("EvalRun", evalRunSchema);

