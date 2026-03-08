import {
  getLeadOutreach,
  listLeadOutreaches,
  updateLeadOutreach,
} from "../services/lead-outreach.service.js";
import { validate } from "../utils/validate.js";
import {
  leadOutreachListQuerySchema,
  leadOutreachUpdateSchema,
} from "../validators/lead-outreach.schemas.js";

export async function listLeadOutreachesController(req, res) {
  const query = validate(leadOutreachListQuerySchema, req.query);
  const data = await listLeadOutreaches(query);
  res.json({ ok: true, data });
}

export async function getLeadOutreachController(req, res) {
  const data = await getLeadOutreach(req.params.leadId);
  res.json({ ok: true, data });
}

export async function updateLeadOutreachController(req, res) {
  const payload = validate(leadOutreachUpdateSchema, req.body);
  const data = await updateLeadOutreach(req.params.leadId, payload);
  res.json({ ok: true, data });
}
