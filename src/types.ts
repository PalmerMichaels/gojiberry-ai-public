export type AccountStage =
  | "Research"
  | "Engaged"
  | "Qualified"
  | "Pilot"
  | "Expansion";

export type LeadPersona = "Revenue" | "Marketing" | "Sales Ops" | "Executive";

export type ConsentStatus = "opted-in" | "unknown" | "do-not-contact";

export type Priority = "critical" | "high" | "medium" | "low";

export type IntegrationSystem = "Mock CRM" | "Mock Email" | "Mock Calendar";

export interface Account {
  id: string;
  name: string;
  industry: string;
  segment: "Commercial" | "Mid-Market" | "Enterprise";
  region: string;
  stage: AccountStage;
  owner: string;
  arrPotential: number;
  lastTouchDays: number;
  signals: string[];
  riskFactors: string[];
}

export interface Lead {
  id: string;
  accountId: string;
  name: string;
  title: string;
  persona: LeadPersona;
  seniority: "Practitioner" | "Manager" | "Director" | "VP" | "CXO";
  intentScore: number;
  fitScore: number;
  engagementScore: number;
  consentStatus: ConsentStatus;
  notes: string;
}

export interface CampaignTouch {
  day: number;
  channel: "research" | "email" | "calendar" | "sales-task";
  owner: "agent" | "human";
  message: string;
}

export interface CampaignPlan {
  id: string;
  objective: string;
  audienceSummary: string;
  targetAccountIds: string[];
  targetLeadIds: string[];
  touches: CampaignTouch[];
  forecast: {
    audienceSize: number;
    expectedReplies: number;
    expectedMeetings: number;
    syntheticPipeline: number;
  };
  mockedIntegrations: IntegrationSystem[];
}

export interface QualifiedLead extends Lead {
  totalScore: number;
  tier: "Priority" | "Qualified" | "Nurture" | "Suppressed";
  recommendedAction: string;
  scoreBreakdown: string[];
}

export interface Recommendation {
  id: string;
  priority: Priority;
  title: string;
  why: string;
  actions: string[];
  relatedAccountIds: string[];
  relatedLeadIds: string[];
}

export interface IntegrationEvent {
  id: string;
  system: IntegrationSystem;
  action: string;
  status: "drafted" | "queued" | "completed" | "blocked";
  timestamp: string;
  details: string;
}
