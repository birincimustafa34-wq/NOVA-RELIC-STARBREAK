# NOVA//RELIC — STARBREAK 3.0.0 QA Report
## Input and Accessibility Pass

**Date:** 2026-12-16  
**Source commit tested:** `53f93de70d374190f27219dd1eaf2867193eb92a`  
**Quality workflow:** [GitHub Actions run 49651737383](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49651737383)  
**Result:** PASS

## Implemented behavior

### Keyboard and pointer
- Existing WASD / arrow movement, mouse/pen aim-and-hold fire, Space dash, Q Relic Pulse, E arena interaction, P pause and M sound toggle remain available.
- Added **F** to auto-aim and fire at the nearest target.
- Gameplay keys are ignored while ordinary title/settings/selection overlays are active; upgrade choices retain 1 / 2 / 3 selection.
- Mouse/pen activation focuses the canvas. Held movement/fire input is cleared on window blur, pointer cancellation and pointer release.

### Standard-mapped gamepad
- Left stick: movement.
- Right stick: aim.
- Right trigger: continuous fire.
- A: dash; B: Relic Pulse; X: arena interaction; Start: pause.
- D-pad: menu focus navigation. A activates the focused control; B invokes the menu back action.
- The browser Gamepad API is polled with exception-safe fallback and a small analog dead zone. Only connected controllers exposed by the browser are considered.

### Menus, touch and assistive technology
- Overlay menus expose dialog semantics, initial focus, Tab focus trapping, arrow/Home/End focus navigation, Escape back behavior and focus restoration to the game canvas.
- Touch action buttons support accessible click activation while FIRE retains pointer-based hold behavior.
- The game canvas is focusable and links to a screen-reader control guide through `aria-describedby`; game notifications expose a polite live status.
- Controls include descriptive accessible names and keyboard shortcut metadata.
- Buttons have a minimum 44-pixel height, with larger planet navigation and pause targets, visible focus rings and forced-colors support.

### Reduced motion and preserved constraints
- Initial reduced-motion state follows the OS media preference.
- Pilot Settings includes a user toggle. When enabled, camera shake and CSS transitions/animations are suppressed.
- No key-remapping UI was added; the original keyboard defaults were preserved.
- Campaign and challenge save schemas, combat stats, campaign progression, challenge scoring, entity/projectile limits and offline runtime dependencies remain unchanged.

## Automated verification

The `node-quality` job completed successfully:

- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — **202 passed, 0 failed**.

Regression coverage includes gameplay-only keyboard routing, menu focus navigation, standard gamepad axes/buttons, touch-button click activation, pointer focus/cancellation handling, reduced-motion state, ARIA/shortcut metadata, 44-pixel button targets and 3.0.0/cache-key wiring.

## Verification limitations

Automated tests and syntax checks passed. A manual browser playthrough, real controller checks, mobile touch-device tests, screen-reader audit, cross-browser accessibility audit, performance profiling, FPS benchmarking and thermal testing were not performed. No measured gameplay or performance improvement is claimed.
