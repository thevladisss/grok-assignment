import { apiRequest } from "./api.service";

export function getLeads(search = "") {
  return apiRequest(`/api/leads?q=${encodeURIComponent(search)}`);
}

export function getLeadActivity(leadId) {
  return apiRequest(`/api/leads/${leadId}/activity`);
}

export function getLeadOutreach(leadId) {
  return apiRequest(`/api/leads/${leadId}/outreach`);
}

export function createLead(leadPayload) {
  return apiRequest("/api/leads", {
    method: "POST",
    body: JSON.stringify(leadPayload),
  });
}

export function runLeadGrokChain(leadId, objective = "qualify_and_outreach") {
  return apiRequest(`/api/leads/${leadId}/grok/chain`, {
    method: "POST",
    body: JSON.stringify({ objective }),
  });
}

export function transitionLeadStage(leadId, transitionPayload) {
  return apiRequest(`/api/leads/${leadId}/transition`, {
    method: "POST",
    body: JSON.stringify(transitionPayload),
  });
}
