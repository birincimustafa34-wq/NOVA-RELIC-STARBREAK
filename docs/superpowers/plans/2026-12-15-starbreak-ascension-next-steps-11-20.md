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

### Stage 14 — Boss Combat Readability (2.5.0) — COMPLETE
- Added per-world boss Codex intelligence: the five Nova Prime mid-bosses and five major bosses, plus dedicated mid-boss/major-boss entries for Pyraxis, Glaciera and Verdant-9.
- Added named attack signatures, three phase-counterplay notes and a live HUD prompt that describes the current warning and matching response.
- Rebuilt warning geometry to match the actual attack: fan sectors, radial spokes, charge corridors, crossfire fans, rotating beam/lattice strips and the Gravity Sovereign pull boundary.
- Preserved boss HP, damage, projectile counts, cooldowns, campaign progression and existing save data.
- Added deterministic rule-profile, attack mapping, data immutability and runtime integration tests.
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed.

### Stage 15 — Mechanically Distinct Elite Traits (2.6.0) — COMPLETE
- Added two deterministic traits: Phase Step (a short warned lateral reposition) and Arc Guard (a temporary frontal damage guard).
- Each elite receives at most one trait. Minions and specialist types whose existing mechanics conflict with the traits are excluded.
- Added planet-tinted visual marks and clear pre-action tells. Phase Step is capped to a 90-pixel displacement; Arc Guard expires automatically and can be bypassed from behind.
- Preserved elite stat multipliers, spawn selection, rank caps, enemy budgets, campaign progression and save data. No new projectile/minion entities or runtime dependencies.
- Added deterministic profile, invalid-input, unchanged-stat and runtime integration regressions.
- GitHub Actions run 49632835322 passed: both syntax checks and 185/185 tests. No manual browser, device or FPS/thermal testing was performed.

### Stage 16 — Relic Synergy Paths (2.7.0) — COMPLETE
- Added four deterministic, explicit combinations from existing upgrade ranks: Overclock ×2 + Chain Arc, Phase Weave + Phase Echo, Prismatic Pyre + Thermal Infusion, and Aegis Matrix + Aegis Orbit.
- Bonuses are fixed at the unlock threshold: 6% shorter primary-shot interval, 12% more dash-wake damage, 12% more burn damage per tick, or +0.4 shield regeneration per second after the existing seven-second recovery delay. Additional ranks do not compound the bonuses.
- Upgrade choices preview the synergy they will forge; the unlock toast, build report and Pilot Archive expose the active path.
- Derived all effects from the existing rank map. No save-schema, rank-cap, enemy/projectile budget, campaign progression or runtime dependency changes.
- Added tests for empty profiles, every combination, thresholds, bounded modifiers, immutability, build reporting, archive output and runtime integration.
- GitHub Actions run 49637929066 passed both syntax checks and 189/189 tests. No manual browser, device or FPS/thermal testing was performed.

### Stage 17 — Planetary Arena Interactions (2.8.0) — COMPLETE
- Added one optional, clearly marked device to eligible non-boss stages from Stage 02, with a single-device cap and no collision barrier.
- Nova Prime: Rift Conduit radial damage pulse; Pyraxis: Caldera Vent short burn bloom; Glaciera: Cryo Lattice enemy slow; Verdant-9: Spore Ward temporary incoming-damage reduction.
- E / INTERACT and a dedicated touch button activate the device only within its approach radius. Each effect has a bounded lifetime and a 22–26 second cooldown.
- Stage 01 and all boss stages are excluded. Existing movement space, boss readability, save schema, enemy/projectile budgets and runtime dependencies remain unchanged.
- Added deterministic tests for all world profiles, invalid/boss-stage exclusions, activation gates, cooldown/lifetime data and keyboard/touch integration.
- GitHub Actions run 49641110793 passed both syntax checks and 193/193 tests. Browser playthrough, device testing and FPS/thermal benchmarking were not performed.

### Stage 18 — Expedition Challenge Protocols (2.9.0) — COMPLETE
- Added three deterministic optional modifiers: Rift Pressure (16% faster hostile arrival), Glass Frame (25% less hull and shield capacity), and Deadly Signal (18% more direct and burn damage received).
- Standard Expedition preserves the original combat and score values. Challenge score bonuses are calculated only for the separate challenge records; they do not multiply normal campaign score or progression.
- Added a dedicated protocol selection screen after planet selection, with fixed modifiers and score bonuses shown before launch.
- Added the independent versioned `novaRelicChallenges` local record: per-world/per-challenge best scores and up to eight recent runs. Invalid data is normalized; blocked storage keeps records in memory for the session.
- Pilot Archive shows both best scores and recent challenge runs. Existing progression profile version and save semantics are unchanged.
- Added deterministic profile, baseline, score, corrupt-record, bounded-history and runtime/UI regression tests.
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed.

