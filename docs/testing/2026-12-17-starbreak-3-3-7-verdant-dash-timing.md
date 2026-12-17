# STARBREAK 3.3.7 — Verdant Dash Timing Adaptation

**Date:** 2026-12-17  
**Base:** `1cc32ce2e603b70d8501c83228ae5fad0bfc8328`  
**Branch:** `feat/verdant-dash-timing-20261217`

## Change

Verdant Colossus records successful player dashes only while one of its attack warnings is active. Each warning carries its own duration, allowing dash timing to be classified into normalized early, middle and late bands. Repeating the same band increases a scalar score capped at 3; the score decays at 0.035 per second.

At a score of 1.25, the next Phase III Thorn Canopy reverses its first safe opening. The boss fixes the three-gap pattern when the warning begins and reports DASH TIMING COUNTER or DOUBLE ADAPTIVE COUNTER when the dash-timing and lateral-reversal counters are both active.

## Preserved constraints

- Existing 1.12-second Thorn Canopy warning and three telegraphed gaps.
- Existing boss attack cadence, dash cooldown, 0.22-second dash duration and 0.25-second invulnerability.
- Existing six root segments, root hazard lifetime/damage and Mycelial Network counterplay.
- Existing limits: 24 active enemies, 30 total enemies, 150 hostile projectiles and 110 hazards.
- No additional entities, projectiles, hazards, history buffers, save fields, dependencies or runtime network requests.
- Other planetary bosses do not collect or act on this dash-timing signal.

## Automated validation

The PR quality workflow runs both JavaScript syntax checks and the complete Node regression suite. Record the successful workflow run and test count here after CI completes.

## Not performed

Human browser playtesting, a full Verdant Colossus boss fight, physical-device checks, and FPS/thermal benchmarking are not claimed by this report.
