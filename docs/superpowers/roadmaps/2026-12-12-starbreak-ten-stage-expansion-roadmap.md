# NOVA // RELIC — STARBREAK: Ten-Stage Expansion Roadmap

**Purpose:** Grow the existing four-planet arena campaign into a distinctive, replayable sci-fi action game suitable for a later Y8 Browser release.
**Planning rule:** One stage is a meaningful content/system milestone, not simply a batch of extra waves. Each stage must leave the game playable, tested, and deployable before the next begins.

## Product direction

- Every planet must have its own combat identity, not merely a different background and enemy color.
- New enemies need readable silhouettes, a clear combat role, an identifiable attack, counterplay, and a place in the planet's stage progression.
- New mechanics must create decisions for the player rather than passive visual noise.
- Bosses, hazards, objectives, upgrades, and enemy combinations should reinforce each planet's identity.
- Preserve Canvas 2D and the current vanilla JavaScript architecture unless profiling proves a focused module extraction is necessary.
- Protect frame time and memory on low-end integrated graphics; bound projectile, particle, hazard, and enemy collections.
- Keep all attacks telegraphed and avoid unavoidable damage. Difficulty should come from combinations and timing, not invisible stat inflation.

## Ten major stages

### 1. Core identity, hostile Codex, and discovery foundation

**Purpose:** Make the existing content legible and give the game a foundation for a much larger roster.

- Add the persistent, planet-grouped Hostile Codex. Unknown species remain hidden until first seen or defeated.
- Remove species-name clutter from live combat; retain ELITE / HERO labels and important boss/attack telegraphs.
- Add curated enemy metadata: display name, planet association, combat role, concise description, unlock stage, and discovery/defeat state.
- Establish shared, testable conventions for enemy identity, spawn limits, telegraphs, projectile ownership, and persistent local progress.
- Add clear menu navigation back to the previous title/atlas screen and mobile-friendly Codex layout.

**Exit checks:** Existing combat roster unchanged; codex survives reload; blocked/corrupt storage does not crash; tests and deployment pass.

### 2. GLACIERA — complete cryo combat ecosystem

**Purpose:** Turn Glaciera into a distinct pressure-and-control planet.

- Fix Aegis Warden's passive spacing so it pursues and pressures at close range while retaining a fair, visible frost pulse.
- Give Phase Wraith a measured, slightly guided frost missile and a readable teleport/evasion rhythm.
- Add Shardcaster: a ranged crystal artillery enemy with a wind-up and a three-icicle fan.
- Add player chill: 20% movement reduction, firing delay stacking by 5% per hit to a 20% cap, two-second refresh, and a clear icy aura.
- Add ice shards and seeker visuals with clear travel paths and collision feedback.
- Balance damage against stage progression and rank scaling; keep late-stage elite/hero hits threatening but bounded.

**Exit checks:** Each species has distinct behavior; all special attacks have readable telegraphs and counterplay; chill stacks/expiry work; projectile counts stay bounded.

### 3. PYRAXIS — volcanic pursuit and terrain pressure

**Purpose:** Make Pyraxis aggressive, mobile, and spatially dangerous.

- Expand beyond Cindermaw and Embercoil with at least two complementary roles: a ranged magma artillery unit and a defensive/area-denial unit.
- Add volcanic floor events such as fissures, delayed eruptions, and short-lived lava lanes.
- Let selected enemies exploit or create hazards without making the arena permanently unsafe.
- Add heat/burn interactions with distinct visuals and carefully capped damage-over-time.
- Use enemy combinations that force movement: pursuer + area denial + ranged pressure.

**Exit checks:** Hazards are telegraphed, bounded, and cleanly removed; fire effects do not stack into runaway damage; Pyraxis feels different from Glaciera.

### 4. VERDANT-9 — living ecosystem and biological threats

**Purpose:** Build a biological planet whose enemies alter space and interact with one another.

- Introduce a seed/spore launcher, a root-weaver that creates temporary movement obstacles, and a parasite/leecher with a distinct close-range threat.
- Add spore clouds or growth patches with clear boundaries, lifetimes, and counterplay.
- Make some enemies support, protect, or mutate nearby units; keep support radii and target selection deterministic and bounded.
- Add a restrained overgrowth stage modifier that changes routes through the arena without blocking the player.

**Exit checks:** Growth cannot trap the player permanently; status effects have clear durations; enemy support behavior remains readable at high counts.

### 5. NOVA PRIME — expand the baseline tactical roster

**Purpose:** Make the first planet a strong teaching ground rather than a simple warm-up.

- Add new baseline roles that teach positioning, target priority, and movement under pressure.
- Improve existing Splitter, Sniper, Flanker, Siphon, Lancer, and Sentinel interactions with controlled role combinations.
- Introduce a small number of enemy synergies, such as a shield/support pairing or a flanker exploiting artillery distraction.
- Revisit stage unlock pacing so new mechanics arrive one at a time before being combined.

