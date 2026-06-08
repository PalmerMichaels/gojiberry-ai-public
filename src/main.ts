import "./styles.css";
import { accounts, integrationEvents, leads } from "./data/seed";
import {
  buildCampaignPlan,
  createRecommendations,
  qualifyLead,
  scoreAccountReadiness,
  summarizePlan
} from "./domain/gtmEngine";
import { createBlockedOutreachEvent, createMockIntegrationEvents } from "./domain/mockIntegrations";
import type { Account, CampaignPlan, IntegrationEvent, Lead, QualifiedLead, Recommendation } from "./types";

function requireAppRoot(): HTMLDivElement {
  const root = document.querySelector<HTMLDivElement>("#app");
  if (!root) {
    throw new Error("App root not found");
  }
  return root;
}

const app = requireAppRoot();

let selectedAccountId = accounts[0]?.id ?? "";
let activePlan: CampaignPlan = buildCampaignPlan(accounts, leads);
let activityLog: IntegrationEvent[] = [...integrationEvents, ...createMockIntegrationEvents(activePlan, accounts, leads)];

function currency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: value >= 100000 ? "compact" : "standard",
    maximumFractionDigits: 0
  }).format(value);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function accountLeads(accountId: string): Lead[] {
  return leads.filter((lead) => lead.accountId === accountId);
}

function selectedAccount(): Account {
  return accounts.find((account) => account.id === selectedAccountId) ?? accounts[0];
}

function qualifiedLeadsFor(account: Account): QualifiedLead[] {
  return accountLeads(account.id)
    .map((lead) => qualifyLead(lead, account))
    .sort((a, b) => b.totalScore - a.totalScore);
}

function priorityClass(priority: Recommendation["priority"]): string {
  return `priority-${priority}`;
}

function renderMetric(label: string, value: string, detail: string): string {
  return `
    <article class="metric-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <small>${escapeHtml(detail)}</small>
    </article>
  `;
}

function renderAccountRail(): string {
  return accounts
    .map((account) => {
      const readiness = scoreAccountReadiness(account, accountLeads(account.id));
      const active = account.id === selectedAccountId ? "is-active" : "";
      return `
        <button class="account-card ${active}" data-account-id="${account.id}" type="button">
          <span class="account-card__meta">${escapeHtml(account.segment)} / ${escapeHtml(account.stage)}</span>
          <strong>${escapeHtml(account.name)}</strong>
          <span>${escapeHtml(account.industry)} / ${escapeHtml(account.region)}</span>
          <span class="readiness"><span style="width: ${readiness}%"></span></span>
          <span class="account-card__footer">Readiness ${readiness} / Potential ${currency(account.arrPotential)}</span>
        </button>
      `;
    })
    .join("");
}

function renderLeadWorkflow(account: Account): string {
  return qualifiedLeadsFor(account)
    .map((lead) => {
      const blocked = lead.tier === "Suppressed";
      return `
        <article class="lead-card ${blocked ? "is-blocked" : ""}">
          <div>
            <span class="pill">${escapeHtml(lead.persona)} / ${escapeHtml(lead.seniority)}</span>
            <h4>${escapeHtml(lead.name)}</h4>
            <p>${escapeHtml(lead.title)}</p>
          </div>
          <div class="lead-score">
            <strong>${lead.totalScore}</strong>
            <span>${escapeHtml(lead.tier)}</span>
          </div>
          <p class="lead-note">${escapeHtml(lead.notes)}</p>
          <ul>
            ${lead.scoreBreakdown.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
          </ul>
          <div class="recommendation-action">${escapeHtml(lead.recommendedAction)}</div>
        </article>
      `;
    })
    .join("");
}

function renderRecommendations(recommendations: Recommendation[]): string {
  return recommendations
    .map(
      (recommendation) => `
        <article class="recommendation ${priorityClass(recommendation.priority)}">
          <div>
            <span class="pill">${escapeHtml(recommendation.priority)}</span>
            <h4>${escapeHtml(recommendation.title)}</h4>
          </div>
          <p>${escapeHtml(recommendation.why)}</p>
          <ul>
            ${recommendation.actions.map((action) => `<li>${escapeHtml(action)}</li>`).join("")}
          </ul>
        </article>
      `
    )
    .join("");
}

function renderCampaignPlan(plan: CampaignPlan): string {
  return `
    <section class="panel campaign-panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">Campaign Planner</span>
          <h3>${escapeHtml(plan.objective)}</h3>
        </div>
        <button class="secondary-button" id="refresh-plan" type="button">Regenerate plan</button>
      </div>
      <p>${escapeHtml(summarizePlan(plan))}</p>
      <div class="forecast-grid">
        ${renderMetric("Audience", String(plan.forecast.audienceSize), "eligible synthetic leads")}
        ${renderMetric("Replies", String(plan.forecast.expectedReplies), "modeled, not predicted")}
        ${renderMetric("Meetings", String(plan.forecast.expectedMeetings), "requires owner approval")}
        ${renderMetric("Pipeline", currency(plan.forecast.syntheticPipeline), "synthetic estimate")}
      </div>
      <ol class="timeline">
        ${plan.touches
          .map(
            (touch) => `
              <li>
                <span>Day ${touch.day}</span>
                <strong>${escapeHtml(touch.channel)} / ${escapeHtml(touch.owner)}</strong>
                <p>${escapeHtml(touch.message)}</p>
              </li>
            `
          )
          .join("")}
      </ol>
    </section>
  `;
}

