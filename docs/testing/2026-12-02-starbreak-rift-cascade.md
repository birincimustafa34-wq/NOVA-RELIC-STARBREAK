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
- Source-level execution of the complete repository test file passed: 26/26 tests; both runtime scripts parsed successfully.
- Live browser smoke test passed on the currently published site: HTTP 200, title screen loaded, run started, keyboard movement, mouse fire, dash, pause and resume all worked; no page errors were reported.
- The live page smoke test was run against the public deployment before the feature PR was merged, so it validates the base deployment and shared controls, not the new Rift Siphon / Rift Bloom encounters.
- A full five-sector victory playthrough and direct visual encounter playtest of the new Sector 4 content have not been completed.

## Release gate
Syntax and regression checks passed against the feature-branch sources, and the public base deployment passed a basic interaction smoke test. After merge, verify that GitHub Pages serves the new 1.2 runtime. The new Sector 4 encounters and full five-sector victory still require a longer playthrough.
