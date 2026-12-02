# Aegis Protocol 1.3 — Implementation Plan

**Goal:** Improve Rift Bloom fairness and add a player-facing defensive build choice while preserving the current five-sector loop.

**Approach:** Extend the pure geometry module with an earliest contact-time calculation for a moving target and moving annulus. Use that time to interpolate both target position and the rotating safe arc, so the Bloom decides damage at the actual crossing rather than at the frame endpoint. Add an Aegis Orbit upgrade with one or two small shield satellites that intercept hostile projectiles on a per-orb cooldown.

**Tech stack:** HTML5 Canvas, vanilla JavaScript, Node built-in test runner, existing GitHub Actions checks.

## Constraints
- No new external runtime dependencies or CDN assets.
- Existing enemy roster, boss attack patterns, timers and five-sector campaign remain unchanged.
- Aegis Orbit interceptors must have a clear visual cooldown/readiness state and a hard cap of two.
- Each orb may intercept at most one projectile per cooldown; interception destroys the projectile without damaging the pilot.
- Reduced-motion users do not receive additional screen shake or camera effects.

## Tasks
1. **Geometry:** Add tests for earliest contact time against expanding/contracting rings and invalid inputs; verify failure; implement and test.
2. **Bloom fairness:** Preserve previous safe-arc angle per tick, resolve target position and gap direction at first ring contact, and keep the existing once-per-event hit tracking.
3. **Aegis Orbit:** Add a capped upgrade, moving satellite rendering, continuous cooldown timers, and relative swept projectile/orb collision.
4. **Release quality:** Add source regression coverage, update mission brief and release docs, run Node syntax and all regression tests, run browser interaction smoke, verify Pages after cache bypass.
5. **Review and publish:** Inspect the PR diff, run automated review if available, merge only after all checks pass.

## Acceptance criteria
- Contact-time test returns the first boundary crossing, including a target emerging from the inner hole.
- Safe-arc classification uses player/enemy and arc angles at the same normalized contact time.
- Aegis Orbit has no more than two satellites; each satellite intercepts one projectile per cooldown.
- Existing game movement, fire, dash, pause/resume and touch controls remain functional.
- No new asset/network request is required at runtime.


## Verification fixes applied
- Replaced sampled ring-contact detection with exact quadratic boundary-root interval evaluation; thin rings can no longer be skipped between samples.
- Safe and damaging ring contacts both enter one per-event target registry; a rotating opening cannot retroactively damage a target that already crossed safely.
- Player, regular enemies, Rift Herald and Warden now use the same contact-time and safe-arc decision.
- Aegis Orbit uses a pure relative-motion moving-circle helper and a per-satellite cooldown check; maximum satellite count is clamped at two.
- Updated the release regression to expect Aegis Protocol Update 1.3.
