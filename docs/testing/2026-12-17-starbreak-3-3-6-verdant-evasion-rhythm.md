# NOVA//RELIC — STARBREAK 3.3.6 QA Report
## Verdant Colossus: Evasion Rhythm Adaptation

**Date:** 2026-12-17  
**Branch:** `feat/verdant-evasion-rhythm-20261217`  
**Base commit:** `79968e9115da65889b74b5600e847bfaeace685c`  
**Pull request:** pending creation

## Delivered behavior

Verdant Colossus now considers two complementary pilot signals when selecting Phase III Thorn Canopy:

- The existing smoothed horizontal drift still determines the normal first-gap response.
- During the Verdant Colossus encounter, intentional horizontal direction changes (movement magnitude at least 0.36 of normalized speed) add to a short-lived evasion-rhythm score.
- The score is capped at 3, decays at 0.38 per second, and ignores neutral movement. Its first observed direction does not count as a reversal.
- At a score of 1.25 or higher, the boss flips the first gap orientation. The adaptation is labelled **THORN CANOPY // RHYTHM COUNTER**.
- The selected route is frozen at attack selection. The existing 1.12-second warning, three alternating gaps, six root-hazard segments and 2.65-second hazard lifetime are unchanged.

## Implementation and performance scope

- The new memory consists of two scalar fields on the existing player object.
- The update is constant-time. No history array, new entity/projectile/hazard, per-frame geometry scan, save field or network dependency is added.
- Root damage, the 0.42-second root duration, existing Mycelial Network anchor destruction and charged Relic Pulse counterplay are unchanged.
- Existing hard bounds remain 24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards.

## Automated verification

Four new regression tests cover reversal accumulation, score decay and invalid input, canopy orientation threshold/fallback, and runtime integration / visible counterplay. GitHub Actions verification is pending; no pass count is claimed in this draft.

## Manual verification

Manual browser combat playtesting, physical-device testing and FPS/thermal benchmarking have not yet been performed.
