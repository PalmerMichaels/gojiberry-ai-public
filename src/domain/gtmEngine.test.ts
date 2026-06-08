import { describe, expect, it } from "vitest";
import { accounts, leads } from "../data/seed";
import { buildCampaignPlan, createRecommendations, qualifyLead, scoreAccountReadiness } from "./gtmEngine";
import { createBlockedOutreachEvent, createMockIntegrationEvents } from "./mockIntegrations";

const accountById = new Map(accounts.map((account) => [account.id, account]));
const leadById = new Map(leads.map((lead) => [lead.id, lead]));

describe("GTM qualification engine", () => {
  it("scores high-intent opted-in leads as priority", () => {
    const lead = leadById.get("lead-mara");
    const account = accountById.get("acct-nova");

    expect(lead).toBeDefined();
    expect(account).toBeDefined();

    const qualified = qualifyLead(lead!, account!);

    expect(qualified.tier).toBe("Priority");
    expect(qualified.totalScore).toBeGreaterThanOrEqual(82);
    expect(qualified.recommendedAction).toContain("human-reviewed");
  });

  it("suppresses do-not-contact leads regardless of intent", () => {
    const lead = leadById.get("lead-oscar");
    const account = accountById.get("acct-summit");

    expect(lead).toBeDefined();
    expect(account).toBeDefined();

    const qualified = qualifyLead(lead!, account!);

    expect(qualified.tier).toBe("Suppressed");
    expect(qualified.totalScore).toBe(0);
  });

  it("ranks accounts using lead quality and synthetic value signals", () => {
    const summit = accountById.get("acct-summit");
    const pixel = accountById.get("acct-pixel");

    expect(summit).toBeDefined();
    expect(pixel).toBeDefined();

    const summitScore = scoreAccountReadiness(
      summit!,
      leads.filter((lead) => lead.accountId === summit!.id)
    );
    const pixelScore = scoreAccountReadiness(
      pixel!,
      leads.filter((lead) => lead.accountId === pixel!.id)
    );

    expect(summitScore).toBeGreaterThan(pixelScore);
  });
});

describe("campaign planning and mocked integrations", () => {
  it("builds a campaign plan that excludes restricted leads", () => {
    const plan = buildCampaignPlan(accounts, leads);

    expect(plan.targetLeadIds).toContain("lead-mara");
    expect(plan.targetLeadIds).not.toContain("lead-oscar");
    expect(plan.mockedIntegrations).toEqual(["Mock CRM", "Mock Email", "Mock Calendar"]);
  });

  it("creates local mock integration events without external providers", () => {
    const plan = buildCampaignPlan(accounts, leads);
    const events = createMockIntegrationEvents(plan, accounts, leads);

    expect(events).toHaveLength(3);
    expect(events.every((event) => event.system.startsWith("Mock"))).toBe(true);
    expect(events[1].details).toContain("Nothing was sent");
  });

  it("surfaces recommendations and blocked outreach audit events", () => {
    const recommendations = createRecommendations(accounts, leads);
    const blockedLead = leadById.get("lead-oscar");

    expect(blockedLead).toBeDefined();
    expect(recommendations.some((recommendation) => recommendation.id === "rec-consent-review")).toBe(true);

    const blockedEvent = createBlockedOutreachEvent(blockedLead!);

    expect(blockedEvent.status).toBe("blocked");
    expect(blockedEvent.details).toContain("do-not-contact");
  });
});
