# STARBREAK 2.3.0 — Planetary Encounter Director Verification

**Date:** 2026-12-15  
**Scope:** Stage 12 of Ascension II.

## Implementation

- Added pure encounter-plan rules in `game-rules.js`, called by the existing enemy spawn path.
- Each world has its own role cadence. The director prefers an unlocked, uncapped hostile matching the current role; selection remains random within the matching role.
- If a scheduled role is not available yet, the director falls back to the remaining safe unlocked roster. Unknown planets return no director plan, and unclassified future enemy IDs remain eligible through that fallback.
- Cross-archetype conflict guards prevent selected overlapping control pairs from being spawned together: Rift Siphon/Null Anchor, Fissure Sower/Ashwing, Cryo Sapper/Aurora Lancer, and Rootweaver/Spore Weaver.
- Existing specialist caps, stage unlocks, forced Siphon/Splitter beats, enemy ceilings, projectiles, hazards and save data are unchanged.

## Automated checks

Run locally with Node.js 22:

```sh
node --check game-rules.js
node --check game.js
node --test tests/game-rules.test.cjs
```

The regression tests exercise planet-specific role choices, deterministic schedule selection, unlock preservation, each conflict pair, and future/unknown fallback behaviour.

## Verification limits

No browser playthrough, physical-device test, gameplay balance session or FPS/thermal benchmark was performed for this update. Automated checks do not establish those results.