**Exit checks:** Each added species teaches a distinct response; early stages remain approachable; later stages use combinations rather than raw health inflation.

### 6. Planetary hazard, weather, and stage-modifier system

**Purpose:** Make the same arena play differently across worlds and across runs.

- Build a common hazard lifecycle: warning, active window, cooldown, cleanup.
- Add planet-specific weather/arena modifiers: solar flare or debris for Nova Prime, heat surges for Pyraxis, whiteout/frost lanes for Glaciera, and overgrowth/spore drift for Verdant-9.
- Introduce a small pool of optional stage modifiers with clear UI descriptions before a stage begins.
- Ensure hazard intensity scales with screen size and stage without multiplying object counts uncontrollably.

**Exit checks:** No invisible damage; hazards cannot persist after stage/run reset; mobile and desktop readability remain intact.

### 7. Bosses and mid-boss encounters

**Purpose:** Give each planet memorable encounters with mechanics rather than oversized health bars.

- Design one planet-signature major boss per world, each with distinct phases and attack vocabulary.
- Add or refine mid-bosses to preview the planet's major boss mechanics.
- Use telegraphed arena patterns, safe lanes, punish windows, and phase transitions.
- Ensure bosses use the same bounded projectile/hazard infrastructure and clear reset/cleanup paths.

**Exit checks:** Every phase has learnable counterplay; boss transitions cannot soft-lock; performance remains stable during dense patterns.

### 8. Mission variety and campaign structure

**Purpose:** Replace a purely wave-based progression with varied short-form objectives.

- Add objective templates such as survival, priority target hunt, hazard survival, elite wave, and boss preparation.
- Keep objectives compatible with the existing arena loop and avoid complex escort/pathfinding systems unless proven necessary.
- Add stage briefings that state the objective and any special modifier.
- Reward objective completion with a controlled bonus or choice, not mandatory grind.

**Exit checks:** Objectives can be completed, failed, or skipped cleanly; progression never blocks due to a missing target; each mode remains understandable in a short session.

### 9. Relic builds, run variety, and long-term progression

**Purpose:** Increase replayability through meaningful build choices.

- Expand weapon/relic choices with clear trade-offs and planet interactions.
- Add a small number of build-defining synergies rather than dozens of shallow upgrades.
- Improve upgrade choice presentation and prevent redundant or invalid choices.
- Add persistent unlocks only where they broaden playstyles; avoid pay-to-win or mandatory grind.
- Connect Codex completion and challenge milestones to cosmetic/knowledge rewards where appropriate.

**Exit checks:** Multiple viable builds; no single upgrade dominates; progression saves safely; balance is tested across planets and stages.

### 10. Release-quality polish and Y8 Browser readiness

**Purpose:** Prepare a reliable, understandable, and policy-compliant public release.

- Audit first-time user flow, controls, pause/resume, restart, game-over, and mobile touch targets.
- Profile CPU, draw calls, particle counts, collision loops, memory growth, and worst-case enemy/projectile scenes on low-end hardware.
- Add accessibility/readability options: reduced screen shake/flashes, volume controls, contrast-safe telegraphs, and clear text sizing.
- Verify save behavior, version migration, offline behavior, and browser refresh recovery.
- Add lightweight analytics only if platform rules and privacy requirements permit, with no unnecessary personal data.
- Design optional rewarded/interstitial ad placements only after Y8's current policies and integration requirements are verified. Never interrupt active combat or disguise ads as game UI.
- Prepare store description, screenshots, controls guide, content notes, and a release checklist.

**Exit checks:** Full regression suite passes; no known progression blockers; mobile and desktop flows reviewed; platform policy and ad implementation independently verified before launch.

## Delivery protocol for every stage

1. Inspect the current implementation and identify the exact root cause or content gap.
2. Write/update the stage-specific design and acceptance criteria before implementation.
3. Add failing automated tests first; verify they fail for the intended reason.
4. Implement in small commits, preserving existing game architecture and player progress.
5. Run syntax checks and the complete Node test suite; inspect diffs and CI.
6. Deploy only after tests pass. Never claim a visual/browser playtest unless it was actually performed.
7. Leave a concise changelog and the next stage's scope. Player testing feedback becomes a prioritized bug queue, not a reason to abandon the roadmap.

## Scope guardrails

- One major stage may contain several small code changes and pull requests. A stage is not considered complete merely because its code was written.
- Avoid adding content faster than the game can explain it: every new enemy, hazard, and mechanic needs a telegraph, counterplay, Codex entry, and test coverage.
- Do not increase enemy counts, visual effects, or projectile complexity without measuring their performance cost.
- Do not promise Y8 ad revenue or assume a fixed revenue share; verify current platform terms, eligibility, ad formats, and payout rules at release preparation time.
- Later stages may be reordered if playtesting reveals a dependency or a balance problem, but the four planet identities and the ten-stage product direction remain the target.