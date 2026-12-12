# Thread: "Visual verification harness" (reset plan section 6)
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF4WPTaq45wf67KuEjNsiY4qK
- Active 2026-10-27 → 2026-10-29 (resolved 2026-11-09). Cloud container.
- Output: PR #10 (branch claude/project-thread-qr9wkt) **merged 2026-11-11**; "BioSim Verification" report artifact (deleted 2026-11-22; HTML copy in archive zip); meal-experience.md (in repo as verify/experiences/meal.md; shared-folder copy archived).

## Built
- `npm run verify` → self-contained verify-report/index.html. Direction checks (verify/directions.ts), data round trip (followCurve/saveRoundTrip), anatomy containment (`npm run verify:containment`), screenshot cards (verify/cards.ts), motion checks via data-heart-hz etc., screen budget.
- First run findings: passing — sugar after meal, meal route, bladder filling, heart/beads faster during exercise. Failing — exercise invisible in stills; hormone card passes automatically but fails by eye (gut lights, pancreas/insulin doesn't stand out); **30 controls vs budget ~10**. Real bug caught and fixed: paused body didn't redraw bladder fill.

## Key feedback (utkarsh 2026-10-29 via coordinator)
"something changes visually is not a good way to check" — wants checks that judge what the body shows, how it looks and how the experience feels vs the intended experience.

## Agent's admission
The meal check took two pictures (before / 45 min after), counted changed pixels, passed if >0.4% changed. It didn't know what or where changed.

## Proposed redesign (accepted direction, **never built**)
1. Experience spec per scenario (beat-by-beat storyboard; user approves).
2. Recordings/clips + timed screenshot sequences on uxserver GPU.
3. Vision-model judge (Opus 5.5 via CLAUDE_API_30 on uxserver; second opinion muse-spark via OPENCODE_GO); disagreement flagged.
4. Calibrate on known-bad cases first (hormone lens, exercise stills, floating knee nerves, childlike brain).
5. User signs off last. Pixel diff stays only as "nothing happened" alarm.
- Drafted meal storyboard (7 beats) — waiting for utkarsh's read; no reply recorded. Recording + judge not built.
