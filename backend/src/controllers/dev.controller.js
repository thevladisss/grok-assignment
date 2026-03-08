import {
  createLeadRecord,
  findLeadByEmail,
} from "../repositories/lead.repository.js";
import { LEAD_ACTIVITY_TYPE } from "../enums/lead.enums.js";
import { logLeadActivity } from "../services/lead-activity.service.js";

const seedLeads = [
  {
    firstName: "Olivia",
    lastName: "Bennett",
    email: "olivia.bennett@example.com",
    company: "NorthStar AI",
    title: "VP Revenue",
    industry: "SaaS",
    source: "seed",
  },
  {
    firstName: "Daniel",
    lastName: "King",
    email: "daniel.king@example.com",
    company: "FlowScale",
    title: "Head of Sales Ops",
    industry: "Fintech",
    source: "seed",
  },
  {
    firstName: "Mia",
    lastName: "Park",
    email: "mia.park@example.com",
    company: "MetricLoop",
    title: "Founder",
    industry: "Analytics",
    source: "seed",
  },
];

export async function seedLeadsController(_req, res) {
  let inserted = 0;
  for (const leadPayload of seedLeads) {
    const exists = await findLeadByEmail(leadPayload.email);
    if (exists) continue;
    const lead = await createLeadRecord(leadPayload);
    inserted += 1;
    await logLeadActivity({
      leadId: lead._id,
      type: LEAD_ACTIVITY_TYPE.LEAD_CREATED,
      payload: { stage: lead.stage, source: "seed" },
    });
  }

  res.status(201).json({
    ok: true,
    data: {
      inserted,
      totalCandidates: seedLeads.length,
    },
  });
}
