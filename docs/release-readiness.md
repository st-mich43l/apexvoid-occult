# Native release readiness

The native frontend is SvelteKit 3.0.0-alpha.16. The React compatibility application remains at 2.0.1. Both consume the shared TypeScript chart, calendar and analysis modules. FastAPI handles narratives, and Nginx serves the two frontends and proxies API requests. See the [system architecture](architecture/README.md), [data handling](privacy.md), and [deployment](ci-cd.md).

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

- Check remaining detail differences through the compatibility entry links in the native Tử Vi and Bát Tự workspaces.
- Move pure labels and explanation formatting imported from `src/components/ziwei/` to a shared frontend-neutral location when retiring the corresponding React consumers.
- Maintain compatibility route checks, React UI tests, the comparative Bát Tự benchmark, and article parity checks until their replacements are qualified.
- Inventory `/legacy/assets/`, the React build stage in `deploy/frontend.Dockerfile`, and React-specific static files before removal.
- Preserve links to `/legacy/tu-vi`, `/legacy/bat-tu`, `/legacy/bazi` and their existing redirects. Decide replacement redirects with query and fragment behavior verified.
- Keep shared chart types, calendar and calculation modules, production analysis contracts, API schema, and knowledge packs.
- Complete real-device and assistive-technology acceptance, and settle retention, logging, and deletion policy before stable release. Retain exact deployment revision checks and review image-pair digest guarantees separately.

Released runtime and frozen controls retain their existing roles. Experimental candidates, documentary observations, verified doctrine and engineering scoring policies have different authority. See the [research lifecycle](architecture/research-lifecycle.md) and [knowledge provenance](architecture/knowledge-and-provenance.md).

## Alpha.16 validation and qualification

- Root TypeScript check, Vitest (1,251 cases in 169 files), production build, and API contract freshness passed.
- Native Svelte check (zero warnings and errors), Vitest (51 in 11 files, up from 49), and production build passed.
- Backend unittest passed in the existing Python 3.12 image (63 cases, up from 62).
- The stabilization browser selection produced 161 passing cases and four configured skips across Chromium, Firefox and WebKit, combining the main run with the corrected assistant fixture rerun. The skipped Kinh Dịch layout and accessibility matrices run in Chromium by design. Coverage included desktop chart layouts, 360/390/430 px phone widths, system/light/dark themes, both schools, controlled assistant streams, article navigation, and dark/light PNG exports.
- A separate baseline comparison reproduced all 18 home compass test failures on unchanged master. Those cases still expect visible numeric hour ranges removed in PR #314. Track the stale assertions separately.
- Local screenshot comparison used the same synthetic Tử Vi profile at 1440 and 390 px in light and dark mode. Export examples cover both palettes in Tử Vi and Bát Tự.
- Active documentation link targets resolve. The staged diff keeps the shared calculation and research trees, golden fixtures, persistence schema, API schema, workflows, and production routing outside its scope.

**AVO_STAB1_PARTIAL.** The proposed alpha still needs owner review of the baseline browser deferral, the remaining manual acceptance on real devices, and any separately authorized live provider check. The existing deployment workflow will qualify the served revision after merge. **REACT_RETIREMENT_READY = NO.**
