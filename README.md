# Clean-Room GTM Agent Workspace

This repository contains an original TypeScript demo for the `gojiberry-ai-public` scope: AI GTM agents for B2B teams. The app shows a synthetic GTM agent workspace with account research, lead qualification, campaign planning, next-best-action recommendations, and mocked CRM/email/calendar audit logs.

## Clean-Room Disclaimer

This is non-regulated demo software built from scratch for a public-copy initiative. It uses only synthetic sample data and local mocked integrations. It is not production GTM automation, does not submit or send anything to real CRM/email/calendar systems, and does not include proprietary code, private assets, customer data, private company data, credentials, access-control bypasses, or live third-party automation.

## Features

- Synthetic account and lead workspace with deterministic qualification scores.
- Campaign planner that excludes `do-not-contact` sample records.
- Agent recommendations for priority leads, stale account context, enterprise proof plans, and consent review.
- Local mock CRM, email, and calendar events for replay/audit inspection.
- Responsive original UI implemented with plain TypeScript and CSS.
- Vitest coverage for scoring, planning, recommendations, and mocked integrations.

## Setup

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Run validation:

```bash
npm run typecheck
npm test
npm run build
```

Or run all validation steps:

```bash
npm run validate
```

## Project Structure

- `PLAN.md`: clean-room scope, milestones, and validation plan.
- `src/data/seed.ts`: synthetic accounts, leads, and starter integration events.
- `src/domain/gtmEngine.ts`: deterministic qualification, campaign planning, and recommendation logic.
- `src/domain/mockIntegrations.ts`: local-only mock CRM/email/calendar event generators.
- `src/main.ts`: browser UI rendering and interactions.
- `src/domain/gtmEngine.test.ts`: validation tests for core behavior.

## Notes

All integrations are mocks. Buttons in the UI only update local in-memory state and audit logs. No external provider APIs are called.
