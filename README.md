# ApexVoid Occult

<img src="apps/occult-next/static/favicon.svg" alt="ApexVoid Occult" width="72">

[![SvelteKit](https://img.shields.io/badge/SvelteKit-3-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev/docs/kit)
[![TypeScript](https://img.shields.io/badge/TypeScript-typed-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-backend-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/Docker-containers-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

A traditional metaphysics workspace for Tử Vi, Bát Tự and Kinh Dịch, with an celadon (men ngọc) visual identity. The native frontend in this branch is **3.0.0-alpha.12**; the [live application](https://fate.apexvoid.net) may run a different revision. Interpretations are educational and are not certain predictions or professional advice.

## Capabilities

- **Tử Vi:** generate school-aware charts locally, fit all twelve palaces into the available workspace, inspect full palace details and temporal layers, and export text or images. The native assistant uses the generated chart, streams interpretation through the existing backend, and supports cancellation and explicit retry. AI narratives are supported for Nam Phái; Trung Châu has no verified narrative knowledge pack and is unavailable for AI.
- **Bát Tự:** generate Four Pillars, inspect elements and luck periods, and export the chart. Calendar and conventions are described in [Bát Tự architecture](docs/frontend/avo-fe-6-bazi-architecture.md).
- **Kinh Dịch:** browse and search three native Lục Hào articles, save bookmarks and reading progress locally, and use responsive reading controls. [Content parity](docs/frontend/avo-fe-7-content-parity.md) identifies claims requiring expert review.

Calculation is deterministic TypeScript; analysis and LLM narratives have separate contracts and evidence limits. The released Annual Axes route reports `0.11.0` for Nam Phái and `0.2.0` for Trung Châu; Monthly Flow production routing is `0.3.0` for supported Nam Phái. Major Fortune uses the released ordinal integration; its V1 research candidate requires provenance rebuilding. Monthly Flow V1 is `GO_SHADOW` and Palace Overview research remains `NO_GO`; these research decisions do not promote those candidates to production. Availability depends on school, flags and valid knowledge. See the [analysis architecture](docs/architecture/README.md) and [FE-5 readiness](docs/frontend/avo-fe-5-readiness.md).

## Architecture

```mermaid
flowchart LR
  U[Browser] --> S[SvelteKit native workspace]
  U --> R[React compatibility routes]
  S --> C[TypeScript calculation and analysis core]
  R --> C
  S --> N[Nginx same-origin API proxy]
  R --> N
  N --> F[FastAPI school policy and knowledge retrieval]
  F --> G[Gemini streaming]
  F --> M[(MongoDB observations and reported events)]
```

The frontend image serves native SvelteKit and a temporary React compatibility build. FastAPI owns narrative policy, prompt construction, rate limiting and server-side Gemini access. MongoDB stores some chart-derived observations and self-reported events. See [AI architecture](docs/frontend/avo-fe-8-ai-architecture.md) and [privacy](docs/frontend/avo-fe-8-privacy.md).

| Route | Owner |
| --- | --- |
| `/`, `/tu-vi`, `/bat-tu`, `/kinh-dich` | SvelteKit |
| `/kinh-dich/luc-hao-co-ban`, `/kinh-dich/luc-hao-nang-cao`, `/kinh-dich/luc-hao-dai-thanh` | SvelteKit |
| `/legacy/tu-vi`, `/legacy/bat-tu` | React compatibility |
| `/api/interpret`, `/health` | FastAPI through Nginx |

Historical route redirects and 404 behavior are defined in [Nginx configuration](deploy/nginx.conf). React remains available for analysis details not yet migrated; removal is a future milestone, not a completed parity claim.

## Repository

```text
apps/occult-next/       SvelteKit application, frontend tests and assets
src/                    React compatibility app, TypeScript calculation and analysis core
backend/                FastAPI, narrative knowledge, Gemini client and persistence
deploy/                 production frontend Dockerfile and Nginx routing
docs/architecture/     authoritative domain architecture
docs/frontend/          migration evidence, readiness and deployment reports
scripts/                contract, release and container smoke checks
```

## Local development

Use Node 22.17 or newer for the native app and Python 3 for the backend. Install each frontend's dependencies separately:

```bash
npm ci
npm --prefix apps/occult-next ci
cp backend/.env.example backend/.env
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
```

Set `GEMINI_API_KEY` in the backend environment for real interpretation; never commit it. Configure `MONGO_URI`, `MONGO_DB`, `GEMINI_MODEL`, CORS and optional token/timeout settings as appropriate. See [backend environment example](backend/.env.example). The backend does not automatically load that file when launched directly; export its settings in your shell or use Compose.

```bash
# Terminal 1: backend on 8000 (export environment first)
cd backend && .venv/bin/uvicorn app.main:app --reload --port 8000
# Terminal 2: native SvelteKit on 5175; /api proxies to localhost:8000
npm --prefix apps/occult-next run dev
# Optional: legacy React Vite server on 5173
npm run dev
```

The root Compose frontend runs native SvelteKit on 5175 and proxies API calls to FastAPI. It mounts the shared TypeScript core and starts MongoDB on the external `routing` network:

```bash
docker network create routing   # once, if absent
docker compose up -d --build
# Optional production-like static Nginx frontend on 5174:
docker compose -f docker-compose.yml -f docker-compose.static.yml up -d --build frontend-static
```

The legacy React development command on port 5173 remains available while parity review is incomplete.

## Verification

```bash
npm run typecheck && npm run audit:dead-code && npm run api:check
npm test && npm run build
(cd backend && .venv/bin/python -m unittest discover -s tests)
npm --prefix apps/occult-next run check
npm --prefix apps/occult-next test
npm --prefix apps/occult-next run build
npm --prefix apps/occult-next run test:e2e
node scripts/check-iching-content.mjs
npm run release:monthly-flow-v1:gate
npm run release:palace-overview:gate
npm run research:major-fortune-v1:readiness
```

Browser tests use controlled fixtures, not Gemini quota. The visual suite runs in the pinned Playwright container used by CI; see [deployment documentation](docs/frontend/avo-fe-3-deployment.md) for the pipeline and smoke tests. Domain golden fixtures are not silently updated.

## Release, privacy and roadmap

Pull requests run validation; production releases use the existing GitHub Actions and Ansible workflow for `fate.apexvoid.net`, with post-deployment revision verification and rollback. The workflow can rebuild images after testing; the unresolved [frontend/backend digest-pair gap](docs/frontend/avo-fe-6-release-image-followup.md) is a stable-release blocker. Do not equate a local image test with a verified deployed digest.

Assistant conversations are memory-only in the native interface, but chart context and questions go to the backend and Gemini. Backend observations and self-reported events may persist in MongoDB; clearing the interface does not erase those records. See [privacy details](docs/frontend/avo-fe-8-privacy.md).

The next phase should finish native/legacy parity, complete expert and visual acceptance, real-device and assistive-technology checks, improve FE-7 reading performance, and resolve immutable image-pair deployment before considering legacy removal. See [FE-8 readiness](docs/frontend/avo-fe-8-readiness.md), [FE-7 readiness](docs/frontend/avo-fe-7-readiness.md), and [deployment and rollback](docs/frontend/avo-fe-3-deployment.md).
