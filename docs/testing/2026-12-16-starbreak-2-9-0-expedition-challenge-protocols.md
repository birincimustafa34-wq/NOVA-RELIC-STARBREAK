# NOVA//RELIC — STARBREAK 2.9.0 QA Report
## Expedition Challenge Protocols

**Date:** 2026-12-16  
**Source commit tested:** `f80a7affa77ccf5b4fc0a17aab7b2dbe3d4eb9ed`  
**Quality workflow:** [GitHub Actions run 49648991005](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49648991005)  
**Result:** PASS

## Change summary

- Added four fixed protocol profiles: Standard Expedition, Rift Pressure, Glass Frame and Deadly Signal.
- Rift Pressure increases hostile arrival cadence by 16% and grants a +20% challenge-record score multiplier.
- Glass Frame reduces starting hull and shield capacity by 25% and grants a +30% challenge-record score multiplier.
- Deadly Signal increases direct and burn damage received by 18% and grants a +25% challenge-record score multiplier.
- Standard Expedition keeps every modifier at 1.0 and creates no challenge-only record.
- Challenge score is calculated separately from the base run score. It does not apply a multiplier to the normal score, personal-best score or progression data.
- Challenge records use the independent local-storage key `novaRelicChallenges`, with record version 1, per-world/per-challenge best scores and up to eight recent runs.
- Invalid, unsupported or malformed saved data is normalized. Storage exceptions fall back to the in-memory record for the current session.
- The protocol selection is shown after world selection; challenge results, best scores and recent entries appear in the Pilot Archive.

## Automated verification

The `node-quality` job completed successfully:

- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — **198 passed, 0 failed**.

Stage 18 regression coverage verifies the unchanged standard profile, each fixed modifier and challenge bonus, copied/deterministic profile data, score calculations, unsupported and corrupt record normalization, per-world best scores, the eight-entry recent-run bound, and runtime/menu/archive wiring.

## Preserved constraints

- Existing campaign progression data remains version 1 and keeps its previous record shape.
- The new challenge history does not add fields to the existing campaign save.
- Existing entity and projectile limits are unchanged.
- No external runtime dependencies, CDNs, remote persistence or telemetry were added.
- The score multiplier is confined to challenge score records; it does not inflate the underlying run score.

## Verification limitations

Automated tests and syntax checks passed. A manual browser playthrough, physical-device checks, performance profiling, FPS benchmarking and thermal testing were not performed. No measured gameplay or performance improvement is claimed.