### Stage 19 — Input and Accessibility Pass (3.0.0) — COMPLETE
- Preserved WASD / arrow movement, mouse aim-and-hold fire, Space dash, Q pulse, E interact, P pause and M mute; added F assisted auto-aim fire.
- Added standard-mapped Gamepad API support: left stick movement, right stick aiming, right trigger fire, A dash, B pulse, X interact and Start pause. D-pad navigates menus; A selects and B backs out where applicable.
- Added accessible modal dialog semantics, initial focus, Tab focus trapping, arrow/Home/End navigation, Escape return behavior and canvas focus restoration.
- Made touch action buttons accessible through click activation and retained pointer-based hold fire. Window blur and pointer cancellation clear held input.
- Added OS reduced-motion preference and a settings toggle that suppresses camera shake and interface transitions.
- Added visible focus outlines, minimum 44px button height, enlarged navigation targets, forced-colors styles, ARIA labels/shortcuts, and screen-reader control help linked to the canvas.
- No key-remapping UI was added; original keyboard defaults remain. Existing save schemas, combat balance, challenge records, entity caps and offline runtime are unchanged.
- GitHub Actions run [49651737383](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49651737383) passed both syntax checks and 202/202 regression tests.
- Browser playthrough, real gamepad/physical-device testing, touch hardware checks, screen-reader audit and FPS/thermal benchmarking were not performed.

### Stage 20 — Balance, Performance and Release Validation (3.1.0) — COMPLETE
- Added 20 new planet-exclusive enemies, five per world. The four main enemy rosters now share no species; Verdant-9 no longer reuses the eight Nova Prime main enemies.
- Added unique attack loops, stats, encounter roles, staged unlocks, Codex descriptions/counterplay, visual silhouettes and telegraphed warning patterns for all 20.
- New signature attacks cover portal flanks, refraction/echo volleys, gate crossfire, rotating-gap rings, burrows, cinder charges, cleaves, sequential vents, thermal walls, cryo waves, ice barricades, mirrored shards, frostfields, glide wakes, root leaps, pollen clouds, thorn pods, repair pulses and root barriers.
- Added active-type caps and reused the existing 150 enemy-projectile / 110 enemy-hazard bounds. Runtime profiles are cached, AI/telegraph helpers shared, Manta trails intervalled at 0.08s, and mine/field/ring contact uses swept movement checks.
- GitHub Actions run [49658992706](https://github.com/birincimusta34-wq/NOVA-RELIC-STARBREAK/actions/runs/49658992706) passed syntax checks and 206/206 regression tests.
- No manual browser playthrough, real hardware testing, or empirical FPS/thermal benchmark was performed. Balance is automated/source-level verified, not human-playtest certified.
- See QA report: `docs/testing/2026-12-16-starbreak-3-1-0-planetary-enemy-overhaul.md`.
- 3.1.1 follow-up: Avalanche Manta unlock moved to Glaciera Stage 14; regression coverage now checks every planet's full roster against the world's playable campaign length. GitHub Actions [run #49663089871](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49663089871) passed 207/207 tests and both syntax checks.


- 3.1.2 follow-up: corrected Thorn Titan's three-line attack to a true four-lane root cross and gave it a four-arm fortress silhouette distinct from Thornback. Encounter role selection now skips roles whose native types have not unlocked; Verdant-9's Broodmother fills the swarm role. Regression coverage now checks 20 unique signature mechanics and all playable planet-stage encounter plans (16 spawn indices per stage). GitHub Actions [run #49665592587](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49665592587) passed both syntax checks and 210/210 tests. No manual combat playthrough or empirical FPS/thermal benchmark was performed.

## Current status
- [x] Stage 11 implementation and regression coverage.
- [x] Stage 12 implementation and regression coverage.
- [x] Stage 13 implementation and regression coverage.
- [x] Stage 14 implementation and regression coverage.
- [x] Stage 15 implementation and regression coverage.
- [x] Stage 16 implementation and regression coverage.
- [x] Stage 17 implementation and regression coverage.
- [x] Stage 18 implementation and regression coverage.
- [x] Stage 19 implementation and regression coverage.
- [x] Stage 20 implementation and regression coverage.
