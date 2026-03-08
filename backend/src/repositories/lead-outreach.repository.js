import { LeadOutreach } from "../models/LeadOutreach.js";

export async function findLeadOutreachByLeadId(leadId) {
  return LeadOutreach.findOne({ leadId }).lean();
}

export async function upsertLeadOutreachByLeadId(leadId, payload) {
  return LeadOutreach.findOneAndUpdate(
    { leadId },
    { ...payload, leadId },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).lean();
}

export async function updateLeadOutreachByLeadId(leadId, payload) {
  return LeadOutreach.findOneAndUpdate(
    { leadId },
    payload,
    { new: true },
  ).lean();
}

export async function findLeadOutreaches({ offset, limit }) {
  return LeadOutreach.find({})
    .sort({ updatedAt: -1 })
    .skip(offset)
    .limit(limit)
    .lean();
}

export async function countLeadOutreaches() {
  return LeadOutreach.countDocuments({});
}
