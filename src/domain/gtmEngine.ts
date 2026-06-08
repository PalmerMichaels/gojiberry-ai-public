import type { Account, CampaignPlan, Lead, QualifiedLead, Recommendation } from "../types";

const stageBonus: Record<Account["stage"], number> = {
  Research: 0,
  Engaged: 4,
  Qualified: 8,
  Pilot: 10,
  Expansion: 12
};

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function recencyBonus(lastTouchDays: number): number {
  if (lastTouchDays <= 7) return 6;
  if (lastTouchDays <= 21) return 3;
  if (lastTouchDays <= 45) return 0;
  return -5;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

export function qualifyLead(lead: Lead, account: Account): QualifiedLead {
  if (lead.consentStatus === "do-not-contact") {
    return {
      ...lead,
      totalScore: 0,
      tier: "Suppressed",
      recommendedAction: "Keep suppressed and route to compliance review before any outreach.",
      scoreBreakdown: ["Consent status blocks outreach in this clean-room demo."]
    };
  }

  const weightedLeadScore =
    lead.intentScore * 0.42 + lead.fitScore * 0.33 + lead.engagementScore * 0.25;
  const signalBonus = Math.min(8, account.signals.length * 2);
  const riskPenalty = Math.min(10, account.riskFactors.length * 3);
  const consentPenalty = lead.consentStatus === "unknown" ? 6 : 0;
  const totalScore = clampScore(
    weightedLeadScore +
      stageBonus[account.stage] +
      recencyBonus(account.lastTouchDays) +
      signalBonus -
      riskPenalty -
      consentPenalty
  );

  const tier = totalScore >= 82 ? "Priority" : totalScore >= 65 ? "Qualified" : "Nurture";
  const recommendedAction =
    tier === "Priority"
      ? "Prepare a human-reviewed executive sequence and create a CRM task."
      : tier === "Qualified"
        ? "Add to the next segment-specific campaign with a manual quality check."
        : "Keep in nurture and wait for stronger intent or fit signals.";

  return {
    ...lead,
    totalScore,
    tier,
    recommendedAction,
    scoreBreakdown: [
      `Lead signal blend: ${Math.round(weightedLeadScore)}`,
      `Account stage bonus: ${stageBonus[account.stage]}`,
      `Recency adjustment: ${recencyBonus(account.lastTouchDays)}`,
      `Signal bonus: ${signalBonus}`,
      `Risk and consent adjustment: -${riskPenalty + consentPenalty}`
    ]
  };
}

export function scoreAccountReadiness(account: Account, accountLeads: Lead[]): number {
  const bestLeadScore = accountLeads.length
    ? Math.max(...accountLeads.map((lead) => qualifyLead(lead, account).totalScore))
    : 0;
  const valueScore = Math.min(20, account.arrPotential / 30000);
  return clampScore(bestLeadScore * 0.72 + valueScore + account.signals.length * 2 - account.riskFactors.length * 2);
}

export function createRecommendations(accounts: Account[], leads: Lead[]): Recommendation[] {
  const accountById = new Map(accounts.map((account) => [account.id, account]));
  const qualifiedLeads = leads
    .map((lead) => {
      const account = accountById.get(lead.accountId);
      return account ? qualifyLead(lead, account) : undefined;
    })
    .filter((lead): lead is QualifiedLead => Boolean(lead))
    .sort((a, b) => b.totalScore - a.totalScore);

  const priorityLeads = qualifiedLeads.filter((lead) => lead.tier === "Priority");
  const staleAccounts = accounts.filter((account) => account.lastTouchDays > 21 && account.stage !== "Research");
  const suppressedLeads = qualifiedLeads.filter((lead) => lead.tier === "Suppressed");
  const enterpriseAccounts = accounts.filter((account) => account.segment === "Enterprise");

  return [
    {
      id: "rec-priority-brief",
      priority: priorityLeads.length ? "critical" : "medium",
      title: "Review priority buying committee moves",
      why: priorityLeads.length
        ? `${priorityLeads.length} synthetic lead(s) are ready for human-reviewed outreach.`
        : "No current lead crosses the priority threshold, so the workspace recommends patient nurture.",
      actions: [
        "Open the lead score breakdown before any sequence is approved.",
        "Draft a CRM task for the account owner instead of sending autonomous outreach."
      ],
      relatedAccountIds: [...new Set(priorityLeads.map((lead) => lead.accountId))],
      relatedLeadIds: priorityLeads.map((lead) => lead.id)
    },
    {
      id: "rec-stale-touch",
      priority: staleAccounts.length ? "high" : "low",
      title: "Refresh stale account context",
      why: staleAccounts.length
        ? `${staleAccounts.length} engaged account(s) have gone more than 21 days without a touch.`
        : "Account owners are already inside the expected follow-up window.",
      actions: [
        "Ask the agent to summarize recent synthetic signals.",
        "Queue a local CRM note for the owner to review."
      ],
      relatedAccountIds: staleAccounts.map((account) => account.id),
      relatedLeadIds: qualifiedLeads
        .filter((lead) => staleAccounts.some((account) => account.id === lead.accountId))
        .map((lead) => lead.id)
    },
    {
      id: "rec-enterprise-proof",
      priority: enterpriseAccounts.length ? "high" : "medium",
      title: "Build an enterprise proof plan",
      why: `${enterpriseAccounts.length} enterprise account(s) need evidence-rich messaging before sales escalation.`,
      actions: [
        "Group accounts by governance, procurement, and revenue operations signals.",
        "Use mocked calendar holds only after a human accepts the plan."
      ],
      relatedAccountIds: enterpriseAccounts.map((account) => account.id),
      relatedLeadIds: qualifiedLeads
        .filter((lead) => enterpriseAccounts.some((account) => account.id === lead.accountId))
        .map((lead) => lead.id)
    },
    {
      id: "rec-consent-review",
      priority: suppressedLeads.length ? "critical" : "low",
      title: "Respect contact restrictions",
      why: suppressedLeads.length
        ? `${suppressedLeads.length} synthetic lead(s) are blocked from outreach by consent status.`
        : "No synthetic leads are currently suppressed.",
      actions: [
        "Exclude blocked records from every campaign plan.",
        "Record why the local mock integration skipped outreach."
      ],
      relatedAccountIds: [...new Set(suppressedLeads.map((lead) => lead.accountId))],
      relatedLeadIds: suppressedLeads.map((lead) => lead.id)
    }
  ];
}

export function buildCampaignPlan(accounts: Account[], leads: Lead[], objective = "Convert high-intent B2B accounts"): CampaignPlan {
  const accountById = new Map(accounts.map((account) => [account.id, account]));
  const qualifiedLeads = leads
    .map((lead) => {
      const account = accountById.get(lead.accountId);
      return account ? qualifyLead(lead, account) : undefined;
    })
    .filter((lead): lead is QualifiedLead => Boolean(lead))
    .filter((lead) => lead.tier !== "Suppressed")
    .sort((a, b) => b.totalScore - a.totalScore);

  const targetAccountIds = [
    ...new Set(
      qualifiedLeads
        .filter((lead) => lead.totalScore >= 60)
        .map((lead) => lead.accountId)
    )
  ];
  const targetLeadIds = qualifiedLeads
    .filter((lead) => lead.totalScore >= 60)
    .map((lead) => lead.id);
  const targetAccounts = accounts.filter((account) => targetAccountIds.includes(account.id));
  const syntheticPipeline = Math.round(
    targetAccounts.reduce((total, account) => total + account.arrPotential, 0) * 0.14
  );

  return {
    id: `plan-${targetLeadIds.length}-${targetAccountIds.length}`,
    objective,
    audienceSummary: `${targetLeadIds.length} synthetic lead(s) across ${targetAccountIds.length} account(s), excluding do-not-contact records.`,
    targetAccountIds,
    targetLeadIds,
    touches: [
      {
        day: 0,
        channel: "research",
        owner: "agent",
        message: "Summarize account signals, risks, and known persona gaps for human review."
      },
      {
        day: 1,
        channel: "email",
        owner: "human",
        message: "Approve a short value hypothesis tailored by segment and persona."
      },
      {
        day: 4,
        channel: "sales-task",
        owner: "agent",
        message: "Create a local CRM follow-up task with the score breakdown attached."
      },
      {
        day: 7,
        channel: "calendar",
        owner: "human",
        message: "Offer a meeting only after the owner accepts the mocked calendar hold."
      }
    ],
    forecast: {
      audienceSize: targetLeadIds.length,
      expectedReplies: Math.max(1, Math.round(targetLeadIds.length * 0.32)),
      expectedMeetings: Math.max(1, Math.round(targetLeadIds.length * 0.16)),
      syntheticPipeline
    },
    mockedIntegrations: ["Mock CRM", "Mock Email", "Mock Calendar"]
  };
}

export function summarizePlan(plan: CampaignPlan): string {
  return `${plan.audienceSummary} Forecast: ${plan.forecast.expectedReplies} replies, ${plan.forecast.expectedMeetings} meetings, ${formatCurrency(plan.forecast.syntheticPipeline)} synthetic pipeline.`;
}
