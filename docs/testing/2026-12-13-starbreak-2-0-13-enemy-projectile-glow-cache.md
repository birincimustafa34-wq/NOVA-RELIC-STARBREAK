# NOVA//RELIC 2.0.13 — Cached Enemy Projectile Glow Colors

## Scope

`drawBullets()` previously called `hexToRgba(color, 0.45)` for every hostile projectile on every rendered frame. The projectile colors are stable after creation, and every hostile projectile is added through `addEnemyBullet()`.

The existing RGBA conversion is now performed once in `addEnemyBullet()`. The renderer reuses the resulting `bullet.glowColor` string.

## Visual and gameplay preservation

The source projectile color, RGBA alpha (0.45), `glowCircle()` alpha (0.18), glow sprite cache, projectile shape, radius and drawing path remain unchanged. This only moves a deterministic conversion from the repeated render path to projectile creation.

No firing cadence, movement, damage, collision, projectile cap, enemy behavior, campaign pacing, rewards or progression values changed.

## Validation scope

The repository CI is expected to run JavaScript syntax checks and the existing game-rules regression suite.

Browser playthrough, physical-device checks and FPS/thermal benchmarking were not performed. The change reduces repeated per-render color conversions; no frame-rate improvement is claimed without measurement.
