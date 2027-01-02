# NOVA//RELIC — STARBREAK
# World Evolution Roadmap

**Roadmap status:** Proposed work; not yet implemented  
**Baseline:** 3.3.11 — Planetary Elite Resonances  
**Baseline commit:** `eb4cf89bc58e399999cb4dab048e08d247e84184`  
**Scope:** Four planet-exclusive ecosystems, combat depth, boss evolution, planet-specific presentation, audio, and performance.

This roadmap defines the next major development cycle. It is intentionally split into 18 independently reviewable stages. It is not a claim that the planned features already exist.

## Product direction

The goal is to make each planet feel like a different hostile world, not merely a different colour palette or a higher difficulty setting. Enemy behaviour, encounter composition, boss mechanics, distant scenery, environmental motion, and sound should reinforce each planet's identity.

Content growth and performance are equal requirements. New systems must reuse bounded runtime structures where practical, make their warnings readable, and preserve player control. A feature that creates excessive clutter, hides important combat information, or pushes the game outside its established performance envelope is not ready to ship.

## Verified 3.3.11 baseline

The following points were checked against the current `main` source when this roadmap was prepared.

### Planet campaigns and hostile ecosystems

| Planet | Campaign stages | Native combat species currently in its spawn table |
|---|---:|---:|
| Nova Prime | 25 | 19 |
| Pyraxis | 18 | 12 |
| Glaciera | 15 | 11 |
| Verdant-9 | 20 | 11 |

The species above are already assigned through `PLANET_ENEMY_TABLES` in `game-rules.js`. The four world rosters are planet-exclusive. Verdant-9's summoned Sporeling is a special minion and should not be mistaken for a new independently designed encounter role.

The codebase already contains a large number of specialised roles: portal ambushers, refractive artillery, route replay, burrowers, timed charges, sequential vents, thermal walls, ice barricades, drifting frostfields, glide attacks, root lanes, brood support, and regenerative support. New enemies must therefore be selected after a role-gap audit; simply renaming or recolouring an existing mechanic does not count as a new species design.

### Existing elite and boss systems

- Version 3.3.11 adds a world-native elite signature for each planet: Rift Echo, Cinder Wake, Cryo Fan, and Spore Bloom. Phase Step and Arc Guard remain in the selection pool for eligible elites.
- Planetary hostile profiles and encounter-role directors are data-driven in `game-rules.js`.
- Each planet already has mid-boss and major-boss profiles, planet-specific attack patterns, combat-intel descriptions, and counterplay text.
- The current boss phase helper uses three health bands, with phase transitions at 50% and 25% of maximum health. Mid-boss encounters use two phases; major bosses use three.
- The Verdant Colossus already has limited player-habit adaptation. Future adaptive mechanics must complement this work rather than duplicate it.

### Movement, rendering, and runtime limits

- The simulation uses a fixed `1/60` second step and allows at most three catch-up steps per frame.
- Player movement currently applies the chosen movement vector directly; dash movement is a separate high-speed mode. An acceleration or momentum layer would be a deliberate handling change and must be tested against control responsiveness.
- The background already uses planet palettes, nebula colours, a cached off-screen canvas, stars, and a distant planet illustration.
- The distant planet is currently drawn at the same relative point on every world (`x = 0.82W`, `y = 0.24H`). A generic orbital ellipse is also drawn in the live background pass. These are clear opportunities for world-specific composition.
- Current hard limits include 24 active enemies, 30 total enemies, 150 hostile bullets, 110 enemy-hazard segments, 8 volcanic hazards, 1 active arena interaction, a 180-entry fire-particle pool, a 48-entry glow-sprite cache, and a maximum of three simulation catch-up steps.

These values are guardrails, not targets to increase. Any proposed change to them must be justified by measurements and a separate review.

## Non-negotiable design and engineering rules

