# NOVA//RELIC — STARBREAK 2.8.0
## Stage 17 QA — Planetary Arena Interactions

**Scope:** One optional tactical arena device per eligible world/stage, with a single-device cap, an activation radius, a finite effect lifetime and a re-use cooldown.

### World interactions

| World | Device | Effect | Effect lifetime | Cooldown |
|---|---|---|---:|---:|
| Nova Prime | Rift Conduit | 52 damage to hostiles inside a 178 px radius | 0.72 s visual pulse | 22 s |
| Pyraxis | Caldera Vent | Applies a 2.4 s burn at 3.6 damage per 0.6 s tick inside a 176 px radius | 0.82 s visual bloom | 24 s |
| Glaciera | Cryo Lattice | Slows hostiles inside a 205 px radius for 3.4 s | 3.4 s field | 25 s |
| Verdant-9 | Spore Ward | Reduces incoming damage to 72% for 4.1 s | 4.1 s ward | 26 s |

### Rules and safeguards

- Devices appear from Stage 02 only; Stage 01 and all mid-boss / major-boss stages are excluded.
- A single `game.arenaInteraction` object is used; there is no growing interaction array.
- Devices are visual landmarks, not solid obstacles. Their placement remains inside the arena and does not reduce the walkable area.
- Activation requires the pilot to be in range, the run to be in the playing/assault state, the cooldown to be clear and the prior effect to have expired.
- Keyboard activation uses **E**; touch activation uses the dedicated **USE** button. The HUD reports approach, active and recharge states.
- Nova damage reuses the existing enemy damage path; Pyraxis reuses the existing burn tick system; Glaciera uses the existing slow timer; Verdant applies a temporary damage multiplier.
- No save-schema additions, new runtime dependencies, new projectile/minion classes or enemy/projectile budget increases were introduced.

### Automated verification

- GitHub Actions run [49641110793](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49641110793): **success**.
- `node --check game-rules.js`: passed.
- `node --check game.js`: passed.
- `node --test tests/game-rules.test.cjs`: **193 passed, 0 failed**.
- New regression coverage validates all four world profiles, deterministic values, tutorial/boss/invalid-stage exclusion, strict activation readiness gates, bounded cooldown/effect lifetime values, the single-device runtime model and keyboard/touch wiring.

### Verification limits

No manual browser playthrough, physical-device input test, FPS benchmark or thermal benchmark was performed. Automated CI confirms syntax and regression assertions; it does not establish live gameplay balance or measured performance.
