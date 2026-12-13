# NOVA//RELIC 2.0.8 — Release Polish Validation

Date: 2026-12-13  
Scope: Stage 10 release-readiness and low-overhead runtime polish.

## Changes under test

- Enemy spawn selection uses one live-roster traversal to derive type counts and Elite/Hero counts. Spawn caps, type exclusions and rank selection inputs remain unchanged.
- Canvas backing resolution continues to use the existing pixel-budget helper and DPR ceiling.
- Mobile layout uses dynamic viewport height, listens for orientation and visual-viewport size changes, and constrains joystick travel to its rendered bounds.
- Compact touch control layouts cover narrow portrait and short landscape dimensions.
- Pinch zoom is no longer disabled in viewport metadata; canvas and touch controls include accessible semantics and names.
- The entry page retains local script references only. No network SDK, Y8 integration, advertisements, telemetry or accounts are introduced.

## Automated checks

The repository workflow runs:

1. `node --check game-rules.js`
2. `node --check game.js`
3. `node --test tests/game-rules.test.cjs`

The regression suite adds deterministic checks for active-roster counting, spawn integration, responsive CSS hooks, viewport zoom allowance, touch-control semantics, held mouse/touch fire lifecycle, keyboard/touch Pulse activation gating and local script/cache references.

## Manual validation still required

The following checks were not performed as part of this source-only release change:

- Browser playthrough on desktop at 1280×720, with keyboard movement, mouse aiming, pause/resume and upgrade selection.
- Touch playthrough at 320×568 and 375×667, confirming joystick and all action buttons remain inside the viewport.
- Short landscape touch playthrough around 568×320, confirming HUD, pause control and touch actions do not collide.
- Browser zoom/accessibility checks with assistive technology.
- FPS, frame-time and thermal benchmarking on low-end hardware, including Intel UHD 620.

Automated source tests do not establish visual correctness, playability on physical devices, or a performance gain. Those remain unverified.

## Compatibility guardrails

- Vanilla JavaScript and Canvas 2D remain in place.
- Existing gameplay timing, stats, enemy and projectile limits, particle budget, rewards and campaign progression are unchanged.
- Local Pilot Archive storage remains optional; failures must continue to leave gameplay playable.
- No Y8 SDK, ad slots, ad state machine, tracking or remote runtime dependency is added.
