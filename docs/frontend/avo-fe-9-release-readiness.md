# FE-9 consolidated stable-release blocker register

**Decision: BLOCKED.** This branch starts from master `de79025de6d7d0f8880bc3affeaab0ed59d4a72b`, after FE-8 PR #283 merged. At baseline inspection, workflow `49223078626` was still running and live `/version.json` reported `frontend=3.0.0-alpha.8`, metadata `version=c8645b6`, `revision=c8645b6a17b8c11db090bdc683296c911ff46513`. The fields are distinct: `frontend` is the package version; `version` is CI release metadata; `revision` is the source SHA. Verify deployment again before any release decision.

| Gate | Evidence at FE-9 start | Status / owner action |
|---|---|---|
| Native Compose development | `docker compose config --services` resolves backend, frontend and MongoDB; frontend command targets SvelteKit on 5175 with shared-core mount and backend proxy | Implemented locally; service startup/hot reload not exercised yet |
| Functional parity | [Parity audit](avo-fe-9-final-parity.md), FE-4–FE-8 readiness | BLOCKED: multiple chart, analysis, calendar, export and accessibility comparisons remain incomplete |
| React retirement | Native Tử Vi still links to `/legacy/tu-vi`; Nginx builds and serves React under `/legacy/`; content parity checker imports React | BLOCKED until independent parity and frozen content baseline |
| Research boundaries | FE-5 readiness and architecture SSOT: Palace Overview research NO_GO, Monthly Flow V1 GO_SHADOW, Major Fortune V1 provenance rebuild | PRESERVE; stable frontend cannot promote astrology models |
| Domain correctness | Existing goldens and release gates | No FE-9 domain changes authorized; preserve goldens and research datasets |
| AI provider | FE-8 deterministic controlled fixtures; no real-model integration evidence | BLOCKED or obtain approved synthetic-chart provider smoke evidence |
| Privacy retention | FE-8 privacy report describes MongoDB observations and self-reported event notes; no retention/deletion period established | BLOCKED for policy approval: privacy/data owner must define retention and deletion handling. No data was altered. |
| Image pair integrity | FE-6 follow-up: shared workflow can rebuild and multi-image digest handoff unresolved | BLOCKED; local action-library and ansible-library checkouts exist, but cross-repo behavior and release changes need separate PRs and compatibility proof |
| Accessibility / visual | Prior reports require manual device and assistive-technology review and owner visual acceptance | BLOCKED until completed and recorded |
| Performance | FE-7 reported article font payload and higher CLS; FE-8 only small lab samples | BLOCKED for matched seven-run required workload and font glyph/licensing evidence |
| Security / supply chain | Existing Nginx/CORS/rate-limit boundaries documented, but no FE-9 complete scan yet | BLOCKED pending dependency, container, secrets and privacy/log review with findings and owners |
| Release candidate | Package remains 3.0.0-alpha.9 | Keep alpha until mandatory gates pass; then RC.1, followed by owner-approved observation period |
| Stable `v3.0.0` | No stable qualification or deployment evidence | DO NOT TAG or publish until all mandatory gates, exact image-pair verification and rollback rehearsal pass |

Shared infrastructure changes must be reviewed separately in action-library and ansible-library. No stable tag, production deploy or React removal is justified by this initial audit.

## AVO-UX-2 chart qualification

The FE-9 branch now contains the traditional twelve-palace presentation correction: shared native star projection, centered main stars, split minor-star columns, source-aware boundary markers, structured center metadata, and the same palace component in PNG output. Be Vietnam Pro Latin/Vietnamese WOFF2 subsets are self-hosted under SIL OFL 1.1; chart font usage is route-scoped. The branch remains `3.0.0-alpha.9`.

AVO-UX-2 verification: Svelte diagnostics pass with zero errors and warnings; unit tests pass (43/43); production build succeeds; the new browser suite passes in Chromium and Firefox (4/4 tests per browser). WebKit tests cannot launch on this host because the Playwright system dependencies are missing, including `libicu74`; the host provides ICU 78. Same-fixture legacy and native captures (desktop, mobile overview/detail, dense palace, PNG and all five temporal modes) are in [AVO-UX-2 visual evidence](evidence/avo-ux-2/README.md). Owner visual approval is still required. This correction does not qualify FE-9 for RC, React retirement, production deployment, or stable release.

## Deployment update

After PR #284 was opened, workflow `49223078626` completed its deployment phase far enough for live `/version.json` to report `frontend=3.0.0-alpha.9`, `version=de79025`, and `revision=de79025de6d7d0f8880bc3affeaab0ed59d4a72b` (created `2026-12-14T06:01:22Z`). Workflow status remained `in_progress` at that check; verify its final conclusion and production health before treating deployment as fully accepted.
