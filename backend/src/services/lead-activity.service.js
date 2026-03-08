import {
  createLeadActivity,
  findLeadActivitiesByLeadId,
} from "../repositories/lead-activity.repository.js";
import { LEAD_ACTIVITY_ACTOR } from "../enums/lead.enums.js";

export async function logLeadActivity({
  leadId,
  type,
  actor = LEAD_ACTIVITY_ACTOR.SYSTEM,
  payload = {},
}) {
  return createLeadActivity({
    leadId,
    type,
    actor,
    payload,
  });
}

export async function listLeadActivities(leadId) {
  return findLeadActivitiesByLeadId(leadId);
}

