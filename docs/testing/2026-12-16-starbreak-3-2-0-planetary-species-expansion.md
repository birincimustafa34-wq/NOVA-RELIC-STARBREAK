# NOVA//RELIC — STARBREAK 3.2.0
## Planetary Species Expansion — QA Report

**Date:** 2026-12-16  
**Release commit:** `a3c41f28aed66c0063e1653c364834409063fdcd`

### Content and gameplay changes

Four additional planet-exclusive enemies raise the new planetary profile set from 20 to **24 unique species**, six additions assigned to each world:

- **Nova Prime — Rift Archivist:** records up to ten recent pilot positions, then replays the route as temporary rift seams. The seams deal limited damage without applying burn, chill or root effects.
- **Pyraxis — Pyroclast Courier:** performs a two-leg offset magma dash and leaves short-lived burning trail segments.
- **Glaciera — Hail Scribe:** marks four lanes and launches a staggered vertical hail curtain, with visible gaps between the lanes.
- **Verdant-9 — Mycelial Bloom:** places a bounded field that expands from a small seed radius to a fixed maximum and slows rather than chilling the pilot.

Each addition has its own base stats, unlock stage, encounter role, profile mechanic ID, Codex description/counterplay, attack loop, warning telegraph, body silhouette and per-type active cap. All four remain exclusive to their assigned planet.

Thorn Titan's telegraph was also corrected to draw all four directions of its four-lane root cross, matching its runtime attack.

### Balance and performance safeguards

- Existing global limits are retained: **24 active enemies**, **30 total enemies**, **150 enemy projectiles** and **110 hazards**.
- Each of the four new species has an active-type cap of one.
- Rift Archivist stores no more than ten route samples.
- Pyroclast Courier's trail segments use the existing bounded hazard array.
- Mycelial Bloom's field growth is capped at a 182-pixel radius.
- No save-schema change or external asset/dependency was introduced.

These are source-level limits; they are not a substitute for measured frame-time or thermal performance on physical hardware.

### Automated verification

- GitHub Actions run [#49669883044](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49669883044): **success**.
- `node --check game-rules.js`: passed.
- `node --check game.js`: passed.
- Regression suite: **216 passed, 0 failed**.
- Tests cover the four new species' exclusivity, unlock timing, stats, Codex counterplay, native encounter roles, custom AI branches, telegraphs, silhouettes and bounded field/hazard behavior.
- The previous planet-roster, campaign, accessibility, save, input, boss and resource-budget regression coverage remains in the suite.

### Deployment verification

GitHub Pages deployment [#49669880752](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49669880752): **success**.

Live URL: https://birincimustafa34-wq.github.io/NOVA-RELIC-STARBREAK/

The published page was fetched after deployment and returned:
- Title: `NOVA//RELIC — Starbreak`
- Release marker: `ASCENSION UPDATE 3.2.0`
- Planetary content badge: `24 NEW PLANETARY ENEMIES`
- Campaign start: Nova Prime, Stage 01 / 25

This confirms the published page shell and release marker. It does not prove that a complete combat encounter or campaign has been manually played.

### Not performed

No manual browser combat playthrough, full campaign playtest, physical-device test, FPS/frame-time measurement or thermal benchmark was performed in this pass.

### Release assessment

**Automated checks pass and the 3.2.0 page is deployed.** The four new species have distinct, test-covered attack identities. Hands-on gameplay pacing and physical-device performance validation remain the next verification layer.
