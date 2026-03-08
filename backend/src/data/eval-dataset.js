import { QUALIFICATION_STATUS } from "../enums/lead.enums.js";

export const evaluationDataset = [
  {
    caseId: "case-001",
    lead: { firstName: "Sam", lastName: "Lee", company: "FinPilot", title: "VP Sales", industry: "Fintech" },
    expectedQualification: QUALIFICATION_STATUS.QUALIFIED,
    expectedScore: 84,
  },
  {
    caseId: "case-002",
    lead: { firstName: "Nina", lastName: "Hart", company: "Buildio", title: "Founder", industry: "Construction Tech" },
    expectedQualification: QUALIFICATION_STATUS.QUALIFIED,
    expectedScore: 76,
  },
  {
    caseId: "case-003",
    lead: { firstName: "Chris", lastName: "Mora", company: "PixelNook", title: "Office Manager", industry: "Retail" },
    expectedQualification: QUALIFICATION_STATUS.NOT_QUALIFIED,
    expectedScore: 38,
  },
  {
    caseId: "case-004",
    lead: { firstName: "Lina", lastName: "Ortega", company: "CareFlow", title: "Director of Growth", industry: "Healthtech" },
    expectedQualification: QUALIFICATION_STATUS.QUALIFIED,
    expectedScore: 81,
  },
  {
    caseId: "case-005",
    lead: { firstName: "Maks", lastName: "Ivanov", company: "ByteForge", title: "Engineering Manager", industry: "SaaS" },
    expectedQualification: QUALIFICATION_STATUS.QUALIFIED,
    expectedScore: 64,
  },
  {
    caseId: "case-006",
    lead: { firstName: "Ava", lastName: "Ng", company: "TinyShop", title: "Marketing Coordinator", industry: "Ecommerce" },
    expectedQualification: QUALIFICATION_STATUS.NOT_QUALIFIED,
    expectedScore: 34,
  },
  {
    caseId: "case-007",
    lead: { firstName: "Jordan", lastName: "Smith", company: "LedgerLine", title: "CRO", industry: "Accounting" },
    expectedQualification: QUALIFICATION_STATUS.QUALIFIED,
    expectedScore: 90,
  },
  {
    caseId: "case-008",
    lead: { firstName: "Maya", lastName: "Chen", company: "OpsOrbit", title: "Head of RevOps", industry: "SaaS" },
    expectedQualification: QUALIFICATION_STATUS.QUALIFIED,
    expectedScore: 86,
  },
  {
    caseId: "case-009",
    lead: { firstName: "Ethan", lastName: "Ray", company: "QuickGym", title: "Owner", industry: "Fitness" },
    expectedQualification: QUALIFICATION_STATUS.NOT_QUALIFIED,
    expectedScore: 42,
  },
  {
    caseId: "case-010",
    lead: { firstName: "Sofia", lastName: "Khan", company: "NimbusPay", title: "Chief Revenue Officer", industry: "Payments" },
    expectedQualification: QUALIFICATION_STATUS.QUALIFIED,
    expectedScore: 92,
  },
];

