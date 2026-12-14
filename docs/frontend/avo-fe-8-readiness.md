# FE-8 readiness

**Draft / incomplete.** Explicit project-owner visual approval and passing hosted CI are required before merge. The FE-8 branch has not been deployed. Baseline master `c8645b6a17b8c11db090bdc683296c911ff46513` was verified live as alpha.8 after deployment workflow `49183673035` succeeded.

The native assistant, generated-chart context, school gate, SSE parser, temporal negotiation, memory-only conversation, mobile drawer, version bump and README are implemented. [Architecture](avo-fe-8-ai-architecture.md) and [privacy](avo-fe-8-privacy.md) describe the actual boundaries. The backend remains authoritative for school restrictions and uses existing Gemini and MongoDB behavior. Closing the mobile drawer destroys its in-memory conversation and aborts an active request.

## Verification and limits

- Root typecheck, dead-code audit, API contract check, 1,283 root tests, root build, and legacy article parity check passed. Backend: 60 tests passed. Native frontend: Svelte check with zero warnings and 36 unit tests passed. The targeted assistant and affected analysis browser checks passed in all three browser engines.
- The FE-7 Lục Hào doctrinal and attribution questions remain open for subject-matter review. No knowledge passages or calculation goldens were changed. Monthly Flow V1 remains `GO_SHADOW`, Palace Overview research `NO_GO`, and Major Fortune V1 `MFV1_REQUIRES_PROVENANCE_REBUILD`.
- Final local image `ad7182d4a1fb532565f1ed5635f4ab1cbcc41a9b` passed the production route and asset smoke, eight browser checks, backend outage handling, and proxy streaming/cancellation with the unchanged backend image. This does not prove deployed digest identity.
- Real-model Gemini integration was not exercised; required tests use controlled responses. Physical mobile keyboards, screen readers and full accessibility conformance have not been independently validated. The evidence captures use synthetic questions and model responses and require owner review.
- FE-7 CJK OpenType-to-WOFF2 conversion, physical mobile reading validation and layout-shift investigation remain open. The font conversion was not attempted without a verified WOFF2 toolchain and glyph-coverage comparison. The earlier FE-7 performance measurements remain in [its report](avo-fe-7-performance.md).
- The final full pinned-container browser run before the last mobile-only CSS refinement passed 229 tests with 38 configured skips. After that refinement, 42 targeted cross-browser and screenshot checks passed. [Visual captures](avo-fe-8-evidence/README.md) and [laboratory performance](avo-fe-8-performance.md) are available; hosted CI remains pending. The inherited [tested-to-deployed image-pair gap](avo-fe-6-release-image-followup.md) remains a stable-release blocker; no shared infrastructure change or deployed digest-pair proof is claimed.

## FE-9 follow-up

Complete native-versus-legacy analysis detail parity and expert review; physical-device and assistive-technology checks; FE-7 font and layout-shift work; real-model integration under an approved test policy; and a coordinated backward-compatible build-once, smoke-test and deploy of the same frontend/backend digest pair with rollback. Retain legacy routes until these decisions are made.