function renderActivityLog(events: IntegrationEvent[]): string {
  return events
    .slice()
    .reverse()
    .map(
      (event) => `
        <article class="activity-item">
          <div>
            <span class="pill">${escapeHtml(event.system)}</span>
            <strong>${escapeHtml(event.action)}</strong>
          </div>
          <time datetime="${event.timestamp}">${new Date(event.timestamp).toLocaleString()}</time>
          <p>${escapeHtml(event.details)}</p>
          <span class="status status-${event.status}">${escapeHtml(event.status)}</span>
        </article>
      `
    )
    .join("");
}

function render(): void {
  const account = selectedAccount();
  const recommendations = createRecommendations(accounts, leads);
  const totalPipeline = accounts.reduce((sum, current) => sum + current.arrPotential, 0);
  const priorityLeadCount = leads.filter((lead) => {
    const leadAccount = accounts.find((candidate) => candidate.id === lead.accountId);
    return leadAccount ? qualifyLead(lead, leadAccount).tier === "Priority" : false;
  }).length;

  app.innerHTML = `
    <main class="shell">
      <header class="hero">
        <div>
          <span class="eyebrow">Clean-room public-copy demo</span>
          <h1>AI GTM agent workspace for synthetic B2B teams</h1>
          <p>
            Plan campaigns, qualify leads, inspect recommendations, and audit mocked CRM,
            email, and calendar actions without touching any live system.
          </p>
        </div>
        <aside class="disclaimer">
          <strong>Clean-room disclaimer</strong>
          <p>
            This is original demo software with synthetic data and local mocks only. It is not
            production GTM automation, not a regulated workflow, and not connected to real CRM,
            email, calendar, customer, or private company systems.
          </p>
        </aside>
      </header>

      <section class="metric-grid" aria-label="Workspace metrics">
        ${renderMetric("Accounts", String(accounts.length), "synthetic target accounts")}
        ${renderMetric("Leads", String(leads.length), "sample buying committee records")}
        ${renderMetric("Priority leads", String(priorityLeadCount), "need human-reviewed outreach")}
        ${renderMetric("Potential", currency(totalPipeline), "synthetic ARR potential")}
      </section>

      <section class="workspace">
        <aside class="panel account-rail">
          <div class="panel-heading">
            <div>
              <span class="eyebrow">Account Pipeline</span>
              <h2>Target accounts</h2>
            </div>
          </div>
          ${renderAccountRail()}
        </aside>

        <section class="panel account-detail">
          <div class="panel-heading">
            <div>
              <span class="eyebrow">Qualification Workflow</span>
              <h2>${escapeHtml(account.name)}</h2>
              <p>${escapeHtml(account.industry)} / ${escapeHtml(account.region)} / Owner: ${escapeHtml(account.owner)}</p>
            </div>
            <button class="primary-button" id="mock-sync" type="button">Mock integration sync</button>
          </div>
          <div class="signal-grid">
            <div>
              <span class="eyebrow">Positive signals</span>
              <ul>${account.signals.map((signal) => `<li>${escapeHtml(signal)}</li>`).join("")}</ul>
            </div>
            <div>
              <span class="eyebrow">Risks</span>
              <ul>${account.riskFactors.map((risk) => `<li>${escapeHtml(risk)}</li>`).join("")}</ul>
            </div>
          </div>
          <div class="lead-grid">
            ${renderLeadWorkflow(account)}
          </div>
        </section>
      </section>

      <section class="bottom-grid">
        ${renderCampaignPlan(activePlan)}
        <section class="panel">
          <div class="panel-heading">
            <div>
              <span class="eyebrow">Agent Recommendations</span>
              <h3>Next best actions</h3>
            </div>
          </div>
          <div class="recommendation-list">
            ${renderRecommendations(recommendations)}
          </div>
        </section>
      </section>

      <section class="panel activity-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">Replay and Audit Log</span>
            <h3>Mocked integration activity</h3>
          </div>
          <button class="secondary-button" id="block-check" type="button">Audit contact restrictions</button>
        </div>
        <div class="activity-list">
          ${renderActivityLog(activityLog)}
        </div>
      </section>
    </main>
  `;

  wireEvents();
}

function wireEvents(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-account-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedAccountId = button.dataset.accountId ?? selectedAccountId;
      render();
    });
  });

  document.querySelector<HTMLButtonElement>("#refresh-plan")?.addEventListener("click", () => {
    activePlan = buildCampaignPlan(accounts, leads, "Focus next sprint on qualified pipeline creation");
    activityLog = [...activityLog, ...createMockIntegrationEvents(activePlan, accounts, leads, "2026-02-03T10:30:00.000Z")];
    render();
  });

  document.querySelector<HTMLButtonElement>("#mock-sync")?.addEventListener("click", () => {
    const scopedPlan = buildCampaignPlan([selectedAccount()], accountLeads(selectedAccountId), "Create owner-reviewed account play");
    activityLog = [...activityLog, ...createMockIntegrationEvents(scopedPlan, [selectedAccount()], accountLeads(selectedAccountId), "2026-02-03T10:20:00.000Z")];
    activePlan = scopedPlan;
    render();
  });

  document.querySelector<HTMLButtonElement>("#block-check")?.addEventListener("click", () => {
    const blocked = leads.filter((lead) => lead.consentStatus === "do-not-contact");
    activityLog = [...activityLog, ...blocked.map((lead) => createBlockedOutreachEvent(lead))];
    render();
  });
}

render();
