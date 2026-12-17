# STARBREAK 3.3.8 — Brood Counter Render Allocation Cleanup

**Date:** 2026-12-17  
**Base:** `9b210a1c2f4f439e261b788b3f92702f8d89bf8f`  
**Branch:** `feature/brood-counter-render-cleanup-20261217`

## Change

The Verdant Broodmother's `BROOD n/4` readout previously called `game.enemies.filter(...)` while drawing the enemy. That created a temporary array on every render frame while a Broodmother was visible.

The readout now uses a direct loop over the existing enemy array. It still counts only living Sporelings and renders the same label.

## Preserved constraints

- Broodmother summon cadence and profile values.
- Four-Sporeling local cap and global 30-enemy cap.
- Existing enemy roster, damage, attack timing, progression and save data.
- Existing 24 active-enemy, 150 hostile-projectile and 110 hazard caps.
- No new entities, arrays, dependencies, persistent fields or network calls.

## Automated validation

The PR CI result will be added after the workflow completes. The regression suite includes a source assertion that the brood readout uses the direct loop and contains no filtered-array call.

## Not performed

Manual browser playtesting, a full combat run, physical-device checks, and FPS/thermal benchmarking are not claimed. The change removes one temporary render-time array allocation; it does not establish a measured frame-rate gain.
