---
name: verification-harness
description: BioSim verification gates (vision section 6) live in verify/ on PR #10; how other threads use them and what the first run found
---

Built 2026-10-27 in thread "Visual verification harness". PR #10 (branch claude/project-thread-qr9wkt) MERGED into simulate 2026-11-11. Usage in verify/README.md; `npm run verify` writes a self-contained verify-report/index.html.

- Cards (A1/A2): verify/cards.ts. Only verify/driver.ts knows UI labels. Motion visuals are checked via the scene's data-heart-hz / data-breath-hz / data-femoral-speed, not pixels (beads saturate pixel diffs).
- Directions (A3): verify/directions.ts, rows marked `pending` until data exists. Round trip (A4): followCurve + saveRoundTrip for importers. Containment (A5): `npm run verify:containment -- --parts <regex|system:x> --clear-of ...`; the skin mesh is a double shell, so only the outer piece counts.
- Runs fine in the cloud container with software Chromium (~5 min); on uxserver use BIOSIM_GL=egl BIOSIM_URL=....
- First run findings: exercise invisible in stills (flow lens colours by oxygen), hormone lens shows gut hormones not insulin, 30 visible controls vs budget 10. Fixed bug: paused body did not redraw bladder fill.
- First report: artifact deleted 2026-11-22; HTML copy archived in /mnt/project-files/biosim/archive/removed-2026-11-19.zip.

Related: [[sim-asset-coupling-rule]]
