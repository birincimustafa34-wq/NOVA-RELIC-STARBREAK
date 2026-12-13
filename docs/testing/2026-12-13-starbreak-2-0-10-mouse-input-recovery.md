# NOVA//RELIC 2.0.10 — Mouse and Pen Input Recovery

Date: 2026-12-13  
Scope: Clear mouse/pen hold-fire when the browser cancels an active pointer sequence.

## Change
- The global pointer-up handler continues to clear mouse and pen hold-fire on normal release.
- A matching `pointercancel` listener now performs the same cleanup when the browser cancels the sequence.
- Keyboard, touch-fire and joystick controls are unchanged. No combat or simulation values changed.

## Automated validation
- Test-first confirmation: the new regression test was committed before the implementation and failed specifically because the mouse/pen `pointercancel` listener was absent.
- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — 161 passed, 0 failed, 0 skipped.
- GitHub Actions quality run: https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49098825543

## Manual validation still required
- Browser/device test that causes an actual mouse or pen `pointercancel` while hold-fire is active.
- Touch-device joystick and fire-button testing.
- FPS, frame-time and thermal benchmarking on low-end hardware.

Automated source checks do not establish actual browser pointer-event behavior, visual correctness or a performance gain. Those remain unverified.

## Compatibility guardrails
- No firing cadence, movement speed, damage, enemy/projectile caps, campaign pacing, rewards or progression rules changed.
- No new assets, remote runtime dependencies, accounts, telemetry, advertisements or SDKs were added.
