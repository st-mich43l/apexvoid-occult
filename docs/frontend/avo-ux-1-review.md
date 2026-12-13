# AVO-UX-1 visual review and release readiness

**Status: draft, owner visual approval required.** This PR has not been merged or deployed. The shared tested-image/deployed-digest gap and the FE-4–FE-6 research, semantic-equivalence, accessibility and performance backlogs remain open; see [FE-6 readiness](avo-fe-6-readiness.md) and [image follow-up](avo-fe-6-release-image-followup.md).

## Production baseline and findings

Before implementation, live `/version.json` reported `3.0.0-alpha.6`, revision `74d2eb45e33a2f2880cf7136ae2e403d4901adc9`, matching the fetched master and successful deployment workflow `48972854466`. The live `/bat-tu` document was SvelteKit HTML with `Cache-Control: no-cache`; legacy fallbacks and Kinh Dịch articles intentionally remain React. This sampling did not establish a stale asset, incorrect native route, or missing-font root cause. A single tablet screenshot run encountered a disabled appearance control until retry; no cause was established.

The live design itself had a fixed 630px homepage hero, hard line breaks, generic concentric circles, repetitive cards, old serif headings, very small labels and a dense multi-panel chart. CSS contained repeated responsive typography and overrides. The redesign replaces the homepage and library composition, removes the old homepage CSS, changes primary typefaces, reworks shared surfaces and chart/pillar hierarchy, and makes the Bát Tự profile collapsible. Tử Vi places its collapsible profile above the wider chart, keeps a collapsible inspector and preserves twelve-palace geometry. Bát Tự likewise places its collapsible profile above the Four Pillars at wide widths. Analysis surfaces have a shared visual hierarchy; their models and interpretations are unchanged.

## Typography and visual evidence

Plus Jakarta Sans Variable is the primary application face. Source Serif 4 Variable is prepared for editorial text; the native library currently uses the primary face, and legacy articles remain unchanged. Existing self-hosted Noto Serif TC subsets cover the required Chinese glyphs. The npm font packages supply OFL WOFF2 subsets, and their licenses are copied into `static/fonts`. Fontconfig cmap inspection found no missing characters in a representative Vietnamese diacritic sample for either new family; the existing Bát Tự subset covers all 22 stems/branches and 四柱. The browser test `typography-ux.pw.ts` loads the Vietnamese application and editorial faces and the Bát Tự glyph face in Chromium, Firefox and WebKit. Existing PNG reference-render checks passed in all three engines. These checks do not prove all glyphs or all export cases on physical devices.

[Before-and-after screenshot directory](avo-ux-1-evidence/) contains real live alpha.6 captures and real local production-image alpha.7 captures, with synthetic default profiles, at 1440×900, 390×844 and 768×1024, dark and light. It includes home, Tử Vi, Bát Tự, library and all four analysis modules. Full-page screenshots may show sticky header/navigation at the scroll position used to activate controls; they are not device recordings. Representative home, Bát Tự and analysis screenshots were manually inspected. Owner review of the complete matrix remains required; the request for a full visual assessment cannot be satisfied by automated overflow checks alone.

## Validation and deployment

- Root typecheck, dead-code audit, API contract check, 1,283 domain tests and build passed; backend 60 tests passed. Monthly Flow remains `GO_SHADOW`, Palace Overview `NO_GO`, and Major Fortune V1 remains `MFV1_REQUIRES_PROVENANCE_REBUILD`; generated research reports were restored.
- Frontend strict check and 30 unit tests passed. The full browser run before the final title-spacing adjustment passed 165 and skipped 48 configured cases across Chromium, Firefox and WebKit; after that adjustment the targeted font/responsive run passed four with two configured skips. It includes ten-width responsive checks, representative axe scans and dark/light PNG pixel comparisons. It is not a WCAG conformance, physical-device or screen-reader audit.
- Local frontend image `fc5ec0cf20dc8f419f3ca7f479c9ac1c2385c095` reports alpha.7. The local frontend/backend/Mongo smoke passed asset/version checks, native and legacy routing, seven browser cases, health, backend outage, streaming and cancellation. The later commits change tests and documentation only. This image was not published or deployed.
- Hosted PR CI must be checked independently. After explicit project-owner visual approval and an authorized merge, verify the actual deployed revision, HTML, assets, fonts, route ownership, desktop/mobile themes and real chart generation. Do not equate local image smoke with a live release.

[Performance measurements and raw samples](avo-ux-1-performance.md) cover the final local image.

## Remaining work

Review all representative screenshots and decide whether the redesigned Tử Vi and Bát Tự workspaces and analytical modules meet the requested complete transformation. The existing chart interactions, profile controls and native appearance select are retained; further interaction redesign may be needed to satisfy that direction. Complete the unresolved FE-4–FE-6 acceptance evidence, physical-device and assistive-technology checks, and investigate material performance regressions. Kinh Dịch articles still use the legacy experience. No doctrine changes were made; subject-matter review remains necessary for any future changes to astrological meaning.

Representative comparisons (full-resolution WebP, synthetic inputs):

| View | Previous production | Redesigned image |
|---|---|---|
| Home · desktop dark | [Before](avo-ux-1-evidence/before/home-desktop-dark.webp) | [After](avo-ux-1-evidence/after/home-desktop-dark.webp) |
| Home · mobile light | [Before](avo-ux-1-evidence/before/home-mobile-light.webp) | [After](avo-ux-1-evidence/after/home-mobile-light.webp) |
| Tử Vi · desktop light | [Before](avo-ux-1-evidence/before/tuvi-desktop-light.webp) | [After](avo-ux-1-evidence/after/tuvi-desktop-light.webp) |
| Bát Tự · desktop dark | [Before](avo-ux-1-evidence/before/bazi-desktop-dark.webp) | [After](avo-ux-1-evidence/after/bazi-desktop-dark.webp) |
| Kinh Dịch · tablet light | [Before](avo-ux-1-evidence/before/library-tablet-light.webp) | [After](avo-ux-1-evidence/after/library-tablet-light.webp) |
| Đại Vận · mobile dark | [Before](avo-ux-1-evidence/before/major-region-mobile-dark.webp) | [After](avo-ux-1-evidence/after/major-region-mobile-dark.webp) |
| Lưu Nguyệt · desktop light | [Before](avo-ux-1-evidence/before/monthly-region-desktop-light.webp) | [After](avo-ux-1-evidence/after/monthly-region-desktop-light.webp) |
