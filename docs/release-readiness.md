# Native release readiness

The native frontend is SvelteKit 3.0.0-alpha.18. The React compatibility application remains at 2.0.1. Both consume the shared TypeScript chart, calendar and analysis modules. FastAPI handles narratives, and Nginx serves the two frontends and proxies API requests. See the [system architecture](architecture/README.md), [data handling](privacy.md), and [deployment](ci-cd.md).

The AVO-STAB-1 baseline is master `ebe256305aa1325442af36a1f6005a043b7f82dc`, native 3.0.0-alpha.15. Production health at baseline reported Gemini 4 Hydrogen. Real-provider inference for this release requires explicit authorization for a billable request.

## Native and compatibility parity

Status describes the audited behavior. Runtime and device acceptance are separate checks.

| Capability | Status | Evidence and remaining work |
|---|---|---|
| Tử Vi inputs | PASS | Native supports civil date, birth hour, gender, timezone, viewing year and both schools. The chart derives lunar metadata. A separate lunar input flow was absent from both audited entries. New charts use Lưu Niên Đại Vận by default. |
| Tử Vi profile and identity | PASS | The workspace retains draft and generated input, school and optional context separately across internal navigation. Analysis, exports and AI use the generated chart. |
| Tử Vi presentation | PASS in source | The twelve palace view and inspector project shared facts for Mệnh/Thân, stars and dignity, Tứ Hóa/Phi Hóa, Tuần/Triệt, Vô Chính Diệu, Tràng Sinh, Can Chi and center metadata. Device fit and typography require browser and visual review. |
| Temporal navigation | PASS in source | Natal, Đại Vận, Lưu Niên, Tiểu Hạn and Lưu Nguyệt overlays consume generated facts. View-year changes clear stale period selections. |
| Palace Overview | PASS in source | Frozen V1.2 result, qualitative band, and evidence remain available. |
| Annual Axes | PASS in source | Nam Phái 0.11.0 and Trung Châu 0.2.0 retain the released routes. Native includes the compatibility evidence category for Trung Châu. Nam Phái reports coverage by layer. |
| Major Fortune | PASS in source | Released ordinal integration 0.5.5 includes period, band, coverage and evidence. |
| Monthly Flow | PASS / UNSUPPORTED_BY_DESIGN | Nam Phái 0.3.0 retains the monthly timeline, breakdown and limitations. Trung Châu monthly scoring is unavailable. |
| Bát Tự | PASS in source | Shared Four Pillars, Can Chi, Tàng Can, Ngũ Hành, Thập Thần, Nạp Âm, Trường Sinh, Thần Sát, derived pillars, true solar time reference, solar terms, Dụng Thần reasoning, Đại Vận and Lưu Niên. |
| Profile persistence | INTENTIONALLY_REPLACED | Native birth data lives in application memory across internal navigation. The React Bát Tự form stores input locally across reloads. |
| Exports | PASS in source | TXT and clipboard use generated data. PNG captures the selected palette at submission and waits for font and layout readiness. Both palettes and device widths require browser and visual review. |
| Kinh Dịch | PASS in source | Native JSON supplies three Lục Hào routes with search, local bookmarks, progress, and responsive reading controls. |
| AI | PASS / UNSUPPORTED_BY_DESIGN | Controlled fixtures cover the browser transport. Chart revisions reset history and cancel pending output. Trung Châu narrative remains unavailable. Live inference has a separate authorization gate. |

## Kinh Dich content reference

The three JSON article files under [the native content directory](../apps/occult-next/src/lib/features/iching/content) are framework independent. The baseline comparison verified the following ordering and counts.

| Article | Sections | Tables | SVG diagrams |
|---|---:|---:|---:|
| Căn bản | 7 | 3 | 2 |
| Nâng cao | 8 | 4 | 0 |
| Đại Thành | 6 | 0 | 0 |

`node scripts/check-iching-content.mjs` compares normalized section text, table content and order, diagram counts, headings and footers. The current check still renders the React originals. Before retirement, review the JSON and preserve an approved reference for text, tables and diagram semantics. Counts alone cannot qualify future content changes.

## React retirement register

