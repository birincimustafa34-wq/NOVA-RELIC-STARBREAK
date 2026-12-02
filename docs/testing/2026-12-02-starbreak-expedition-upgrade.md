# STARBREAK Expedition Update — Verification Record

Date: 2026-12-02

## Automated checks

- `node --check game-rules.js` — passed
- `node --check game.js` — passed
- `node --test tests/game-rules.test.cjs` — 16/16 passed

## Chromium browser smoke checks

Executed in a local Chromium browser with Playwright using the project's real HTML, CSS, and JavaScript.

- Desktop title screen and Canvas initialization — passed
- Start run and HUD visibility — passed
- Mouse firing and keyboard movement — passed
- Pause and resume — passed
- Desktop playfield bounds remain below the HUD — passed
- Mobile 390 × 844 layout and touch controls — passed
- Lancer stalk → tell → dash state transition — passed
- Rift Herald spawn and defeat return to breather state — passed
- Rift Warden third phase below 25% health — passed
- Gravity Wake creation and render path — passed
- Swept high-speed projectile collision — passed
- JavaScript page errors and console errors during smoke checks — none observed

## Scope note

The full game was not left running for a complete player-controlled five-sector victory playthrough. Boss and anomaly state transitions were exercised deterministically in the browser test context. Manual playtesting on the live GitHub Pages build remains useful for subjective tuning.
- Aegis Matrix raises shield capacity from 60 to 85 and increases regeneration from 4.5 to 6.0 per second — passed
- Phase Echo adds 44 dash damage per stack and the same target is damaged only once during a dash — passed
- Hostile projectile cap retains no more than 150 active bullets when over-cap pressure is injected — passed
- Ion Storm tell state generates a stable, precomputed lightning path before the active strike — passed