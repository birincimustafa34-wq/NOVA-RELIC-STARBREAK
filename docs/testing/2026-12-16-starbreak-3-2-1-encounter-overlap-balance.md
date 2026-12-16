# NOVA//RELIC — STARBREAK 3.2.1
## Planetary Encounter Overlap Balance — QA Report

**Date:** 2026-12-16  
**Code/test commit:** `e83f683a383efe11b17190d39051726077491a38`

### Scope

The pass focused on encounter combinations, UI/release consistency and regression coverage. It did not add enemy species or change individual enemy combat statistics.

### Encounter selection changes

The director now treats the following pairs as incompatible while both enemies would otherwise be active:

| Planet | Conflicting pairings |
|---|---|
| Nova Prime | Rift Archivist / Null Anchor; Rift Archivist / Void Harrier; Rift Archivist / Rift Conductor; Null Anchor / Void Harrier |
| Pyraxis | Pyroclast Courier / Ashwing; Pyroclast Courier / Fissure Sower; Pyroclast Courier / Vent Caller; Pyroclast Courier / Ash Mason |
| Glaciera | Hail Scribe / Cryo Sapper; Hail Scribe / Crystal Mason; Hail Scribe / Frost Howler; Hail Scribe / Avalanche Manta |
| Verdant-9 | Mycelial Bloom / Pollen Hexer; Mycelial Bloom / Rootweaver; Mycelial Bloom / Thorn Titan; Mycelial Bloom / Seed Mortar; Pollen Hexer / Rootweaver |

The conflict graph is symmetric: either member blocks the other from a new encounter selection while the conflicting species is active. The director then continues through its normal role cycle and chooses another unlocked native role when possible. This affects selection only; it does not despawn existing hostiles.

### Release/UI consistency

- Corrected the dynamic in-game title screen from `20 NEW PLANETARY ENEMIES` to `24 PLANET-SPECIFIC ENEMIES`.
- Matched the static HTML title screen badge to the same wording.
- Updated both static and runtime release markers to `ASCENSION UPDATE 3.2.1`.
- Refreshed both local script cache keys to `planetary-encounter-overlap-20261216f`.

### Automated verification

- GitHub Actions run: [#49761954339](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49761954339)
- Result: **success**
- `node --check game-rules.js`: passed.
- `node --check game.js`: passed.
- Regression suite: **217 passed, 0 failed**.
- Added a Stage 23 regression test for 17 pairings, checking each pair in both directions.
- Updated release assertions to verify both title-screen badges, 3.2.1 markers and cache keys.

### Preserved limits and values

- Maximum active enemies: 24.
- Maximum total enemies: 30.
- Enemy projectiles: 150.
- Enemy hazards: 110.
- No enemy HP, damage, speed, cooldown, score, campaign length, upgrade values or save-schema changes were made.

### Not performed

No manual browser combat playthrough, extended campaign playtest, physical-device test, FPS/frame-time measurement or thermal benchmark was run. Automated tests establish selection behavior and source-level bounds, not player-perceived difficulty or measured performance.

### Assessment

**Automated checks pass.** The four planetary ecosystems now avoid 17 explicitly defined overlapping attack pairings while retaining the existing rosters and runtime budgets. Manual playtesting remains necessary to determine whether these restrictions produce the intended improvement in real combat pacing.
