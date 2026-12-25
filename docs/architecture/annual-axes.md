# Annual Axes architecture (canonical)

**STATUS: CURRENT**
**Owner of “current Annual Axes version” claims.**
Other docs should link here instead of restating long formulas.

Nam Phái moved from V0.11 to V0.12 on 2026-12-23; see [Why V0.12 was released](#why-v012-was-released).

## A. Production status

| School | Released engine | Entry |
| --- | --- | --- |
| Nam Phái | **`0.12.0`** experimental / uncalibrated | `modules/annual-axes/released-router.ts` → `v0.10-layered/release-adapter.ts` → `analyzeAnnualAxesNamPhaiV12` |
| Trung Châu | **`0.2.0`** | `modules/annual-axes/analyze.ts` (legacy path) |

Contracts: `getAnalysisStatus("annual-axes", { school: "nam-phai" })` → `0.12.0`.

Candidate id: `CANDIDATE-AAV12-CALIBRATED-DOMAIN-SIGNALS` ("calibrated" is part of the
historical id; the scores are **not** calibrated).
Internal module id string is still `annual-axes-v0.11-domain-engine`.

**Knowledge path quirk:** the shared V0.11 constants (projection, resonance) live under `knowledge/annual-axes/v0.10/`
(historical folder; version strings are `0.11.0`). See [Naming debt](#naming-debt).

## B. Version lineage table

| Version | Role | Runtime status | Mutable? | Doctrine | Production |
| --- | --- | --- | --- | --- | --- |
| V0.8 | Frozen kernel / annual-trigger mechanics | shared / frozen (`nam-phai-v08/`) | no | no | indirect (kernel) |
| V0.10 | Historical layered lineage | **HISTORICAL_RUNTIME_DEPENDENCY** via `v0.10-layered/` | do not reopen research | romance-semantic research-only | no |
| V0.11 | Previous release | comparison only; layers shared with V0.12 | **NO** | no PO numeric input | no |
| V0.12 | Released Annual Axes and V0.13 control | **RELEASED** | **NO** (same identity) | **none** | **YES** |
| V0.13 | Doctrine-augmented candidate | **ACTIVE_RESEARCH** | until decision freeze | versioned VERIFIED_PRIMARY bridge | no |
| V0.14 | V0.12 plus *Tân Biên* main-star readings | **RESEARCH_CANDIDATE** | until decision | sourced per palace | no |
| V0.15 | One palace reader for both schools, three layers at 2 : 3 : 5 | **RESEARCH_CANDIDATE** | until decision | `policy.v0.15.json` `sources` | no |

```mermaid
flowchart TB
  CC[Calculation Core / ChartData]
  C11[V0.11 previous release<br/>comparison only]
  R[Released Annual Axes V0.12<br/>registry only, immutable]
  C13[V0.13 active candidate<br/>doctrine augmented]

  CC --> C11
  CC --> R
  CC --> C13
  R -. controlled A/B .-> C13
```

## Why V0.12 was released

V0.11 computes the natal layer as `(support − pressure) / (support + pressure)`.
The amount of evidence cancels out, so one 1-point minor star gives the layer a
full ±1. V0.12 multiplies that direction by `min(1, mass / 4)`, the same damping
the Major Fortune layer already had. Layer weights, star rules, projection,
annual trigger, resonance and tanh mapping are unchanged.

Measured on 400 random Nam Phái charts × 12 years (2020–2031) × 6 axes. The star
removal row uses the first 60 of those charts, viewing 2026:

| | V0.11 | V0.12 |
| --- | --- | --- |
| Share of score variance that comes from the year viewed | 7% | 52% |
| Natal layer's share of weighted layer variance (nominal weight 0.30) | 90% | 24% |
| Largest score change from removing one natal minor star | 34.7 | 8.2 |
| Score range p5–p95 | 26.0–76.7 | 41.8–62.6 |

What the release does **not** fix: `audit` still ends in
`AAV12_STATIC_EVIDENCE_COVERAGE_INSUFFICIENT`, because the 70 star rules name
only two of the fourteen main stars (Vũ Khúc and Thái Âm, wealth only). V0.11
reads the same rules, so this is not a regression. All 70 rules are engineering
hypotheses without a textual source.

## C. Four-layer model (released V0.12)

Layers (all **domain** signals — never Palace Overview scores):

| Layer | Weight (`layered-balanced`) | Authority |
| --- | --- | --- |
| Natal Foundation | **0.30** | Engineering hypothesis / domain-engine static |
| Major Fortune | **0.25** | MF ordinal projected to domains |
| Annual Trigger | **0.35** | V0.8 annual domain kernel |
| Resonance | **0.10** | Engineering interaction policy |

These weights are **ENGINEERING_POLICY**, not classical doctrine.

### Released data flow

```text
ChartData
   ├── Natal Foundation   (V0.12 registry + AnnualDomainProjection, damped by evidence mass)
   ├── Major Fortune      (adapt-major-fortune)
   ├── Annual Trigger     (adapt-annual-trigger / V0.8 score-domain)
   └── Resonance
        │
        ▼
weighted compose (v0.10-layered/compose)
        │
        ▼
frozen V0.8 tanh normalization
        │
        ▼
six Annual Axes (health, family, wealth, career, social, romance)
```

## D. Domain projection

Knowledge: `knowledge/annual-axes/v0.10/domain-projection.json`
Semantics: **AnnualDomainProjection** — relevance of natal palaces to a
life-domain analysis. Nature: `ENGINEERING_HYPOTHESIS`.

Not: PalaceScoreProjection / contribution of Palace Overview scores.

## E. V0.12 — released, immutable, registry-only

| Field | Value |
| --- | --- |
| engine / knowledge | `0.12.0` |
| candidate | `CANDIDATE-AAV12-CALIBRATED-DOMAIN-SIGNALS` |
| formula | `v0.12-static-direction-activation-role-compose` |
| referenceMass | **4** (selected) |
| doctrine fallback | **NONE** (`doctrine-fallback.ts` removed in #244) |

Flow:

```text
physical/static natal facts
  → V0.12 registry scoring
  → direction
  → activation damping (referenceMass)
  → per-palace aggregation
  → domain natal signal
  → (same layered decade/annual/resonance compose primitives for research A/B)
```

**Why immutable:** V0.13’s A/B baseline. Changing V0.12 under the same
`0.12.0` identity invalidates published decisions/corpus (lesson from #242→#244).

## F. V0.13 — sole doctrine-augmented candidate

| Field | Value |
| --- | --- |
| engine / knowledge | `0.13.0` |
| candidate | `CANDIDATE-AAV13-DOCTRINE-AUGMENTED-STATIC` |
| formula | `v0.13-v12-static-plus-doctrine-fallback` |
| productionImpactAllowed | **false** |

Flow:

```text
V0.12 physical/static evidence
  │
  ├─ evidence exists for star → V0.12 wins (no doctrine numeric)
  │
  └─ missing physical-star direction
       ↓
     versioned doctrine bridge (knowledge/annual-axes/v0.13/)
       ↓
     VERIFIED_PRIMARY + EXACT_SECTION locator
       ↓
     natal/static condition resolution (fail closed)
       ↓
     engineering ordinal mass (weak/moderate/strong → 1/2/3; unspecified → null)
       ↓
     fallback evidence
```

Invariants:

- Doctrine conditions resolve from **natal/static** context only
- Annual / monthly / Major Fortune facts cannot satisfy natal doctrine
- Branch conditions use physical natal palace
- Transformation conditions use natal transformation facts
- Source claims keep `numericDelta = null`
- Ordinal → mass is **ENGINEERING RESEARCH POLICY**

V0.13 **does not** numerically consume `PalaceOverviewResult`, PO score, or
`rawAxes`.

## F2. V0.14 — main-star readings

`knowledge/annual-axes/v0.14/` grades what *Tân Biên* says about each main star
(alone or paired) in eight palaces: Phụ Mẫu, Phúc Đức, Điền Trạch, Quan Lộc,
Thiên Di, Tài Bạch, Tử Tức, Phu Thê. Each entry has a page number.

- The verdict (good, mixed, bad) is ours, from two separate readings of the same
  digital copy. 845 of 960 star positions agree. The 111 that do not are listed
  under `disputed` and score nothing; the book is silent on 4.
- Points are ±2 per palace, the value V0.8 already gave Vũ Khúc and Thái Âm.
  Those two V0.8 rules are removed here so no star counts twice.
- Excluded: Tật Ách (the book reads illness), Nô Bộc (read only as a pair with
  Mệnh) and Mệnh. The health axis therefore equals V0.12.

`npm run research:annual-axes-v014` (300 charts × 12 years): a main-star reading
reaches 78% of axes; the year viewed explains 24–35% of the variance on the five
axes that change, against 46–60% in V0.12. Release needs a separate PR.

## F3. V0.15 — one palace reader, three layers

Replaces the scoring model instead of adding to V0.12. Shared by both schools.

- `read-palace.ts` reads a palace from its main stars (brightness; borrowed from
  the opposite palace when empty), then helper stars, harmful stars and Tứ Hóa,
  then the opposite and trine palaces.
- It is read for three layers: birth chart, decade, year. Nam Phái uses the
  decade palace as the base for all six domains; Tiểu Hạn, the moving decade (lưu
  đại hạn) and the domain's annual palace share the year layer 1 : 1 : 2. Trung Châu uses each domain's own palace inside the decade and the year.
- Nam Phái palaces entered by a limit also read element relations (palace–Mệnh,
  palace–main star, star–Mệnh), always against Mệnh, with *Tân Biên* star elements.
- Trung Châu Tứ Hóa (`transformations.ts`) follow Vương Đình Chi: the layer's own
  count fully, the previous layer's half, older ones only when a later Hóa meets
  them. A Hóa Lộc is broken (0) by a Hóa Kỵ of the adjacent layer in the opposite
  palace or on the same star.
- Three crisis years he describes in *Đàm tinh* are tested on rebuilt charts. One
  (1983, marriage) is a known miss, kept as `it.fails`. The two rules below moved it
  from 77 to about 60; no further rule was added to fit it.
- Trung Châu palaces also read whether their main stars suit the domain
  (`star-meanings.trung-chau.v0.15.json`): *Tử Vi Đẩu Số Toàn Thư* volume 2, with
  Vương Đình Chi overriding it for the spouse palace. Tả Phụ and Hữu Bật count
  against romance.
- Each layer is compared with `reference.v0.15.json` (1,000 seeded invented
  births), so 50 is an ordinary year. After any policy change, regenerate it with
  `npm run -s research:annual-axes-v015 -- reference`; a test re-measures it.
- The 2 : 3 : 5 weights are fixed by an eight-row outcome table, tested row by row.
- Owner preview: `/tu-vi?khi-van=moi` shows V0.15 with a three-layer explanation
  (`explain.ts`) in the live score section. Nothing links to it.
- Magnitudes marked `ENGINEERING_POLICY` in the policy file are not from a book.

Still missing: star meanings by domain, star groups and Nam/Bắc Đẩu timing (Nam
Phái). Release needs a
blind expert review and a separate PR.

## G. Palace Overview boundary

```text
ANNUAL_AXES_PALACE_OVERVIEW_NUMERIC_DEPENDENCY = ZERO
```

Enforced by import-boundary tests and domain-engine independence tests.
Romance-semantic tooling under `v0.10-layered/romance-semantic/` is
**research explainability only** and is excluded from production import walks.

## H. Forbidden dependencies (Annual Axes)

| From | Must not |
| --- | --- |
| Released AA | import V0.13 analyzers; read `.research-artifacts` |
| V0.12 | depend on V0.13; host doctrine fallback |
| V0.13 runtime | import Palace Overview analyzers |
| Any AA numeric | consume PO score / rawAxes / PalaceOverviewResult |
| Monthly Flow | contaminate natal static foundation |

## I. Research scripts

```bash
npm run research:annual-axes-v011:validate
npm run research:annual-axes-v012:validate
npm run research:annual-axes-v013:validate
```

Artifacts under `.research-artifacts/` (gitignored). The old `research/annual-axes/`
decision notes were removed from the tree in `ef34c43` and remain in Git history.

## Naming debt

| Path | Current role | Why not renamed in docs PR |
| --- | --- | --- |
| `modules/annual-axes/v0.10-layered/` | **HISTORICAL_RUNTIME_DEPENDENCY** — hosts the released adapter and the layered compose shared by V0.11 and V0.12 | Wide import surface; rename needs dedicated refactor |
| `knowledge/annual-axes/v0.10/` | Stores **0.11.0** profile/projection constants | Same; version strings are authoritative |
| Function `analyzeAnnualAxesNamPhaiV10` | Implements **V0.11** comparison engine | API rename = breaking churn |

**Do not delete** `v0.10-layered/` because “V0.10 is old.”
