import { env } from "../config/env.js";
import {
  countLeads,
  createLeadRecord,
  findActiveLeadById,
  findActiveLeadByIdLean,
  findLeadByEmail,
  findLeads,
  softDeleteActiveLeadByIdLean,
  updateActiveLeadByIdLean,
} from "../repositories/lead.repository.js";
import { HttpError } from "../utils/http-error.js";
import { LEAD_ACTIVITY_TYPE, SCORE_LABEL } from "../enums/lead.enums.js";
import {
  logLeadActivity,
  listLeadActivities,
} from "./lead-activity.service.js";

export function buildScoreLabel(scoreValue) {
  if (scoreValue >= env.SCORE_SQL_THRESHOLD) return SCORE_LABEL.SQL;
  if (scoreValue >= env.SCORE_MQL_THRESHOLD) return SCORE_LABEL.MQL;
  return SCORE_LABEL.DISQUALIFIED;
}

export async function createLead(payload) {
  const existing = await findLeadByEmail(payload.email.toLowerCase());
  if (existing && !existing.isDeleted) {
    throw new HttpError(409, "Lead with this email already exists");
  }

  const lead = await createLeadRecord(payload);

  await logLeadActivity({
    leadId: lead._id,
    type: LEAD_ACTIVITY_TYPE.LEAD_CREATED,
    payload: { stage: lead.stage },
  });

  return lead.toObject();
}

export async function listLeads(query) {
  const filters = { isDeleted: false };

  if (query.q) {
    const escapedQuery = query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").trim();
    if (escapedQuery) {
      const startsWithMatch = { $regex: `^${escapedQuery}`, $options: "i" };
      filters.$or = [
        { firstName: startsWithMatch },
        { lastName: startsWithMatch },
        { email: startsWithMatch },
        { company: startsWithMatch },
      ];
    }
  }
  if (query.stage) {
    filters.stage = query.stage;
  }
  if (query.minScore !== undefined || query.maxScore !== undefined) {
    filters["score.value"] = {};
    if (query.minScore !== undefined)
      filters["score.value"].$gte = query.minScore;
    if (query.maxScore !== undefined)
      filters["score.value"].$lte = query.maxScore;
  }

  const [items, total] = await Promise.all([
    findLeads(filters, { offset: query.offset, limit: query.limit }),
    countLeads(filters),
  ]);

  return { items, total, limit: query.limit, offset: query.offset };
}

export async function getLeadById(leadId) {
  const lead = await findActiveLeadByIdLean(leadId);
  if (!lead) throw new HttpError(404, "Lead not found");
  return lead;
}

export async function updateLead(leadId, payload) {
  const lead = await updateActiveLeadByIdLean(leadId, payload);

  if (!lead) throw new HttpError(404, "Lead not found");

  await logLeadActivity({
    leadId,
    type: LEAD_ACTIVITY_TYPE.LEAD_UPDATED,
    payload,
  });

  return lead;
}

export async function softDeleteLead(leadId) {
  const lead = await softDeleteActiveLeadByIdLean(leadId);

  if (!lead) throw new HttpError(404, "Lead not found");

  await logLeadActivity({
    leadId,
    type: LEAD_ACTIVITY_TYPE.LEAD_UPDATED,
    payload: { isDeleted: true },
  });
}

export async function transitionLeadStage(leadId, { stage, reason }) {
  const lead = await findActiveLeadById(leadId);
  if (!lead) throw new HttpError(404, "Lead not found");

  const fromStage = lead.stage;
  lead.stage = stage;
  await lead.save();

  await logLeadActivity({
    leadId: lead._id,
    type: LEAD_ACTIVITY_TYPE.STAGE_TRANSITIONED,
    payload: { fromStage, toStage: stage, reason },
  });

  return lead.toObject();
}

export async function getLeadActivity(leadId) {
  await getLeadById(leadId);
  return listLeadActivities(leadId);
}