1. **Planet exclusivity:** a native species belongs to one world only. Do not leak a planet's standard spawn types into another planet's encounter table.
2. **Mechanic uniqueness:** a new enemy needs a distinct decision pattern or combat interaction, not just different art, stats, projectile colour, or name.
3. **Readable threat:** every dangerous attack needs a tell, a clear active window, and a viable counterplay route. Avoid overlapping warnings that make safe movement impossible.
4. **Meaningful boss difficulty:** do not make bosses harder solely by multiplying health, damage, projectile count, or attack frequency.
5. **Player-first movement:** added inertia must not make input feel delayed or undermine dash precision.
6. **Bounded effects:** particles, projectiles, hazards, background actors, and temporary objects must have explicit limits and cleanup paths.
7. **No unmeasured performance claims:** regression tests can prove logic and bounds; FPS, memory, and thermal claims require actual profiling on named hardware.
8. **Small reviewable changes:** each stage should be split into focused implementation PRs where that reduces risk. Do not bundle all 18 stages into one release-sized code change.

---

# Package I — Enemy Ecosystems

## Stage 01 — Combat Role Audit and Enemy Design Contract

**Purpose:** establish exactly which combat roles are already represented before adding more enemy types.

**Work items**
- Produce a per-planet roster matrix from `PLANET_ENEMY_TABLES`, including unlock stage, role, movement model, attack pattern, support function, and counterplay.
- Identify overlaps between existing mechanics, especially portal movement, route prediction, field control, support links, burrowing, projectile reflection, and lane denial.
- Identify one or two genuinely missing combat roles per planet. These are candidate slots, not a quota: do not add an enemy if the role audit cannot justify it.
- Define a standard enemy specification: identity, planet, role, locomotion, attack state machine, tell duration, active duration, cooldown, damage model, counterplay, unlock stage, visual signature, and Codex text.
- Define deterministic tests for planet ownership and encounter eligibility.

**Acceptance criteria**
- Every current species is mapped to one primary role and one distinct mechanic summary.
- Candidate additions have a written difference from the nearest existing enemy.
- No new type is added to a second planet's spawn table.
- No balance values are changed merely to make the audit appear complete.

## Stage 02 — Nova Prime: Signal-Warfare Expansion

**Planet identity:** unstable relays, false telemetry, folded space, and precision positioning.

**Work items**
- Design one or two new native species only if the role audit finds a real gap.
- Prioritise a combat interaction that is not another portal flanker, lane replay marksman, refractive turret, or rotating-gap controller.
- A possible direction is controlled signal deception: false target markers or decoy routes that are visually distinguishable from real damaging attacks.
- Give the player a way to verify the real threat through consistent colour, timing, or signal behaviour.
- Add an exclusive spawn unlock and Codex record for each approved species.

**Acceptance criteria**
- The new mechanic cannot be confused with Rift Reaver, Prism Sentry, Echo Stalker, Fold Marauder, Void Harrier, or Rift Archivist.
- Decoys never deal hidden damage and never conceal a real projectile or hazard tell.
- Spawn order, caps, and existing Nova Prime roster entries remain unchanged outside the approved additions.

## Stage 03 — Pyraxis: Thermal-Systems Expansion

**Planet identity:** unstable heat, molten mineral movement, pressure vents, and terrain under stress.

**Work items**
- Design one or two new Pyraxis-native species after comparing them with Slag Burrower, Ember Bomber, Obsidian Reaver, Vent Caller, Ash Mason, and Pyroclast Courier.
- Prioritise a new relationship with heat or terrain rather than another fire projectile, timed mine, fissure, dive, or wall.
- Explore a readable heat-state mechanic in which the enemy changes behaviour in response to nearby active thermal effects.
- Keep the mechanic local to the enemy or a strictly bounded hazard; do not introduce a global temperature simulation.
- Add planet-specific visuals, spawn unlocks, Codex intelligence, and focused tests.

**Acceptance criteria**
- The mechanic has a distinct counterplay loop and does not simply duplicate existing burn or fissure damage.
- It uses existing bounded hazard/projectile structures where possible.
- It cannot increase the number of simultaneous volcanic hazards beyond the existing limit without measured justification.

