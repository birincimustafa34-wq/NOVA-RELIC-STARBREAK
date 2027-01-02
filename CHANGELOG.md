## 3.3.11 — Planetary Elite Resonances

- Add four world-native elite signatures to eligible elite spawns: Nova Prime's Rift Echo lane shot, Pyraxis' Cinder Wake fire seam, Glaciera's Cryo Fan chill volley, and Verdant-9's growing Spore Bloom field.
- Native signatures use a deterministic one-in-three selector for eligible enemy types; the existing Phase Step and Arc Guard traits remain available, and built-in dash/guard exclusions remain intact.
- Each signature has a visible tell, a distinct counterplay window, and uses the existing bounded projectile, hazard or field systems.
- Keep standard enemy health, damage scaling, global enemy limits, projectile limits and hazard limits unchanged.
- Add regression coverage for all six elite mechanics and their in-game execution and telegraphs.

## 3.3.10 — Planetary Enemy Diversity & Spawn Cap Consolidation

- Keep the four main enemy ecosystems strictly planet-exclusive; no enemy species is reused between Nova Prime, Pyraxis, Glaciera and Verdant-9.
- Bring at least nine native combat species into the encounter director by the mid-campaign checkpoints: Pyraxis stage 10, Glaciera stage 9 and Verdant-9 stage 12. Each world retains at least ten non-summoned combat species in its full roster; summoned Sporelings are not counted as a separate roster slot.
- Earlier unlocks: Ashwing/Vent Caller on Pyraxis (8/10), Aurora Lancer/Snow Seer on Glaciera (9/9), and Rootweaver/Mycelial Oracle/Bloom Broodmother/Thorn Titan on Verdant-9 (7/9/11/12). Bosses, enemy mechanics, global caps and planet identity remain unchanged.
- Replace the chain of per-archetype candidate filters and the separate planetary-cap pass with one stable filter against a combined immutable cap table.
- Preserve all 16 shared-archetype limits and all 24 planet-exclusive limits exactly; dead enemies remain excluded from active counts and candidate order is unchanged.
- Preserve special-spawn priorities, wave timing, enemy stats and global entity/projectile/hazard budgets. Pyraxis' encounter cycle now includes its native support role, making Ash Mason a valid normal-spawn option after its stage-16 unlock.
- Added regression coverage for every shared cap, cap-table separation and the single-pass spawn filter. No FPS or thermal benchmark is claimed.

## 3.3.9 — Basalt Bulwark Profile Allocation Cache

