# NOVA//RELIC — STARBREAK 3.3.3 QA Report
## Verdant Boss Relic Pulse Counterplay

**Date:** 2026-12-16  
**Branch:** `feat/verdant-pulse-counterplay-20261216`  
**Validated commit:** `3af4c5864757f9d8456007fbe1598bbedd995ef7`  
**Pull request:** [#39 — Add Relic Pulse counterplay to Verdant Colossus](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/pull/39)

## Delivered behavior

Verdant Colossus' Mycelial Network now offers two counterplay paths:

1. **Weapon fire:** hit the glowing seed anchor directly. The existing anchor HP and swept projectile collision path remain in place.
2. **Relic Pulse:** trigger a fully charged Pulse while the player is within 170 game units plus the anchor's collision radius. The Pulse consumes its normal charge and destroys an eligible Verdant boss anchor, immediately severing the linked root wall and Mycelial Bloom field.

The alternate counter is gated to `verdant-9` and only scans active network anchors once per Pulse activation. The scan does not run in the frame loop. Existing network severing, effects, and feedback are reused; no new runtime entities are allocated.

Boss attack telegraph, seed-node prompt, and Hostile Codex intelligence describe both options.

## Automated verification

GitHub Actions workflow **Game quality checks**, [run #472](https://github.com/birincimusta34-wq/NOVA-RELIC-STARBREAK/actions/runs/49896809698), completed successfully.

| Check | Result |
|---|---:|
| `node --check game-rules.js` | Passed |
| `node --check game.js` | Passed |
| Regression tests | **226 passed / 226 total** |
| Failed tests | **0** |

New regression coverage verifies:
- Pulse-to-anchor distance boundary, including anchor radius.
- Rejection of invalid coordinates and negative radii.
- Full-charge gating and the 170-unit Pulse radius.
- Verdant-9-only integration through the existing anchor-destruction and network-sever path.
- Updated telegraph, prompts, Codex guidance, release marker, cache keys, and unchanged runtime caps.

## Performance and compatibility scope

The following caps remain unchanged:
- 24 active enemies.
- 30 total enemies.
- 150 hostile projectiles.
- 110 hazards.

No campaign length, enemy roster, save format, upgrade values, or additional runtime dependencies were changed.

## Verification limits

Automated source-level and regression checks passed. GitHub Pages deployment **#8612485541** for main commit `ddeb68856c6051ab94e5faea86312e55f4174b11` completed with status **success**. A fresh live-page fetch now reports **ASCENSION UPDATE 3.3.3**. **Manual browser combat testing, physical-device testing, and FPS/thermal benchmarking have not been performed as part of this report.**
