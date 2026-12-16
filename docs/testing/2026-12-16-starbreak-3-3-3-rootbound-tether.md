# NOVA//RELIC — STARBREAK 3.3.3: Rootbound Tether

## Scope

The Verdant-9 Mycelial Network now has a smaller mid-boss variant for Rootbound Stalker. The existing Verdant Colossus major-boss network is retained through the same shared profile-driven implementation.

## Rootbound Stalker — mid-boss profile

- Trigger: phase two, every third attack cycle.
- Telegraph: 1.02 seconds.
- Root segment: 112-unit half-length, 7 radius, 5 contact damage.
- Mycelial Bloom: 56 radius, 4 damage per tick.
- Lifetime: 4.15 seconds.
- Seed anchor: 32 HP, 12 radius.
- Support: one Sporeling, still subject to the existing four-Sporeling cap.

The player can leave the marked root-and-bloom lane during the warning or shoot the seed anchor after formation. Destroying the anchor uses the shared severing path to clear both linked hazards.

## Verdant Colossus — major-boss profile

The 3.3.2 major profile remains unchanged: 1.16-second warning, 154-unit root half-length, 78-radius Bloom, 5.2-second lifetime, 48-HP anchor and two Sporelings.

## Bounds and compatibility

The change reuses the existing root hazard, Mycelial Bloom field, hostile-projectile anchor and Sporeling systems. Global limits remain 24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards. Campaign length, boss HP, player upgrades and save data are unchanged.

## Verification scope

The regression suite covers the profile values, attack readout, phase-two scheduling, destructible anchor path, Sporeling count and global caps. The repository's GitHub Actions workflow is the source of truth for automated syntax and regression results.

Manual browser combat, physical-device testing and FPS/thermal benchmarking are not claimed by this report.
