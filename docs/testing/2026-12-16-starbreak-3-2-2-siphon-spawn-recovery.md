# NOVA//RELIC — STARBREAK 3.2.2
## Siphon Special-Spawn Recovery — QA Report

**Date:** 2026-12-16  
**Runtime fix commit:** `a9e671240f69c850c88e8b5aee7e3b87aae0bc52`  
**Regression coverage commit:** `8bace16507316a541152637a600cf31eedc57471`

### Issue

Nova Prime prioritizes a Rift Siphon at scheduled spawn indices. When Null Anchor was already active, the encounter conflict guard removed the forced Siphon candidate. The spawn function then returned without creating an enemy, and because `spawnedThisWave` advances only after a successful spawn, the same scheduled slot was retried on every later spawn attempt. This could stall further enemy spawns until the blocking Null Anchor was gone.

### Fix

- Added `planetarySpecialSpawnTypes()` to the shared rules module so special-spawn priority is deterministic and directly testable.
- Siphon keeps its priority at the existing stage/index schedule when its conflict conditions allow it.
- If Null Anchor is active, the special selector now leaves the available roster intact. The normal planetary encounter director filters the blocked Siphon and selects another unlocked native role instead of receiving a forced one-type list.
- When Siphon and Splitter priorities coincide, a blocked Siphon slot falls through to Splitter priority.
- When neither special priority applies, the helper returns an independent copy of the candidate roster.

### Automated verification

- GitHub Actions: [run #49772190961](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49772190961)
- Result: **success**
- `node --check game-rules.js`: passed.
- `node --check game.js`: passed.
- Regression suite: **219 passed, 0 failed**.
- New tests cover the blocked Siphon fallback into another native role and the Siphon/Splitter priority interaction.
- Earlier test failures were stale version assertions and one over-escaped source-regex assertion; the final CI run passed after those test expectations were corrected.

### Preserved limits and values

- Maximum active enemies: 24.
- Maximum total enemies: 30.
- Hostile projectiles: 150.
- Hostile hazards: 110.
- No enemy HP, damage, speed, attack cooldown, planet roster, campaign length, upgrade values or save schema changed.

### Not performed

No manual browser combat playthrough, extended campaign playtest, physical-device test, FPS/frame-time measurement or thermal benchmark was run. The tests establish the spawn-selection fallback and source-level bounds; they do not establish measured performance or player-perceived balance. The 3.2.2 GitHub Pages deployment was not independently verified.

### Assessment

**Automated checks pass.** The Nova Prime Siphon priority no longer traps the same spawn index behind an active Null Anchor. Normal Siphon priority and the coincident Splitter priority remain covered by regression tests.
