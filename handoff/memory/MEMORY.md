# BioSim project memory

## Goal
- NEW DIRECTION (utkarsh, 2026-10-20): reset. Current app judged "disconnected AI slop". Target: a non-medical person puts in externally measurable data (blood tests, scans, gut microbiome, EEG, fitness band) and sees a rough visual simulation of what is or might be happening inside their body, how things flow and affect body parts and their interconnectedness. Precision secondary to understanding. Needs a written vision, breakdown of requirements, deletion of what makes no sense, and a verification system: (A) visual and mechanism checks, not just code checks; (B) alignment with goal, high bar against bloat, keep it simple. Specific complaints: no hormones visible when zooming in; brain vessels view does not map a real brain (wants a standalone 3D brain with nerves and functional areas, no neuron-level); Hormones / Event ledger / Transport tabs are meaningless to them; body map needs a full-screen mode. Work happens in thread "BioSim reset: vision and cleanup" (started 2026-10-20).
- Reset output (2026-10-20): RESET_2026-10-20.md, archived 2026-11-22 in biosim/archive/removed-2026-11-19.zip. Its cleanup landed as PR #9 (merged 2026-11-11); its open calls were answered (Z-Anatomy approved, data deferred). Superseded as direction by the 2026-11-19 rethink.
- Simulations and Blender assets must work together: every simulation drives the body assets visually. Pure math models are not the target. (utkarsh, 2026-10-04)
- Feedback (utkarsh, 2026-10-20, on knee-jerk-nerves.png): landmark-placed nerves look like they come out of the body and do not resemble real nerves. New anatomy must sit inside the body and be visually synchronised with it, not floating overlays.

- Cord, nerves and knee-jerk (2026-10-27): Z-Anatomy based, see [[nerves-knee-jerk]].
- Rendering speed (2026-10-30): utkarsh's laptop has no GPU; keep both GPU and no-GPU fast, no quality loss. See [[render-speed]].
- Personal data import (plan steps 3-5) started 2026-10-27: see [[personal-data-import]] for branch, folder and the param names agreed with the engine thread.
- utkarsh 2026-10-29:
  - Approved cleanup, hormones and brain (the brain must still look realistic: "childlike animation, not real"). Knee-jerk goes on uxserver for their check.
  - Personal data import is deferred; use data samples people have published online as the base.
  - Verification must judge whether what is shown, how it looks and how it feels match the intended experience. "Something visible changes" is not an acceptable check.
  - 3017/3018 make the browser crawl or crash; thread "Speed up browser rendering" is optimising without losing quality.

## Repo
- 2026-11-19 status review: simulate unchanged since 11-11 (0c1bfe4). Still open: PR #13 (knee-jerk, awaiting utkarsh), published-people branch l1haom has no PR, vision-model experience judge never built (only verify/experiences/meal.md spec), screen budget 30 controls vs 10. Proposed next order: real-person replay on main screen, engine fixes for diabetic replays, experience judge, fitness band step 5, trim (dive view, stale branches).
- 2026-11-11: PRs #9 (cleanup), #10 (harness), #11 (hormones), #12 (brain view + no-GPU speed) MERGED into `simulate`. Knee-jerk/nerves is PR #13 (branch claude/project-thread-mvs4tg), conflicts resolved and tested, merge held for utkarsh's answer on a card. Data intake l1haom still unmerged (on hold). Browser test dive.spec fails on simulate under software Chromium (pre-existing); physical-anatomy 'pixels move' test is timing-sensitive under parallel software rendering, passes alone.
- GitHub: vulbsti/BioSim. Local checkout on the user's device: /home/vulbsti/proj/human_atlas. Blender 4.4.3 is installed locally under work/tools/; uxserver has Blender 5.2.2.
- uxserver checkout: ~/Documents/proj/human_atlas (/home/ux/Documents/proj/human_atlas), https clone, npm ci done, Playwright Chromium installed. GitHub on uxserver is read-only, so branches are sent from the local machine with `git push ssh://uxserver/home/ux/Documents/proj/human_atlas <branch>` (updateInstead set) and pushed to GitHub from the local machine. Each thread uses its own git worktree there to avoid checkout clashes.
- Dev server for visual review runs on uxserver: use http://192.168.88.8:3016 (uxserver.local is refused by the dev server's host check, found 2026-10-16).
- Headless browser tests on uxserver: Chromium flags `--use-gl=angle --use-angle=gl` silently fall back to SwiftShader (software). Use `--use-angle=gl-egl` (gives the Intel iGPU, real hardware; NVIDIA not reached; vulkan gives no WebGL2). Found 2026-10-20; heart-beat test passes in 6.6 s with gl-egl, times out with gl.
- The repo has no CI; checks (typecheck, unit tests, browser tests) are run by the threads themselves. Some older simulator timing tests flake when suites run in parallel on a loaded machine.
- PRs #1 to #12 are all MERGED into `simulate` (last 2026-11-11). Only PR #13 (knee-jerk) is open.
- Blocked on user: IEEE access for Dalla Man constants, licensed muscle imaging, decision on restoring female anatomy.
- Known open issues from blood flow work: beads drawn through organ tissue look like floating dots; Run barely changes visuals.
- Still open: whether CC BY-SA Z-Anatomy is OK for external carotids (neck arteries were registered from TotalSegmentator CT, CC BY 4.0).
- User wants to test visually on a dev server before any push.
- Meal decision (2026-10-07): a new meal takes over the marker (latest meal wins).

