# BioSim — current state (as of 2026-12-12)

Read this first. Everything else in `handoff/` backs it up. This branch (`claude/handoff`) is a knowledge dump for agents, and it will NOT be merged.

## 1. The goal, in the user's (utkarsh's) terms
A person without medical training gives externally measurable data (blood tests, scans, gut microbiome, EEG, fitness band). They see a rough visual of what is or might be happening inside their body: how things flow, which parts are affected, how organs connect. Understanding matters more than precision. utkarsh has twice called earlier work "AI slop": disconnected, iterating without a vision, no utility. Keep a high bar against bloat.

## 2. Current direction (rethink, 2026-11-19 — supersedes the 10-20 reset)
- **Two engines.**
  - **Analyser** (LLM-based, NOT built) reads all raw data and writes an understanding of the person, including links over time (for example, glucose affecting the heart).
  - **Visualiser** (= BioSim, what we build) draws that understanding: smoked lungs, pneumonia recovery, thickened artery walls, sticky high-glucose blood. Dials show the effects. Live device data (heart rate, breathing) goes to both engines.
- **Hand-off contract:** a validated **body state document** with person, findings, links, dials, live, tour and not-yet-drawable. It is refused if invalid.
- **Visual language:** 52 places, 25 structural + 8 function changes, 7 carriers, patterns (steady / getting-worse / healing / in-episodes), and a basis for each finding (measured / inferred / typical). Each change has 3 described levels, but dials still control strength continuously.
- **Combining:** the analyser's strengths are the baseline, and the rules only move them when a dial turns. Independent damage combines as 1 − Π(1 − sᵢ). Chains have no loops. A `reverses` field says what can heal (scars do not).
- **Default man** (male only for now): 55, T2D for 10 years (HbA1c 8.4), smoker with 20 pack-years, right-lower-lobe pneumonia 3 months ago, LDL 165, BP 148/92. 25 findings, 19 links, 8 dials, a 7-stop tour. utkarsh is fine with him being grim. **Turning the dials to normal must visibly show a healthy body.** Treatment and medicine dials are fine (it is a demo).
- **Three kinds of dial:** who he is / from now on / direct.
- **Look:** the artery look test showed Blender Cycles pre-renders look most real, and live three.js looks like a game asset. utkarsh: "This looks good, go ahead" (11-22).
- Simulations and art must stay coupled (rule since 2026-10-04): every simulation drives the body assets visually, and pure math models are not the target.
- Details are in docs/visualiser-paper-spec.md, docs/rethink-critique-and-concept.md (section 12 = current proposal), docs/concept-mockup-*.md, and memory/rethink-2026-11-19.md and memory/visualiser-spec.md.

## 3. What is done
- PRs #1–#12 merged into `simulate`:
  - Blender groundwork
  - blood flow on real vessels
  - CT-registered neck arteries
  - sim state on body, meal wave and heart
  - vessel dive
  - tissue uptake
  - reset cleanup (−171k lines)
  - verification harness (`verify/`)
  - engine pruned to 9 hormones
  - 3D brain + no-GPU speed (hover 2.5 s → 25 ms)
- Visualiser contract as code on branch a0deci (46be4dd): language, validator, placeholder rules, default-man.json, 9 passing tests. Nothing draws yet.
- Artery look test built and approved, but its commits exist only on the laptop (see unmerged-work/).
- Paper spec drafted, and utkarsh answered its 4 questions (see memory/visualiser-spec.md).

## 4. Open decisions (waiting on utkarsh)
1. **How to draw the five condition scenes.** The card was posted 11-22 and is unanswered. Options:
   - Live 3D for dials + rendered clips for the tour (recommended)
   - Rendered clips only
   - Live 3D only

   This blocks the next build step.
2. **PR #13** (knee-jerk/nerves): merge, or look on uxserver first.
3. **PR #14** (docs trim): merge. After that, replace VISION.md sections 4–5 with the two-engine plan.
4. Push the look-test commits from his laptop (command in unmerged-work/README.md).
5. Medical review of the rule curves: who reviews. The strengths are placeholders.
6. Older items, still open:
   - Z-Anatomy CC BY-SA for the external carotids
   - IEEE access for Dalla Man constants
   - licensed muscle imaging
   - restoring female anatomy
   - sign-off on the meal storyboard (shared-folder/from-archive/meal-experience.md)
7. Personal data import is deferred by user choice. Published sample data is the base.

## 5. Known failures and gotchas
- **Pushing from utkarsh's laptop via Remote Control is blocked** by the device's permission check, and so is `git push --delete`. Push from the cloud checkout, or ask utkarsh to run the command himself.
- **Remote Control session limit is per machine.** When refused, kill the oldest session and retry (utkarsh's rule). Cards expire, and stalls on permission prompts are common.
- Heavy work (browser tests, Blender, builds, dev servers) goes on **uxserver** (RTX 2070), never the laptop, which has no GPU. Headless Chromium there needs `--use-angle=gl-egl`; `gl` silently falls back to SwiftShader.
- The cloud container has no GPU and no Blender, and the dataset sites are blocked from it.
- Tests: `dive.spec` fails on simulate under software Chromium (the dive view should probably be removed). Older timing tests and the 'pixels move' test flake in parallel. There is no CI; threads run the checks themselves.
- Engine: diabetic replays are 34–79 mg/dL off (fasting level fixed near 90, no insulin doses). Before the l1haom fix, the post-meal rise was +10–15 against a measured +32–54.
- UI: 30–47 visible controls against a budget of 10. Exercise is invisible in stills. Blood beads look like floating dots. Run barely changes the picture.
- The experience judge (a vision model judging "does it look and feel as intended") was never built. utkarsh rejected "something visible changed" checks (10-29).
- The PDF lab reader on the intake backend needs `ANTHROPIC_API_KEY`, which was never set.
- Usage limits: the account hit its 5-hour limit once (09-28).

## 6. Where things are
- Repo: github.com/vulbsti/BioSim. Integration branch `simulate`; `main` is not used.
- utkarsh's laptop: ~/proj/human_atlas (local checkout; Blender 4.4.3 under work/tools/) and ~/proj/look-test-wt (look-test worktree).
- uxserver (`ssh uxserver`, LAN 192.168.88.8):
  - Checkout ~/Documents/proj/human_atlas (GitHub read-only there; branches are sent from the laptop via `git push ssh://uxserver/...`). Blender 5.2.2.
  - Dev ports: 3016 (general), 3017 (cleanup), 3018 (brain), 3021 (speed / look test v1), 3022 (artery look test).
  - Agent API keys exist in ~/.bashrc there: OPENCODE_GO (model muse-spark-1.3-contributor) and CLAUDE_API_30 (Claude 5.5 models). Values are deliberately not copied.
- Artifacts (owner-only links):
  - Rethink doc https://claude.ai/artifact/U9XhM5iU5XJGNkrv2bEYeJ
  - Paper spec https://claude.ai/artifact/8hwHU1RQxVCBRvqg4DFCJW
  - Concept mock-up https://claude.ai/artifact/VZB9ZuxC7LF1spRJj5EYqr
- Shared project folder /mnt/project-files/biosim: copied into shared-folder/.
- Preferences:
  - Use Sonnet 5.5 (medium/high) subagents for grunt work.
  - Parallel agents are allowed for big reviews.
  - utkarsh wants to see things visually on a dev server before any push.
  - Write simply; he skims.
