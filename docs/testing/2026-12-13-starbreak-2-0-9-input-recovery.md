# NOVA//RELIC 2.0.9 — Input Recovery Validation

Date: 2026-12-13  
Scope: Touch joystick pointer-capture recovery only.

## Change
- The joystick's existing `onJoyEnd` handler already checks the active pointer ID and clears the active state, pointer ID, and movement vector.
- The joystick zone now also routes `lostpointercapture` to that same handler.
- Pointer release and cancellation behavior is unchanged.

## Automated validation
- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — 160 passed, 0 failed.
- The new regression test was observed failing specifically because the `lostpointercapture` listener was missing, then passed after the binding was added.
- GitHub Actions quality run: https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49097956583

## Manual validation still required
- Real touch-device testing at 320×568 and 375×667.
- A browser test that causes actual pointer capture loss while the joystick is held.
- FPS, frame-time and thermal benchmarking on low-end hardware.

Automated source checks do not establish visual correctness, device compatibility, or a performance gain. Those remain unverified.

## Compatibility guardrails
- No movement speed, firing cadence, damage, enemy or projectile caps, campaign pacing, rewards or progression rules changed.
- No new assets, remote runtime dependencies, accounts, telemetry, advertisements or SDKs were added.
