# NOVA//RELIC 2.0.12 — In-Place Projectile Compaction

## Scope

The player-projectile and hostile-projectile cleanup at the end of `updateBullets()` previously used `.filter()` on every fixed simulation step. Each pass allocated a replacement array and a callback.

Both passes now call `Rules.compactArenaProjectiles()`, which compacts the existing array in place and returns that same array. It retains the previous conditions exactly:

- Projectile life must be greater than zero.
- Player bullets must remain strictly inside the viewport expanded by 60 pixels.
- Hostile bullets must remain strictly inside the viewport expanded by 80 pixels.
- Surviving projectile order and object references are preserved.

## Gameplay and compatibility

No projectile is added or removed beyond the prior predicate. Firing intervals, projectile movement, damage, collision, entity caps, effects, campaign timing, rewards and progression are unchanged. No runtime dependency or asset was added.

## Validation scope

The regression suite covers expired projectiles, all four strict boundary edges, surviving order, same-array identity and the runtime's use of the helper. Automated syntax and regression checks run in the repository's GitHub Actions workflow.

Browser playthrough, physical-device checks and FPS/thermal benchmarking were not performed. The code change removes two recurring array allocations from the projectile update path; no frame-rate improvement is claimed without measurement.
