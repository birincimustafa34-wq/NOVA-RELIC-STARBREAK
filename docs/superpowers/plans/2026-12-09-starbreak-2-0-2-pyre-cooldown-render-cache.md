# STARBREAK 2.0.2 — Pyre tiers and rendering optimization

## Goal
Give Prismatic Pyre a clear four-step cooldown curve (40, 30, 20, 15 seconds), then grant bounded damage growth without increasing projectile or particle count. Reduce recurring rendering and allocation costs without lowering visual sprite resolution, particle emission cadence or the existing flame treatment.

## Current findings
- The existing Pyre cooldown was 6.2 / 5.2 / 4.2 / 3.2 seconds and capped at rank 3.
- A fresh player starts with a 2.5-second timer; using Math.min on the first Pyre pick did not start the intended full cooldown.
- launchPyreVolley reset the periodic timer even when it was fired by a pickup, so bonus volleys interfered with the passive interval.
- Every firebolt draw regenerated linear gradients and applied shadow blur; every ember particle regenerated paths and shadow blur.
- Fire ember particles allocated new objects and were discarded after expiry.

## Agreed progression
- Rank 1: 40-second periodic cooldown.
- Rank 2: 30 seconds.
- Rank 3: 20 seconds.
- Rank 4: 15 seconds.
- Ranks 5–8: remain at 15 seconds and add +8% firebolt damage per additional rank, capped at +32%.
- Repair, Overdrive, Shield and Ember pickup volleys remain extra triggers and do not reset the periodic timer.

## Optimization strategy
- Bake the flame and glow artwork into 24 high-resolution hue-bucketed 128×64 firebolt sprites and 40×40 ember sprites; draw cached sprites rather than creating gradients, paths and blur filters each frame.
- Keep the existing 45 ms ember emission interval and the bounded 450-particle cap; do not reduce particle count or sprite resolution.
- Recycle expired fire-particle objects through a bounded pool of 180 objects.
- Keep standard plasma, enemy visuals, Canvas resolution and existing Pyre tracking/lifetime values unchanged.

## Acceptance checks
- Pure rule tests verify all cooldown tiers, the 15-second cap, +8% damage progression and +32% maximum.
- Runtime tests verify first acquisition starts a full 40 seconds, further ranks only shorten the remaining timer, and pickup-triggered volleys do not reset it.
- Rendering tests verify cache use and absence of per-frame firebolt gradients/shadows.
- Syntax checks and the full regression suite pass.
- No hardware FPS/GPU benchmark or browser playthrough is claimed without a reproducible adapter and a comparable run baseline.

## Files
- game-rules.js
- game.js
- tests/game-rules.test.cjs
- index.html
- README.md
- CHANGELOG.md
