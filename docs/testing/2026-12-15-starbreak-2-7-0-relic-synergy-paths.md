# STARBREAK 2.7.0 — Relic Synergy Paths QA

- Date: 2026-12-15
- Release: 2.7.0
- Roadmap: Stage 16 — Relic Synergy Paths
- Verified code/test commit: `5bc687386b97a4eeca851a3c9fa16a1a1c5e1c63`
- GitHub Actions: [run #280](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49637929066) — success

## Automated verification

- `node --check game-rules.js` — passed.
- `node --check game.js` — passed.
- `node --test tests/game-rules.test.cjs` — 189 passed, 0 failed.
- Stage 16 coverage checks the four synergy thresholds, fixed modifiers, extra-rank non-stacking, empty profiles, input/profile immutability, named build summaries, Pilot Archive output, upgrade-card previews, unlock toast and runtime modifier integration.

## Implemented synergy paths

| Synergy | Required existing ranks | Fixed bonus |
| --- | --- | --- |
| ARC OVERDRIVE | Overclock ×2 + Chain Arc ×1 | 6% shorter primary-shot interval |
| PHASE STRIKER | Phase Weave ×1 + Phase Echo ×1 | 12% more dash-wake damage |
| PRISMATIC ARTILLERY | Prismatic Pyre ×1 + Thermal Infusion ×1 | 12% more burn damage per tick |
| AEGIS BULWARK | Aegis Matrix ×1 + Aegis Orbit ×1 | +0.4 shield regeneration per second after the existing 7-second delay |

The effects are derived from the existing upgrade-rank map. Additional ranks do not compound synergy bonuses. No save-schema fields, upgrade rank caps, campaign progression, enemy/projectile budgets or runtime dependencies were added.

## Not performed

- No manual browser playthrough or cross-browser interaction test.
- No physical-device testing.
- No FPS, thermal or performance benchmark.

## Scope note

The CI run validates the code and regression suite at the verified code/test commit above. Documentation-only release-record commits followed it; the final repository head is checked separately after this QA record is added.
