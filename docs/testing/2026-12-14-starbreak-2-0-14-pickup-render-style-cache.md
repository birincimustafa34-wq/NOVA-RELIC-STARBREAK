# 2.0.14 — Pickup Render Style Cache: Test Scope

## Change
- Pickup color selection and its existing RGBA glow/fill strings are prepared once when the pickup is created.
- The renderer reuses that style instead of running two `hexToRgba` conversions and the nested type-color selection for every pickup on every rendered frame.
- The mapping preserves the existing colors for data, XP, repair, shield, pulse, ember and overdrive pickups. Unknown pickup types retain the previous gold fallback.
- Pickup silhouettes, transforms, pulse timing, glow/fill alpha arguments, collection logic, and gameplay values are unchanged.

## Automated coverage
- Added a regression assertion for every explicit pickup style and the fallback.
- Verified the creation helper stores the style and the render loop consumes cached style fields without calling `hexToRgba`.
- CI runs `node --check game-rules.js`, `node --check game.js`, and `node --test tests/game-rules.test.cjs`.

## Verification limits
- Automated source/regression checks do not prove visual equivalence in a browser.
- No browser playthrough, FPS benchmark, thermal measurement, or physical-device test was performed.