## Backlog (utkarsh, 2026-10-05; also appended to biosim/REVIEW_AND_TASKS_2026-09-28.md)
- Later: sectioned organ colouring. Split organs that need it (e.g. liver) into sections, each with its own value/colour; only where that detail matters.

## Compute
- RULE (utkarsh, 2026-10-08): uxserver (`ssh uxserver`, RTX 2070 8GB) is the main device for ALL heavy computation: browser and rendering tests, builds, Blender, dev servers. Do not run them on the user's machine; it slows the machine down.
- uxserver already has GPU Blender and everything else installed. The cloud container has no GPU.
- uxserver ~/.bashrc has API keys for agents to use (2026-10-29): OPENCODE_GO (use model muse-spark-1.3-contributor) and CLAUDE_API_30 (any Claude 5.5 Opus/Sonnet/Haiku). [Handoff note: key VALUES are deliberately not copied here.]
- Remote Control: the device's session limit is per machine, not per folder. When a new session is refused, utkarsh's rule (2026-10-07): kill the oldest session and retry.

## User preferences
- Use Sonnet 5.5 (claude-sonnet-5-5) at medium or high effort for grunt work, meaning subagents and routine execution. (utkarsh, 2026-09-28)
- User allows as many parallel agents as needed for big reviews (2026-10-20).

## Rethink (2026-11-19)
- utkarsh asked for a first-principles rethink. Proposal: explain a person's measurements on a body (knowledge graph + published formulas), simulator demoted, blood test first. See [[rethink-2026-11-19]].
- utkarsh's answer (2026-11-19): balance both, the simulation is what explains the measurements (e.g. high LDL shown as vessels clogging). Visualise the body's condition from data as first prototype. Default model = one simulated male person with extensive simulated labs + a simulated health device feeding realtime HR etc.; user can edit age, weight, lab reports; engine turns raw unstructured data into structured. Male only for now. Wants a brainstorm of concepts with pros and cons before building (in thread "Rethink BioSim concept from first principles").
- ARCHITECTURE (utkarsh, 2026-11-19): two engines. (1) Analyser, not built yet: LLM-based, takes all raw data and produces an understanding of the person, including patterns/links (e.g. glucose affecting heart over time). (2) Visualiser = BioSim, what we are building: takes that understanding and renders what the person's insides look like (smoked lungs, pneumonia recovery, thinned artery walls, thick blood from high glucose), with dials to see effects. Live device data is shared by both. Default person: man with type 2 diabetes for 10 years plus supporting labs; signs of dementia/mental condition in scope but can be paused. Start with ~5 conditions, but the design must scale to connecting conditions across organs over time.
- Current proposal (2026-11-19, awaiting utkarsh): analyser writes a validated "body state" document; visualiser draws it using a small visual language (places, tissue changes, carriers) instead of a render per condition. Details in [[rethink-2026-11-19]] and doc section 12.
- Visualiser paper spec + artery look test (2026-11-19): see [[visualiser-spec]].
- utkarsh on spec 9.3 (2026-11-19 18:01): the grim default man (diabetes, smoker lungs, pneumonia, high BP/LDL) is fine; it's a testable demo, and turning dials to normal must show the healthy state visually. All medicines/treatment dials are fine. Each change may have 3 described levels, but dials must also control strength continuously.

## Cleanup (2026-11-19, thread "Clear out stale docs and artifacts")
- Shared folder: 41 old screenshots/patch/duplicates moved into biosim/archive/removed-2026-11-19.zip (originals deleted). Repo: PR #14 (branch claude/project-thread-eo2lkv) trims VISION.md/README to the visualiser direction and drops Blender check renders. utkarsh's answers (2026-11-22): delete 12 merged branches (cloud proxy and device auto-permission both blocked the push --delete; utkarsh to run it themselves), Neck Vessel Fix Plan and BioSim Verification artifacts deleted, old plans and Oct reports archived in the zip. KEEP both real-person data branches (l1haom, l1haom-data) and vercel.json (Vercel will be used later). VISION.md sections 4-5 to be replaced by the rethink thread once the visualiser spec is approved. Unused exports/import scripts left alone on purpose.
