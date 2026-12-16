# NOVA//RELIC — STARBREAK 3.3.0 QA Report
## Nova Prime Rift Boss Identity

**Date:** 2026-12-16  
**Branch:** main  
**Release marker:** ASCENSION UPDATE 3.3.0

## Scope

Nova Prime previously relied on the shared mid-boss and finale rosters while Pyraxis, Glaciera and Verdant-9 had dedicated planetary boss profiles. This release gives Nova Prime two planetary encounters whose primary mechanic is a moving opening in an expanding rift ring.

## Implemented

### Rift Regulator — mid-boss

- Two combat phases.
- One expanding ring per attack, with a broad safe aperture.
- Aperture half-angle: 0.62 radians in phase one, 0.56 in phase two.
- Aperture rotation rate: 0.24 to 0.30 radians per second.
- Radius: 620 to 660 game units.

### Nova Primarch · Fracture Core — major boss

- Three combat phases.
- One expanding rift ring per attack.
- Aperture half-angle narrows from 0.56 to 0.40 radians.
- Aperture rotation rate rises from 0.30 to 0.56 radians per second.
- Maximum ring radius rises from 680 to 800 game units.
- A dedicated silhouette distinguishes the Primarch from the other planetary bosses.

Both encounters show the opening in their warning telegraph and expose phase-specific counterplay through the Boss HUD and Hostile Codex.

## Runtime and limits

- Boss attacks are dispatched through the shared firePlanetBossAttack helper.
- Rift rings reuse the existing planetRing projectile collision and rendering path.
- One ring is added per boss attack; the global hostile projectile cap remains 150.
- Active enemies remain capped at 24; total enemies at 30; hazards at 110.
- The existing Pyraxis, Glaciera and Verdant-9 boss profiles and attack values were not changed.
- Enemy roster size, campaign lengths, player upgrades and save schema were not changed.

## Automated verification

GitHub Actions [run #416](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49776379159):

- node --check game-rules.js: passed.
- node --check game.js: passed.
- Regression suite: **219 passed, 0 failed**.

The first CI attempt exposed an outdated assertion that expected ten Nova Prime Codex entries. The two new boss entries bring that total to twelve; the assertion and phase-counterplay coverage were updated. The succeeding run passed all checks.

## Not performed

- Manual browser combat playthrough.
- Physical-device playtesting.
- FPS, memory or thermal benchmarking on the HP ProBook 450 G5.
- Independent verification of the final GitHub Pages deployment for 3.3.0.

Automated tests confirm the data profiles, phase scaling, Codex readouts, source integration and unchanged global caps. They do not replace a real combat playthrough or hardware benchmark.
