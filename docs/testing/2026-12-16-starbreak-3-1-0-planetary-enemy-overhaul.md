# NOVA//RELIC — STARBREAK 3.1.0 / 3.1.1 QA Report
## Stage 20: Planetary Enemy Overhaul

## 3.1.1 follow-up — Glaciera unlock correction

The 3.1.0 roster audit found that Avalanche Manta was scheduled to unlock at Stage 17, but Glaciera's playable campaign contains only 15 stages. The hotfix moves its unlock to **Stage 14**, a regular stage before the Stage 15 finale. A new regression test checks that every scheduled enemy across all four worlds is reachable within that world's actual campaign length, and explicitly checks Avalanche Manta's Stage 13/14 boundary.

The original 3.1.0 test run below remains the historical result for that release. The 3.1.1 hotfix was verified by GitHub Actions [run #49663089871](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49663089871): both JavaScript syntax checks passed and **207/207** regression tests passed.


**Date:** 2026-12-16  
**Quality workflow:** [GitHub Actions run 49658992706](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49658992706)  
**Source tested:** final Stage 20 gameplay, rule tables, 3.1.0 release shell and regression suite  
**Result:** PASS

## Summary

Stage 20 adds **20 new planet-exclusive enemy types**, five for each of the four worlds. The main enemy rosters now have no overlapping species between Nova Prime, Pyraxis, Glaciera and Verdant-9. In particular, Verdant-9 no longer recycles the eight Nova Prime enemies that previously made the final world feel too familiar.

Each new enemy has its own stats, encounter role, unlock stage, Codex description, counterplay text, runtime AI routine and distinctive canvas silhouette. The special attacks use visible warning tells and different shapes/effects rather than relying on a name or palette change.

## New planetary species

| Planet | New species | Signature mechanics |
|---|---|---|
| Nova Prime | Rift Reaver, Prism Sentry, Echo Stalker, Fold Marauder, Void Harrier | Portal flank, refracted fan, delayed echo shots, paired-gate crossfire, rotating-gap radial wave |
| Pyraxis | Slag Burrower, Ember Bomber, Obsidian Reaver, Vent Caller, Ash Mason | Subsurface eruption, delayed cinder charges, frontal cleave, staggered vent chain, thermal wall |
| Glaciera | Frost Howler, Crystal Mason, Mirror Stag, Snow Seer, Avalanche Manta | Expanding cryo-wave, triangular ice barricade, mirrored shard feint, drifting frostfield, diagonal glide with icy wake |
| Verdant-9 | Vine Pouncer, Pollen Hexer, Seed Mortar, Mycelial Oracle, Thorn Titan | Root-jump ambush, pollen bloom, three armed pods with thorn bursts, nearby-hostile repair pulse, three-arm root cross with an escape quadrant |

### Unlock pacing

- Nova Prime: stages 3, 5, 8, 13 and 18.
- Pyraxis: stages 1, 4, 7, 11 and 16.
- Glaciera: stages 1, 4, 7, 12 and 14 (3.1.1 correction; Avalanche Manta now unlocks before the Stage 15 finale).
- Verdant-9: stages 1, 4, 8, 12 and 16.

The Codex and staged roster data expose these types as they unlock. The existing Nova splitter fragment and Verdant sporeling remain planet-specific support/minion entries.

## Combat, readability and balance safeguards

- Each species has a separate attack loop with profile-defined warning time, cooldown, range and damage scaling.
- Attack tells communicate the safe response: marked exit rings, firing lanes, timed blast circles, expanding waves, ice lines, frost/pollen fields and root barriers.
- New enemies use a dedicated active-type cap: one at a time for most species, with a cap of two for selected skirmishers.
- All special projectiles share the existing **150 enemy-projectile cap**; new line hazards share the existing **110 enemy-hazard cap**.
- Burrowed Slag Burrowers are hidden from damage/contact until they emerge.
- Ring, field and proximity-mine collision checks account for swept pilot movement, reducing dash-through misses.
- Mycelial Oracle's pulse can repair and briefly accelerate nearby hostiles; its support range and tell are visible.
- Encounter role conflicts were added to avoid stacking selected combinations with overlapping attack lanes.

## Performance-oriented implementation

- Runtime enemy profiles are cached once rather than cloned during each update.
- Shared AI movement/tell/damage helpers replace repeated per-enemy helper closures.
- Shared telegraph draw helpers avoid recreating line/circle closures for every enemy render.
- Avalanche Manta leaves trail segments at a bounded 0.08-second interval instead of every simulation frame.
- New hazard/projectile creation respects existing array caps.
- No runtime dependency, CDN call or new network asset was introduced.

These are structural safeguards, not a measured FPS claim. No FPS improvement is reported.

## Automated verification

GitHub Actions run [#49658992706](https://github.com/birincimusta34-wq/NOVA-RELIC-STARBREAK/actions/runs/49658992706) passed:

- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — **206 passed, 0 failed**.

Regression coverage verifies:
- exactly 20 additions and five assigned to each planet;
- no overlapping main-enemy species across planet rosters;
- each new species has positive combat stats, Codex/counterplay metadata, a mechanic profile, an AI branch and a distinct render case;
- attack projectiles/hazards are capped and telegraphed;
- player sweep collision checks for fields/mines;
- true distance-based movement, profile caching and intervalled glide trails;
- release 3.1.0 and cache-key updates.

## Verification limits

The CI suite and JavaScript syntax checks passed. I did not perform a manual browser playthrough, cross-browser visual review, real controller/device testing, mobile touch testing, or screen-reader audit. No gamepad, GPU, CPU, FPS or thermal benchmark was run. Therefore this report makes no empirical performance or balance-completion claim; balance is covered by source-level profiles and regression checks, not measured human playtesting.
