# 2.0.15 — Starfield Color Cache: Test Scope

## Change
- Each star's static hue and lightness are formatted into an opaque HSLA base color when the backdrop is created.
- Per-frame rendering reuses that color and applies the existing twinkle opacity through `ctx.globalAlpha`.
- The renderer multiplies by the inherited canvas alpha and restores it after the star loop.
- Star count, random initialization, position movement, drift, edge wrapping, hue selection, lightness, twinkle timing, apparent opacity and drawing geometry remain unchanged.

## Automated coverage
- Added a regression assertion that star colors are created with the same hue and lightness formula.
- Verified the render loop uses the cached color, applies the previous dynamic opacity through global alpha, restores the inherited alpha, and no longer constructs per-frame HSLA strings.
- CI runs `node --check game-rules.js`, `node --check game.js`, and `node --test tests/game-rules.test.cjs`.

## Verification limits
- Automated source/regression checks do not prove visual equivalence in a browser.
- No browser playthrough, FPS benchmark, thermal measurement, or physical-device test was performed.
