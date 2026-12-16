# NOVA//RELIC — STARBREAK 3.3.0 QA Report
## Nova Prime Rift Boss Identity

**Date:** 2026-12-16  
**Branch:** main  
**Release marker:** ASCENSION UPDATE 3.3.0

## Scope

Nova Prime previously relied on the shared mid-boss and major-boss rotations. The new Rift Regulator is reserved for its final mid-boss encounter at Stage 23, and Nova Primarch is reserved for its Stage 25 campaign finale. Earlier Nova Prime boss stages continue to use the shared roster pools, preserving encounter variety. Pyraxis, Glaciera and Verdant-9 keep their existing dedicated planetary profiles at all their boss stages.

## Implemented

### Rift Regulator — Stage 23 mid-boss

- Two combat phases.
- One expanding ring per attack, with a broad safe aperture.
- Aperture half-angle: 0.62 radians in phase one, 0.56 in phase two.
- Aperture rotation rate: 0.24 to 0.30 radians per second.
- Radius: 620 to 660 game units.

### Nova Primarch · Fracture Core — Stage 25 finale boss

- Three combat phases.
- One expanding rift ring per attack.
- Aperture half-angle narrows from 0.56 to 0.40 radians.
- Aperture rotation rate rises from 0.30 to 0.56 radians per second.
- Maximum ring radius rises from 680 to 800 game units.
- A dedicated silhouette distinguishes the Primarch from the other planetary bosses.
- Earlier Nova Prime mid-boss stages and major-boss stages continue to resolve through the existing shared rosters; only Stages 23 and 25 use the new signature bosses.

Both encounters show the opening in their warning telegraph and expose phase-specific counterplay through the Boss HUD and Hostile Codex.

## Runtime and limits

- Boss attacks are dispatched through the shared firePlanetBossAttack helper.
- Rift rings reuse the existing planetRing projectile collision and rendering path.
- One ring is added per boss attack; the global hostile projectile cap remains 150.
- Active enemies remain capped at 24; total enemies at 30; hazards at 110.
- The existing Pyraxis, Glaciera and Verdant-9 boss profiles and attack values were not changed.
- Enemy roster size, campaign lengths, player upgrades and save schema were not changed.

## Automated verification

GitHub Actions [run #422](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49777563010):

- node --check game-rules.js: passed.
- node --check game.js: passed.
- Regression suite: **220 passed, 0 failed**.

The Codex now contains twelve Nova Prime entries (six mid-boss profiles and six major-boss profiles). Runtime selection is stage-gated so the new signature pair does not overwrite the earlier shared boss rotations. A dedicated regression test covers the Stage 23 / Stage 25 gate and the original Nova sector HP scaling.

## Browser smoke check

The public GitHub Pages deployment displayed the 3.3.0 release marker. The browser initialized a run at Nova Prime Stage 01 and rendered the live gameplay HUD. The updated release assets and cache-key URLs were also checked separately.

## Not performed

- Manual mid-boss or finale combat playthrough.
- Physical-device playtesting.
- FPS, memory or thermal benchmarking on the HP ProBook 450 G5.

Automated tests confirm the data profiles, stage gating, phase scaling, Codex readouts, source integration and unchanged global caps. The browser smoke check confirms startup only; it does not replace a real boss-fight playthrough or a hardware benchmark.
