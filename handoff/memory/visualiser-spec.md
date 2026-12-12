---
name: visualiser-spec
description: BioSim visualiser paper spec (word lists, body state document format, combining rules, default man) and the artery look test; links and status as of 2026-11-19
type: project
---

2026-11-19: utkarsh chose "Look test and paper spec together" (decision card in thread "Rethink BioSim concept from first principles").

Paper spec (draft, awaiting utkarsh's review): Claude Doc "BioSim visualiser: paper spec" https://claude.ai/artifact/8hwHU1RQxVCBRvqg4DFCJW
- 52 places, 25 structural + 8 function changes, 7 carriers, patterns (steady / getting-worse / healing / in-episodes), basis (measured / inferred / typical).
- Body state document: person, findings, links, dials, live, tour, not-yet-drawable; validated before drawing, refused if invalid.
- Combining: analyser's strengths are the baseline; mechanism-library rules only move them when a dial turns; independent-damage default 1 - prod(1 - s_i); chains without loops; `reverses` field (scars do not heal).
- Default man: 55, T2D 10 years (HbA1c 8.4), smoker 20 pack-years, pneumonia right lower lobe 3 months ago, LDL 165, BP 148/92, full lab table; 25 findings, 19 links, 8 dials, 7-stop tour. No heart scan on purpose, so coronary findings are "typical".
- Prototype: 12 place-change pairs at full tissue depth (blood, coronary artery, airway, air sacs), the rest at organ or marker level.
- Open questions put to utkarsh: is the default man too unwell; who reviews the medicine; treatment dials; anchoring what a strength means.

Look test: Remote Control session started on utkarsh's computer (folder human_atlas) to build one artery scene in Blender on uxserver, shown pre-rendered (Cycles sequence) and live (glTF morph targets + baked textures, three.js), served at http://192.168.88.8:3021, committed under lab/look-test/ on branch claude/project-thread-a0deci (no PR).

utkarsh's answers (2026-11-19): unwell default man is fine; input dials must be able to make him healthy and the picture must show it; demo, so treatment dials are fine; three described levels per change, strength still dial-controlled. Spec has 3.3 anchor levels, 6.8 three kinds of dial (who he is / from now on / direct), 8.3 treatment dials. Medical review still open.

Look test (artery, Blender on uxserver): page http://192.168.88.8:3022. Panel A pre-rendered Cycles clips (film quality, looks most real), panel B live three.js (game-asset look; 17-23 fps in software at reduced resolution, 60 with GPU). utkarsh 2026-11-22: "This looks good, go ahead". Commits 009a0d1 + 1cc876a are LOCAL ONLY in worktree ~/proj/look-test-wt on utkarsh's machine: the device's permission check blocks git push from Remote Control twice; utkarsh must run the push themselves (after a pull, since the branch now exists on GitHub).

2026-11-22: spec turned into code on branch claude/project-thread-a0deci (pushed, commit 46be4dd, no PR): visualiser/language.ts, document.ts (check), rules.ts (placeholder unreviewed curves; withDials scales the document's strengths by the change in rule push; healthy() gives zero findings), people/default-man.json, tests/visualiser.test.ts (`npm run test:visualiser`, 9 pass). Not done: from-now dials, direct dials propagating, anything that draws.

Agreed via the cleanup thread (utkarsh 2026-11-22): once the visualiser spec is approved, THIS thread replaces sections 4 and 5 of docs/VISION.md (keep section 6 and its #6-verification-system anchor). Build on PR #14 (branch claude/project-thread-eo2lkv) or after it merges.
