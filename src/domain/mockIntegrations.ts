import type { Account, CampaignPlan, IntegrationEvent, Lead } from "../types";

function eventId(prefix: string, index: number): string {
  return `${prefix}-${String(index + 1).padStart(2, "0")}`;
}

export function createMockIntegrationEvents(
  plan: CampaignPlan,
  accounts: Account[],
  leads: Lead[],
  timestamp = "2026-02-03T10:00:00.000Z"
): IntegrationEvent[] {
  const accountNames = accounts
    .filter((account) => plan.targetAccountIds.includes(account.id))
    .map((account) => account.name);
  const leadNames = leads
    .filter((lead) => plan.targetLeadIds.includes(lead.id))
    .map((lead) => lead.name);

  return [
    {
      id: eventId("mock-crm-sync", plan.targetAccountIds.length),
      system: "Mock CRM",
      action: "Update GTM agent fields",
      status: "completed",
      timestamp,
      details: `Locally wrote plan ${plan.id} to ${accountNames.length} synthetic account record(s): ${accountNames.join(", ")}.`
    },
    {
      id: eventId("mock-email-draft", plan.targetLeadIds.length),
      system: "Mock Email",
      action: "Draft human-reviewed sequence",
      status: "drafted",
      timestamp,
      details: `Created local draft placeholders for ${leadNames.length} lead(s): ${leadNames.join(", ")}. Nothing was sent.`
    },
    {
      id: eventId("mock-calendar-hold", plan.touches.length),
      system: "Mock Calendar",
      action: "Queue meeting hold simulation",
      status: "queued",
      timestamp,
      details: "Generated sample calendar hold objects for owner approval only; no provider API was called."
    }
  ];
}

export function createBlockedOutreachEvent(lead: Lead, timestamp = "2026-02-03T10:05:00.000Z"): IntegrationEvent {
  return {
    id: `blocked-${lead.id}`,
    system: "Mock Email",
    action: "Skip restricted record",
    status: "blocked",
    timestamp,
    details: `${lead.name} is marked ${lead.consentStatus}; the local mock excluded this record from outreach.`
  };
}
