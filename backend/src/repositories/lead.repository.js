import { Lead } from "../models/Lead.js";

export async function findLeadByEmail(email) {
  return Lead.findOne({ email }).lean();
}

export async function createLeadRecord(payload) {
  return Lead.create(payload);
}

export async function findLeads(filters, { offset, limit }) {
  return Lead.find(filters)
    .sort({ updatedAt: -1 })
    .skip(offset)
    .limit(limit)
    .lean();
}

export async function countLeads(filters) {
  return Lead.countDocuments(filters);
}

export async function findActiveLeadByIdLean(leadId) {
  return Lead.findOne({ _id: leadId, isDeleted: false }).lean();
}

export async function updateActiveLeadByIdLean(leadId, payload) {
  return Lead.findOneAndUpdate(
    { _id: leadId, isDeleted: false },
    payload,
    { new: true },
  ).lean();
}

export async function softDeleteActiveLeadByIdLean(leadId) {
  return Lead.findOneAndUpdate(
    { _id: leadId, isDeleted: false },
    { isDeleted: true },
    { new: true },
  ).lean();
}

export async function findActiveLeadById(leadId) {
  return Lead.findOne({ _id: leadId, isDeleted: false });
}