- Cache the fixed `Rules.basaltBulwarkProfile()` result in one frozen runtime constant instead of creating a fresh profile object in damage handling, each Bulwark update and the guard telegraph renderer.
- Reuse the exact same warning duration, active duration, cooldown, arc half-width, damage multiplier and turn rate. Combat values, guard timing, behavior and telegraph geometry are unchanged.
- Add a regression assertion that the runtime constructs the profile once and shares it across damage, AI and rendering.
- PR CI [#50162085784](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50162085784) passed both JavaScript syntax checks and **240/240 regression tests**. No FPS/thermal benchmark is claimed; see the [3.3.9 QA report](docs/testing/2026-12-18-starbreak-3-3-9-basalt-profile-cache.md).

## 3.3.8 — Brood Counter Render Allocation Cleanup

- Replaced the Broodmother's per-draw `game.enemies.filter(...)` count with a direct loop over the existing bounded enemy list.
- Preserved the `BROOD n/4` label, exclusion of defeated Sporelings, Broodmother summon cadence, four-Sporeling local cap and global enemy limits.
- Added a regression assertion that the Broodmother render label uses the allocation-free count path.
- No combat values, spawn rules, save data, entity counts, dependencies or runtime network behavior changed.
- PR CI [#50156818543](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50156818543) and branch push validation [#50156801506](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50156801506) passed both JavaScript syntax checks and **239/239 regression tests**.
- This is a source-level allocation reduction; no FPS improvement or device benchmark is claimed.

## 3.3.7 — Verdant Dash Timing Adaptation

- Verdant Colossus now observes successful dashes made during its visible attack warnings and categorizes timing as early, middle or late.
- Repeated use of the same warning-phase timing builds a bounded score (maximum 3, decaying by 0.035 per second). At 1.25, the next Phase III Thorn Canopy reverses its first safe opening.
- Added distinct DASH TIMING COUNTER and DOUBLE ADAPTIVE COUNTER telegraph labels, plus updated Codex counterplay.
- Preserved the 1.12-second canopy warning, three visible gaps, dash mechanics, boss cadence, hazard geometry and all existing entity caps.
- Added four regression tests for warning-phase bucketing, score accumulation/decay, threshold handling and runtime integration.

## 3.3.6 — Verdant Evasion Rhythm Adaptation

- Verdant Colossus now detects repeated left-right evasive reversals during its fight using a bounded scalar score (maximum 3, decaying at 0.38 per second).
- When the score reaches 1.25, Thorn Canopy flips the first safe opening relative to its normal recent-drift response. The chosen pattern is locked for the existing 1.12-second warning and remains fully telegraphed.
- Added the visible **RHYTHM COUNTER** label and updated Hostile Codex counterplay.
- Added four regression tests for reversal scoring, decay, threshold behavior, runtime integration and unchanged encounter limits.
- No new entity, projectile, hazard, history buffer, save field or per-frame geometry scan is introduced. Existing enemy/projectile/hazard caps are unchanged.
- PR validation [#493](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50059953987) and post-merge main quality run [#494](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50060092332) both passed the two JavaScript syntax checks and **234/234 regression tests**. GitHub Pages deployment [#272](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/50060091683) succeeded; PR [#42](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/pull/42) was merged as `ba2637ee4054efc94119aab4c0711c3a11d0e73d`.

## 3.3.1 — Verdant-9 Mycelial Network

- Added a connected Verdant-9 combat mechanic: active root segments from Rootweaver, Vine Pouncer and Thorn Titan link with Mycelial Bloom fields where their geometry overlaps.
- Sporelings inside the linked corridor gain 10% movement speed, refreshed on a bounded 0.24-second scan and shown with a dashed green halo.
- The rule reuses existing hazards and fields; no new projectile, hazard, particle or enemy objects are created.
- Preserved all global caps: 24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards.
- Updated Hostile Codex descriptions and counterplay for Rootweaver, Bloom Broodmother, Sporeling and Mycelial Bloom.
- GitHub Actions passed both syntax checks and **223/223** regression tests. Manual device/FPS/thermal testing was not performed.

## 3.3.0 — Nova Prime Rift Boss Identity

- Added the **Rift Regulator** as Nova Prime's Stage 23 mid-boss; earlier Nova Prime mid-boss stages keep the shared roster rotation.
- Added **Nova Primarch · Fracture Core** as Nova Prime's Stage 25 finale boss.
- Introduced the expanding rift-ring attack with a clearly telegraphed safe aperture. The mid-boss uses a broad rotating gap; the three finale phases progressively narrow the opening and increase its rotation rate.
- Added phase-specific counterplay to the boss HUD and Hostile Codex, plus a dedicated Primarch silhouette.
- Routed boss ring attacks through the existing bounded planetRing projectile system. No increase to the 150 hostile-projectile cap.
- Nova Prime's shared mid-boss and major-boss rotations remain active before its final signature encounters. Pyraxis, Glaciera and Verdant-9 retain their existing dedicated planetary bosses at all their boss stages. Enemy, hazard, campaign, upgrade and save limits remain unchanged.
- GitHub Actions run [#422](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49777563010) passed syntax checks and **220/220** regression tests.
- Manual browser playtesting and device FPS/thermal benchmarking were not performed. See the [3.3.0 QA report](docs/testing/2026-12-16-starbreak-3-3-0-nova-prime-rift-bosses.md).

## 3.2.2 — Siphon Special-Spawn Recovery

- Fixed a Nova Prime spawn lock: when Null Anchor was active, a scheduled Rift Siphon could be removed by the conflict guard, leave no spawn candidate and cause the same spawn slot to be retried indefinitely.
- Added a shared special-spawn rule. Siphon retains priority when compatible; a blocked Siphon now yields to the normal planetary encounter cycle.
- Preserved Splitter priority when its spawn slot coincides with a blocked Siphon priority.
- Added two regression tests for the conflict fallback and special-spawn priority behavior.
- Updated runtime/static release markers and both local script cache keys.
- GitHub Actions run [#49772190961](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49772190961) passed syntax checks and **219/219** regression tests.
- Global enemy, projectile and hazard limits, enemy stats, campaign lengths, planet rosters, upgrades and save schema remain unchanged.
- Manual browser combat, physical-device testing and FPS/thermal benchmarking were not performed. See the [3.2.2 QA report](docs/testing/2026-12-16-starbreak-3-2-2-siphon-spawn-recovery.md).

## 3.2.1 — Planetary Encounter Overlap Balance

- Expanded the symmetric encounter conflict map across all four planets to keep selected area-denial and route-control attacks from overlapping excessively.
- Added 17 tested incompatible pairings: four for Nova Prime, four for Pyraxis, four for Glaciera and five for Verdant-9.
- The encounter director skips conflicting active pairings and can continue to another unlocked native role; global enemy and projectile/hazard limits are unchanged.
- Corrected both opening-screen badges to say **24 PLANET-SPECIFIC ENEMIES** and aligned the runtime/static release markers to 3.2.1.
- Refreshed both local script cache keys.
- GitHub Actions run [#49761954339](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49761954339) passed both JavaScript syntax checks and **217/217** regression tests.
- Manual browser combat playthrough and physical-device FPS/thermal benchmarking remain outstanding. See the [3.2.1 QA report](docs/testing/2026-12-16-starbreak-3-2-1-encounter-overlap-balance.md).

## 3.2.0 — Planetary Species Expansion

- Added four additional planet-exclusive enemies, taking the profile-backed roster to 24 unique planetary species (six per world).
- Added Rift Archivist route recording/replay, Pyroclast Courier two-leg magma charge, Hail Scribe staggered four-lane projectile curtain, and Mycelial Bloom bounded expanding slow field.
- Gave each new enemy its own combat role, unlock stage, stats, Codex entry, counterplay, warning telegraph, body silhouette and active-type cap.
- Corrected Thorn Titan's warning telegraph to display all four root lanes created by its attack.
- Preserved existing enemy/projectile/hazard budgets and save formats; added bounded route storage and bounded field growth.
- GitHub Actions run [#49669883044](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49669883044) passed both JavaScript syntax checks and **216/216** regression tests.
- Pages deployment [#49669880752](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49669880752) succeeded; the live page was checked for the 3.2.0 release marker and 24-enemy badge.
- Manual combat playthrough and device FPS/thermal benchmarking remain outstanding; see the [3.2.0 QA report](docs/testing/2026-12-16-starbreak-3-2-0-planetary-species-expansion.md).

# Changelog

## 3.1.3 — Planetary Encounter Identity Pass

- Replaced Glaciera's unsupported encounter role with its native support archetype.
- Rebuilt Verdant-9's encounter cycle around its own striker, swarm, artillery, control, support and tank roster; no generic skirmisher slot remains.
- Added full-roster exclusivity, native-role cadence and entity-budget regression coverage across the playable campaigns.
- Preserved all enemy stats, attack timings, progression and entity caps. No save-format or dependency changes.
- GitHub Actions [run #49666217974](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49666217974) passed both syntax checks and **213/213** regression tests.
- Manual browser combat and hardware performance tests remain outstanding.

## 3.1.2 — Planetary Identity & Encounter Hotfix

- Corrected Verdant-9's Thorn Titan from a three-line T-shaped root attack to a four-lane cross matching its Codex and profile.
- Replaced its radial spiked silhouette with a distinct four-arm root-fortress body, reducing visual overlap with Thornback.
- Kept the 20 planet-exclusive species and verified that their 20 signature-mechanic identifiers remain unique.
- Refined role-aware encounter scheduling: unavailable roles are skipped until their native species unlock; Verdant-9's Broodmother is treated as a swarm encounter.
- Added campaign-stage coverage across all 78 planet stages and 16 spawn indices per stage.
- Existing enemy, projectile and hazard caps and save formats remain unchanged. No new runtime dependencies or external assets.
- GitHub Actions run [49665592587](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49665592587) passed syntax checks and **210/210** regression tests.
- Manual playtesting and empirical FPS/thermal measurements remain outstanding.

## 3.1.1 — Glaciera Roster Unlock Hotfix

- Fixed Avalanche Manta's unlock stage from 17 to 14 so it appears before Glaciera's Stage 15 campaign finale.
- Added regression coverage ensuring all enemy species in every planet roster unlock within that world's playable stage count.
- Updated release markers and script cache keys. No combat stats, attack behavior, wave pacing, save data or performance budgets changed.
- GitHub Actions [run #49663089871](https://github.com/birincimusta34-wq/NOVA-RELIC-STARBREAK/actions/runs/49663089871) passed both JavaScript syntax checks and **207/207** regression tests.

## 3.1.0 — Planetary Enemy Overhaul

- Added 20 planet-exclusive enemies, five per planet, with no shared main enemy identities across the four world rosters.
- Removed the eight reused Nova Prime enemy types from Verdant-9's main roster.
- Added distinct combat stats, staged unlocks, encounter roles, per-type AI attack loops, Codex entries, counterplay instructions and silhouettes.
- Added unique telegraphed behaviors: portal flanks, refraction fans, delayed echo shots, paired gates, rotating-gap rings, burrow eruptions, twin cinder charges, cleaves, sequential vents, thermal walls, cryo waves, ice barricades, mirrored shards, frostfields, glide wakes, root pounces, pollen blooms, thorn pods, repair pulses and root barriers.
- Added per-type active caps, cached attack profiles, shared movement/drawing helpers, throttled Manta trails, swept contact checks and bounded projectile/hazard creation.
- Preserved save schemas, campaign/challenge scoring and the no-dependency/offline runtime.
- GitHub Actions [run #49658992706](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49658992706) passed both syntax checks and 206/206 regression tests.
- Manual browser/device playtesting and FPS/thermal benchmarking were not performed.

## 3.0.0 — Input and Accessibility Pass

- Added standard Gamepad API input for movement, aiming, continuous trigger fire, dash, pulse, arena interaction and menu navigation/selection.
- Added F assisted auto-aim fire while retaining the existing keyboard, mouse and touch controls.
- Added modal dialog semantics, managed keyboard focus, Tab trapping, arrow/Home/End navigation, Escape return behavior and focus restoration to the game canvas.
- Made touch action buttons keyboard/assistive-technology activatable; preserved pointer hold-fire and cancellation cleanup.
- Added OS reduced-motion preference support plus a settings toggle to suppress camera shake and CSS transitions.
- Added visible focus styles, minimum 44-pixel button targets, accessible labels/shortcuts, forced-colors styles and linked screen-reader control instructions.
- Preserved save schemas, challenge records, normal combat balance, entity budgets and no-dependency/offline runtime.
- GitHub Actions run [49651737383](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49651737383) passed both syntax checks and **202/202** regression tests.
- Browser playthrough, real gamepad/device tests, screen-reader audit and FPS/thermal benchmarking were not performed.

## 2.9.0 — Expedition Challenge Protocols

- Added three optional run modifiers: Rift Pressure (16% faster hostile arrival), Glass Frame (25% lower hull and shield capacity), and Deadly Signal (18% more direct/burn damage received).
- Added fixed score bonuses of +20%, +30% and +25%, respectively, to separate challenge records only; normal score and progression remain unmultiplied.
- Standard Expedition preserves the existing base values and is excluded from challenge-only records.
- Added an independent versioned local record with per-world/per-challenge best scores, eight recent entries and safe normalization for corrupt or unsupported data; blocked storage falls back to memory for the session.
- Added a challenge selection screen, results display and Pilot Archive best-score/recent-run sections.
- GitHub Actions run [49648991005](https://github.com/birincimustafa34-wq/NOVA-RELIC-STARBREAK/actions/runs/49648991005) passed both syntax checks and 198/198 regression tests. Browser playthrough, device testing and FPS/thermal benchmarking were not performed.

## 2.8.0 — Planetary Arena Interactions

- Added one optional arena device to eligible non-boss stages from Stage 02, with a single-object cap and no collision barrier.
- Nova Prime's Rift Conduit deals a radial pulse; Pyraxis' Caldera Vent applies a bounded burn; Glaciera's Cryo Lattice slows nearby hostiles; Verdant-9's Spore Ward temporarily reduces incoming damage.
- Added approach-range activation through E or a touch button, clear world markers/HUD prompts, active-effect lifetimes and 22–26 second cooldowns.
- Preserved boss encounters, Stage 01 tutorial flow, save schema, enemy/projectile budgets and runtime dependencies.
- GitHub Actions run 49641110793 passed both syntax checks and 193/193 regression tests. Browser/device playthrough and FPS/thermal testing were not performed.

## 2.7.0 — Relic Synergy Paths

- Added four deterministic Relic combinations with fixed bonuses: ARC OVERDRIVE (6% faster primary-shot cadence), PHASE STRIKER (+12% dash-wake damage), PRISMATIC ARTILLERY (+12% burn tick damage) and AEGIS BULWARK (+0.4 shield regeneration per second after the existing recovery delay).
- Bonus values are applied once at each combination threshold; additional ranks do not compound them.
- Upgrade choices preview newly completed synergies, the unlock is announced once, and build reports/Pilot Archive show active synergy names.
- Derived all effects from existing upgrade ranks; no save schema or entity/projectile budget changes.
- GitHub Actions run 49638890202 passed both JavaScript syntax checks and 189/189 regression tests.
- Browser playthrough, device testing and FPS/thermal benchmarking were not performed.

## 2.6.0 — Mechanically Distinct Elite Traits

- Added two deterministic elite traits: Phase Step (telegraphed lateral reposition) and Arc Guard (a short frontal guard with a visible vulnerable rear).
- Limited each elite to one trait; excluded minions and overlapping specialist mechanics.
- Added planet-tinted marks, warning tells and bounded behavior windows.
- Preserved all elite stat multipliers, spawn cadence, active caps, enemy budgets, campaign progression and save data. No new projectiles, minions or runtime dependencies.
- GitHub Actions run 49632835322 passed with both JavaScript syntax checks and 185/185 tests.
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed.

## 2.5.0 — Boss Combat Readability

- Added complete per-world boss Codex intelligence, including signatures, descriptions and phase-specific counterplay.
- Named boss attacks and added live HUD prompts for the active tell, the real danger lane and the safest response.
- Rebuilt warning geometry to match each attack: projectile fans, radial spokes, charge corridors, crossfire fans, rotating beams/lattices and the gravity-pull boundary.
- Preserved boss HP, damage, projectile counts, cooldowns, stage progression and save data.
- Added deterministic profile, attack mapping, Codex, HUD and warning-shape regression tests.
- Browser playthrough, device testing and FPS/thermal benchmarking were not performed.


## 2.4.0 — Planet Contracts 2.0

- Added four optional planet-specific side contracts with distinct interaction mechanics and world markers.
- Added three deterministic objective nodes per eligible non-boss stage, with capped score rewards and a dedicated HUD line.
- Unfinished side contracts expire without increasing mission failures or blocking the campaign; boss encounters and original mission rotation remain intact.
- Added tests for planet profiles, action gates, stage/boss exclusions and runtime integration.
- Browser playthrough, device testing and frame-rate benchmarking were not performed.

## 2.3.0 — Planetary Encounter Director

- Added planet-specific deterministic encounter role cycles and role-aware spawn selection.
- Added control-effect conflict guards to avoid selected combinations that can compress player movement options.
- Kept specialist caps, stage unlocks, forced Siphon/Splitter cadence, random fallback and all bounded entity budgets.
- Added tests for four distinct planet profiles, deterministic behaviour, unlock safety, conflict handling and future-enemy fallback.
- Browser playthrough, device testing and frame-rate benchmarking were not performed.

## 2.2.0 — Hostile Field Manual

- Added six tactical affinities and danger tiers for every Codex entry.
- Added practical counterplay guidance for all hostile species, including the planetary expansion enemies and Splitter fragments.
- The Codex reveals these tactical details only after discovery; defeated/discovered persistence remains unchanged.
- Added responsive element tags and counterplay notes plus full-roster regression coverage.
- No combat balance, spawn tables or campaign pacing changed.

## 2.1.0 — Planetary Entity Expansion

- Added nine Codex entries across the four planetary ecosystems: Rift Conductor and Null Anchor (Nova Prime); Ashwing and Basalt Bulwark (Pyraxis); Cryo Sapper and Aurora Lancer (Glaciera); Rootweaver, Bloom Broodmother and its summoned Sporeling (Verdant-9).
- Added eight distinct combat behaviours: radial lane volleys, gravity wells, dive trails, directional guarding, proximity mines, dash-and-shard attacks, root walls and bounded brood summons.
- Added unique body silhouettes, elemental palettes and attack-warning telegraphs with stage-based unlocks and active spawn caps.
- Added bounded cryo-mine projectiles, root-line hazards and brood minion counts.
- Added regression coverage for unlock stages, profile bounds, Codex metadata and runtime telegraphs.
- Browser playthrough, physical-device testing and FPS/thermal benchmarking were not performed.

## 2.0.16 — Cached Enemy Render Styles

- Prepared each enemy's existing rank-aware body color and glow RGBA string once when it is spawned, including splitter fragments.
- Reused those cached values in the per-frame enemy renderer instead of rebuilding the enemy color lookup and converting the glow color each frame.
- Preserved normal, elite and hero colors, glow alpha, aura behavior and all gameplay rules.
- No enemy stats, movement, attacks, damage, collision, entity caps, campaign pacing, rewards or progression changed.
- Browser playthrough and FPS/thermal benchmarking were not performed.

## 2.0.15 — Cached Starfield Colors

- Prepared static star hue/lightness strings once when the backdrop is created instead of formatting an HSLA string for every star on every rendered frame.
- Applied the existing twinkle opacity through the canvas global alpha while preserving any inherited alpha and restoring the original value after the star loop.
- Preserved star count, movement, drift, wrap behavior, colors, lightness, twinkle timing and opacity.
- No gameplay stats, combat cadence, entity limits, campaign pacing, rewards or progression changed.
- Browser playthrough and FPS/thermal benchmarking were not performed.

## 2.0.14 — Cached Pickup Render Styles

- Prepared each pickup's existing color, glow color and fill color once at creation instead of repeating color conversion during every rendered frame.
- Preserved pickup colors, shapes, glow/fill alpha values, collection behavior and gameplay rules.
- Browser playthrough and FPS/thermal benchmarking were not performed.

## 2.0.13 — Cached Enemy Projectile Glow Colors

- Precomputed the existing hostile-projectile glow color once in the shared projectile creation function instead of converting the same color on every rendered frame.
- Preserved projectile colors, glow alpha, rendering parameters, firing cadence, movement, damage, collision, entity limits and progression.
- Browser playthrough and FPS/thermal benchmarking were not performed.

## 2.0.12 — In-Place Projectile Compaction

- Replaced per-step player and hostile projectile array filtering with in-place compaction.
- Preserved the original positive-life check, strict arena margins, item order and object identity.
- Added focused tests for boundary handling, expired shots and same-array mutation.
- No gameplay stats, attack cadence, entity budgets, progression or reward rules changed.
- Browser playthrough and FPS/thermal benchmarking were not performed.

## 2.0.11 — Pen Primary-Input Support

- Primary pen input now starts hold-fire on the arena, matching mouse left-click.
- Existing pointer-up, pointer-cancel and window-blur recovery remains in place.
- Updated title-screen controls and refreshed local runtime cache keys.
- No firing cadence, combat values, touch/keyboard behavior, campaign pacing or progression changes.

## 2.0.10 — Mouse and Pen Input Recovery

- Mouse and pen hold-fire now clears when the browser cancels the active pointer sequence, preventing a stuck-fire state.
- Normal pointer release, touch controls, firing cadence and combat balance are unchanged.
- Refreshed local JavaScript cache keys for the 2.0.10 patch.
- Regression suite: 161/161 passed in GitHub Actions. Physical-device/browser pointer-cancellation testing and performance benchmarking remain unverified.

## 2.0.9 — Touch Input Recovery

- The touch joystick now clears its held movement vector when pointer capture is lost, reusing the existing pointer-ID-guarded cleanup handler.
- Refreshed local JavaScript cache keys for the 2.0.9 patch.
- No gameplay balance, simulation timing, content budgets or progression rules changed.
- Regression suite passes 160/160 in GitHub Actions; physical-device touch/browser testing and performance benchmarking remain unverified.

## 2.0.8 — Release Polish, Mobile Controls and Runtime Efficiency

- Replaced repeated enemy-array filters and the separate rank-count scan in spawn selection with one testable active-roster pass; all spawn caps and rank behavior are preserved.
- Added dynamic viewport handling and orientation/visual-viewport resize refreshes for mobile browser chrome changes.
- Resized the touch joystick travel from its actual rendered dimensions and added tighter control layouts for narrow and short screens.
- Removed the viewport zoom restriction and added accessible names/roles for the canvas, pause action and touch controls.
- Preserved existing combat, campaign, enemy, projectile and particle budgets; no ads, Y8 SDK, telemetry, account or remote runtime assets added.
- Automated checks do not replace physical-device playtesting or FPS benchmarking; neither was performed for this release.

## 2.0.7 — Relic Builds, Pilot Archive and Replay Records

- Added descriptive relic-build profiles for weapon, defense, mobility and salvage focus, including named upgrade combinations. Build labels summarize the chosen upgrades and add no hidden stat bonuses.
- Added a persistent Pilot Archive with lifetime totals, per-world best score and stage, boss defeats, mission outcomes, five recent runs and their relic builds.
- Added milestone commendations for campaign clears, world tours, boss encounters, mission contracts and run history. Commendations are cosmetic records only and never increase combat power.
- Added versioned, validated local progression storage with bounded values and a five-entry run history. Storage failures or blocked browser storage leave the current run playable.
- Added build reports to victory/defeat screens and a Pilot Archive entry on the title screen.
- All progression stays in browser localStorage; no account, telemetry, server sync or runtime network calls were introduced.

## 2.0.6 — Mission Varieties, Objectives and Campaign

- Added deterministic stage mission contracts: survival, hostile elimination, data recovery and relay defense.
- Elimination objectives track defeated hostiles; salvage objectives drop a bounded number of guaranteed data caches; defense objectives track relay integrity and time spent inside the control zone.
- Added HUD progress, relay visuals and data-cache visuals. Successful objectives grant a stage-scaled bonus.
- Failed or unfinished objectives cannot stall a campaign: the assault gate closes at the normal stage timer and remaining enemies are cleared as before.
- Existing boss stages, reward flow, planetary boss rosters and campaign lengths remain unchanged.


## 2.0.5 — Planetary Bosses and Mid-Boss Encounters

- Added the Caldera Warden and Caldera Emperor to Pyraxis, with warned magma fan volleys that scale from three to seven shards across phases.
- Added Aurora Sentinel Prime and the Permafrost Regent to Glaciera; their icicle volleys apply one Chill stack on direct hit.
- Added Rootbound Stalker and Verdant Colossus to Verdant-9; their spore volleys apply a brief Root on direct hit.
- Added bounded attack profiles, planet-specific silhouettes and visible fan telegraphs. Existing enemy projectile caps remain in force.
- Preserved Nova Prime's five mid-bosses, five sector bosses, boss reward flow and all campaign stage schedules.


## 2.0.4 — Planetary Weather and Environmental Hazards

- Added planet-specific environmental weather for Pyraxis, Glaciera and Verdant-9; Nova Prime retains its existing anomaly rotation.
- Pyraxis Ashfall marks three staggered impact sites before damaging nearby units and leaving short-lived ember pools.
- Glaciera Cryo Front zones drift slowly and apply one Chill stack on contact with a cooldown.
- Verdant-9 Spore Clouds drift and apply a brief Root only after the pilot remains inside the cloud.
- Weather events continue during assault stages from stage 2 onward, with a bounded stage-based cooldown increase; no event overlaps another and all new hazard counts remain capped.

## 2.0.3 — Rift Relay Tactical Support

- Added the Rift Relay to Nova Prime at stage 9 without changing the other planetary rosters.
- Added a visible 0.82-second ally-link warning, a 300-pixel target range, a 2.75-second temporary shield, and a 5.1-second support cooldown.
- Capped active Rift Relays at one; support shields are temporary, breakable, and cannot overwrite native Aegis or Hero shields.
- Added a dedicated Canvas silhouette, target-link telegraph, recipient shield ring, Hostile Codex metadata and regression coverage.

## 2.0.2 — Prismatic Pyre Cooldown & Performance

- Rebalanced Pyre ranks: 40s, 30s, 20s and 15s automatic volley intervals across the first four ranks.
- After the 15s cap, each additional rank adds +8% firebolt damage, up to +32% at rank 8.
- Upgrade cards and integration toasts expose the live cooldown/damage progression and the next rank.
- Pickup-triggered volleys are independent extras and do not reset the periodic cooldown.
- Cached 128×64 firebolt sprites and 40×40 ember sprites in 24 hue steps; removed per-projectile/per-ember gradient and shadow generation from the frame draw loop.
- Recycled fire particle objects through a bounded pool of 180 entries to reduce CPU allocation and garbage collection.
- Preserved the existing flame shape, layered tongues, glow, hue animation, 45ms trail emission and projectile size.


## 2.0.1 — Reward Stability & Prismatic Pyre

- Hardened level and boss reward selection against rapid double input, stale card events and repeated keyboard shortcuts; added a short guard between the two boss reward picks.
- Fixed the empty level-upgrade pool path so the overlay closes and gameplay resumes cleanly.
- Prismatic Pyre now triggers an additional six-firebolt volley on repair, overdrive and shield pickups while equipped; existing timed activation and Ember pickup activation remain.
- Reworked Pyre shots into animated multicolour flame bolts with tapered flame bodies, twin tongues and ember particles; reduced tracking turn rate from 4.8 to 2.6 rad/s.
- Increased Pyre projectile lifetime from 2.65 to 3.4 seconds.
- Increased normal plasma projectile lifetime from 1.95 to 2.45 seconds before Longshot scaling; five Longshot stacks extend it to 3.92 seconds.

## 2.0.0 — Ascension Campaign

- Expanded the run to 25 stages, split into five sectors, with ten boss fights: mid-bosses at 3/8/13/18/23 and major bosses at 5/10/15/20/25.
- Every boss victory grants two distinct upgrade selections without advancing the player level; the Stage 25 reward sequence completes the campaign.
- Added five mid-boss identities: Rift Herald, Fracture Colossus, Rift Lancer Prime, Echo Stalker and Prism Reaver.
- Added major boss identities and combat patterns: Rift Warden, Gravity Sovereign, Ion Hydra, Void Cartographer and Starbreaker Prime.
- Added the splitting Fracture Colossus phase: two faster bouncing fragments, each with its own health and damaging particle trails.
- Added predictive Snipers, evasive Flankers and edge-ricocheting enemies with short-lived damage trails. Lancer dash contact has a 10% chance to stun for one second.
- Added stage-relative growth for all enemy archetypes: +3.5% health and +2% damage per stage, +1.5% speed at each sector boundary, and +1.2% XP reward per stage.
- Increased Magnet Field to +8 percentage points per stack (maximum five stacks).
- Added Critical Sequence (90% / 95% / 100% chance on every third shot across ranks 1–3; rank 4 adds 1.2× damage to every second shot), Longshot Coils and the six-bolt homing Prismatic Pyre.
- Extended standard projectile travel range and retained the existing Canvas rendering style and bounded entity/effect budgets.

## 1.3.2 — Magnet, ranked hostiles and rendering efficiency

- Added a five-stack Magnet Field; each stack adds 5% magnetic strength and gently draws every salvage pickup across the arena, extending distant drops' lifetime while they travel.
- Added orange Elite enemies with improved health, speed and contact damage.
- Added rare violet Hero enemies with a shield that absorbs damage and regenerates after 2.25 seconds without taking hits.
- Increased active spawn budget from 20 to 22 and lowered the initial spawn interval from 1.22 to 1.15 seconds; retained hard caps.
- Cached full-resolution 256×256 radial glow sprites and compacted transient object arrays in place to reduce repeated allocations while retaining background detail.

## Combat and navigation refinements

- **Rift Lancer:** charge telegraph matches a four-times-longer dash (up to 694 px), clipped to the arena edge; the dash ends with a four-way cross-bolt burst (6 damage per bolt).
- **Rift Siphon:** orbital beam range covers the full active viewport, including its warning and damage check.
- **Pilot movement and loot:** the ship can reach all visible edges; reward drops remain inside the arena for collection.

## 1.3.1 — Performance and combat refinement

- Extended Rift Lancer's telegraphed dash to up to four times its previous travel distance and added a four-way low-damage burst.
- Extended Rift Siphon's warning and active beam to full-viewport range.
- Opened the pilot's movement bounds to the full visible arena and kept loot inside the screen.
- Added a pixel-budgeted device-pixel ratio for very large canvases without changing common 720p/1080p render scales.
- Enforced the 450-particle hard cap exactly.

## 1.3 — Aegis Protocol Update

- Hardened Rift Bloom with exact swept contact-time evaluation, a single per-event target registry and consistent large-target handling.
- Hardened Aegis Orbit with tested relative-motion collision and independent per-satellite cooldowns.
- Fixed the 1.3 title regression assertion and added tests for thin-ring tunnelling and safe-passage re-evaluation.
- Added Aegis Orbit: up to two orbiting guards intercept hostile shots with independent recharge indicators.
- Rift Bloom now resolves the safe opening at the first swept-ring contact time for more consistent dodging.
- Added geometry and upgrade regression coverage for first contact, inner-hole exit, misses and invalid inputs.


## 1.2 — Rift Cascade Update

### Encounters and anomalies
- Added the Rift Siphon in Sector 4, with a locked energy tether, damage intervals and a punishable recovery state.
- Added Rift Bloom, a rare expanding-ring anomaly with a rotating safe arc and swept player/enemy collision.
- Added Pulse Cells as a guaranteed Rift Siphon salvage reward.

### Reliability and performance
- Clear held keyboard, joystick and touch-fire input on window blur and when pausing.
- Cap transient ring effects at 120 to bound visual-state growth.
- Retain the dependency-free Canvas runtime and existing bounded fixed-step simulation.

## 1.1 — Expedition Update

### Encounters
- Added Rift Lancer with stalking, lock-on telegraph, high-speed dash, and recovery states.
- Added Rift Herald after Sector 3, with two attack patterns and a dedicated encounter HUD title.
- Added Rift Warden's third phase at 25% health, including a rotating cross-lattice attack.

### Environment and progression
- Added Ion Storm and Gravity Wake anomaly events.
- Added Aegis Matrix and Phase Echo upgrades.
- Added Shield Cell pickups.

### Reliability and performance
- Added swept segment-circle collision for fast projectiles and relative player/enemy motion.
- Prevented the same piercing projectile or Phase Echo dash from damaging one target repeatedly.
- Bounded hostile projectile counts.
- Cached static background work and advanced star motion by elapsed time.
- Added bounded fixed-step simulation and ignored repeated keydown edges for dash/pulse/pause.
- Kept player movement inside the visible playfield on desktop and mobile.

### Presentation
- Refined the player ship with layered hull panels, cockpit glazing, wings, and twin exhaust.
- Added clearer Lancer, Herald, Ion Storm, Gravity Wake, and final-boss phase telegraphs.