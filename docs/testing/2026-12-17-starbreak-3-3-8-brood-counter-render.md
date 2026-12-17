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

GitHub Actions PR validation [#50156818543](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50156818543) and branch push validation [#50156801506](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50156801506) both completed successfully.

- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — **239/239 passed, 0 failed**.
- The added source regression test confirms the render readout counts living Sporelings through a direct loop and does not call `.filter()` in that block.

## Not performed

Manual browser playtesting, a full combat run, physical-device checks, and FPS/thermal benchmarking are not claimed. The change removes one temporary render-time array allocation; it does not establish a measured frame-rate gain.