| Inventory | Ownership and STAB-2B action |
|---|---|
| Shared production modules | Preserve `src/lib/{calendar,bazi,ziwei}`, `src/types`, `src/api`, `src/generated` and backend. Both frontends consume released domain code. The native Vite alias reaches the root source tree. |
| Shared presentation | Preserve `src/lib/ziwei/presentation/{annual-axes-labels,monthly-flow-labels,explanation-renderer}.ts`. These are framework-independent and serve both apps. Native production has no imports from `src/components`, TSX, legacy hooks or legacy styles. |
| React application | Retirement candidates include `index.html`, `src/{main,App}.tsx`, React components under `src/components`, the legacy stylesheets imported by that entry graph, and the donation QR in `src/assets`. Classify pure helpers and fixtures by their imports before deleting a directory. Keep the native static fonts and icons. Confirm shared icon consumers before removing duplicate files under root `public/`. |
| Root tooling | Keep the root package, lockfile, TypeScript toolchain and API/research commands. Remove React, React DOM, their types, React Testing Library and the Vite React plugin only after their last consumer is gone. Split legacy-only TSX and setup such as `src/App.test.tsx` and `src/test/setup.ts` from shared Vitest configuration. |
| Tests in shared directories | Preserve deterministic tests and golden fixtures. The Annual Axes rollout TSX test under the domain tree mounts React, so move its meaningful coverage to the existing native or policy tests before retiring that case. Keep shared research checks and immutable controls. |
| Native verification and benchmarks | Review `tests/e2e/shell.pw.ts`, `tests/container/site.pw.ts`, and `scripts/benchmark-bazi.cjs` under `apps/occult-next`. They exercise compatibility links, legacy routes or comparative performance. Keep native and analysis benchmarks. Track the React article comparison below until the independent reference is approved. |
| Build, smoke and rollback | `deploy/frontend.Dockerfile` installs and builds both apps and copies React under `/legacy`. In 2B remove that stage and its copy, preserve the native build, health and SHA/version metadata, and update container/smoke assertions for redirects. Retain legacy recognition in rollback verification while an old image remains a supported target. Ordinary Compose already serves native dev on 5175, while static Compose uses this Dockerfile and root Vite provides the legacy dev command. |
| CI | Keep the existing `gate` status, three stages, one published image per service and manual extended validation. Adjust existing legacy build and test commands when approved in 2B. The 2A workflow remains unchanged. |

### Compatibility access

- `/legacy/tu-vi` remains intentional compatibility access from the native entry, analysis panel and navigation drawer. Both schools, the released analysis modules, and the native chart and export workflows are available. Legacy chart and PNG show an optional profile name in the center. Native keeps it in opt-in assistant context. Owner review is needed to classify named chart exports as required parity or an intentional privacy difference.
- `/legacy/bat-tu` remains intentional compatibility access for the previous workspace. Both apps expose UTC+7/+8, shared Four Pillars and luck-period results. Native retains memory-only profile state, supplies text/PNG export, and includes the existing UTC+8 guidance in the form.
- `/legacy/bazi`, `/bazi`, legacy article URLs and old static paths provide historical bookmark support. Trung Châu Monthly Flow and AI narrative are unsupported by the released policies.

### STAB-2B redirect proposal

| Request | Current production | Proposed destination |
|---|---|---|
| `/legacy/tu-vi` | Compatibility 200 | `/tu-vi` |
| `/legacy/bat-tu` | Compatibility 200 | `/bat-tu` |
| `/legacy/bazi` | 308 through `/legacy/bat-tu` | `/bat-tu` |
| `/bazi` | 308 to native | `/bat-tu` |
| Known legacy articles and old static aliases | Existing canonical redirects | Equivalent native article or chart |
| Missing legacy assets and unknown routes | 404 | 404 |

Prefer one redirect hop for canonical and trailing-slash variants. Preserve incoming query strings with `$is_args$args` and avoid constructing birth data parameters. The server cannot see a URL fragment, so verify browser inheritance and old article anchors separately. Avoid broad fallbacks that turn unknown URLs into successful chart pages. Review permanent redirect caching and bookmark and SEO behavior alongside the rollback procedure. Validate against the active and previous SHA-tagged image pairs before removing the legacy build.

### Release gates

