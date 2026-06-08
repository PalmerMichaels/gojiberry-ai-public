import type { Account, IntegrationEvent, Lead } from "../types";

export const accounts: Account[] = [
  {
    id: "acct-nova",
    name: "NovaForge Systems",
    industry: "Industrial software",
    segment: "Enterprise",
    region: "North America",
    stage: "Qualified",
    owner: "Rin Cho",
    arrPotential: 420000,
    lastTouchDays: 12,
    signals: ["pricing-page revisit", "new RevOps hire", "competitor renewal window"],
    riskFactors: ["security questionnaire pending"]
  },
  {
    id: "acct-aurora",
    name: "Aurora Lane Health",
    industry: "Employee benefits",
    segment: "Mid-Market",
    region: "EMEA",
    stage: "Engaged",
    owner: "Sam Rivera",
    arrPotential: 180000,
    lastTouchDays: 34,
    signals: ["webinar attended", "hiring SDR managers"],
    riskFactors: ["budget cycle unclear"]
  },
  {
    id: "acct-pixel",
    name: "PixelHarbor Studio",
    industry: "Design services",
    segment: "Commercial",
    region: "North America",
    stage: "Research",
    owner: "Mika Patel",
    arrPotential: 76000,
    lastTouchDays: 6,
    signals: ["downloaded outbound playbook"],
    riskFactors: ["small buying committee", "low historical reply rate"]
  },
  {
    id: "acct-summit",
    name: "SummitGrid Energy",
    industry: "Energy analytics",
    segment: "Enterprise",
    region: "APAC",
    stage: "Pilot",
    owner: "Leah Okafor",
    arrPotential: 610000,
    lastTouchDays: 22,
    signals: ["pilot usage spike", "asked about governance", "shared procurement timeline"],
    riskFactors: ["legal review not started"]
  }
];

export const leads: Lead[] = [
  {
    id: "lead-mara",
    accountId: "acct-nova",
    name: "Mara Finch",
    title: "VP Revenue Operations",
    persona: "Revenue",
    seniority: "VP",
    intentScore: 91,
    fitScore: 87,
    engagementScore: 78,
    consentStatus: "opted-in",
    notes: "Asked for a deterministic weekly pipeline health brief."
  },
  {
    id: "lead-ellis",
    accountId: "acct-nova",
    name: "Ellis Park",
    title: "Director of Demand Generation",
    persona: "Marketing",
    seniority: "Director",
    intentScore: 74,
    fitScore: 82,
    engagementScore: 52,
    consentStatus: "opted-in",
    notes: "Interested in campaign quality checks before sales handoff."
  },
  {
    id: "lead-iona",
    accountId: "acct-aurora",
    name: "Iona Bell",
    title: "Head of Sales Development",
    persona: "Sales Ops",
    seniority: "Director",
    intentScore: 66,
    fitScore: 73,
    engagementScore: 64,
    consentStatus: "unknown",
    notes: "Mentioned manual lead routing as a bottleneck in a synthetic call note."
  },
  {
    id: "lead-dax",
    accountId: "acct-pixel",
    name: "Dax Moore",
    title: "Founder",
    persona: "Executive",
    seniority: "CXO",
    intentScore: 52,
    fitScore: 58,
    engagementScore: 46,
    consentStatus: "opted-in",
    notes: "Exploring low-volume outbound experiments."
  },
  {
    id: "lead-nalini",
    accountId: "acct-summit",
    name: "Nalini Rao",
    title: "Chief Commercial Officer",
    persona: "Executive",
    seniority: "CXO",
    intentScore: 88,
    fitScore: 92,
    engagementScore: 84,
    consentStatus: "opted-in",
    notes: "Wants a concise executive proof plan tied to pilot value."
  },
  {
    id: "lead-oscar",
    accountId: "acct-summit",
    name: "Oscar Lin",
    title: "Procurement Program Lead",
    persona: "Sales Ops",
    seniority: "Manager",
    intentScore: 61,
    fitScore: 79,
    engagementScore: 38,
    consentStatus: "do-not-contact",
    notes: "Synthetic record is marked do-not-contact and must stay suppressed."
  }
];

export const integrationEvents: IntegrationEvent[] = [
  {
    id: "evt-seed-1",
    system: "Mock CRM",
    action: "Account research snapshot",
    status: "completed",
    timestamp: "2026-02-03T09:10:00.000Z",
    details: "Stored synthetic account summaries and next-best-action fields locally."
  },
  {
    id: "evt-seed-2",
    system: "Mock Email",
    action: "Campaign sequence draft",
    status: "drafted",
    timestamp: "2026-02-03T09:14:00.000Z",
    details: "Prepared sample copy blocks without sending messages or calling an email API."
  },
  {
    id: "evt-seed-3",
    system: "Mock Calendar",
    action: "Meeting hold simulation",
    status: "queued",
    timestamp: "2026-02-03T09:18:00.000Z",
    details: "Queued local reminder objects only; no calendar provider was contacted."
  }
];
