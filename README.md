## NOVA//RELIC — STARBREAK 3.3.11: PLANETARY ELITE RESONANCES

**Eligible elite hostiles now gain a distinct combat signature tied to their home world.**

- Nova Prime elites can launch a marked Rift Echo shot along the pilot's predicted lane.
- Pyraxis elites can lay a short Cinder Wake fire seam across the marked route.
- Glaciera elites can fire a three-shard Cryo Fan whose hits briefly chill movement.
- Verdant-9 elites can seed a growing Spore Bloom field that slows and chills the pilot.
- The four native signatures are selected deterministically for eligible elites; Phase Step and Arc Guard remain in the rotation, and native movement/guard exclusions are preserved.
- Each new ability has a readable warning and a counterplay window. Existing enemy, projectile and hazard caps remain in force. See the 3.3.11 changelog entry for scope and regression coverage.




## Development roadmap

The 18-stage **[World Evolution Roadmap](ROADMAP.md)** defines the planned enemy, combat, boss, planetary presentation, audio, and performance work after 3.3.11. It is a proposal, not a list of completed features.

## NOVA//RELIC — STARBREAK 3.3.8: BROOD COUNTER RENDER CLEANUP

**The Verdant Broodmother's live brood readout no longer allocates a temporary filtered array during rendering.**

