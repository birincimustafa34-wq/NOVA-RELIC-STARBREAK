# Rift Cascade 1.2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Ship the Rift Cascade update with the Rift Siphon, Rift Bloom, Pulse Cell reward, and bounded input/effect state.

**Architecture:** Keep the current Canvas renderer and single runtime module intact. Add deterministic geometry and stat helpers to `game-rules.js`; keep enemy state, anomaly timing, pickup presentation and input state inside the existing `game.js` conventions.

**Tech Stack:** HTML5 Canvas, vanilla JavaScript, Node's built-in test runner, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-02-starbreak-rift-cascade.md`

## Global Constraints
- Preserve the five-sector progression, existing boss attacks and no-CDN offline runtime.
- Use the existing 60 Hz bounded fixed-step simulation.
- Cap Rift Siphons at two active enemies and pulse rewards at 22 percentage points.
- Make every new damage pattern telegraphed and avoid repeated damage from a single crossing.

## Review Focus
- A moving player must not skip the expanding Rift Bloom between simulation ticks.
- Angle comparisons must wrap correctly across -PI / PI.
- A Rift Siphon must not spawn beyond Sector 4 or exceed the two-active cap.
- Focus loss must release all held movement/fire input.
- Expired anomaly, pickup and ring effects must not keep growing arrays.

---

### Task 1: Geometry and regression tests

**Files:**
- Modify: `game-rules.js`
- Modify: `tests/game-rules.test.cjs`

- [x] Add `sweptRingHit(...)` and `isAngleInArc(...)`.
- [x] Add the Siphon stat row using existing wave/elite scaling.
- [x] Run targeted tests and verify the new cases fail before the helpers exist.
- [x] Implement pure helpers and verify the complete suite passes.

### Task 2: Rift Siphon and Pulse Cell

**Files:**
- Modify: `game.js`
- Modify: `tests/game-rules.test.cjs`

- [x] Spawn Siphons only in Sector 4, at a low deterministic interval, with at most two active.
- [x] Implement stalk → tell → drain → recover states with a locked, visible tether.
- [x] Draw an identifiable teal chassis and telegraph outside the world transform.
- [x] Award a Pulse Cell on defeat and handle its collection with existing pickup attraction/lifetime behavior.
- [x] Verify source regression checks and existing enemy behaviors.

### Task 3: Rift Bloom anomaly

**Files:**
- Modify: `game.js`
- Modify: `tests/game-rules.test.cjs`

- [x] Add a rare weather branch with warning, rotating safe arc, and expanding ring.
- [x] Apply swept collision to the player and each hostile at most once.
- [x] Draw the warning ring and opening distinctly without obscuring the playfield.
- [x] Verify angle wrap, ring crossing and no repeated hits.

### Task 4: Reliability, presentation and documentation

**Files:**
- Modify: `game.js`
- Modify: `README.md`
- Modify: `CHANGELOG.md`
- Modify: `index.html` only if the static version label requires it.
- Modify: `docs/testing/2026-12-02-starbreak-expedition-upgrade.md`
- Create: `.github/workflows/quality.yml`

- [x] Clear held controls on blur/pause and cap ring effects.
- [x] Update the title/mission brief and release notes to 1.2.
- [x] Run both syntax checks and all regression tests in CI.
- [x] Attempt live browser smoke checks and document actual results.

### Task 5: Review and release

- [x] Inspect the complete PR diff and request automated review where available.
- [x] Merge only after green CI and successful source verification.
- [x] Verify GitHub Pages and downloadable package contents.


## Implementation Notes
- Rift Bloom uses a convex signed-distance sweep for linearly moving pilots and expanding ring fronts; the safe opening is angle-wrapped across the -PI/PI boundary.
- Bloom radius and lifetime scale with viewport diagonal to avoid a short anomaly on ultrawide layouts.
- Rift Siphon remains Sector-4-only, appears at a low fixed spawn cadence, and is capped at two living units.
- A Pulse Cell restores up to 22 pulse percentage points; it cannot exceed the 100% pulse cap.
- Window blur and pause share one input-release routine; transient visual rings are capped at 120.
