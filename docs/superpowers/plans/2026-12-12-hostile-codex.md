# Hostile Codex Implementation Plan

> **For agentic workers:** Use the native execution workflow for this plan. Steps use checkbox syntax for tracking.

**Goal:** Ship a persistent planet-organized hostile catalogue and remove species-name clutter from live combat without changing combat balance.

**Architecture:** `game-rules.js` owns curated species metadata and derives planet groupings from the existing spawn tables. `game.js` owns discovery persistence, menu navigation, and runtime discovery triggers. `index.html` owns responsive Codex presentation styles.

**Tech Stack:** Existing vanilla JavaScript, Canvas 2D, DOM, localStorage, and Node.js built-in test runner; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-11-hostile-codex-design.md`

## Global Constraints

- Keep the existing vanilla JavaScript, Canvas 2D, DOM, and Node test setup; add no dependencies.
- Preserve all existing planet spawn rosters and combat behavior.
- Persist a versioned JSON record under a new localStorage key, `novaRelicCodex`.
- Invalid or unavailable storage must not prevent a run; discoveries can remain in memory for that session.
- Bosses remain outside the Codex in this pass.

## Review Focus

- Corrupt or older localStorage values: load safely and retain a usable in-memory state.
- localStorage getter/setter throwing (private mode/security restrictions): gameplay must continue.
- Shared species across planets: one species discovery should reveal the same species in every relevant planet section.
- Off-screen enemies: do not reveal a species until its visible circle intersects the arena viewport or it is defeated.
- Small screens: catalogue remains scrollable, readable, and closable without obscuring navigation.

---

### Task 1: Planet-grouped catalogue metadata

**Files:**
- Modify: `game-rules.js`
- Test: `tests/game-rules.test.cjs`

**Interfaces:**
- Produces: `Rules.planetEnemyCatalog()` returning an array of planet records `{ planetId, enemies }`; each enemy record contains `{ id, name, role, description, unlockStage }`.
- Uses: existing `PLANET_ENEMY_TABLES`; metadata IDs must match existing enemy IDs.

- [ ] **Step 1: Write failing tests**
  - Assert all four planet IDs are present in the returned catalogue.
  - Assert every type in each `PLANET_ENEMY_TABLES` roster has metadata.
  - Assert `mini` appears as `SPLITTER FRAGMENT` under each planet roster containing `splitter`, with the same unlock stage as that planet's Splitter.
  - Assert shared species keep the same ID and display name across planet sections.
- [ ] **Step 2: Run `node --test tests/game-rules.test.cjs` and confirm the new catalogue tests fail because the API/metadata is missing.**
- [ ] **Step 3: Add curated metadata and export `planetEnemyCatalog()` from `game-rules.js`; derive group membership and unlock stages from `PLANET_ENEMY_TABLES` rather than duplicating stage data.**
- [ ] **Step 4: Run `node --test tests/game-rules.test.cjs` and confirm the catalogue tests pass.**
- [ ] **Step 5: Commit as `feat: add planet hostile codex metadata`.**

### Task 2: Safe persistent discovery state

**Files:**
- Modify: `game.js`
- Test: `tests/game-rules.test.cjs`

**Interfaces:**
- Produces: `loadCodexProgress()`, `saveCodexProgress()`, and `recordCodexDiscovery(enemyType, defeated = false)` in the runtime closure.
- Storage schema: `{ version: 1, discovered: string[], defeated: string[] }`, key `novaRelicCodex`.

- [ ] **Step 1: Write source-level tests** for the new storage key, versioned schema, safe parse/write guards, and discovery/defeat recording hooks.
- [ ] **Step 2: Run the focused Node test file and confirm the new assertions fail.**
- [ ] **Step 3: Implement the three helpers with deduplicated IDs, defensive JSON parsing, guarded storage access, and an in-memory fallback.**
- [ ] **Step 4: Re-run tests; additionally inspect that a failed storage write does not throw into the game loop.**
- [ ] **Step 5: Commit as `feat: persist hostile codex discoveries`.**

### Task 3: Discover on screen and on defeat

**Files:**
- Modify: `game.js`
- Test: `tests/game-rules.test.cjs`

- [ ] **Step 1: Add failing source-level assertions for discovery from visible enemies and the `killEnemy` path.**
- [ ] **Step 2: Confirm the assertions fail.**
- [ ] **Step 3: Add a viewport-circle intersection guard before recording a visible enemy; record defeat in `killEnemy` before other death effects.**
- [ ] **Step 4: Run the full test file and inspect that off-screen enemies do not unlock entries.**
- [ ] **Step 5: Commit as `feat: unlock hostile codex entries through play`.**

### Task 4: Codex menu, navigation, and responsive presentation

**Files:**
- Modify: `game.js`
- Modify: `index.html`
- Test: `tests/game-rules.test.cjs`

**Interfaces:**
- Produces: `showHostileCodex(returnTo)` and `renderHostileCodex(returnTo)` runtime functions.
- `returnTo` is restricted to `title` or `planets`; closing returns to that screen.

- [ ] **Step 1: Add failing source-level tests for title and atlas entry points, return navigation, unknown-entry masking, and responsive Codex styles.**
- [ ] **Step 2: Confirm the tests fail.**
- [ ] **Step 3: Render planet sections from `Rules.planetEnemyCatalog()`; show `?` and generic copy for unknown IDs, curated name/role/description after discovery, and `DEFEATED` after a kill. Add HOSTILE CODEX buttons to title and atlas menus.**
- [ ] **Step 4: Add scrollable responsive card/grid styles, with a narrow-screen layout and visible focus states.**
- [ ] **Step 5: Run all tests and inspect the final diff for safe HTML escaping of metadata strings. Commit as `feat: add persistent planet hostile codex`.**

### Task 5: Remove species-name overlap and verify regression safety

**Files:**
- Modify: `game.js`
- Test: `tests/game-rules.test.cjs`

- [ ] **Step 1: Add a failing source-level assertion that ordinary `drawEnemy` no longer renders species-name labels while rank labels remain.**
- [ ] **Step 2: Confirm the assertion fails against the current code.**
- [ ] **Step 3: Remove only the `uniqueName` field-label block; preserve ELITE / HERO, health bars, Aegis shield, and telegraph rendering.**
- [ ] **Step 4: Run `node --check game.js`, `node --check game-rules.js`, and `node --test tests/game-rules.test.cjs`.**
- [ ] **Step 5: Review the branch diff and CI; commit as `fix: remove overlapping enemy species labels`.**

### Task 6: Final verification and handoff

**Files:**
- Verify: `game.js`, `game-rules.js`, `index.html`, `tests/game-rules.test.cjs`

- [ ] Run the complete test suite and syntax checks from a clean checkout.
- [ ] Verify no planet spawn roster or combat constants changed in this pass.
- [ ] Verify Codex state survives reload when storage is available and safely degrades when it is not; if browser automation is unavailable, report that manual browser persistence was not verified.
- [ ] Verify GitHub CI and Pages deployment status before reporting release readiness.
- [ ] Summarize the delivered Codex behavior and leave Glaciera combat expansion as Stage 2 of the master roadmap.