# NOVA//RELIC — STARBREAK 3.1.1 QA Report
## Glaciera Roster Unlock Hotfix

**Date:** 2026-12-16  
**Scope:** Correct one inaccessible enemy unlock and guard all four planet rosters against campaign-length mismatches.  
**Source commit:** `51c7fc95c233a9e9ed7c8be24c89517ee1e90713`  
**GitHub Actions:** [Run #49663089871](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49663089871)  
**Result:** PASS

## Issue found

Glaciera has a 15-stage campaign, but the 3.1.0 unlock table placed Avalanche Manta at Stage 17. That meant this fifth Glaciera-exclusive enemy could not appear during the planet's playable campaign.

## Fix

- Moved Avalanche Manta's unlock from Stage 17 to Stage 14.
- Stage 14 is a regular combat stage; the Stage 15 finale remains the campaign boss encounter.
- No enemy stats, attacks, telegraph timing, roster identity, wave pacing, save format or performance caps were changed.
- Updated the runtime and static 3.1.1 release markers and refreshed the script cache key.

## Regression protection

A new Stage 20 test now iterates over the full scheduled roster for each world and ensures every species is unlockable within that world's playable campaign length:

| Planet | Campaign stages | Last roster unlock |
|---|---:|---:|
| Nova Prime | 25 | 19 |
| Pyraxis | 18 | 16 |
| Glaciera | 15 | 14 |
| Verdant-9 | 20 | 16 |

The test also checks Avalanche Manta's exact unlock boundary: unavailable at Glaciera Stage 13, available at Stage 14, before the Stage 15 finale.

## Automated verification

GitHub Actions run #49663089871 completed successfully:

- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — **207 passed, 0 failed**.

## Verification limits

This hotfix was checked through source inspection and automated regression tests. No additional manual combat playthrough, hardware/device test or FPS/thermal benchmark was performed for the Avalanche Manta encounter.
