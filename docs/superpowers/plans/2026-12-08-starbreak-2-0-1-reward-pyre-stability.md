# STARBREAK 2.0.1 Reward Flow and Prismatic Pyre Fixes

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

## Goal
Fix the boss/level reward selection path so rapid input cannot apply stale or repeated choices or leave the overlay stranded. Make Prismatic Pyre behave as the intended pickup-triggered passive and visually read as animated firebolts. Extend both firebolt lifetime and standard plasma range without changing the Canvas architecture.

## Current findings
- `chooseUpgrade` only checks the game phase and has no single-flight guard or stale-key validation.
- Upgrade keyboard shortcuts accept repeated keydown events.
- The empty normal upgrade pool returns to `playing` without hiding the overlay.
- Prismatic Pyre currently uses a thin hue-cycling bullet stroke, 4.8 rad/s homing, and 2.65 s life.
- Pyre currently auto-fires on a timer and when an Ember pickup is collected; it does not trigger when repair, overdrive, or shield pickups are collected.
- Standard shots currently live 1.95 s before Longshot scaling.

## Acceptance criteria
1. Repeated, stale, or invalid reward input cannot apply a second selection; buttons lock immediately, keyboard auto-repeat is ignored, and the next reward choice reopens safely.
2. An empty upgrade pool closes the overlay and returns the run to a valid playable state.
3. With Pyre equipped, collecting repair, overdrive, or shield salvage immediately launches one six-bolt volley. Existing timed activation and Ember behavior remain.
4. Standard projectile lifetime is 2.45 s at rank 0 and scales by +12% per Longshot stack, capped at five stacks.
5. Pyre firebolts use a 3.4 s lifetime, 2.6 rad/s homing, and a 45 ms trail emission interval.
6. Pyre projectiles render as layered, animated, multicolour flame orbs with tapered trails and ember particles; ordinary plasma rendering remains unchanged.
7. Tests and GitHub Actions pass; release is merged only after verification.

## Planned files
- `game-rules.js`: pure validation and projectile/pickup tuning helpers.
- `game.js`: locked reward transitions, pickup-triggered Pyre, projectile tuning, flame particles and custom firebolt rendering.
- `tests/game-rules.test.cjs`: regression tests for input locking, powerup triggers, range, homing and flame rendering.
- `README.md` and `CHANGELOG.md`: 2.0.1 correction notes.

## Tasks
- [x] Add failing regression tests for locked reward selections, empty upgrade pools, Pyre pickup triggers, projectile lifetimes, homing and flame visuals.
- [x] Implement pure rule helpers and add focused regression assertions.
- [x] Add a single-flight lock, stale option validation, keyboard repeat protection and safe empty-pool handling.
- [x] Trigger Pyre when repair, overdrive or shield pickups are collected while the upgrade is owned.
- [x] Extend standard shots to 2.45 s, set Pyre profile to 3.4 s / 2.6 rad/s / 0.045 s, and add a distinct flame rendering/trail treatment.
- [x] Update release notes and run all verification; GitHub Actions run #64 passed syntax checks and all 80 regression tests. PR #9 is ready for merge after final status refresh.

## Verification evidence

- GitHub Actions run #64: `node --check game-rules.js` passed.
- GitHub Actions run #64: `node --check game.js` passed.
- GitHub Actions run #64: `node --test tests/game-rules.test.cjs` passed **80/80** (0 failed, 0 skipped).
- Browser-based live playthrough and device GPU/FPS benchmark were not performed in this environment.
