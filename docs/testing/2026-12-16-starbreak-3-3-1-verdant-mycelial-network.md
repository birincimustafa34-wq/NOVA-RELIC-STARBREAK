# NOVA//RELIC — STARBREAK 3.3.1 QA Report
## Verdant-9 Mycelial Network

**Date:** 2026-12-16  
**Branch:** main  
**Release marker:** ASCENSION UPDATE 3.3.1

## Scope

Verdant-9's Rootweaver, Vine Pouncer and Thorn Titan root lines, Mycelial Bloom fields and Broodmother minions previously operated as separate systems. Version 3.3.1 connects their combat roles through a bounded spatial rule without changing the enemy roster, campaign progression or global object limits.

## Implemented

### Mycelial Network formation

- An active root segment with kind 'root' must geometrically intersect an active planetField whose effect is mycelium.
- The network corridor exists only within the overlapping Bloom radius and alongside the intersecting root segment.
- Expired root segments, expired fields, unrelated field types and invalid geometry are ignored.
- The rule is active only on Verdant-9.

### Sporeling movement bonus

- Verdant-9 Sporelings inside the network gain a 10% movement-speed multiplier.
- Their network membership is checked every 0.24 seconds; a positive check refreshes a 0.42-second movement window.
- A thin dashed green ring around an affected Sporeling makes the temporary boost visible.
- Sporelings outside the network receive no bonus. Other enemies and planets are unaffected by the new rule.

### Codex updates

Updated descriptions and counterplay for Rootweaver, Vine Pouncer, Bloom Broodmother, Sporeling and Mycelial Bloom to explain the linked combat loop and its escape/counterplay.

## Runtime and limits

- The rule reads existing game.enemyHazards root segments and game.enemyBullets Mycelial Bloom fields.
- No new projectiles, hazards, particles or entities are allocated by the network mechanic.
- Active enemies remain capped at 24; total enemies at 30; hostile projectiles at 150; hazards at 110.
- Enemy roster, individual spawn caps, campaign lengths, upgrades and save schema remain unchanged.

## Automated verification

GitHub Actions [run #49782959104](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49782729688):

- node --check game-rules.js: passed.
- node --check game.js: passed.
- Regression suite: **223 passed, 0 failed**.

New regression coverage checks linked root/Bloom geometry, expired and unrelated records, invalid inputs, Sporeling-only runtime wiring, the 10% speed window, the visual indicator and unchanged global caps.

## Live deployment check

The public [GitHub Pages game](https://birincimustafa34-wq.github.io/NOVA-RELIC-STARBREAK/) returned the 3.3.1 release marker and the Stage 01/25 start HUD. Both versioned runtime assets returned HTTP 200:

- game-rules.js?v=nova-verdant-mycelial-network-20261216c
- game.js?v=nova-verdant-mycelial-network-20261216c

This confirms publication and asset delivery, not a manual Mycelial Network combat playthrough.

## Not performed

- Manual combat playthrough of the Mycelial Network in a live game session.
- Physical-device playtesting.
- FPS, memory or thermal benchmarking on the HP ProBook 450 G5.

The automated tests validate the rule geometry, integration and source constraints. They do not replace gameplay balance testing or a hardware benchmark.
