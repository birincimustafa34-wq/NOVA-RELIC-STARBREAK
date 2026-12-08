# Starbreak 1.3.1 — Combat, navigation and rendering verification

Date: 2026-12-08

## Scope

- Rift Lancer's charge lane and dash travel distance (up to four times the previous 174 px travel).
- Four-way cross burst at the end of the Lancer dash.
- Full-viewport Rift Siphon beam warning and damage range.
- Full visible-arena player movement and collectible containment.
- Adaptive Canvas device-pixel ratio (DPR) budget and strict particle cap.
- Version labels and release documentation synchronized to 1.3.1.

## Implementation details

- Lancer dash speed remains 620 px/s. Maximum travel is 694.4 px; the distance is clipped against the visible arena using the enemy radius. The telegraph uses the same computed distance.
- The dash completion volley creates four cardinal projectiles, each with 6 damage and a 2.8 px collision radius.
- Siphon beam range uses the greater of 1280 CSS pixels or the viewport diagonal plus 64 CSS pixels. The same helper is used by the telegraph and active damage check.
- Player bounds use the visible canvas inset by the ship radius. New drops are clamped to the canvas and pickup movement reflects velocity at its edge.
- Canvas DPR remains capped at 1.75 and additionally respects an 8,294,400-pixel backing-store budget. The 450-particle cap is now strict.

## Resolution examples

| CSS viewport | Device DPR | Effective DPR |
|---|---:|---:|
| 1920 × 1080 | 2.0 | 1.75 |
| 1280 × 720 | 1.5 | 1.5 |
| 2560 × 1440 | 2.0 | 1.5 |
| 3840 × 2160 | 2.0 | 1.0 |

These are deterministic helper outputs, not GPU benchmark measurements.

## Verification

- `node --check game-rules.js`: passed.
- `node --check game.js`: passed.
- `node --test tests/game-rules.test.cjs`: 44 tests passed, 0 failed (latest successful GitHub Actions run recorded on the PR head before the final version-label-only commit; final commit CI is rerun).
- New regression cases cover arena bounds, clipped Lancer dash distance, four-direction volley shape/damage, full-screen beam reach, collectible containment, adaptive DPR, and the strict particle cap.
- The repository does not yet contain a reproducible sealed performance benchmark scenario. No measured FPS, GPU-time, or CPU-time gain is claimed.
- Full five-sector playthrough and low-end hardware benchmark remain outstanding.

## Performance guardrails

- Preserve vector Canvas visuals; do not add large raster assets, external libraries, runtime network dependencies, or expensive post-processing without a measured budget.
- Keep simulation fixed at 60 Hz with the existing bounded catch-up loop.
- Keep transient entity limits bounded; profile before increasing caps.
- Compare candidate and baseline under the same viewport, browser, hardware, power state, game seed/scenario, and duration before claiming a performance win.
