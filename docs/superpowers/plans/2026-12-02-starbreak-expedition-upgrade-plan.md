# STARBREAK: Expedition Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade NOVA//RELIC — STARBREAK with new encounters and environmental events while improving collision reliability, visual fidelity, and frame-time stability.

**Architecture:** Preserve the existing vanilla Canvas runtime. Pure balance and collision helpers stay in `game-rules.js`; the game simulation, drawing, and input remain in `game.js`; `index.html` owns the DOM and responsive presentation.

**Tech Stack:** HTML5, CSS, vanilla JavaScript, Canvas 2D, Node.js built-in test runner, headless Chromium.

**Spec:** `docs/superpowers/specs/2026-12-02-starbreak-expedition-upgrade-design.md`

## Global Constraints

- No external runtime dependencies or network-loaded assets.
- `index.html` remains the GitHub Pages root entry point.
- Preserve local best-score persistence and fallback behavior.
- Keep object counts bounded and all hostile attacks telegraphed.
- Preserve keyboard, mouse, and touch inputs.

## Review Focus

- Very high frame time or a background-tab return must not create unbounded catch-up updates.
- A fast projectile crossing a small target between frames must still collide.
- A piercing projectile must not repeatedly damage the same target while overlapping it.
- A Lancer that dashes off-screen must enter recovery and remain reclaimable by the game loop.
- A defeated Herald must not reappear, stall wave progression, or leave the boss HUD stuck on screen.

---

### Task 1: Pure combat rules and regression tests

**Files:**
- Modify: `game-rules.js`
- Test: `tests/game-rules.test.cjs`

**Interfaces:** Add `segmentCircleHit(x1, y1, x2, y2, cx, cy, radius) -> boolean`, `registerHit(hitTargets, targetId) -> boolean`, and a three-stage `bossPhase(hp, maxHp) -> 1 | 2 | 3`. Add the `lancer` enemy profile.

- [x] Add tests for the 25% boss threshold, segment collision through a circle, misses, and duplicate hit IDs.
- [x] Run `node --test tests/game-rules.test.cjs` and confirm the new tests fail for the expected missing behavior.
- [x] Implement the smallest pure helpers and Lancer stats.
- [x] Run the full test file and require all tests to pass.

### Task 2: Lancer enemy and projectile reliability

**Files:**
- Modify: `game.js`

**Interfaces:** Lancer state uses `stalk`, `tell`, `dash`, and `recover`; each state owns an explicit timer. Bullets retain per-projectile `hitTargets` and previous position.

- [x] Add the Lancer's approach, aim-lock telegraph, fast dash, and recovery behavior.
- [x] Draw a high-contrast lock lane and a restrained dash trail.
- [x] Use segment-circle checks for player and enemy projectiles.
- [x] Prevent duplicate hits on the same entity while preserving pierce against different entities.
- [x] Verify Lancer bounds and finite state transitions in runtime smoke checks.

### Task 3: Rift Herald and Warden phase three

**Files:**
- Modify: `game.js`, `index.html`

**Interfaces:** Add `game.herald`, `spawnHerald()`, `updateHerald(dt)`, `drawHerald()`, and `damageHerald(amount)`. The shared boss HUD receives a dynamic title and health value.

- [x] Trigger one Rift Herald encounter after Sector 3 clears.
- [x] Implement its telegraphed aimed fan and phase-two radial shard burst.
- [x] Resume the normal breather/sector progression exactly once after its defeat.
- [x] Add Rift Warden's lattice telegraph and rotating cross-beam in phase three.
- [x] Verify boss HUD transitions and that the final victory state still occurs only after the Warden is defeated.

### Task 4: Environmental anomalies and relic upgrades

**Files:**
- Modify: `game.js`, `game-rules.js`, `index.html`, `tests/game-rules.test.cjs`

**Interfaces:** `game.weather` owns one event at a time. Weather types are `ion` and `gravity`. Add `aegis` and `phaseEcho` upgrades, plus `shield` pickups.

- [x] Add Ion Storm strike lanes with at least 0.9 seconds of warning and capped strike damage.
- [x] Add Gravity Wake that slows hostiles and attracts XP salvage without changing player movement input.
- [x] Add Shield Cell pickup handling and cap restoration at maximum shield.
- [x] Add Aegis Matrix shield capacity/regeneration and Phase Echo dash damage with once-per-dash target tracking.
- [x] Test new upgrade keys, values, and unknown-key rejection.

### Task 5: Rendering, simulation timing, and presentation

**Files:**
- Modify: `game.js`, `index.html`

- [x] Cache the static gradient, nebula, and grid layer during resize.
- [x] Advance star positions using real elapsed seconds rather than a fixed 16 ms render assumption.
- [x] Use a bounded 60 Hz fixed-step simulation with at most three catch-up steps per rendered frame.
- [x] Ignore repeated keydown events for pause/dash/ability edges.
- [x] Detail the pilot craft silhouette without adding a heavy asset or runtime dependency.
- [x] Ensure the existing reduced-motion and screen-shake preferences remain respected.

### Task 6: Documentation and verification

**Files:**
- Modify: `README.md`
- Create/verify: project smoke-test notes

- [x] Update README feature list and controls.
- [x] Run `node --test tests/game-rules.test.cjs`.
- [x] Run `node --check game-rules.js` and `node --check game.js`.
- [x] Serve the project locally and use headless Chromium to verify title screen, game start, desktop/mobile layout, and no uncaught console errors where observable.
- [x] Review the final diff and confirm no external dependencies or network assets were introduced.


**Final status:** All six tasks are implemented. The Node rules suite passes 17/17. GitHub Pages serves the merged modular build with HTTP 200. The interactive smoke run against the new 1.1 deployment timed out, and a full uninterrupted victory run through the campaign was not performed; subjective difficulty tuning remains a playtest follow-up rather than a claimed pass.