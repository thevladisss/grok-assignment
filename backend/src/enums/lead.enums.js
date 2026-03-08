export const ENTERPRISE_SIGNAL_TITLES = ["director", "vp", "head", "chief"];

export const QUALIFICATION_STATUS = {
  QUALIFIED: "qualified",
  NOT_QUALIFIED: "not_qualified",
  UNKNOWN: "unknown",
};

export const SCORE_LABEL = {
  DISQUALIFIED: "disqualified",
  MQL: "mql",
  SQL: "sql",
};

export const GROK_CHAIN_OBJECTIVE = {
  QUALIFY_AND_OUTREACH: "qualify_and_outreach",
  QUALIFICATION_ONLY: "qualification_only",
  OUTREACH_ONLY: "outreach_only",
};

export const OUTREACH_TONE = {
  PROFESSIONAL: "professional",
  FRIENDLY: "friendly",
  DIRECT: "direct",
};

export const LEAD_ACTIVITY_ACTOR = {
  SYSTEM: "system",
  USER: "user",
  GROK: "grok",
};

export const LEAD_ACTIVITY_TYPE = {
  LEAD_CREATED: "lead_created",
  LEAD_UPDATED: "lead_updated",
  STAGE_TRANSITIONED: "stage_transitioned",
  GROK_QUALIFIED: "grok_qualified",
  GROK_SCORED: "grok_scored",
  GROK_MESSAGE_GENERATED: "grok_message_generated",
  OUTREACH_UPDATED: "outreach_updated",
  EVALUATION_RUN: "evaluation_run",
};
