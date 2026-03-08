import { EvalRun } from "../models/EvalRun.js";
import { EVAL_RUN_STATUS } from "../enums/eval.enums.js";

export async function createEvalRun(payload) {
  return EvalRun.create(payload);
}

export async function listRecentEvalRuns(limit = 20) {
  return EvalRun.find().sort({ createdAt: -1 }).limit(limit).lean();
}

export async function findEvalRunById(runId) {
  return EvalRun.findById(runId).lean();
}

export async function findLatestCompletedEvalReport() {
  return EvalRun.findOne({ status: EVAL_RUN_STATUS.COMPLETED })
    .sort({ createdAt: -1 })
    .select({ metrics: 1, recommendation: 1, failureSummary: 1, models: 1, createdAt: 1 })
    .lean();
}
