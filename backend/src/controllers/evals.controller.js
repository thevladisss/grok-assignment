import {
  getEvalRun,
  getLatestEvalReport,
  listEvalRuns,
  runEvaluation,
} from "../services/eval.service.js";
import { HttpError } from "../utils/http-error.js";
import { validate } from "../utils/validate.js";
import { evalRunCreateSchema } from "../validators/eval.schemas.js";

export async function createEvalRunController(req, res) {
  const payload = validate(evalRunCreateSchema, req.body ?? {});
  const data = await runEvaluation(payload.models);
  res.status(201).json({ ok: true, data });
}

export async function listEvalRunsController(_req, res) {
  const data = await listEvalRuns();
  res.json({ ok: true, data });
}

export async function getEvalRunController(req, res) {
  const data = await getEvalRun(req.params.runId);
  if (!data) throw new HttpError(404, "Evaluation run not found");
  res.json({ ok: true, data });
}

export async function getLatestEvalReportController(_req, res) {
  const data = await getLatestEvalReport();
  if (!data) throw new HttpError(404, "No completed evaluation report found");
  res.json({ ok: true, data });
}
