import { LeadActivity } from "../models/LeadActivity.js";

export async function createLeadActivity(payload) {
  return LeadActivity.create(payload);
}

export async function findLeadActivitiesByLeadId(leadId) {
  return LeadActivity.find({ leadId }).sort({ createdAt: -1 }).lean();
}
