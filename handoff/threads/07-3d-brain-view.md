# Thread: "3D brain view" (reset plan step 6)
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF43uR14aGvHczgtTWqoMkJx4
- Active 2026-10-27 → 2026-10-30 (resolved 2026-11-09). Code in cloud; served on uxserver port 3018 (worktree ~/Documents/proj/brain-view) via device session.
- Branch claude/project-thread-00vg3q → rebased into claude/project-thread-wv17tv by the speed thread → **merged as PR #12 on 2026-11-11**.
- Screenshots: v2-1-parts, v2-2-job-moving, v2-3-job-remembering, v2-4-part-thalamus, v2-5-part-hippocampus are in handoff/shared-folder/brain-view/; earlier ones (1-side, 4-cut, real-1..4) were archived.

## Chronology
- v1: ~140 brain meshes, 147 brain arteries, skull; grouped into 20 plain-word "areas" (Moving the body, Seeing, Memory...). Cut in half, Blood supply, 4 angles; brainstem flickers per heartbeat. Removed old "Nerves" preset.
- utkarsh: "The screenshots you posted vs what I see." (his screenshot was still the body view; brain opens via "Open the 3D brain" / Brain button — discoverability problem).
- **utkarsh feedback (verbatim):** "This doesnt feel very science accurate. Since most parts are associated with multiple functioning and a single function is dependent on many parts."
- v2: 33 real-named parts coloured by lobe with plain gloss; 17 jobs each linked to 4–10 parts as main/helps (sources Kandel, Purves, Blumenfeld in app/brain/regions.ts); click part → all its jobs; clicking brain in body opens on that part; medulla flickers per beat.
- utkarsh 2026-10-29 (via coordinator): brain approved otherwise, but it "looks like a childlike animation and not real"; 3017/3018 felt very slow.
- Realism pass: natural tissue colours, baked groove shading (voxel AO), wet grainy surface with fine vessels, arteries on by default. Perf on uxserver Intel GPU: 44–53 fps with 0.2–0.8 s freezes → shaders precompiled, sheen dropped → picking a job fell to 14 fps → matte see-through parts + body stops drawing → ~50 fps. Remaining: ~4 s to ready, 0.7 s stall (handed to speed thread). Final commit bfd2349.
- utkarsh never explicitly re-reviewed the realism pass in this thread; it merged with PR #12.
