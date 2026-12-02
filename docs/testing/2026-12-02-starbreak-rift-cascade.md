# Rift Cascade 1.2 — Verification Record

Date: 2026-12-02

## Scope
Rift Siphon, Rift Bloom, Pulse Cell, viewport-scaled ring lifetime, focus-loss input release, transient effect caps, and preservation of the dependency-free Canvas runtime.

## Automated coverage added
The existing 17-test regression suite has been extended with tests for:
- Swept collision against an expanding annulus, including fast movement and endpoint cases.
- Safe-arc angular wrap across -PI / PI.
- Rift Siphon stats and elite scaling.
- Sector-4-only spawn cadence and a two-active-enemy cap.
- Guaranteed Pulse Cell reward and pulse restoration.
- Siphon / Bloom telegraph hooks.
- Viewport-scaled anomaly radius/lifetime.
- Window blur input release and a 120-ring effect cap.

## Verification status
- Source and documentation changes are committed to the feature branch.
- GitHub Actions quality workflow has been added to the repository and is intended to run Node 22 syntax checks plus the full `node --test tests/game-rules.test.cjs` suite.
- The GitHub Actions workflow-run/status endpoints currently return no runs/checks for the feature commit; therefore no CI pass is claimed here.
- Interactive browser verification of this new feature branch has not been completed yet.
- Full five-sector victory playthrough has not been completed for this update.

## Release gate
Do not merge or call the update verified until both syntax checks and the complete regression suite pass, and until the current public Pages deployment has been inspected. If the available browser runner cannot complete the interactive check, preserve that limitation in the release note.
