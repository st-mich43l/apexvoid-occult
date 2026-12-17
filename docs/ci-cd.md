# CI, deployment and rollback

## Essential checks

The required `gate` check runs on pull requests and master pushes. It uses Node 24 and Python 3.12, installs each frontend's locked dependencies once, and runs:

- `npm run test:essential` for calendar, Bát Tự, chart generation and golden fixtures, released scoring paths, API contracts, and critical legacy UI behavior.
- `npm run api:check` and root TypeScript build/type validation.
- All backend unit tests.
- SvelteKit check and its 47 focused unit tests.
- On pull requests, both frontend production builds and the core Tử Vi browser acceptance suite in Chromium. Full cross-browser runs are extended validation.

Run the essential suite locally:

```bash
npm ci
npm run test:essential
npm run api:check
npm run typecheck
(cd backend && .venv/bin/python -m unittest discover -s tests)
npm --prefix apps/occult-next ci
npm --prefix apps/occult-next run check
npm --prefix apps/occult-next test
```

## Extended validation

Run **Extended Validation** manually from GitHub Actions. It does not publish images or deploy. It runs the complete root and SvelteKit Vitest suites, monthly-flow and Palace Overview research/release gates, corpus validation, dead-code audit, all Playwright projects, bundle-size checks, and the production-container outage/stream-cancellation smoke suite.

The full suites remain available locally with `npm test` and `npm --prefix apps/occult-next test`. Research commands remain in the root `package.json` for local use.

## Production deployment

A push to `master` runs essential checks, then builds and publishes one frontend and one backend image tagged with the full commit SHA. The Docker builds are the production build verification; the workflow does not build equivalent images before publication. The deploy step passes that same SHA to the existing `ansible-library` project and checks `/healthz`, backend `/health`, `/`, `/tu-vi`, and `/version.json` with bounded retries. It does not call AI services.

To deploy manually, run **Build & Deploy** with `operation=deploy` on `master`. Pull requests and dispatches from other branches cannot deploy. Deployments share one non-cancelling concurrency group with rollback so a queued older run cannot replace a newer release.

## Rollback

Run **Rollback** from `master` and provide the full SHA of a previously published commit that is an ancestor of `master`. The workflow verifies that both frontend and backend images exist, deploys both using the same SHA and the existing Ansible playbook, then verifies production health and revision. Deployment failures report the previous known-good revision and this manual rollback path; normal deployment does not run automatic rollback.

No deterministic non-billable chart API exists: chart calculations run in the frontends, while the available interpretation endpoint may call an external AI provider. Production smoke checks therefore use health endpoints and application routes only.
