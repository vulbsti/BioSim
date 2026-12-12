# Unmerged and missing work (status checked 2026-12-12 against GitHub)

`simulate` (HEAD 0c1bfe4) is the integration branch, and all merged work lands there. Nothing is merged to `main`.
PRs #1–#12 are merged. Branches still on the remote:

| Branch | Commits ahead of simulate | PR | What it is | Status / decision |
|---|---|---|---|---|
| claude/project-thread-mvs4tg | 3 (head e4365eb) | **#13 open** "Spinal cord, nerves and the knee-jerk reflex" | Z-Anatomy cord and ~240 nerves, knee-jerk reflex scene | Tested, conflicts resolved 2026-11-11. utkarsh approved "rest all is approved" on 10-29 but asked to see the knee-jerk on uxserver first. The merge card in thread 12 was never answered. Awaiting utkarsh. |
| claude/project-thread-eo2lkv | 1 (9a5bc8f) | **#14 open** "Clear stale docs and committed check renders" | Trims VISION.md/README to the visualiser direction, fixes "31 hormones" → 9, drops ~7 MB of Blender check renders | Ready. Waiting for utkarsh to merge. After it merges, VISION.md sections 4–5 are to be replaced by the two-engine plan (keep section 6 and its `#6-verification-system` anchor). |
| claude/project-thread-a0deci | 1 (46be4dd) | none | Visualiser contract as code: `visualiser/language.ts`, `document.ts` (validator), `rules.ts` (placeholder, unreviewed curves; `withDials`, `healthy()`), `people/default-man.json`, `tests/visualiser.test.ts` (`npm run test:visualiser`, 9 pass) | No PR on purpose; it continues when the "how to draw five scenes" card is answered. Not done: from-now dials, direct dials propagating, anything that draws. |
| claude/project-thread-l1haom | 7 (5532759) | none | Published sample people: 17 real people from CGMacros (+ NHANES 300 adults for checks), day replay in the "Your data" panel, five openly licensed dataset extracts | utkarsh 11-22: KEEP. Diabetic replays are 34–79 mg/dL off. On hold since the rethink. |
| claude/project-thread-l1haom-data | 7 (same head 5532759) | none | Duplicate of l1haom | utkarsh 11-22: KEEP both. |

## MISSING: artery look-test commits 009a0d1 and 1cc876a
- What they hold, under `lab/look-test/`:
  - a Blender build of one coronary artery scene (uxserver);
  - panel A: pre-rendered Cycles clips (film quality);
  - panel B: live three.js with glTF morph targets and baked textures;
  - dials for deposit, narrowing and inflammation;
  - the no-GPU fix.
- Page served at http://192.168.88.8:3022 (earlier 3021). utkarsh approved it on 2026-11-22: "This looks good, go ahead".
- Where they are: only in the git worktree `~/proj/look-test-wt` on utkarsh's laptop (device "vulbsti"). Neither commit exists on GitHub as of 2026-12-12; `git cat-file` fails for both.
- Why: the device's permission check blocked `git push` from Remote Control twice, and the cloud session cannot reach the laptop's git.
- This handoff could not bring them over: no device folder was connected to this session, and staging a git worktree's objects through folder access is not workable.
- **To recover, utkarsh runs:**
  ```
  cd ~/proj/look-test-wt && git pull --no-rebase --no-edit origin claude/project-thread-a0deci && git push -u origin claude/project-thread-a0deci
  ```
  After that, a0deci would contain 46be4dd + the two look-test commits.
- Results that are known without the code:
  - Panel A (Cycles) looks most real.
  - Panel B (live) reads as a game asset: 17–23 fps in software at reduced resolution, 60 fps with a GPU.
  - On a no-GPU laptop the live panel at first did not move. It was fixed on 11-19, and if it still freezes, Chrome graphics acceleration is off.

## Other local-only state (not in git)
- uxserver checkout ~/Documents/proj/human_atlas has per-thread worktrees; dev servers ran on ports 3016–3018, 3021 and 3022. These are not guaranteed to be running.
- The shared project folder's archive zip (36.8 MB) is listed in ../shared-folder/ARCHIVE_ZIP_LISTING.txt. Its three plan docs are extracted in ../shared-folder/from-archive/.
