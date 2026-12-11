# Hostile Codex and Field Label Cleanup — Design

**Status:** Proposed; implementation is blocked until the owner approves this document.

## Intent

Give players a persistent, planet-organized reference for hostile species without placing species names over the action. The live field should show only the enemy rank label (ELITE or HERO) where applicable; the Codex becomes the place to learn species names and descriptions.

## Goals

- Add a HOSTILE CODEX screen reachable from the title menu and the planet atlas.
- Group entries under NOVA PRIME, PYRAXIS, GLACIERA, and VERDANT-9.
- Show undiscovered entries as unknown (?) without revealing their names or descriptions.
- Discover a species on first on-screen appearance or on defeat; persist discovery across reloads and browser restarts.
- Track defeat separately so a discovered entry can indicate that the player has defeated that species.
- Remove regular enemy species-name text from the live playfield while preserving ELITE / HERO rank labels, health bars, telegraphs, and boss identification.

## Non-goals

- No combat-stat, spawn-rate, enemy-AI, projectile, or balance changes in this pass.
- No new enemy species, boss catalogue, lore campaign, achievements, or online/cloud save.
- No change to the existing best-score save.

## Proposed behavior

- The catalogue is grouped by the current planet roster. Species shared by multiple planets use the same species ID, so discovering one reveals that same species in each planet section where it appears.
- Include the small mini unit as a SPLITTER FRAGMENT entry under every planet whose roster contains Splitter (currently NOVA PRIME and VERDANT-9); it is spawned by a defeated Splitter rather than selected from the planet's ordinary spawn table. Its unlock stage follows that planet's Splitter unlock stage.
- The initial catalogue contains all current planet-roster types only. Bosses remain outside the Codex.
- An entry is discovered when its enemy becomes visible in the arena (its circle intersects the viewport) or when it is defeated. Defeat also records the separate defeated flag.
- Persist a versioned JSON record under a new localStorage key, novaRelicCodex. Invalid or unavailable storage must not prevent a run; discoveries can remain in memory for that session.
- Unknown cards show a question mark and generic unidentified copy. Discovered cards show their display name and a concise role description. Defeated cards additionally show a DEFEATED state.
- The Codex is a menu/overlay surface, not a permanent HUD panel. Closing it returns to the screen from which it was opened (title or planet atlas). Its layout must remain usable on narrow/mobile screens.

## Approaches considered

1. **Keep catalogue and discovery logic entirely in game.js.** This is the smallest edit, but duplicates the planet roster and mixes game metadata with menu/storage behavior.
2. **Expose catalogue metadata from game-rules.js; keep discovery persistence and rendering in game.js (chosen).** This reuses the existing planet enemy tables, gives tests a clean metadata API, and keeps browser storage and DOM concerns in the runtime.
3. **Generate all display names and descriptions automatically from enemy IDs.** This avoids a metadata table but produces poor player-facing names and descriptions, and cannot correctly label special cases such as mini.

## Architecture and files

- game-rules.js: add curated enemy-catalogue metadata and a planetEnemyCatalog() accessor derived from the existing planet roster, including SPLITTER FRAGMENT entries for each planet that contains Splitter.
- game.js: add safe discovery-state load/save helpers, mark visible and defeated species, render/open/close the Codex, add entry points to the title and planet-atlas menus, and remove the regular enemy species-name field label.
- index.html: add responsive Codex overlay styles consistent with the existing dark sci-fi UI. Do not add a permanent HUD component.
- tests/game-rules.test.cjs: test planet grouping, metadata coverage, the special mini entry, and source-level hooks for discovery persistence and rank-only field labels.

## Constraints and acceptance checks

- Keep the existing vanilla JavaScript, Canvas 2D, DOM, and Node test setup; add no dependencies.
- Preserve all existing planet spawn rosters and combat behavior.
- A fresh browser profile shows unknown cards; seeing or defeating a species reveals it; defeating it sets the defeated state.
- Reloading or closing and reopening the browser retains discoveries when localStorage is available.
- If localStorage contains invalid JSON or throws, the game still starts and plays.
- During ordinary combat, no CINDERMAW / EMBERCOIL / AEGIS WARDEN / PHASE WRAITH species-name label is drawn above enemies. ELITE and HERO rank labels remain.
- Existing tests continue to pass, and new catalogue tests pass.