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

### Stage 12 — Planetary Encounter Director (2.3.0) — COMPLETE
- Added deterministic role cycles tailored to Nova Prime, Pyraxis, Glaciera and Verdant-9.
- The runtime selects from the scheduled role while preserving random variety among matching enemy species.
- Added paired control-effect guards and retained per-archetype caps, unlock stages and the forced Siphon/Splitter cadence.
- Unmapped future enemy IDs retain the existing random-selection fallback; unknown planet profiles are not forced into a known planet's schedule.
- Added deterministic tests for planet identity, stage unlocks, conflict handling and fallback behaviour.

### Stage 13 — Planet Contracts 2.0 (2.4.0) — COMPLETE
- Added three-node optional side contracts to eligible non-boss stages from Stage 02, without replacing the existing stage mission rotation.
- Nova Prime: scan Rift Resonators; Pyraxis: Phase-Dash through Magma Vents; Glaciera: use Relic Pulse near Cryo Anchors; Verdant-9: channel while stationary inside Spore Nests.
- Added distinct world markers, a dedicated HUD line, deterministic node placement and bounded score rewards.
- Unfinished side contracts expire without counting as mission failures or blocking stage/boss progression. No save-schema changes.
- Added pure profile/action tests and runtime integration regressions.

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
- [x] Stage 12 implementation and regression coverage.
- [x] Stage 13 implementation and regression coverage.
- [ ] Stages 14–20 are planned, not implemented.
