# STARBREAK 3.3.9 — Basalt Bulwark Profile Allocation Cache

**Date:** 2026-12-18  
**Base:** `8dcf0f9c1955b8dfee8baf6bec6b73861bc77085`  
**Branch:** `feature/basalt-bulwark-profile-cache-20261218`

## Change

`Rules.basaltBulwarkProfile()` returns a new object containing fixed guard settings. The gameplay runtime previously called it in three repeated paths: incoming damage handling, the per-frame Basalt Bulwark update, and the active guard telegraph renderer.

The runtime now creates one frozen `BASALT_BULWARK_PROFILE` at initialization and reuses it in all three places. The helper definition in `game-rules.js` and its public behavior are unchanged.

## Preserved constraints

- Guard warning duration, active duration, cooldown, arc half-width, damage multiplier and turn rate.
- Basalt Bulwark movement, guard activation timing, damage reduction and telegraph geometry.
- Enemy/projectile/hazard caps, enemy roster, progression, save data and all other combat behavior.
- No new entities, per-frame buffers, persistent fields, dependencies or network calls.

## Automated validation

PR validation and the final run IDs will be recorded here after GitHub Actions completes.

- `node --check game-rules.js` — pending.
- `node --check game.js` — pending.
- `node --test tests/game-rules.test.cjs` — pending.

## Not performed

Manual browser combat, physical-device checks and FPS/thermal benchmarking are not claimed. This change removes repeated profile-object construction; it does not establish a measured frame-rate gain.
