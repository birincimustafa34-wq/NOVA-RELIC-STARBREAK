# NOVA//RELIC 2.0.11 — Pen Primary-Input Support

Date: 2026-12-13  
Scope: Allow primary stylus/pen contact on the arena to initiate hold-fire, matching mouse left-click.

## Change
- The arena pointer-down handler now accepts both `mouse` and `pen` pointer types when `button === 0`.
- Existing global pointer-up and pointer-cancel cleanup continues to clear held mouse/pen fire.
- Window blur and touch-control recovery are unchanged.
- Updated the title-screen control guide, release labels and local script cache keys.
- No firing cadence, damage, movement speed, enemy/projectile/particle caps, campaign pacing, rewards or progression rules changed.

## Test-first verification
- The new pen-start assertion was committed before the runtime fix.
- GitHub Actions run #196 failed at test 24 because the runtime only accepted `pointerType === 'mouse'`.
- After the runtime change and release-assertion updates, GitHub Actions run #199 passed:
  - `node --check game-rules.js` — passed.
  - `node --check game.js` — passed.
  - `node --test tests/game-rules.test.cjs` — 161 passed, 0 failed, 0 skipped.
- Final run: https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49100359318

## Manual validation still required
- Browser/device test using a physical or simulated stylus to initiate and cancel hold-fire.
- Confirm that mouse, keyboard and touch controls remain correct in a real browser.
- FPS, frame-time and thermal benchmarking on low-end hardware.
- AudioContext resume behavior was inspected but not changed because no reproducible failure was established.

Automated source checks do not establish actual browser pointer-event behavior, visual correctness or a performance gain. Those remain unverified.

## Compatibility guardrails
- No new assets, remote runtime dependencies, accounts, telemetry, advertisements or SDKs were added.