## Stage 04 — Glaciera: Cryo-Mobility Expansion

**Planet identity:** frozen momentum, fragile surfaces, pressure beneath ice, and extreme visibility changes.

**Work items**
- Design one or two Glaciera-native species only after comparison with Frost Howler, Crystal Mason, Mirror Stag, Snow Seer, Cryo Sapper, Aurora Lancer, Hail Scribe, and Avalanche Manta.
- Prioritise a new locomotion or arena interaction rather than another ice fan, slow field, mine, barricade, or glide-line attack.
- Explore a controlled under-ice movement or pressure-release behaviour, with a visible travel trace and marked emergence area.
- Ensure the player can read the attack even when weather particles or other effects are active.
- Add exclusive spawn unlocks and Codex records.

**Acceptance criteria**
- The new locomotion is observably different from Pyraxis burrowing and existing dash/glide behaviour.
- The warning remains visible at reduced-motion and low-effects settings.
- No hidden hitbox or damage occurs while the enemy is untargetable.

## Stage 05 — Verdant-9: Living-Ecosystem Expansion

**Planet identity:** biological camouflage, symbiosis, growth, and organisms reacting to nearby life.

**Work items**
- Design one or two Verdant-native species after comparison with Vine Pouncer, Rootweaver, Pollen Hexer, Seed Mortar, Mycelial Oracle, Bloom Broodmother, Thorn Titan, and Mycelial Bloom.
- Prioritise a new ecological interaction rather than another root wall, spore field, summoned swarm, or healing pulse.
- Explore a camouflage or growth-state enemy whose visible biological cues reveal its next action.
- Define whether the enemy interacts with existing root/bloom networks; do not create a second unbounded network system.
- Preserve the existing Sporeling summoning cap and Mycelial Network behaviour.

**Acceptance criteria**
- The new mechanic is not a reskin of Vine Pouncer or Rootweaver.
- Camouflage never makes an active attack tell invisible.
- Network interaction uses bounded existing objects or a small explicit local cap.

---

# Package II — Combat and Boss Evolution

## Stage 06 — Enemy Synergy and Squad Tactics

**Purpose:** make enemy combinations more interesting without relying on larger waves.

**Work items**
- Add a small, data-driven set of compatible enemy pairings per planet.
- Define visible support links, hand-off behaviours, formation spacing, and break conditions.
- Let the player disrupt combinations by defeating or interrupting a key unit.
- Prevent conflicting support loops, duplicate buffs, and mutually reinforcing infinite behaviour.
- Keep synergy checks local to the relevant nearby enemies; avoid all-pairs scans every frame.

**Acceptance criteria**
- Each synergy has a visible source, target, duration, and counterplay.
- Synergies do not bypass enemy caps or create unbounded child entities.
- Tests cover stacking, interruption, source death, target death, and expiration.

## Stage 07 — Player Movement 2.0

**Purpose:** improve weight and momentum while preserving precise control.

**Work items**
- Prototype optional acceleration/deceleration and directional turn response behind a small movement profile.
- Compare the prototype with current direct-vector movement; do not replace the current feel unless input latency and dodge control remain acceptable.
- Improve dash entry/exit transitions, movement animation response, and collision-safe bounds.
- Keep chill, root, stun, upgrades, controller, keyboard, and touch controls consistent.
- Make reduced-motion settings affect cosmetic movement effects, not essential movement or attack readability.

**Acceptance criteria**
- Diagonal speed remains normalised.
- Movement cannot escape arena bounds or tunnel through collision checks.
- Dash cooldown, invulnerability, and damage rules retain their tested semantics.
- Keyboard, gamepad, and touch input remain responsive and functionally equivalent.

## Stage 08 — Enemy Locomotion 2.0

**Purpose:** make different body types move with distinct weight and intent.