- The visible `BROOD n/4` label counts only living Sporelings with a direct pass over the existing enemy list.
- The displayed count, Broodmother summoning limits, four-Sporeling profile cap, global 30-enemy limit and all combat behavior remain unchanged.
- The render path creates no temporary filtered array for this label. This is an allocation cleanup, not a claimed FPS benchmark.
- Added a source regression test for the live-only count and allocation-free loop. PR CI [#50156818543](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50156818543) passed both syntax checks and **239/239 tests**; details are in the [3.3.8 QA report](docs/testing/2026-12-17-starbreak-3-3-8-brood-counter-render.md).

## NOVA//RELIC — STARBREAK 3.3.7: VERDANT DASH TIMING ADAPTATION

**Verdant Colossus now learns repeated dash timing during its visible attack warnings.**

- A successful dash during a Verdant Colossus tell is classified as early, middle or late using that warning's normalized progress. Repeating the same timing band raises a bounded score (maximum 3); it decays by 0.035 per second.
- Once the score reaches 1.25, the next Phase III Thorn Canopy reverses its first safe opening. The boss locks the route at attack selection and labels the tell **DASH TIMING COUNTER**; when both dash timing and lateral reversal habits are detected, the label becomes **DOUBLE ADAPTIVE COUNTER**.
- Players can vary dash timing, stop dashing during the tell, or read and follow the three displayed gaps. The existing 1.12-second warning remains unchanged.
- The memory is player-local and constant-time. No history array, extra entity, projectile, hazard, save field, dependency or network call is introduced. Other bosses and the standard dash cooldown, movement and invulnerability remain unchanged.
- Existing caps remain **24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards**. Automated validation is recorded in the linked QA report after the GitHub Actions run. Manual browser combat, physical-device testing and FPS/thermal benchmarking are not implied by automated checks.
- Verification details: [3.3.7 QA report](docs/testing/2026-12-17-starbreak-3-3-7-verdant-dash-timing.md).

## NOVA//RELIC — STARBREAK 3.3.6: EVASION RHYTHM ADAPTATION

**Verdant Colossus now reads both horizontal drift and repeated left-right evasion habits.**

- During the Verdant Colossus encounter, deliberate lateral direction reversals build a scalar rhythm score. The score is capped at 3 and decays by 0.38 per second; neutral movement does not add to it.
- When the score reaches 1.25, Thorn Canopy flips the first safe gap relative to its normal drift-based route. The boss chooses the route when the attack begins; all three gaps stay fixed throughout the existing **1.12-second warning**.
- A **THORN CANOPY // RHYTHM COUNTER** label makes the adaptation visible. Players can break their repeated reversal pattern and follow the displayed gaps instead of reacting to the previous route.
- The three-row pattern, six root-hazard segments, **2.65-second** hazard lifetime, damage, root effect, and existing Mycelial Network / Relic Pulse counterplay remain unchanged.
- The new memory uses only two scalar player fields and constant-time arithmetic. No history array, entity, projectile, hazard, per-frame geometry scan, save field, or network dependency is added.
- Existing bounds remain **24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards**. PR validation [#493](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50059953987) and post-merge main quality run [#494](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50060092332) both passed the two JavaScript syntax checks and **234/234 regression tests**. GitHub Pages deployment [#272](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50060091683) succeeded for main commit `ba2637ee4054efc94119aab4c0711c3a11d0e73d`. Manual browser combat, physical-device testing and FPS/thermal benchmarking have not been performed. Verification details: [3.3.6 QA report](docs/testing/2026-12-17-starbreak-3-3-6-verdant-evasion-rhythm.md).

## NOVA//RELIC — STARBREAK 3.3.5: ADAPTIVE THORN CANOPY

**Verdant Colossus now reads the pilot's recent horizontal drift and shifts its Phase III safe-gap route to counter repeated strafing.**

- The pilot's horizontal velocity is smoothed into one bounded motion-bias value. The update is constant-time, adds no history array, and is used only when the Verdant Colossus selects Thorn Canopy.
- The first opening is placed opposite the pilot's recent horizontal drift; the next two openings keep the established alternating route. Near-neutral movement uses the deterministic alternating fallback.
- The orientation is locked when the warning begins. The **1.12-second tell** remains a clear opportunity to change lanes; the boss does not track the pilot during the warning or move the gaps after they are shown.
- Thorn Canopy still creates six existing root-hazard segments, active for **2.65 seconds**. Damage, root duration, hazard cleanup, other attacks and all encounter cadence remain unchanged.
- No new entity/projectile type, per-frame scan, history buffer, save field or network dependency is added. Existing hard limits remain **24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards**.
- The Hostile Codex and live boss intel now explain the movement-read counterplay. Existing Mycelial Network anchor and charged Relic Pulse counters remain intact.
- PR [#41](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/pull/41) was squash-merged as `50bcf974debf57e4bec2e6770bb2dd51bd161d2f`. PR [quality run #484](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50053973154) passed 230/230 tests; the post-merge [main quality run #486](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50054254041) also passed both syntax checks and **230/230 regression tests**. [GitHub Pages deployment #267](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50054252833) succeeded; deployment [#8632063734](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/deployments/8632063734) is **success**, and the live page plus cache-busted runtime scripts serve the 3.3.5 adaptive-canopy code. Manual combat playtesting, physical-device testing and FPS/thermal benchmarking have not been performed.
- Verification details: [3.3.5 Adaptive Thorn Canopy QA report](docs/testing/2026-12-17-starbreak-3-3-5-adaptive-thorn-canopy.md).

## NOVA//RELIC — STARBREAK 3.3.4: VERDANT THORN CANOPY

**Verdant Colossus gains a distinct Phase III arena-control attack: three staggered root curtains with alternating safe openings.**

- In Phase III, every fourth Verdant Colossus attack cycle can become **Thorn Canopy** instead of a spore fan or Mycelial Network deployment.
- The boss predicts the pilot's near-future position and lays three horizontal root curtains across the arena. Each curtain leaves a clearly telegraphed **132–156 unit gap**; the gaps alternate left/right/left, and the route flips on alternate canopy patterns.
- The warning lasts **1.12 seconds**. When released, the six root segments remain active for **2.65 seconds**. A direct hit applies the existing root-hazard damage and a short **0.42-second root**.
- The player must thread all three openings in sequence, changing horizontal position between curtains. The attack uses the existing root-hazard collision, rendering, and cleanup path; it adds no new projectile or entity type and does not run a per-frame geometry scan.
- The Codex and live boss intel explain the safe-gap route. Thorn Canopy is restricted to Verdant Colossus Phase III; other planets and bosses are unchanged.
- Existing bounds remain **24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards**.
- [GitHub Actions run #479](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50035278132) passed both JavaScript syntax checks and **229/229 regression tests** (0 failures); post-merge [main quality run #480](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50035417839) also completed successfully. [GitHub Pages deployment #8629537376](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/deployments/8629537376) published main commit `863da02240bdcc42d47fd4db4868dfff95045399`; the live page and cache-busted runtime scripts now serve **ASCENSION UPDATE 3.3.4**. Manual combat playtesting, physical-device testing and FPS/thermal benchmarking are not claimed.
- Detailed verification: [3.3.4 Verdant Thorn Canopy QA report](docs/testing/2026-12-17-starbreak-3-3-4-verdant-thorn-canopy.md).

## NOVA//RELIC — STARBREAK 3.3.3: VERDANT BOSS PULSE COUNTERPLAY

**Verdant Colossus' Mycelial Network now has a second, close-range counter: a fully charged Relic Pulse can sever the seed anchor without weapon aim.**

- Retains the 3.3.2 boss network attack: a root lane crosses a Mycelial Bloom, the centre seed anchor links both structures, and capped Sporelings support the corridor.
- Adds an alternate counterplay route. When the player triggers a fully charged Relic Pulse within **170 game units** of a live Verdant boss anchor (plus the anchor's collision radius), the Pulse destroys that anchor and immediately collapses its linked root and Bloom.
- Weapon fire remains the precise, longer-range option. Players can choose between shooting the visible node or moving into Pulse range and spending the full charge.
- The Pulse check runs once per activation, not every frame. It reuses the existing anchor-damage and network-sever path and introduces no new entities, projectiles, hazards or particles.
- The HUD and boss Codex identify both options. Pulse counterplay is restricted to Verdant-9 and does not affect other planetary bosses or regular Mycelial Networks.
- Existing bounds remain **24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards**. No campaign progression, enemy roster, save data or player upgrade values are changed.
- [GitHub Actions run #472](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49896809698) passed both JavaScript syntax checks and **226/226 regression tests**. [GitHub Pages deployment #8612485541](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/deployments/8612485541) succeeded, and the live page reports **ASCENSION UPDATE 3.3.3**. Manual combat playtesting, physical-device testing and FPS/thermal benchmarking are not claimed.
- Detailed verification: [3.3.3 Verdant Boss Pulse Counterplay QA report](docs/testing/2026-12-16-starbreak-3-3-3-verdant-pulse-counterplay.md).

## NOVA//RELIC — STARBREAK 3.3.1: VERDANT-9 MYCELIAL NETWORK

**Verdant-9's root lanes and expanding Mycelial Bloom fields now form a connected combat network that changes how the Broodmother's Sporelings move.**

- Added the **Mycelial Network** interaction: an active Rootweaver, Vine Pouncer or Thorn Titan root segment links with an active Mycelial Bloom field only where their geometry overlaps.
- Sporelings inside the linked root-and-bloom corridor receive a **10% movement-speed boost**. Their network state is checked every 0.24 seconds, lasts up to 0.42 seconds between checks, and is marked by a thin dashed halo.
- The network is restricted to Verdant-9 and to Sporelings. It reuses existing root hazards and Mycelial Bloom fields; it creates no extra enemy, projectile, hazard or particle objects.
- Existing limits remain unchanged: 24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards. Campaign length, enemy spawn caps, player upgrades and save data are unchanged.
- GitHub Actions run [#49782729688](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49782729688) passed both JavaScript syntax checks and **223/223** regression tests.
- Manual combat playtesting, physical-device testing and FPS/thermal benchmarking have not been performed.

Detailed verification: [3.3.1 Verdant-9 Mycelial Network QA report](docs/testing/2026-12-16-starbreak-3-3-1-verdant-mycelial-network.md).

## NOVA//RELIC — STARBREAK 3.3.0: NOVA PRIME RIFT BOSSES

**Nova Prime reserves its new rift bosses for the final mid-boss and the campaign finale, preserving its earlier shared boss rotations.**

- Added **RIFT REGULATOR** for Nova Prime's final mid-boss encounter at Stage 23. Earlier Nova Prime mid-boss stages retain the shared roster.
- Added **NOVA PRIMARCH · FRACTURE CORE** for Nova Prime's Stage 25 finale. Its safe aperture narrows from 0.56 to 0.40 radians while its rotation rate increases from 0.30 to 0.56 radians per second; the final ring reaches a radius of 800 game units.
- Both encounters display the safe opening in the attack telegraph and provide matching phase counterplay in the HUD and Hostile Codex.
- Rift waves use the existing expanding-ring projectile path: one bounded projectile object per launch, rather than a new high-count bullet pattern.
- Nova Prime's earlier mid-boss and sector-boss stages keep their shared roster rotations; only Stages 23 and 25 use the new signature bosses. Pyraxis, Glaciera and Verdant-9 retain their existing planetary boss assignments at each boss stage. Enemy rosters, campaign lengths, player upgrades and save data are unchanged.
- Global bounds remain 24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards.
- GitHub Actions run [#422](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49777563010) passed both JavaScript syntax checks and **220/220** regression tests.
- Manual browser combat, physical-device playtesting and FPS/thermal measurements were not performed.

Detailed verification: [3.3.0 Nova Prime Rift Bosses QA report](docs/testing/2026-12-16-starbreak-3-3-0-nova-prime-rift-bosses.md).

## NOVA//RELIC — STARBREAK 3.2.2: SPAWN RECOVERY FIX

**Nova Prime's Siphon priority can no longer stall the wave when Null Anchor blocks that spawn.**

- Moved planetary special-spawn selection into a shared, testable rule helper.
- Rift Siphon keeps its scheduled priority when no active conflict exists.
- When Null Anchor is active, the blocked Siphon slot now falls through to the normal encounter director rather than returning an empty spawn plan and retrying the same slot indefinitely.
- If the Siphon and Splitter priorities coincide, Splitter can still take the slot when Siphon is blocked.
- Added regression coverage for the blocked-Siphon fallback and the Siphon/Splitter priority interaction.
- The 3.2.2 release marker and both local script cache keys were refreshed.
- Global bounds remain 24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards. Enemy combat stats, campaign lengths, roster sizes, save data and upgrade balance are unchanged.
- GitHub Actions run [#49772190961](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49772190961) passed syntax checks and **219/219** regression tests.
- Manual browser combat playthrough, physical-device testing and FPS/thermal measurements were not performed.

Detailed verification: [3.2.2 Siphon Spawn Recovery QA report](docs/testing/2026-12-16-starbreak-3-2-2-siphon-spawn-recovery.md).

## NOVA//RELIC — STARBREAK 3.2.1: ENCOUNTER OVERLAP BALANCE

**The planetary encounter director now avoids selected attack combinations that would compress the same escape space at once.**

- **Nova Prime:** Rift Archivist's replay seams are separated from Null Anchor, Void Harrier and Rift Conductor; Null Anchor and Void Harrier are also kept apart.
- **Pyraxis:** Pyroclast Courier is not paired with Ashwing, Fissure Sower, Vent Caller or Ash Mason.
- **Glaciera:** Hail Scribe is not paired with Cryo Sapper, Crystal Mason, Frost Howler or Avalanche Manta.
- **Verdant-9:** Mycelial Bloom is separated from Pollen Hexer, Rootweaver, Thorn Titan and Seed Mortar. Pollen Hexer and Rootweaver are also kept apart.
- The 17 conflict pairs are symmetric. When one member is already active, the director skips the conflicting selection and continues to another unlocked native role where possible.
- Global limits remain 24 active enemies, 30 total enemies, 150 enemy projectiles and 110 hazards. No enemy health, damage, movement speed, attack cooldown, campaign length or save schema changed.
- Both title screens now display **24 PLANET-SPECIFIC ENEMIES** and the release marker is **3.2.1**. Runtime cache keys were refreshed.
- GitHub Actions run [#49761954339](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49761954339) passed syntax checks and **217/217** regression tests.
- Manual browser combat testing and physical-device FPS/thermal measurements were not performed.

Detailed verification: [3.2.1 Encounter Overlap Balance QA report](docs/testing/2026-12-16-starbreak-3-2-1-encounter-overlap-balance.md).

## NOVA//RELIC — STARBREAK 3.2.0: PLANETARY SPECIES EXPANSION

**Four additional planet-locked enemies bring the exclusive planetary roster to 24: six new species per world. Each arrives with its own attack loop, counterplay, telegraph and silhouette.**

### New planetary threats

- **Nova Prime — Rift Archivist:** records the pilot's recent movement and replays the route as temporary rift seams.
- **Pyraxis — Pyroclast Courier:** chains two offset magma dashes and leaves short-lived burning trails.
- **Glaciera — Hail Scribe:** fires a staggered four-lane hail curtain with clear gaps between lanes.
- **Verdant-9 — Mycelial Bloom:** grows a small seed field into a bounded, expanding slow zone.

The additions bring the planet-exclusive profile set from 20 to **24 unique mechanics**, with six new species assigned to each world. Thorn Titan's warning now shows all four attack lanes, matching the four-way root cross it actually creates.

Existing safety budgets remain explicit: 24 active enemies, 30 total enemies, 150 enemy projectiles and 110 hazards. The Archivist route buffer is capped at ten points; the Courier emits a limited number of trail segments; the expanding field has a fixed maximum radius. GitHub Actions run [#49669883044](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49669883044) passed both JavaScript syntax checks and **216/216** regression tests. Pages deployment [#49669880752](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49669880752) succeeded, and the live page reports version 3.2.0 and 24 planetary enemies. Manual combat playthrough and physical-device FPS/thermal measurements remain outstanding.

Detailed verification: [3.2.0 Planetary Species Expansion QA report](docs/testing/2026-12-16-starbreak-3-2-0-planetary-species-expansion.md).

## NOVA//RELIC — STARBREAK 3.1.3: PLANETARY ENCOUNTER IDENTITY

**Glaciera and Verdant-9 now run encounter cycles built from their own native combat roles. Full roster separation and performance budgets are regression-locked.**

## 3.1.3 — Planetary Encounter Identity Pass

- Replaced Glaciera's unsupported `pressure` cadence slot with its native `support` role, so the Snow Seer can be selected by the world director.
- Rebuilt Verdant-9's cadence around its own `striker`, `swarm`, `artillery`, `control`, `support`, and `tank` roles. This uses its Vine Pouncer, Bloom Broodmother, seed artillery, pollen/root control, Mycelial Oracle and Thorn Titan instead of asking for a generic skirmisher it does not contain.
- Kept the four complete planet rosters species-exclusive; added regression coverage across all 78 campaign stages and multiple spawn positions.
- Preserved the 20 planet-exclusive enemy species and their distinct attacks. No enemy HP, damage, speed, cooldown, score values, save schema or campaign length were changed.
- Kept runtime limits unchanged: 24 active enemies, 30 total enemies, 150 enemy projectiles, 110 hazards, and per-species caps of one or two for all 20 planetary enemies.
- GitHub Actions [run #49666217974](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49666217974) passed both JavaScript syntax checks and **213/213** regression tests.
- Manual browser combat playthrough and physical-device FPS/thermal benchmarking have not been performed.

Detailed verification: [3.1.3 Planetary Encounter Identity QA report](docs/testing/2026-12-16-starbreak-3-1-3-planetary-encounter-identity.md).

## NOVA//RELIC — STARBREAK 3.1.2: PLANETARY IDENTITY & ENCOUNTER HOTFIX

**Thorn Titan now matches its four-lane attack description, and planet-specific encounter pacing better respects each world’s unlocked roster.**

## 3.1.2 — Planetary Identity & Encounter Hotfix

- Fixed Verdant-9's Thorn Titan: its root-cross attack now creates four directional lanes instead of three.
- Reworked Thorn Titan's silhouette into a four-arm root fortress, separating it visually from the radial thorn-disc shape used by Thornback.
- Preserved 20 planet-exclusive enemy identities and verified 20 distinct signature-mechanic identifiers.
- Refined Verdant-9's encounter role cycle; Broodmother now fills the swarm role, while early-stage encounter planning skips roles until their native enemy types unlock.
- Added campaign-wide encounter coverage across every playable stage and 16 deterministic spawn indices per stage.
- Kept existing enemy/projectile/hazard bounds and save formats; no new runtime dependency or network asset.
- GitHub Actions [run #49665592587](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49665592587) passed both syntax checks and **210/210** regression tests.
- Source-level and automated verification only. No manual combat playthrough or empirical FPS/thermal benchmark was performed.

QA report: [3.1.2 Thorn Titan and encounter pacing](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/blob/main/docs/testing/2026-12-16-starbreak-3-1-2-thorn-titan-encounter-balance.md).

## NOVA//RELIC — STARBREAK 3.1.1: GLACIERA ROSTER UNLOCK HOTFIX

**All planetary enemy species now unlock within their world's playable campaign length.**

## 3.1.1 — Glaciera Roster Unlock Hotfix

- Fixed Avalanche Manta unlocking at Stage 17 even though Glaciera ends at Stage 15.
- Avalanche Manta now joins the Glaciera roster at Stage 14, giving players access before the final boss encounter.
- Added regression coverage for all four full planet rosters against their actual campaign limits, plus explicit Glaciera Stage 13/14 unlock checks.
- Updated the runtime/static release marker and script cache keys.
- GitHub Actions [run #49663089871](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49663089871) passed both syntax checks and **207/207** regression tests.
- Combat stats, enemy behavior, wave pacing, progression, save data and performance caps are unchanged.

## NOVA//RELIC — STARBREAK 3.1.0: PLANETARY ENEMY OVERHAUL

**20 new planet-exclusive hostile species. Four distinct enemy rosters. Unique attack loops, silhouettes, warning tells and Codex counterplay.**

## 3.1.0 — Planetary Enemy Overhaul (Stage 20)

- Added five new enemies to each world: Nova Prime, Pyraxis, Glaciera and Verdant-9.
- Removed the eight reused Nova Prime main enemies from Verdant-9. The four main planet rosters now share no enemy species.
- Added 20 unique attack mechanics, combat stats, encounter roles, staged unlocks, Codex entries and visual silhouettes.
- Added portal ambushes, refracted and delayed volleys, gate crossfire, rotating-gap waves, burrowing eruptions, timed cinder mines, frontal cleaves, staggered vents, thermal walls, cryo waves, ice barricades, mirrored shards, frostfields, glide wakes, root-jumps, pollen clouds, thorn pods, healing support pulses and root-lane barriers.
- Added warning tells and player counterplay for every new attack.
- Special enemy active counts, enemy bullets and hazards remain bounded. Shared runtime helpers, cached profiles and intervalled Manta trails reduce avoidable update/render work.
- Swept pilot movement is checked for the new ring, field and proximity-mine attacks.
- No save schema, campaign scoring, challenge-record schema, runtime dependency or network asset changed.
- GitHub Actions [run #49658992706](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49658992706) passed both syntax checks and **206/206** regression tests.
- Manual playthrough, hardware/device testing and FPS/thermal benchmarking were not performed.

## NOVA//RELIC — STARBREAK 3.0.0: INPUT AND ACCESSIBILITY PASS

**Keyboard, touch and standard-mapped gamepad input now share clearer controls, menu navigation and reduced-motion options.**

## 3.0.0 — Input and Accessibility Pass

- Added standard Gamepad API support: left stick movement, right stick aiming, right trigger fire, A dash, B Relic Pulse, X arena interaction, Start pause, and D-pad menu navigation/selection.
- Added F assisted auto-aim fire. Existing WASD / arrow movement, mouse aim-and-hold fire, Space dash, Q pulse, E interact, P pause and M mute remain available.
- Menus and upgrade choices now expose dialog semantics and managed focus, with Tab trapping, arrow/Home/End navigation, Escape back behavior and focus return to the game canvas.
- Touch action controls activate via accessible click input as well as pointer input; mouse/pen canvas input restores canvas focus. Pointer cancellation and window focus loss clear held inputs.
- Added OS-preference-aware and user-toggleable reduced-motion mode; screen shake and CSS transitions are suppressed when enabled.
- Added visible focus rings, 44-pixel minimum button height, larger planet/pause touch targets, forced-colors styles, descriptive control labels, keyboard shortcuts, and screen-reader help linked to the canvas.
- No new runtime dependency or network request. Existing campaign/challenge record schemas, game balance and entity caps are unchanged. No key-remapping UI was added; original keyboard defaults remain.
- GitHub Actions run [49651737383](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49651737383) passed both JavaScript syntax checks and **202/202** regression tests.
- Browser playthrough, real gamepad/physical-device testing, touch hardware checks, screen-reader audit and FPS/thermal benchmarking were not performed.

## NOVA//RELIC — STARBREAK 2.9.0: EXPEDITION CHALLENGE PROTOCOLS

**Three optional challenge protocols add controlled difficulty trade-offs with separate local records.**

## 2.9.0 — Expedition Challenge Protocols

- Added **RIFT PRESSURE** (16% faster hostile arrival, +20% challenge score), **GLASS FRAME** (25% less hull and shield capacity, +30% challenge score), and **DEADLY SIGNAL** (18% more direct and burn damage received, +25% challenge score).
- **STANDARD EXPEDITION** keeps the original campaign values and does not write to the challenge record table.
- Challenge score bonuses are calculated separately. They do not multiply the normal run score, personal-best score, or campaign progression totals.
- Challenge records use the independent, versioned `novaRelicChallenges` local-storage key, with normalized data, a per-world/per-challenge best score and up to eight recent runs. Invalid or blocked storage falls back to an in-memory session record.
- The world selection now opens a dedicated protocol selection screen. Results and challenge best scores are visible in the Pilot Archive.
- Automated regression coverage includes modifier values, baseline parity, score calculations, corrupt/unsupported record normalization, bounded history, and runtime/UI wiring.
- GitHub Actions run [49648991005](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49648991005) passed both JavaScript syntax checks and **198/198** regression tests. Browser playthrough, device testing and FPS/thermal benchmarking were not performed.

## NOVA//RELIC — STARBREAK 2.8.0: PLANETARY ARENA INTERACTIONS

**Every world now has one optional tactical device on eligible non-boss stages.**

## 2.8.0 — Planetary Arena Interactions

- Nova Prime's **Rift Conduit** discharges a radial damage pulse; Pyraxis' **Caldera Vent** ignites nearby hostiles; Glaciera's **Cryo Lattice** slows nearby hostiles; Verdant-9's **Spore Ward** temporarily reduces incoming damage.
- One fixed, non-blocking device is placed per eligible stage from Stage 02. Approach it and press **E** or use the dedicated touch button.
- Every interaction has a bounded effect lifetime and a 22–26 second cooldown. Boss stages and the Stage 01 tutorial are excluded.
- Effects reuse existing enemy damage, burn and slow states, plus a short player damage modifier. No new projectile/enemy entities, save fields, runtime dependencies or movement barriers were added.
- Added deterministic profile, boss-stage exclusion, readiness-gate, lifetime/cooldown and keyboard/touch integration regressions.
- GitHub Actions run [49641110793](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49641110793) passed both JavaScript syntax checks and **193/193** regression tests.
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed.

## NOVA//RELIC — STARBREAK 2.7.0: RELIC SYNERGY PATHS

**Existing Relics now combine into four explicit build paths with fixed, predictable bonuses.**

## 2.7.0 — Relic Synergy Paths

- Added four deterministic combinations: **ARC OVERDRIVE** (Overclock ×2 + Chain Arc), **PHASE STRIKER** (Phase Weave + Phase Echo), **PRISMATIC ARTILLERY** (Prismatic Pyre + Thermal Infusion) and **AEGIS BULWARK** (Aegis Matrix + Aegis Orbit).
- Bonuses are fixed at the unlock threshold and do not multiply with extra ranks: 6% shorter primary-shot interval, 12% more dash-wake damage, 12% more burn damage per tick, or +0.4 shield regeneration per second after the existing seven-second recovery delay.
- Upgrade cards preview a synergy that the pick would forge; a one-time toast announces a newly forged path. The build report and Pilot Archive list active synergy names and descriptions.
- Synergies are derived from the existing upgrade-rank map. No save fields, upgrade rank caps, enemy/projectile budgets, campaign progression or runtime dependencies were added.
- GitHub Actions run [49638890202](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49638890202) passed both JavaScript syntax checks and **189/189** regression tests.
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed.

## NOVA//RELIC — STARBREAK 2.6.0: MECHANICALLY DISTINCT ELITE TRAITS

**Elite enemies now use readable behavior traits rather than relying only on higher statistics.**

## 2.6.0 — Mechanically Distinct Elite Traits

- Added two deterministic elite-only traits across the four planetary enemy rosters: **PHASE STEP** (a warned lateral reposition) and **ARC GUARD** (a short frontal damage-absorbing guard).
- Each elite receives at most one trait. Minions and specialist entities with overlapping movement/guard mechanics are excluded to avoid conflicting behavior.
- Both traits have distinct world-tinted markers and a readable pre-action tell. Phase Step is capped to a short 90-pixel movement; Arc Guard expires automatically and leaves the elite vulnerable from behind or after its brace ends.
- Elite HP, speed and damage multipliers, spawn cadence, active-rank caps, enemy budgets and campaign progression remain unchanged. No new projectiles, minions, save data or runtime dependencies were added.
- GitHub Actions passed: `node --check` for both runtime files and **185/185** regression tests (run [49632835322](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49632835322)).
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed.

## NOVA//RELIC — STARBREAK 2.5.0: BOSS COMBAT READABILITY

**Boss attacks now communicate their names, phase-specific counterplay and actual danger geometry.**

## 2.5.0 — Boss Combat Readability

- Added per-world boss combat intelligence to the Hostile Codex: ten Nova Prime archetypes plus dedicated mid-boss and major-boss entries for Pyraxis, Glaciera and Verdant-9.
- Added named attacks and phase-specific counterplay for shard fans, radial spokes, Lancer/Starbreaker charge lanes, Hydra volleys, Cartographer crossfire, the rotating beam/lattice and the Gravity Sovereign pull field.
- Added a live boss HUD prompt that names the current telegraph and states the matching dodge or safe-lane action.
- Replaced generic warning shapes with attack-matched sectors, spokes, charge corridors, crossed projectile fans and the measured gravity-pull boundary.
- Boss HP, attack damage, projectile counts, cooldowns and campaign progression were not increased or rebalanced. No save-schema change or runtime dependency was added.
- Automated regressions cover every world/boss profile, attack mapping, data immutability, HUD/Codex integration and unchanged planetary boss HP.
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed.

## NOVA//RELIC — STARBREAK 2.4.0: PLANET CONTRACTS 2.0

**Four worlds now offer distinct optional side contracts with planet-specific interactions and visual markers.**

## 2.4.0 — Planet Contracts 2.0

- Added optional side contracts on non-boss stages from Stage 02, alongside the existing survival, elimination, salvage and relay-defense objectives.
- Nova Prime resonators are scanned by proximity; Pyraxis magma vents are sealed with Phase Dash; Glaciera cryo anchors are shattered by a charged Relic Pulse; Verdant-9 spore nests are cleansed by holding position.
- Each side contract has three visible markers and a capped score reward. An unfinished side contract never increments mission failures or blocks stage progression.
- Boss stages remain unchanged. Existing mission rotation, reward flow, campaign progression and local save schema are preserved.
- Added deterministic contract-profile and node-action tests plus runtime integration coverage.
- Browser playthrough, device testing and FPS/thermal benchmarking were not performed.

## 2.3.0 — Planetary Encounter Director

- Added deterministic, planet-specific role cycles for pressure, artillery, skirmish, tank, striker, swarm, control and support encounters.
- Spawn selection now favours the role scheduled for that planet and stage while retaining random choice among matching species.
- Added cross-archetype conflict guards for overlapping control pairs: Siphon/Null Anchor, Fissure Sower/Ashwing, Cryo Sapper/Aurora Lancer and Rootweaver/Spore Weaver.
- Preserved all unlock stages, specialist spawn caps, forced Siphon/Splitter beats, enemy budgets and the existing fallback for future or unmapped enemy IDs.
- No new runtime dependencies, external assets or network requests were added.
- Automated regression checks cover planet identity, deterministic selection, unlock preservation, conflict guards and fallback behaviour.
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed.

## 2.2.0 — Hostile Field Manual

- Added six tactical affinities: Kinetic, Rift, Thermal, Cryo, Bio and Gravity.
- Added bounded danger tiers and specific counterplay advice for every Codex entry, including the new 2.1.0 entities and Splitter fragments.
- Tactical details remain hidden until the hostile is discovered; existing discovery and defeated records are unchanged.
- Expanded the Codex layout with compact elemental tags and responsive counterplay notes.
- No combat stats, attack timings, spawn tables, player damage, or campaign pacing changed.
- Added full roster metadata validation to the regression suite.

## 2.1.0 — Planetary entity expansion

- **Nova Prime:** Rift Conductor creates a rotating eight-ray projectile lattice with safe gaps; Null Anchor marks a position and forms a temporary gravity well.
- **Pyraxis:** Ashwing marks and dives along a dangerous line, leaving a short-lived burning trail; Basalt Bulwark braces behind a directional guard that rewards flanking.
- **Glaciera:** Cryo Sapper places armed proximity frost mines; Aurora Lancer commits to a warned dash before releasing a chilling shard fan.
- **Verdant-9:** Rootweaver lays a temporary root wall across a predicted route; Bloom Broodmother summons a bounded group of Sporelings.
- Added distinct enemy silhouettes, color identities, readable attack telegraphs, Codex metadata, stage unlocks and per-archetype active-spawn limits.
- Kept projectile and hazard pools bounded; Sporelings are summoned only by Bloom Broodmother and are capped at four active minions.
- No external assets, remote runtime dependencies, accounts, telemetry, advertisements or SDKs were added.
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed for this release.

## 2.0.16 — Cached enemy render styles

- Prepare each enemy's existing body color and 0.24-alpha glow color once when it spawns, including splitter fragments.
- Reuse the cached values in the enemy renderer; normal, elite and hero colors remain unchanged.
- No enemy stats, movement, attacks, damage, collision, entity caps, campaign pacing, rewards or progression values changed.
- Browser playthrough and FPS/thermal benchmarking were not performed; this removes repeated render-time work but does not establish a measured frame-rate gain.

## 2.0.15 — Cached starfield colors

- Prepare each star's existing hue and lightness as a color string when the backdrop is created.
- Apply the unchanged twinkle opacity through `globalAlpha` while multiplying by the inherited canvas alpha and restoring it after the star loop.
- Preserve star count, position updates, drift, wrap behavior, hue, lightness, twinkle timing and apparent opacity.
- No combat, movement, firing, damage, entity caps, campaign pacing, rewards or progression values changed.
- Browser playthrough and FPS/thermal benchmarking were not performed; this removes repeated render-time string construction but does not establish a measured frame-rate gain.

## 2.0.14 — Cached pickup render styles

- Resolve each pickup's existing color, glow color and fill color once when it is created.
- Reuse the cached render style while drawing; pickup colors, shapes, glow/fill alpha values, collection behavior and all gameplay rules remain unchanged.
- No combat stats, movement, firing cadence, damage, entity caps, campaign pacing, rewards or progression values changed.
- No assets, remote runtime dependencies, accounts, telemetry, advertisements or SDKs added.
- Browser playthrough and FPS/thermal benchmarking were not performed; this is a repeated-render-work reduction, not a measured frame-rate claim.

## 2.0.13 — Cached enemy projectile glow colors

- Precomputed each hostile projectile's existing glow color in the shared projectile-creation function.
- Reused the same color string during rendering; projectile color, glow alpha, sprite cache, shape and draw parameters are unchanged.
- No firing cadence, movement, damage, collision, entity limits, campaign pacing, rewards or progression values changed.
- No assets, remote runtime dependencies, accounts, telemetry, advertisements or SDKs added.
- Browser playthrough and FPS/thermal benchmarking were not performed; this is a repeated-render-work reduction, not a measured frame-rate claim.

**Projectile cleanup now compacts existing arrays in place.** Player and hostile projectiles keep the same lifetime and arena-bound checks without allocating replacement arrays on every simulation step.

## 2.0.12 — In-place projectile compaction

- Replaced the per-step player and hostile projectile `.filter()` passes with one tested in-place compaction helper.
- Preserved the exact strict lifetime and viewport-margin predicates, projectile order and object references.
- No firing cadence, movement, damage, projectile limits, collision rules, campaign pacing, rewards or progression values changed.
- No assets, remote runtime dependencies, accounts, telemetry, advertisements or SDKs added.
- Browser playthrough and FPS/thermal benchmarking were not performed; this is a source-level allocation reduction, not a measured performance claim.

## 2.0.11 — Pen primary-input support

- Primary pen input now starts hold-fire on the arena; mouse left-click remains unchanged.
- Existing pointer-up, pointer-cancel and window-blur cleanup continues to clear held input.
- The title-screen control guide now includes pen input.
- No firing cadence, keyboard/touch controls, damage, enemy/projectile caps, campaign pacing, rewards or progression rules changed.
- Browser/device stylus testing and FPS/thermal benchmarking remain unverified.

## 2.0.10 — Mouse and pen input recovery

- Mouse and pen hold-fire now clears on `pointercancel`, in addition to normal release and window blur.
- The existing touch joystick and touch-fire capture recovery remains unchanged.
- Automated regression suite: 161/161 passed in GitHub Actions. Physical-device/browser pointer-cancellation testing and FPS/thermal benchmarking remain unverified.

## 2.0.9 — Touch input recovery

- The joystick routes `lostpointercapture` through the same pointer-ID-guarded cleanup used for pointer release and cancellation.
- No combat stats, movement speeds, enemy caps, campaign pacing, projectile budgets or reward balance changed.
- Runtime cache keys were refreshed. No remote dependencies or services were added.
- CI regression suite: 160/160 passed. Physical-device touch testing and FPS/thermal benchmarking remain unverified.

## NOVA//RELIC — STARBREAK 2.0.8: RELEASE POLISH

**A 25-stage cosmic campaign with ten Nova Prime boss encounters and three planet-exclusive boss ecosystems.** Pyraxis, Glaciera and Verdant-9 now field their own mid-bosses and campaign finales.

## 2.0.8 — Release polish, mobile controls and runtime efficiency

- Enemy spawn selection now collects live archetype, Elite and Hero counts in one pass instead of creating repeated filtered arrays; all spawn limits and rank rules are unchanged.
- The Canvas keeps its existing bounded backing-buffer policy. Short and narrow displays now use compact touch controls, dynamic viewport sizing and pointer travel constrained to the actual joystick area.
- Browser zoom is no longer disabled by the viewport declaration. The canvas and touch controls have explicit accessible descriptions.
- The runtime entry page continues to load only the two local JavaScript files; this release adds no remote runtime dependency, account, telemetry, Y8 SDK or ad code.
- Existing enemy, projectile, particle, hazard, pickup and history caps are retained. No gameplay stats, campaign cadence or reward balance are changed.
- Automated checks cover the new roster counter and responsive/accessibility safeguards. Physical-device/browser playthrough and FPS benchmarking were not performed for this release.

## 2.0.7 — Relic builds, replay records and Pilot Archive

- Each completed run records its world, result, score, furthest stage, eliminations, boss encounters, mission outcomes and chosen relic ranks.
- The Pilot Archive shows lifetime totals, per-world best score and stage, five recent runs with build identities, and milestone commendations.
- Build profiles describe weapon, defense, mobility or salvage focus, including named combinations such as Arc Overdrive and Aegis Bulwark. These labels do not add hidden stats or permanent combat bonuses.
- Commendations are records only. Every new run starts with the existing base pilot and the same normal upgrade-choice system.

## 2.0.6 — Mission varieties, objectives and campaign

- Added stage-by-stage mission contracts across all four planets: opening survival, hostile elimination, data recovery and relay defense.
- Elimination contracts finish when the kill quota is reached; data caches are guaranteed from the first required defeats; relay defense requires holding the marked control radius while enemies can damage the beacon.
- Successful objectives award a stage-scaled bonus. Unfinished contracts fail at the assault time limit or if the relay is destroyed, but the stage still proceeds after the remaining field is cleared.
- Boss stages remain reserved for the existing mid-boss and major-boss schedule; all four campaign lengths and boss reward selections are unchanged.
- Added objective progress to the HUD, a compact relay marker and a distinct data-cache pickup. No new projectile loops or enemy-budget increases.

## 2.0.5 — Planetary bosses and mid-boss encounters

- Pyraxis now fields the Caldera Warden mid-boss and Caldera Emperor finale. Their warned magma fan expands from three to seven shards as the fight changes phase.
- Glaciera now fields Aurora Sentinel Prime and the Permafrost Regent. Their readable icicle fans apply one Chill stack on direct contact.
- Verdant-9 now fields the Rootbound Stalker and Verdant Colossus. Their spore fans apply a short Root only on a direct hit.
- Planet boss attack counts, damage, speed and warning windows are bounded by testable profiles. Boss volleys use the existing projectile cap and do not add a second ambient boss pulse.
- Nova Prime keeps its five existing mid-bosses and five sector bosses unchanged; boss schedule, relic rewards and campaign lengths are preserved.
- Updated release label and cache keys to 2.0.5.

## 2.0.4 — Planetary weather and environmental hazards

- Extended the weather cycle through assault stages 2 and onward, with a small stage-scaled cooldown increase so longer campaigns receive later events without constant overlap.
- Nova Prime retains its Ion Storm, Gravity Wake and Rift Bloom anomaly cycle.
- Pyraxis gains Ashfall: three staggered, clearly marked impact zones, a damaging impact and a short-lived ember pool.
- Glaciera gains two drifting Cryo Front zones. Entering a marked zone applies one bounded Chill stack; the event does not directly remove hull.
- Verdant-9 gains two drifting Spore Clouds. Remaining inside long enough applies a brief Root effect, rewarding movement rather than punishing a single touch.
- Planetary weather stays limited to three Pyraxis impacts or two moving zones per event. Existing projectile, enemy and particle budgets remain unchanged.

## 2.0.3 — Rift Relay tactical support

- Added the Rift Relay to Nova Prime at stage 9, between the existing Sniper and Flanker unlocks; other planetary rosters remain unchanged.
- One Relay may be active at a time. It anchors behind the frontline and links to the nearest eligible ally within 300 pixels.
- The 0.82-second violet link warning gives the pilot time to destroy the Relay or move the selected ally out of range before a 2.75-second shield transfer.
- The temporary shield starts at 18 points and rises by 2 every five campaign stages, reaching 26 at stage 25; it does not overwrite native Aegis or Hero shields.
- Relay shields can be broken early, expire automatically, and use a separate visual ring and break notification.

## 2.0.2 — Prismatic Pyre cooldown tiers and rendering optimization

- First Prismatic Pyre acquisition now schedules its first automatic volley after 40 seconds; repeated picks advance the interval through 30, 20 and 15 seconds.
- Further Pyre picks keep the interval at 15 seconds and add +8% firebolt damage per rank, capped at +32% (eight total ranks).
- The upgrade card and integration toast show the current interval/damage bonus and the next progression step.
- Repair, Overdrive, Shield and Ember pickup volleys remain extra triggers and no longer reset the separate periodic Pyre timer.
- High-resolution flame and ember sprites are cached in 24 hue steps, moving gradients and glow blur out of the per-frame draw path without reducing sprite dimensions or particle emission.
- Fire ember particle objects are recycled through a bounded pool to reduce allocation and garbage-collection pressure.

## 2.0.1 — Reward stability and Prismatic Pyre

- Boss and level reward selections now validate the active card, lock immediately after the first input, ignore repeated keyboard events and safely handle exhausted upgrade pools.
- Prismatic Pyre fires an additional six-bolt volley when the pilot collects repair, overdrive or shield salvage while the upgrade is equipped. Its timed volleys and Ember pickup trigger remain.
- Pyre projectiles now live for 3.4 seconds, turn more gently and render as animated multicolour firebolts with flame-shaped trails and embers.
- Standard plasma projectiles now live for 2.45 seconds before Longshot scaling (up to 3.92 seconds at five stacks).

### 2.0.0 campaign systems
- **25-stage progression:** five sectors; mid-bosses at stages 3, 8, 13, 18 and 23, with major bosses at stages 5, 10, 15, 20 and 25.
- **Boss relic rewards:** every boss victory grants two separate upgrade picks without directly increasing the player level.
- **Adaptive enemy growth:** each archetype's base health grows 3.5% per stage, damage 2% per stage, speed 1.5% at each five-stage boundary, and XP reward 1.2% per stage. Elite and Hero ranks inherit the same stage scaling.
- **Tactical hostiles:** predictive Snipers, orbiting Flankers and fast Ricochet units with short-lived damaging trails. Lancer dash hits have a 10% chance to stun for one second.
- **Weapon upgrades:** Magnet Field adds 8 percentage points per stack (up to 40%); Critical Sequence improves every third shot across four ranks; Longshot extends projectile travel; Prismatic Pyre fires six colourful homing bolts.
- **Visual continuity:** the existing Canvas starfield, background nebulae and glow effects are retained; enemy counts, bullets and particles remain bounded.

## 1.3.2 — Magnet, Elite/Hero and rendering refinements

- The original 1.3.2 Magnet Field added 5% per stack; Ascension 2.0.0 raises that to 8% per stack, up to 40%.
- Elite enemies have stronger health, speed and contact damage.
- Hero enemies have a regenerating personal shield and stronger combat stats.
- Rendering reuses bounded 256×256 glow sprites and compacts transient arrays in place.

# NOVA//RELIC — STARBREAK

**Ascension Campaign 2.0.0** — a standalone top-down cosmic arena survival roguelite built with HTML5 Canvas and vanilla JavaScript.

## Play online

[Launch NOVA//RELIC — STARBREAK](https://birincimustafa34-wq.github.io/NOVA-RELIC-STARBREAK/)

The game is also playable locally: keep `index.html`, `game-rules.js`, and `game.js` in the same folder, then open `index.html` in a modern browser. No package installation, external library, CDN, account, or runtime network request is required.

## Combat, navigation and rendering efficiency

- **Rift Lancer:** four-times-longer charge dash (up to 694 px), with a matching telegraph and a four-way low-damage cross-bolt burst on arrival.
- **Rift Siphon:** orbital beam warning and damage reach across the complete active viewport.
- **Full-arena movement:** the pilot can reach every visible edge; XP and reward drops remain collectible inside the playfield.
- **Adaptive canvas resolution:** keeps the existing 1.75 DPR quality ceiling while limiting the backing canvas to about 8.3 million pixels on unusually large/high-density viewports. Common 1080p and 720p layouts retain their existing render scale.
- **Strict particle cap:** prevents the transient particle list from exceeding its 450-item budget.

## Rift Cascade Update 1.2

- **Rift Siphon:** a Sector 4 energy hunter with a 0.9-second tether lock, timed drain window, punishable recovery, and capped spawn presence
- **Rift Bloom:** a rare expanding-ring anomaly with a rotating safe arc; swept collision prevents fast movement from skipping the ring
- **Pulse Cells:** guaranteed 22% pulse-energy salvage from a Rift Siphon, using existing pickup attraction and lifetime rules
- **Input safety:** blur and pause events clear held keys, joystick vectors and touch-fire state
- **Effect budgeting:** transient expanding rings are capped at 120 while existing particle, pickup, enemy and projectile limits remain

## Expedition Update 1.1

- **Rift Lancer:** a new charging enemy that stalks at range, locks a bright attack lane, dashes through the arena, then enters a punishable recovery window
- **Rift Herald:** a one-time mini-boss after Sector 3, with an aimed shard fan and a phase-two radial burst
- **Rift Warden Phase 3:** a final stage below 25% health, adding a rotating cross-lattice attack and a tighter five-shot volley
- **Ion Storm:** two or three marked lightning lanes with a clear warning before impact; strikes can damage hostiles as well as the pilot
- **Gravity Wake:** a moving anomaly that slows nearby hostiles and draws XP salvage inward without taking control away from the player
- **Aegis Matrix:** a defensive upgrade that increases shield capacity and regeneration
- **Phase Echo:** a mobility upgrade that lets the pilot's dash damage each target once per dash
- **Shield Cells:** a rare pickup that restores shield energy
- **Refined pilot craft:** a layered hull, wing panels, cockpit glass, twin ion exhausts, and enhanced dash response
- **Reliability:** swept collision for fast projectiles and moving targets, per-projectile hit tracking, per-dash hit tracking, and bounded hostile projectile counts
- **Performance:** cached static background layers, elapsed-time star drift, a bounded 60 Hz simulation step, and fewer repeated-key ability activations
- **Safer playfield:** movement bounds keep the pilot visible between the HUD and mobile action controls

## Controls

### Keyboard and mouse

| Action | Control |
|---|---|
| Move | WASD / Arrow keys |
| Aim | Mouse |
| Fire | Hold left mouse button |
| Phase dash | Space |
| Relic pulse | Q |
| Pause / resume | P or Esc |
| Mute / unmute | M |
| Choose upgrade | 1 / 2 / 3 |

### Touch

- **Left virtual joystick:** movement
- **FIRE:** hold to auto-target and fire at the nearest enemy
- **DASH:** phase dash
- **PULSE:** activate a fully charged relic pulse
- **Pause:** top-right pause control

## Project structure

- `index.html` — page shell, responsive CSS, title screen, HUD, boss bar, and touch controls
- `game.js` — runtime, simulation, rendering, audio, input, progression, enemies, bosses, and anomalies
- `game-rules.js` — pure collision, progression, enemy-stat, boss-phase, and upgrade rules
- `tests/game-rules.test.cjs` — Node built-in regression tests
- `docs/superpowers/specs/` — upgrade design brief
- `docs/superpowers/plans/` — implementation plan
- `docs/testing/` — verification record

## Run the tests

Node.js is required only for the test suite:

```bash
node --check game-rules.js
node --check game.js
node --test tests/game-rules.test.cjs
```

The test suite covers movement normalization, XP progression, spawn pacing, enemy scaling, three-stage boss thresholds, swept projectile and Rift Bloom collision, wrapped safe arcs, spawn caps, pickup rewards, duplicate-hit prevention, scoring, upgrades, and contact damage.

## Save data and privacy

The best score, hostile Codex and versioned Pilot Archive are stored in the local browser's `localStorage` on the device where the game is played. They are not uploaded to GitHub or synchronized between devices. Private browsing or blocked storage may prevent records from surviving after the session. The project has no accounts, analytics, telemetry, or external runtime libraries.