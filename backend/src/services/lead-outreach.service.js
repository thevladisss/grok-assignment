import {
  findActiveLeadById,
  findActiveLeadByIdLean,
} from "../repositories/lead.repository.js";
import {
  countLeadOutreaches,
  findLeadOutreachByLeadId,
  findLeadOutreaches,
  updateLeadOutreachByLeadId,
} from "../repositories/lead-outreach.repository.js";
import {
  LEAD_ACTIVITY_ACTOR,
  LEAD_ACTIVITY_TYPE,
} from "../enums/lead.enums.js";
import { HttpError } from "../utils/http-error.js";
import { logLeadActivity } from "./lead-activity.service.js";

export async function getLeadOutreach(leadId) {
  const lead = await findActiveLeadByIdLean(leadId);
  if (!lead) throw new HttpError(404, "Lead not found");

  const outreach =
    (await findLeadOutreachByLeadId(leadId)) ??
    (lead.outreach
      ? {
          leadId: lead._id,
          subject: lead.outreach.subject,
          body: lead.outreach.body,
          tone: lead.outreach.tone,
          model: lead.outreach.model,
          generatedAt: lead.outreach.generatedAt,
        }
      : null);

  if (!outreach) return [];

  return outreach;
}

export async function listLeadOutreaches(query) {
  const [items, total] = await Promise.all([
    findLeadOutreaches({ offset: query.offset, limit: query.limit }),
    countLeadOutreaches(),
  ]);

  return { items, total, limit: query.limit, offset: query.offset };
}

export async function updateLeadOutreach(leadId, payload) {
  const lead = await findActiveLeadById(leadId);
  if (!lead) throw new HttpError(404, "Lead not found");

  const existingOutreach = await findLeadOutreachByLeadId(leadId);
  if (!existingOutreach) {
    throw new HttpError(404, "Outreach not generated for this lead");
  }

  const updatedGeneratedAt = new Date();
  const patch = {
    ...payload,
    generatedAt: updatedGeneratedAt,
  };

  const outreach = await updateLeadOutreachByLeadId(leadId, patch);

  lead.outreach = {
    ...lead.outreach,
    ...payload,
    generatedAt: updatedGeneratedAt,
  };
  await lead.save();

  await logLeadActivity({
    leadId,
    type: LEAD_ACTIVITY_TYPE.OUTREACH_UPDATED,
    actor: LEAD_ACTIVITY_ACTOR.USER,
    payload: {
      updates: payload,
      generatedAt: updatedGeneratedAt,
    },
  });

  return outreach;
}
