# STARBREAK Ascension II — Steps 11–20

**Goal:** Continue the ten-step campaign expansion after the original Stages 1–10, adding clearer combat intelligence, deeper planet identity, stronger run variety and a final reliability pass.

**Architecture:** Preserve the current vanilla Canvas runtime. Pure profiles, progression rules and deterministic selection belong in `game-rules.js`; simulation and rendering stay in `game.js`; presentation belongs in `index.html`; all balance and source invariants are covered by `tests/game-rules.test.cjs`.

## Global constraints

- No new runtime dependencies, external assets, CDN calls, telemetry, accounts or server-side persistence.
- Keep all enemy, projectile, hazard, effect and minion counts bounded.
- Telegraph every damaging hostile action and preserve visible counterplay.
- Preserve existing planet identities; do not turn one planet's roster into another planet's higher-stat reskin.
- Existing save data must remain readable. Add versioned migrations only when a later step changes persistent data.
- Each step must include deterministic regression tests and an honest verification record.

## Steps

### Stage 11 — Hostile Field Manual (2.2.0) — COMPLETE
- Add elemental affinity, danger tier and counterplay metadata to every Codex entry.
- Reveal tactical information only after the relevant hostile has been discovered.
- Preserve discovery and defeat records, combat stats, and the four planetary spawn tables.
- Validate complete metadata coverage for every roster entry and Splitter Fragment.

### Stage 12 — Planetary Encounter Director
- Replace purely independent specialist selection with deterministic, bounded encounter compositions.
- Preserve per-archetype caps; prevent incompatible control effects from stacking into an unavoidable lock.
- Give each world a distinct mix of pressure, artillery, control and support roles.
- Keep a random fallback for unexpected or future enemy IDs.

### Stage 13 — Planet Contracts 2.0
- Add optional planet-specific contract variants that complement, rather than replace, the existing survival/elimination/data/relay-defense mission types.
- Give each world its own objective verbs and visual markers.
- Keep failure non-blocking and rewards capped; boss encounters remain intact.

### Stage 14 — Boss Combat Readability
- Add per-planet boss Codex intelligence, attack naming and explicit phase-counterplay prompts.
- Ensure warnings describe the real safe zone, not merely the attack's origin.
- Do not increase boss HP or damage as a substitute for new mechanics.

### Stage 15 — Mechanically Distinct Elite Traits
- Add a small, curated set of elite traits that alter behavior rather than only HP/damage.
- Restrict each elite to one primary trait at a time, with a unique visual mark and tell.
- Keep elite combinations readable and bounded on mobile-sized arenas.

### Stage 16 — Relic Synergy Paths
- Add transparent synergies for existing upgrade combinations.
- Keep synergy bonuses explicit in the build summary and Pilot Archive.
- Use caps and tests to avoid multiplicative runaway damage or permanent defensive loops.

### Stage 17 — Planetary Arena Interactions
- Add one optional, clearly telegraphed arena interaction per world.
- Interactions must create tactical choices and have cooldowns, lifetimes and object caps.
- Preserve the current movement space and boss-stage readability.

### Stage 18 — Expedition Challenge Protocols
- Add optional challenge modifiers with clear descriptions and deterministic rule profiles.
- Keep base campaign progression unchanged when no modifier is selected.
- Store challenge records locally with safe handling of blocked or corrupt storage.

### Stage 19 — Input and Accessibility Pass
- Audit keyboard, mouse, pen, touch, and gamepad behavior where browser support permits.
- Add remapping only with safe defaults and keyboard navigation for all new menus.
- Preserve reduced-motion behavior and minimum touch target sizes.

### Stage 20 — Balance, Performance and Release Validation
- Review combat combinations and stage pacing across all four worlds.
- Run automated tests, syntax checks, browser smoke checks, and repeatable profiling where available.
- Publish measured results only when the benchmark environment and procedure are recorded.
- Update release notes, cache keys, test evidence and deployment checks.

## Current status
- [x] Stage 11 implementation and regression coverage.
- [ ] Stages 12–20 are planned, not implemented.
