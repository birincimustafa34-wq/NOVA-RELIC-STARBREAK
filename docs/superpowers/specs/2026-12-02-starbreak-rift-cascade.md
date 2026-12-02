# Rift Cascade — Design Brief

## Goal
Extend NOVA//RELIC — STARBREAK 1.1 with one new readable Sector 4 enemy, one new anomaly with a clear escape path, a small resource reward loop, and input/effect reliability improvements. The update should deepen combat decisions without changing the five-sector campaign structure or introducing external runtime dependencies.

## Player-facing changes

### Rift Siphon
- Introduce only during Sector 4 assault waves; keep the number alive at once to two.
- Base design: 68 HP, 58 px/s, 17 px collision radius, 14 contact damage, 180 score, 34 XP before the existing wave scaling.
- It maintains a middle distance from the pilot, then enters a short telegraph state and locks a narrow energy tether toward the pilot.
- The tether lasts about one second and can hit at most once every 0.68 seconds. A hit deals 9 damage through the existing shield-first / invulnerability handling.
- It has a visible recovery window after the tether; destroying it drops a 22-point Pulse Cell.
- Counterplay must be movement or Phase Dash, not a hidden resistance mechanic.

### Rift Bloom
- Add a rare third weather event in Sectors 2–4.
- A 0.9-second warning precedes an expanding energy ring. One clearly marked opening rotates slowly around the ring.
- The player can move into the opening or use Phase Dash to pass through the dangerous arc.
- A dangerous crossing deals 22 player damage once per event. Enemies crossed by the damaging arc take 64 damage once per event; boss and Herald damage is capped at a smaller amount.
- Use swept ring collision so a fast-moving pilot cannot skip the hazard between fixed simulation ticks.
- End the event after the ring has expanded beyond the playfield; reset the ordinary weather cooldown.

### Pulse Cell
- New pickup, guaranteed when a Rift Siphon is defeated, restoring up to 22 pulse percentage.
- It remains subject to the existing pickup lifetime and attraction rules.

## Reliability and performance
- Clear keyboard and touch movement/fire states on window blur and on pause, so missed key-up or pointer-up events cannot leave the frame moving or firing.
- Cap transient visual rings at 120; preserve the existing particle, pickup, enemy and hostile-projectile limits.
- Keep the bounded fixed-step simulation and current Canvas / vanilla JavaScript stack.
- Respect reduced-motion preference; do not add continuous screen shake or large persistent overlays.

## Non-goals
- No campaign-length or wave-timer changes.
- No changes to existing enemy attack patterns.
- No new external libraries, CDN requests, analytics, or server-side save state.
- No large-scale rewrite of the 95 KB runtime in this feature update.

## Acceptance criteria
- Pure tests cover swept annulus collision, safe-arc wraparound and the new enemy stats.
- Static regression tests confirm enemy and anomaly telegraphs, focus-loss input cleanup and the visual-effect cap.
- Node syntax checks and the complete regression suite pass in CI.
- Live site serves the updated game files; interactive browser test is attempted and any limitation is recorded honestly.
