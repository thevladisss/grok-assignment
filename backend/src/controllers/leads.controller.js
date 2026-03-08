import {
  createLead,
  getLeadById,
  getLeadActivity,
  listLeads,
  softDeleteLead,
  transitionLeadStage,
  updateLead,
} from "../services/lead.service.js";
import { runLeadGrokChain } from "../services/lead-qualification-orchestrator.service.js";
import { validate } from "../utils/validate.js";
import {
  leadCreateSchema,
  leadListQuerySchema,
  transitionSchema,
  leadUpdateSchema,
} from "../validators/lead.schemas.js";

export async function createLeadController(req, res) {
  const payload = validate(leadCreateSchema, req.body);
  const lead = await createLead(payload);
  res.status(201).json({ ok: true, data: lead });
}

export async function listLeadsController(req, res) {
  const query = validate(leadListQuerySchema, req.query);
  const data = await listLeads(query);
  res.json({ ok: true, data });
}

export async function getLeadByIdController(req, res) {
  const data = await getLeadById(req.params.leadId);
  res.json({ ok: true, data });
}

export async function updateLeadController(req, res) {
  const payload = validate(leadUpdateSchema, req.body);
  const data = await updateLead(req.params.leadId, payload);
  res.json({ ok: true, data });
}

export async function deleteLeadController(req, res) {
  await softDeleteLead(req.params.leadId);
  res.status(204).send();
}

export async function transitionLeadController(req, res) {
  const payload = validate(transitionSchema, req.body);
  const data = await transitionLeadStage(req.params.leadId, payload);
  res.json({ ok: true, data });
}

export async function getLeadActivityController(req, res) {
  const data = await getLeadActivity(req.params.leadId);
  res.json({ ok: true, data });
}

export async function runLeadQualifyScoreOutreachChainController(req, res) {
  const data = await runLeadGrokChain(req.params.leadId, req.body);
  res.json({ ok: true, data });
}
