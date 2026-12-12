# Thread: "BioSim review and task plan"
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF4BehftiDck85QJZkYnL3dPu
- Active 2026-09-28 → 2026-10-04 (resolved 2026-10-04)
- Faithful summary of the thread (status-card noise omitted). Quotes are verbatim.

## Opening ask (utkarsh, 2026-09-28)
> "Review what we have been working on in this repo. Its about creating a near perfect replica of human body. Lot of it is missing from there. We need to work on assets using blender and simulations, Review the work already done and what all needs to be done. Then create a task list to execute"

Outputs: `REVIEW_AND_TASKS_2026-09-28.md` (now archived in the shared-folder zip, see handoff/shared-folder/ARCHIVE_ZIP_LISTING.txt), PR #1.

## Findings at the time
- Repo had a 3D atlas (2,273 meshes, adult male only), a few simulation pilots; only meal → insulin → muscle glucose uptake ran end to end. Typecheck + unit + verify suites passed.
- Blender: only one package (procedural thigh-muscle zoom muscle → fascicle → fiber → sarcomere). Bug: tubes open at seams (`build-muscle-pilot.py:34`).
- Blender not installed in the cloud container; no CI.
- 30 of 31 hormones were "more/less" dials; only insulin modelled as substance. No mechanics, nerves/reflexes, kidney, gas chemistry, brain. Heart/lung movement illustrative only, nothing checked against human data.
- Task list: 35 tasks in tiers T0 (unblock Blender), T1 (muscle contraction demo), T2 (organ packages, heart first), T3 (nerves/brain), T4 (hormones + calibration), T5 (deploy/perf).
- Local checkout at ~/proj/human_atlas matched GitHub; Blender 4.4.3 already in `work/tools/`; old snapshot `.worktrees/pre-female-removal` still has the female anatomy (so restoring it is a restore, not rebuild).

## Decisions and events
- Decision card: user chose **"Blender groundwork"** first.
- Coordinator relayed: user wants grunt work on **Sonnet 5.5 medium/high**.
- Blender groundwork (on user's machine via Remote Control): welded seams, audit fails on unnamed openings, reproducible double builds (`npm run build:tissue`), real low-detail muscle (944 vs 2,704 tris), collision/sim meshes, `npm run render:diagnostics`, parameter ledger. Package version 0.3.0 (old saved tissue views won't load).
- utkarsh: "yes push that and work on meal to muscle, and still open tasks".
- Meal-to-muscle branch: merged insulin and glucose blood circuits (branch flows within 3%), insulin sensitivity now affects uptake (before, normal vs reduced gave identical uptake — bug), muscle patch refinement (totals within 0.12%), locked OGTT comparison metrics (best dataset had only 3 time points, no data loaded), Dalla Man 2007 insulin secretion wired with **unverified placeholder constants**. Sarcomere overlap, normals pink patches (backward-facing source triangles, fixed only in sim meshes), µ labels fixed. Draft PR #1 into simulate.
- utkarsh: "you seem stuck somewhere", "whats the status" — repeated **stalls on command permission prompts** on the device; usage limit hit (~3 h wait); device session went offline repeatedly.
- User asked which model the subagents ran on (Sonnet 5 vs 5.5): agent could not verify from cloud side.
- 2026-10-04: review of next steps: merge PR #1; Blender in cloud + CI; muscle contraction → knee-jerk; heart. **Blocked on user: IEEE access for Dalla Man constants, licensed muscle imaging, decision on restoring female anatomy.**
- 2026-10-04: user: use `ssh uxserver` (RTX 2070 8GB) for Blender; "GPU there is already setup with blender. Everything there is installed."
- 2026-10-04 key direction (verbatim, user via coordinator): "Make sure to work on simulations and assets so they work in tandem. We dont just want a mathematical simulation, we want to map to the human body assets we are creating. So we can visualise the flow and what exactly is happening. How the blood is flowing and how the nutrients are getting pumped and absorbed, How tissues are absorbing them and changing over time, etc. This the level we have to create."
- New order: vessel centerlines + flow → heart pump → meal route on assets → tissue uptake → contraction/knee-jerk.

## Failures / friction
- Remote Control session went to sleep and did not wake on messages ("again what happened? Why is it paused?"). New session refused: **device Remote Control session limit (capacity)**. Work moved to thread "BioSim blood flow on uxserver" (that thread no longer appears in the project thread list).
- uxserver has Blender 5.2.2, not the pinned 4.4.3.
- Only 452 of 639 artery meshes connect to the aorta; brain arteries float free in source atlas; gaps bridged and marked inferred.
