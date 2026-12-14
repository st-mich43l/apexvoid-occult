# FE-9 native versus legacy parity audit

**Status: BLOCKED; React retirement is not safe.** This audit uses the current `master` at `de79025` and FE-4 through FE-8 readiness reports. Those reports explicitly describe incomplete semantic and presentation equivalence. Components existing in Svelte do not prove field parity, so unverified rows remain open.

| Area | Native implementation / evidence | Parity decision | Required independent evidence |
|---|---|---|---|
| Tử Vi inputs and generated identity | `ProfileForm.svelte`, `workspace-memory.ts`, `makeChart`; FE-4/6 readiness | Partial; generated state is separate from draft | Field-by-field rules and invalid-input/date/timezone fixtures against legacy behavior |
| School and chart facts | `ChartGrid`, shared `PalaceCell` projection, `PalaceInspector`, shared Calculation Core; AVO-UX-2 browser and projection coverage | Partial; traditional layout correction is implemented on FE-9, owner visual approval and full legacy fact comparison remain outstanding | Compare every displayed DTO fact in both schools: stars, brightness, classifications, Tuần/Triệt, Vô Chính Diệu, transformations, geometry and metadata |
| Time layers | `AnnualDetail`, `MajorFortune.svelte`, `MonthlyFlow.svelte`; existing typed release gates | Partial | Independently compare period identity, school semantics, boundary states and all displayed evidence |
| Analysis | Annual Axes and Palace Overview native views; Major Fortune and Monthly Flow components | Partial; release policy is retained | Compare authoritative values, bands, contribution details, explanations, coverage, versions and unavailable states against released contracts and legacy displays. Research candidate restrictions remain unchanged. |
| Exports | Native TXT, clipboard and PNG components; FE-4/5/6 fixtures | Partial | Independent dark/light PNG and text fixtures for representative charts; verify browser typography and downloaded bytes |
| Bát Tự | Native `bazi` route and feature components; FE-6 readiness | Partial | Independent calendar boundaries, derived facts, luck-period boundaries and export parity |
| Kinh Dịch | Native three-article JSON data and `check-iching-content.mjs`; 21 sections, seven tables, two SVGs | Content equivalence checked against React at FE-7 | Replace the checker’s React rendering dependency with a frozen reviewed framework-independent baseline before React deletion; expert review questions stay open |
| AI | FE-8 assistant; generated context, stream and controlled fixtures | Native path exists; real provider validation is outstanding | Approved synthetic-chart real Gemini integration evidence, or explicitly retain as a stable-release blocker |
| Routes and shell | Svelte owns canonical paths; React serves `/legacy/tu-vi` and `/legacy/bat-tu` | Migration is explicitly incomplete | Finish the rows above before replacing legacy URLs with compatibility redirects |

## Retirement gate

Do not remove React, its tests, source entry point, package or production build until every partial row has reviewed evidence and independent semantic fixtures. Preserve `src/lib/{ziwei,bazi,calendar}`, `src/api`, generated contracts, types, scripts, goldens and research data. Existing FE-4 through FE-8 readiness documents and captured React article source remain evidence; they are not parity passes.
