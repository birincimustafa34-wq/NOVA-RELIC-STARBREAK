# STARBREAK: Expedition Upgrade — Design

## Intent

Expand NOVA//RELIC — STARBREAK into a more polished and replayable browser roguelite without changing its top-down arena identity, controls, or lightweight Canvas runtime. The game should feel richer while remaining responsive on modest laptops and mobile browsers.

## Goals

- Add a readable, telegraphed charging enemy (Rift Lancer) from Sector 3 onward.
- Add a mid-boss encounter (Rift Herald) after Sector 3 and a third, distinct Rift Warden phase below 25% health.
- Add two environmental anomalies: Ion Storm (telegraphed lightning lanes) and Gravity Wake (a temporary field that slows hostiles and attracts salvage).
- Add two upgrades (Aegis Matrix and Phase Echo) and a Shield Cell pickup.
- Improve the pilot craft silhouette with layered hull, wings, cockpit, vents, and engine treatment; keep it visible inside HUD-safe play bounds.
- Cache static background drawing, decouple star movement from frame rate, use bounded fixed-step simulation, and improve projectile collision reliability.
- Preserve keyboard/mouse and touch controls, local best-score storage, standalone browser operation, and no external runtime dependencies.

## Non-goals

- No 3D engine migration, account system, analytics, multiplayer, or server-side score storage.
- No removal or redesign of the existing five-sector structure, core weapons, upgrades, or touch controls.
- No visual effects that permanently obscure the arena or reduce readability during telegraphs.

## Constraints

- Vanilla JavaScript, HTML5 Canvas, CSS, and Node's built-in test runner only.
- Keep the project deployable from GitHub Pages root with `index.html` as the entry point.
- Preserve graceful operation when localStorage or Web Audio is unavailable.
- Bound active enemies, projectiles, particles, and pickups; never allow an anomaly to spawn unbounded objects.
- Telegraph hostile attacks before damage; environmental hazards must give a visible escape window.

## Approaches considered

1. **Keep the current single-file build and append features.** Smallest immediate diff, but it makes future review and regression testing harder.
2. **Use the already-existing modular source project (`index.html`, `game.js`, `game-rules.js`, tests).** Retains the exact vanilla runtime while making the changes easier to inspect and test. This is the selected approach because the repository already has this structure in its source archive.
3. **Migrate to Phaser/Vite.** Better long-term entity architecture, but would add a dependency and migration risk disproportionate to this focused expansion.

## Selected design

Continue with the existing modular vanilla Canvas structure. Keep pure deterministic math and balance functions in `game-rules.js`; keep simulation, rendering, and input in `game.js`; keep DOM and style in `index.html`. Expand the built-in Node test suite before changing production behavior. Use one active weather event at a time, a single additional mini-boss, and a third final-boss phase so encounter complexity remains bounded.

## Success criteria

- The full 16-test Node rules suite passes, including 3-stage boss thresholds, segment-circle collision, duplicate hit prevention, Lancer stats, and the two new upgrade definitions.
- Lancer tells, charge, recovery, and contact damage use explicit finite timers and bounds.
- Herald and Warden attacks have visible warning states and bounded projectile counts.
- Ion Storm lanes are telegraphed for at least 0.9 seconds before impact; Gravity Wake never changes player movement input.
- Background static layers are cached; stars move using elapsed seconds, not a hard-coded per-frame delta. Hostile projectile counts are capped, and moving-target contact uses relative swept collision.
- No external CDN, runtime service, or package installation is required to play the game.
- Chromium smoke checks cover desktop/mobile boot, start, movement/fire, pause/resume, touch controls, Lancer state transitions, Herald defeat, Warden phase three, and weather rendering with no uncaught JavaScript or console errors.