**Work items**
- Establish reusable locomotion profiles for pursuit, strafing, orbiting, charging, heavy turning, retreating, and airborne/gliding motion.
- Add acceleration or turn limits only where they help a specific archetype.
- Improve obstacle and ally spacing without introducing a costly global pathfinder.
- Ensure teleports, burrows, dashes, and leaps preserve their current warnings and destination bounds.
- Keep movement deterministic under the fixed-step simulation where possible.

**Acceptance criteria**
- Each locomotion profile has bounded speed and turn rate.
- Enemies cannot become trapped permanently against arena edges or overlap indefinitely.
- New movement does not create per-frame arrays or object graphs.
- Existing planetary enemy behaviours continue to pass regression tests.

## Stage 09 — Impact, Collision, and Combat Feedback

**Purpose:** make hits and mass feel convincing without obscuring play.

**Work items**
- Standardise impact response by attack class: light hit, heavy hit, armour impact, shield impact, elemental effect, and boss hit.
- Add restrained recoil, flash, debris, and hit-stop-style feedback only where it does not stall the simulation.
- Differentiate armour break, shield depletion, and ordinary health damage.
- Audit hitbox radius against visible body size and attack warning geometry.
- Keep shake optional and respect reduced-motion settings.

**Acceptance criteria**
- Visual impact never changes authoritative collision or damage timing.
- No long hit-stop blocks input or simulation.
- Effects are pooled or bounded; repeated impacts cannot grow arrays indefinitely.
- Damage feedback remains legible over every planetary palette.

## Stage 10 — Planetary Boss Behaviour Overhaul

**Purpose:** make the existing bosses more distinctive and demanding through behaviour.

**Work items**
- Review every planetary mid-boss and major boss attack table before changing values.
- Give each major boss one signature movement behaviour and one signature arena-control behaviour that are not shared by the other worlds.
- Improve boss repositioning, attack commitment, recovery windows, and transitions between attacks.
- Combine existing attacks into readable sequences rather than simply shortening all cooldowns.
- Preserve explicit safe lanes and counterplay displayed by boss intel.

**Acceptance criteria**
- Each boss has a recognisable pattern that can be learned and countered.
- No boss can chain attacks so that every valid escape route is covered.
- Existing two-phase mid-boss and three-phase major-boss structure remains intact unless a separately tested design decision changes it.
- Boss difficulty is not increased solely by health/damage multipliers.

## Stage 11 — Boss Phase Set-Pieces and Adaptive Encounters

**Purpose:** make phase changes feel like meaningful changes to the fight.

**Work items**
- Add one world-specific phase transition event for each major boss.
- Use a clear transition pause or animation that does not grant free unavoidable damage.
- Introduce a limited arena modifier or attack combination in the later phase.
- Extend player-habit adaptation carefully: prefer a few bounded scalar signals with decay and visible tells over storing long movement histories.
- Apply adaptation only when there is enough evidence; always retain a readable counter-strategy.
- Update Boss Combat Intelligence with phase-specific advice.

**Acceptance criteria**
- Phase changes are stable at health thresholds and cannot trigger repeatedly from rounding or healing.
- Adaptive attacks announce what they counter and have at least one reliable alternative response.
- Existing Verdant Colossus adaptation remains functional.
- No unbounded history, extra persistent entity, or save-format change is introduced without a separate design review.

---

# Package III — Planetary Presentation and Environment

## Stage 12 — Four Distinct Background Compositions

**Purpose:** stop every world from sharing the same distant-planet placement.

**Work items**
- Move backdrop geometry into per-planet presentation data: anchor position, apparent size, ring angle, ring visibility, moon placement, and horizon/landmark layout.
- Give each world a different composition, not merely a different tint:
  - **Nova Prime:** broken relay structure, distant anomaly, or offset orbital body.
  - **Pyraxis:** low red star, volcanic satellite, ash horizon, or fractured mineral moon.
  - **Glaciera:** large ice giant, angled ring system, distant aurora source, or split moons.
  - **Verdant-9:** multiple moons, immense organic silhouette, and bioluminescent atmospheric structures.
- Keep large silhouettes away from HUD-critical and combat-warning areas.
- Rebuild the off-screen background only on world/viewport changes, not every frame.

