# NOVA//RELIC — STARBREAK 3.1.2 QA Report
## Planetary Identity and Encounter Pacing Hotfix

**Date:** 2026-12-16  
**Scope:** Thorn Titan attack geometry and visual identity; role-aware encounter scheduling; planet roster and mechanic uniqueness regression coverage.  
**Primary gameplay commit:** `fbf6113038b594c470fabeec974d685f74972105`  
**Encounter scheduling commits:** `4ad5ee6f37a78dbc7ded04daec5785c91fbb1161`, `00dc138bc62a38683f278f4cbc34e18462227742`  
**Release marker/cache commit:** `6838eb90a90926da5fbb4e7a4ee4a51ad2bcbbaf`  
**Final test assertion commit:** `f4d9a2f808a1599d3d1b00f9c2315c3c8aeeebd3`  
**GitHub Actions:** [Run #49665592587](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49665592587)  
**Result:** PASS — 210/210 tests

## Findings and fixes

### Thorn Titan did not match its documented attack

The Verdant-9 Thorn Titan profile and Codex described a four-lane root cross, but the runtime only emitted three root lines. The attack was a T shape, not a complete cross.

- Added the missing fourth direction.
- Rebuilt Thorn Titan's body as a central core with four broad root arms.
- Removed its previous radial spiked-star treatment, which visually overlapped with Verdant-9's Thornback.

### Encounter roles could appear before their native enemies unlocked

The role cycle previously fell back to any currently unlocked type when the scheduled role had no unlocked species. This made some early waves less intentional.

- Encounter planning now scans forward through the planet's own role cycle and selects the next role that has at least one unlocked species.
- Unknown future enemy IDs still retain a deliberate fallback for forward compatibility.
- Verdant-9's role cycle was reshaped around its striker, swarm, artillery, skirmish, control, support and tank identities.
- Broodmother now occupies the swarm role to make its minion/brood behaviour part of the intended swarm encounters.

## Planet identity and coverage

The four main planet rosters remain disjoint: no main enemy species is shared between Nova Prime, Pyraxis, Glaciera and Verdant-9. The existing 20 new planetary enemies still have 20 distinct signature mechanic identifiers.

Automated coverage includes:
- 20 planet-exclusive species and unique signature-mechanic identifiers.
- Thorn Titan's four-direction attack array and its dedicated four-arm render branch.
- Enemy unlock and encounter-plan availability over every playable stage: Nova Prime (25), Pyraxis (18), Glaciera (15), Verdant-9 (20).
- 16 deterministic spawn indices per campaign stage.
- Existing per-type special enemy caps and bounded projectile/hazard creation checks.

## Performance and compatibility

The change adds no new entity type, asset, runtime dependency, external network request or save-data field. Existing limits remain in force: 30 total enemies, 150 enemy projectiles and 110 enemy hazards; planetary specials retain their explicit per-type active caps. These are code-level safeguards, not a measured device benchmark.

## Automated verification

GitHub Actions run #49665592587 completed successfully:
- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — **210 passed, 0 failed**.

## Verification limits

This release has source-level review and automated regression coverage. It has **not** had a manual full campaign/combat playthrough, physical-device test, FPS benchmark, frame-time capture, or thermal stress test. The 3.1.2 hotfix is therefore automated-QA verified, not human-playtest or hardware-performance certified.
