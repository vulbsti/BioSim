# Thread: "Speed up browser rendering"
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF4UNPH7ASC7eFwvAGfqjLu7M
- Active 2026-10-29 → 2026-11-11 (resolved 2026-11-18). Cloud container + device session for uxserver.
- Branch claude/project-thread-wv17tv (includes brain realism) → **merged into simulate as PR #12, 2026-11-11**. Served at http://192.168.88.8:3021 (worktree ~/Documents/proj/render-speed).

## Root message (utkarsh, 2026-10-29) — the "big feedback" message referenced by many threads, verbatim
> "There is OPENCODE_GO API and CLAUDE_API_30 in uxserver bashrc for you to use. For opencode_go use muse-spark-1.3-contributor. For claude_api use any model opus sonnet haiku (all 5.5). As you like.
> Initial feedback on brain: it looks very childlike animation not real.
> One major problem the system crashes or rather gets very slow when I opened on browser. the 3017 and 3018 links. There can be various unoptimsied stuff. Work on optimisaton of rendering in browser in parallel as a seperate task in new thread. Without compromising quality.
> Personal data import is something we will do later on: Right now find samples of data people have published online and use that as base.
> The checks here: something visible changes after meal? What is that supposed to mean? like whats the visible thing here it checks. ideally what we need to check is if the changes align with what we have as a visual experience in mind. Something changes visually is not a good way to check. We need to see what its doing, how it looks and what the overall experience feels like and whether that experience aligns with what experience we have in mind.
> Set the knee-jerk on uxserver I will check and rest all is approved."
(Key values are not reproduced anywhere in this handoff.)

utkarsh follow-up: "Note: I tested on this device not uxserver. The optmisations need to be for both devices with GPU and devices without GPU like this one. On this device the chrome eventually crashes or stopped responding."

## Diagnosis and fixes
- No-GPU profile: body 2.6 s/frame, brain 0.55 s, hover 2.5 s/move, ~1.3 GB memory. Every frame redrew all 2.46M triangles.
- Without GPU, Chrome reads back each WebGL frame on main thread → page blocked.
- Fixes: still layer (still anatomy drawn once), distance LOD under 0.5 px error (0.94M tris at whole body), gut still when not digesting, frame pacing, brain draws nothing while idle, AO bake in a worker.
- Results (no-GPU): body animation 0.4 → 5.5 fps, page busy 100% → ~55%, hover 2.5 s → 25 ms, brain load 44 s → 8 s. uxserver Intel iGPU: 60 fps both views. Screenshots match old ones except a few hundred edge pixels.
- Remaining: heart beat choppy without GPU (~5 fps); blood beads (~7.7k points) are the biggest remaining cost.
- 2026-11-11: user reported 3021 down; restarted detached with setsid.
- utkarsh never explicitly confirmed on his laptop in this thread; merged with PR #12 via "Merge all approved PRs".