**Acceptance criteria**
- The four background compositions are visibly different at 16:9 and 1280x720.
- Background artwork never changes gameplay hitboxes or enemy visibility.
- Canvas allocation and cache lifetime are bounded.
- Resizing and planet switching cannot leave a stale background from another world.

## Stage 13 — Parallax, Orbital Motion, and Ambient Animation

**Purpose:** give the worlds scale and life through restrained motion.

**Work items**
- Add a few depth layers with different drift speeds.
- Animate only selected landmarks: orbital bodies, ring glints, distant relays, auroras, ash bands, drifting ice, or floating spores.
- Use deterministic or seeded motion where it improves consistency and testability.
- Separate cached static scenery from lightweight animated overlays.
- Use fixed small pools or scalar animation state; avoid allocating canvases, gradients, or particles every frame.
- Reduce animation intensity under reduced-motion settings.

**Acceptance criteria**
- Motion is subtle and does not compete with enemy tells or projectiles.
- Background update work is bounded and independent of enemy count.
- Reduced-motion mode removes or simplifies non-essential animation.
- Repeated resize/restart cycles do not accumulate canvases, listeners, or animation objects.

## Stage 14 — Planetary Weather and Arena Environment

**Purpose:** make local environmental conditions reinforce each world.

**Work items**
- Add a small set of planet-specific ambient events: relay surges, ash gusts, aurora pulses, or spore drifts.
- Separate visual-only weather from damaging gameplay hazards.
- If an event affects gameplay, give it a warning, duration, safe response, and explicit cap.
- Avoid making weather obscure the player, bullets, boss tells, or arena boundaries.
- Coordinate environmental events with boss attacks so they do not create impossible overlaps.

**Acceptance criteria**
- Visual-only weather cannot deal damage or alter movement.
- Gameplay hazards obey existing hazard budgets and cleanup rules.
- Every damaging environmental event has reliable counterplay.
- Events stop or simplify in menus, pause states, and reduced-motion mode as appropriate.

---

# Package IV — Audio, Progression, Performance, and Release

## Stage 15 — Planetary Audio Identity

**Purpose:** make each world and boss recognisable even before the player reads its name.

**Work items**
- Add restrained ambient beds or layered sound motifs for each planet.
- Give new enemies distinct, short audio cues for warning, attack, and defeat.
- Give bosses recognisable phase and signature-attack cues.
- Add voice-free, non-blocking feedback for environmental warnings.
- Reuse or pool audio resources where supported; avoid creating a new audio node on every update.
- Respect mute settings and browser audio-resume restrictions.

**Acceptance criteria**
- Important combat cues are distinguishable at low volume.
- Sound never becomes the only warning for a dangerous attack.
- Audio remains optional and does not create runaway Web Audio nodes.
- No copyrighted external music is added without clear rights.

## Stage 16 — Encounter Director and Campaign Pacing

**Purpose:** make campaign progression feel intentionally authored.

**Work items**
- Review spawn unlock stages, role cycles, conflicts, and planet difficulty multipliers.
- Build encounter compositions that teach a mechanic before combining it with another.
- Ensure each planet's later stages add tactical combinations, not only higher stats.
- Reserve breathing room after dense waves and before boss set-pieces.
- Avoid repeating the same role sequence too frequently.
- Keep enemy counts within existing caps.

**Acceptance criteria**
- Each new enemy is introduced with enough space to understand its tell.
- Every synergy is introduced before it appears in a high-pressure combination.
- No encounter director rule can create an impossible spawn combination.
- Campaign pacing remains coherent across the 25-, 18-, 15-, and 20-stage worlds.

## Stage 17 — Performance and Scalability Gate

**Purpose:** ensure every visual and gameplay improvement remains affordable.

