# Thread: "Engine pruning and hormone particles" (reset plan steps 1–2)
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF4LfJbY6yuya4RWUWVLbvYfP
- Active 2026-10-27 → 2026-10-29 (resolved 2026-11-09). Work done in cloud container.
- Output: PR #11 (branch claude/project-thread-n1xlu1) — **merged into simulate 2026-11-11**. Verify report index.html (pixel-diff style, archived).

## What was built
- Pruned 31 hormones to 9 (insulin, glucagon, GLP-1, adrenaline, cortisol, thyroid, ADH, aldosterone, melatonin); dropped 6 dead inputs; added PersonalBaseline params (names agreed with personal-data thread).
- Hormones carried per blood compartment; each gland releases into its own vein → portal insulin ~4× arterial.
- Tuning: 75 g meal rises ~45 mg/dL, peaks 30–60 min, settles by 3 h (was +20). Exercise no longer crashes blood sugar (muscle burns own glycogen).
- Gland pulses, coloured hormone dots ("not to scale"), target organs light up.
- 24 h simulated day compute: 38 s → ~5 s.
- 65 unit tests, 27 direction checks, 5/5 visual cards (meal sugar, meal hormones, insulin particles, exercise adrenaline — 3× and HR 138 —, budget). Fixed heart/adrenal label overlap.

## Decisions
- Decision card: "Can I push my working branch to GitHub so uxserver can serve it?" (rule: no push before visual test). Answered by utkarsh's 2026-10-29 message (see thread 10 root): "rest all is approved" → pushed, draft PR #11 stacked on #10.
- GitHub refuses review requests from the PR's own author account (PRs are authored as vulbsti).

## Feedback that applies
- utkarsh 2026-10-29: "something changes visually is not a good way to check" → cards must be reworded once the experience-judge form exists (never done).