- React retirement requires approved independent article verification, reviewed functional parity and dependency inventory, and owner approval of the compatibility redirects and device acceptance. Keep physical phone and assistive technology checks open until performed.
- Stable release also requires provider retention, infrastructure log access and expiry, database retention, and deletion-request procedures. These policies do not arise from removing React. Confirm provider operation separately if a live request is authorized.
- Released runtime and frozen controls retain their authority. Experimental candidates, documentary observations, verified doctrine and engineering scoring policies remain distinct. See [research lifecycle](architecture/research-lifecycle.md) and [knowledge provenance](architecture/knowledge-and-provenance.md).

## Alpha.16 validation and qualification

- Root TypeScript check, Vitest (1,251 cases in 169 files), production build, and API contract freshness passed.
- Native Svelte check (zero warnings and errors), Vitest (51 in 11 files, up from 49), and production build passed.
- Backend unittest passed in the existing Python 3.12 image (63 cases, up from 62).
- The stabilization browser selection produced 161 passing cases and four configured skips across Chromium, Firefox and WebKit, combining the main run with the corrected assistant fixture rerun. The skipped Kinh Dịch layout and accessibility matrices run in Chromium by design. Coverage included desktop chart layouts, 360/390/430 px phone widths, system/light/dark themes, both schools, controlled assistant streams, article navigation, and dark/light PNG exports.
- A separate baseline comparison reproduced all 18 home compass test failures on unchanged master. Those cases still expect visible numeric hour ranges removed in PR #314. Track the stale assertions separately.
- Local screenshot comparison used the same synthetic Tử Vi profile at 1440 and 390 px in light and dark mode. Export examples cover both palettes in Tử Vi and Bát Tự.
- Active documentation link targets resolve. The staged diff keeps the shared calculation and research trees, golden fixtures, persistence schema, API schema, workflows, and production routing outside its scope.

**AVO_STAB1_PARTIAL.** The proposed alpha still needs owner review of the baseline browser deferral, the remaining manual acceptance on real devices, and any separately authorized live provider check. The existing deployment workflow will qualify the served revision after merge. **REACT_RETIREMENT_READY = NO.**

## STAB-2A qualification in progress

Baseline `e5d6e572849f11b5cfbf222f08f9f14cbbba7338` serves native 3.0.0-alpha.16. The working branch targets alpha.17 after the independent article reference is approved and the replacement checker passes.

- Reproduced all 18 compass failures on unchanged master. In each of Chromium, Firefox, and WebKit, the fixed-time cases at 15:42, 12:00, 23:30, 00:30, and 01:00 failed on removed visual range text. The sixth case, the 16:59 transition, failed for the same reason. Code inspection separately found that hiding the visual range removed the current-hour announcement from the accessible name.
- The corrected suite passed all 18 cases. It checks hour and sector identity, the accessible range, no visible range or needle, no page overflow, the Thân–Dậu boundary, and midnight rollover. Matched before-and-after compass screenshots at 390 px had zero differing pixels.
- The targeted browser selection passed 275 cases across Chromium, Firefox, and WebKit with four pre-existing configured Chromium-only matrix skips in the other engines. It included charts at 360/390/430 px, appearance and focus behavior, both schools, controlled assistant requests, reading and export.
- Root typecheck, essential Vitest (551), full Vitest (1,251), build, API contract check, and dead-code audit passed. Native check reported zero errors and warnings, 51 native unit tests passed, and the native build passed. Python 3.12 passed 63 backend tests.
- A separate native-only build completed after copying the native app and only `src/{lib,types,api,generated}` into an isolated directory. Its installed dependency tree contained neither React nor React DOM.
- The original article checker passes. The proposed independent reference was generated from the React sources and matched native section text, headings, tables and both diagrams. The repository checker switch awaits approval of that reference.
- Required feature parity remains unqualified pending the decision on named chart export, reference approval and manual device/assistive technology acceptance. No live Gemini check was run.

**AVO_STAB2A_PARTIAL** · **NATIVE_REACT_INDEPENDENT = YES** for the native production build · **NATIVE_FUNCTIONAL_PARITY = NO** pending review · **REACT_RETIREMENT_READY = NO** · **STABLE_RELEASE_READY = NO**
