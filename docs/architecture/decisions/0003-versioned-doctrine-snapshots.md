# ADR-0003: Versioned doctrine snapshots

**STATUS: ACCEPTED**

## Decision

Research candidates may snapshot sourced qualitative claims into
candidate-specific knowledge packs to avoid runtime coupling to other modules’
doctrine loaders.

## Consequences

- V0.13 owned the first Annual Axes snapshot; it was retired on 2026-12-28
- Claims keep `numericDelta=null`; ordinal→mass is engineering policy
- Snapshot integrity tests verify copy-faithfulness to the canonical catalog
- Runtime independence does not erase provenance obligations
