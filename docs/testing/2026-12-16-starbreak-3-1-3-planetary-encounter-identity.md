# NOVA//RELIC — STARBREAK 3.1.3
## Planetary Encounter Identity — QA Report
**Date:** 2026-12-16  
**Scope:** Planet-specific encounter pacing, full roster separation, release integrity and entity-budget regression.

### Changes verified

- **Glaciera:** its director cycle now asks for `tank`, `skirmish`, `artillery`, `support`, `control` and `striker`. Every role is represented in the playable roster. The unsupported `pressure` slot was removed.
- **Verdant-9:** its cycle now uses `striker`, `swarm`, `artillery`, `control`, `support` and `tank`. This maps to the world’s pouncer, brood, seed weapons, pollen/root control, mycelial support and thorn guardian identity. It no longer requests a `skirmish` role absent from its roster.
- **All four planets:** full roster IDs are checked for cross-world duplicates. All 20 newly added planetary species still have their dedicated mechanic profiles and existing Codex counterplay checks.
- **Unlock integrity:** the regression suite scans every playable stage and multiple spawn ordinals, asserting that encounter plans choose only unlocked species and do not fall back to mixed rosters.
- **Thorn Titan:** its four-lane root attack and distinct body silhouette remain covered by existing Stage 20 regression checks.
- **Performance safeguards:** 24 active enemy / 30 total enemy limits, 150 enemy projectile and 110 hazard caps remain unchanged. Each of the 20 planet-exclusive enemies retains a per-type active cap of one or two.

### Automated verification

- GitHub Actions run: [#49666217974](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49666217974)
- Result: **success**
- JavaScript syntax checks: `game-rules.js` and `game.js` passed.
- Regression suite: **213 tests passed, 0 failed**.
- Release marker: `ASCENSION UPDATE 3.1.3`.
- Script cache key: `planetary-encounter-identity-20261216d`.

### Not performed

No manual browser combat playthrough, extended campaign playtest, physical-device test, FPS measurement or thermal benchmark was run in this pass. The entity caps and cached profiles are source-level safeguards, not measured performance results.

### Release assessment

**Automated checks pass.** The encounter director now uses roles supported by each planet's own roster, while species identities remain exclusive across worlds and runtime entity budgets remain unchanged. The next validation layer is hands-on combat pacing and device benchmarking; no claim is made that these have already been completed.