**Work items**
- Add instrumentation for frame time, update time, render time, entity counts, hazard counts, and cache sizes in a developer-only diagnostic mode.
- Profile representative high-pressure scenes: maximum enemy load, dense projectile patterns, boss phase transitions, and active weather/background animation.
- Audit hot paths for temporary arrays, closures, canvas creation, repeated gradients, and unnecessary geometry calculations.
- Reuse bounded pools and precomputed profiles where they reduce measured work.
- Add quality scaling for non-essential background animation, particles, and glow effects.
- Verify fixed-step catch-up behaviour when the browser tab is throttled or a frame is delayed.
- Test on a low-end integrated GPU and a modern desktop profile; record hardware and browser with any benchmark.

**Acceptance criteria**
- Existing limits remain the default: 24 active enemies, 30 total enemies, 150 hostile bullets, 110 hazard segments, 8 volcanic hazards, 1 arena interaction, 180 fire-particle slots, and 48 glow-cache entries.
- Any proposed cap increase includes before/after profiling and a memory bound.
- No claim of a specific FPS improvement is made without measured results.
- Gameplay remains fair when visual quality is reduced.
- The 60 Hz fixed-step simulation and three-step catch-up ceiling are preserved unless a dedicated test-backed change is approved.

## Stage 18 — Integration, Accessibility, QA, and 4.0.0 Release

**Purpose:** ship a coherent world-evolution release rather than a collection of disconnected mechanics.

**Work items**
- Run syntax checks and the complete regression suite after each implementation PR.
- Add tests for planet-exclusive enemy ownership, spawn unlocks, deterministic selection, warnings, attack effects, boss phase thresholds, and object caps.
- Verify that each Codex entry matches the actual enemy behaviour and counterplay.
- Check HUD visibility, reduced-motion behaviour, keyboard, gamepad, and touch controls.
- Perform manual browser playthroughs on all four planets, including each mid-boss and major boss.
- Profile dense scenes on a low-end integrated GPU and record the results.
- Verify GitHub Pages deployment separately from source merge and CI success.
- Update README, CHANGELOG, and release notes with implemented features only.

**Acceptance criteria**
- All automated checks pass on the release commit.
- Four complete planet playthroughs reveal no cross-planet enemy leakage.
- Boss tells and escape routes remain readable in the final visual environment.
- No known critical crash, soft-lock, impossible encounter, or runaway entity growth remains.
- Deployment is explicitly verified before describing the live game as updated.

---

## Release grouping

| Release family | Stages | Focus |
|---|---:|---|
| 3.4.x — Enemy Evolution | 01–05 | Role audit and planet-exclusive enemy additions |
| 3.5.x — Combat Evolution | 06–11 | Enemy synergies, mobility, impact, and boss encounters |
| 3.6.x — World Evolution | 12–14 | Background compositions, parallax, and environmental events |
| 4.0.0 — Integrated World Update | 15–18 | Audio, campaign pacing, performance, accessibility, and release QA |

These are planning labels, not scheduled release dates. A release number should be assigned only after the scope is implemented and validated.

## Definition of done for every stage

- [ ] The scope is implemented in runtime code when the stage requires gameplay changes.
- [ ] Planet ownership and existing behaviour are preserved.
- [ ] New warnings and counterplay are documented.
- [ ] New entities and effects have explicit limits and cleanup paths.
- [ ] Regression tests cover the new behaviour and relevant edge cases.
- [ ] Syntax checks and the full test suite pass.
- [ ] Performance claims are backed by recorded measurements.
- [ ] README and CHANGELOG describe only shipped behaviour.

## Source map

- `game-rules.js`: enemy stats, planet spawn tables, encounter directors, elite profiles, boss profiles, and balance helpers.
- `game.js`: player/enemy runtime behaviour, boss attacks, collision, effects, background rendering, and simulation loop.
- `tests/game-rules.test.cjs`: rule-level and source/runtime regression coverage.
- `index.html`: canvas, HUD, accessibility settings, and release/cache markers.
- `README.md` and `CHANGELOG.md`: public project and release documentation.

---

**Current status:** planning document created from the 3.3.11 codebase. None of stages 01–18 should be marked complete until their implementation and acceptance checks have actually passed.
