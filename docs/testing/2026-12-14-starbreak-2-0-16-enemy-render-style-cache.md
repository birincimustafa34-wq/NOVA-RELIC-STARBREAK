# 2.0.16 — Enemy Render Style Cache: Test Scope

## Change
- Each enemy now stores its existing rank-aware render color and 0.24-alpha glow color when it is created.
- Both normal wave spawns and splitter fragments use the same style helper.
- The draw path reuses the stored values and no longer recreates the enemy type-to-color lookup or converts the glow color each frame.
- Normal, elite and hero colors, glow alpha, aura behavior and gameplay state remain unchanged.

## Automated coverage
- Added a regression assertion for the style helper's existing color precedence and RGBA alpha.
- Verified normal enemy spawns and splitter fragments both receive cached body/glow colors.
- Verified the enemy draw function consumes cached values and does not call the enemy color lookup or hex-to-RGBA conversion.
- CI runs `node --check game-rules.js`, `node --check game.js`, and `node --test tests/game-rules.test.cjs`.

## Verification limits
- Automated source/regression checks do not prove visual equivalence in a browser.
- No browser playthrough, FPS benchmark, thermal measurement, or physical-device test was performed.
