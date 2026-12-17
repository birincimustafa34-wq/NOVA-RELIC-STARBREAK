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

GitHub Actions PR validation [#50162085784](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50162085784) completed successfully on commit `73ff5ceabf1a2c5b48b2299e68455db5a24fdacd`.

- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — **240/240 passed, 0 failed**.
- The added regression test verifies exactly one `Rules.basaltBulwarkProfile()` construction and confirms that damage handling, the per-enemy AI update and guard telegraph rendering all read the shared frozen profile.

## Not performed

Manual browser combat, physical-device checks and FPS/thermal benchmarking are not claimed. This change removes repeated profile-object construction; it does not establish a measured frame-rate gain.
