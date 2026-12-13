# FE-7 readiness

**Draft / incomplete; explicit project-owner visual approval is required before merge.** The native article routes and reading features are implemented, but full manual doctrinal and visual acceptance, physical-device and screen-reader verification, and some performance investigation remain open. No FE-7 deployment has occurred.

| Area | Evidence | Decision |
|---|---|---|
| Article content | [Content parity and knowledge backlog](avo-fe-7-content-parity.md); `node scripts/check-iching-content.mjs` | 21 sections, seven tables, two SVG counts and normalized legacy text match; detailed domain review remains |
| Architecture, font and privacy | [Knowledge architecture](avo-fe-7-knowledge-architecture.md); font cmap inspection; browser typography test | Local state only; 123 requested Chinese glyphs covered; no physical-device font verification |
| Reading, search and navigation | `tests/e2e/iching.pw.ts`: native routes, fragments, search, local preferences, bookmarks, resume, focus, diagrams and drawer | Cross-browser tests pass for covered cases; additional real assistive-technology review remains |
| Responsive and accessibility | Ten requested widths and both appearances for all three articles; representative Chromium axe at 390/1440; no page overflow | Automated checks pass; not a WCAG conformance claim. User visual approval and physical-device/screen-reader review remain |
| Existing app | Final pinned-container browser run with visual checks enabled: 214 passed, 38 configured skips | Tử Vi and Bát Tự regression coverage passed; earlier FE-4–FE-6 semantic and accessibility gaps remain |
| Domain and backend | Root typecheck, dead-code audit, API check, 1,283 tests and build; backend 60 tests; Monthly Flow, Palace Overview and Major Fortune readiness gates | Passed with existing release restrictions unchanged |
| Routes and local image | Production image revision `31daa48be89b1cba98a242dacad84f1c68bbc23e`; alpha.8; static asset/route checks and seven browser smoke cases, health, proxy outage, streaming and cancellation | Local image passed; hosted CI and production deployment remain unverified |
| Performance and visual evidence | [Laboratory comparison](avo-fe-7-performance.md); [before/after screenshots](avo-fe-7-evidence/README.md) | Lab results and captures recorded; physical-device performance and owner visual approval remain |
| Release integrity | [Existing follow-up](avo-fe-6-release-image-followup.md) | Multi-image tested-to-deployed digest gap remains |

The legacy article claims called out in the parity report are preserved and require subject-matter review, not silent correction. FE-8 should resolve those knowledge-review items, complete manual accessibility validation and address the shared image-pair integrity gap before removing legacy applications.
