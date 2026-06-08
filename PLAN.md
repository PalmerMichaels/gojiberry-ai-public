# Gojiberry AI Public-Copy Implementation Plan

## Assigned Scope

- Repository: `gojiberry-ai-public`
- Remote: `https://github.com/PalmerMichaels/gojiberry-ai-public.git`
- Company scope: Gojiberry AI
- Product concept: AI GTM agents for B2B teams

## Clean-Room Boundaries

- Build an original TypeScript demo that illustrates a GTM agent workspace with synthetic accounts, leads, campaign planning, qualification workflows, and agent recommendations.
- Use only synthetic sample data created for this repository.
- Mock CRM, email, and calendar integrations locally; do not connect to live third-party systems.
- Do not use proprietary code, private assets, company branding, marketing copy, private customer data, credentials, or access-control bypass techniques.
- Include a visible disclaimer that this demo is non-regulated, synthetic, and not production GTM automation.

## Milestones

1. Create a minimal runnable TypeScript web app with deterministic synthetic data.
2. Implement core GTM workspace views: account pipeline, lead qualification, campaign planner, recommendations, and mocked integration activity.
3. Add validation coverage for qualification scoring, campaign planning, and mock integration behavior.
4. Document setup, scripts, clean-room scope, and disclaimer in `README.md`.
5. Run validation commands, commit to `main`, and push to `origin main`.

## Validation Plan

- `npm install` to install TypeScript app dependencies.
- `npm run typecheck` to verify TypeScript correctness.
- `npm test` to run deterministic validation tests.
- `npm run build` to confirm the app bundles successfully.
- Optionally run `npm run dev` and inspect the local UI in a browser for visible clean-room disclaimer and interactive workflow behavior.
