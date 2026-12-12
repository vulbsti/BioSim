# Thread: "BioSim to-do review and next steps"
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF41jfzxh97sfVw7TETgA2855
- Active 2026-10-07 → 2026-10-20 (session archived). Ran as a device session (user's own session joined the thread, ~/proj/human_atlas).
- Attached screenshots at the time (meal-00/05/65, heart diastole/systole, heart valves/conduction Blender & app, look-back, hormones, meal-route body/abdomen, tissue-uptake, knee-jerk-nerves v1/v2/anatomy/swing) were in the shared folder; most were archived on 2026-11-22 into biosim/archive/removed-2026-11-19.zip (see ARCHIVE_ZIP_LISTING.txt).

## Opening ask (utkarsh, 2026-10-07): "Review and continue the work in todo"

## Chronology
- State found: 2026-10-05 blood-flow work (substance colours, exchange labels, stores, sim clock) committed locally as `d6cbcce` on `sim-driven-assets`, unpushed. PRs #1, #2, #3 drafts.
- Plan "follow one meal as a marked wave" (label meal carbs/protein/fat in solver; "This meal" colour option; limit: pools well-mixed, wave moves pool to pool).
- **utkarsh 2026-10-07:** "(A) Merge all pull request, create a new PR for the latest commit, and merge that as well, they are all approved. Why is blender work still open you can ssh uxserver and use Blender CLI there, and start working on parts that require new asset development and refinement. Also we need to show molecules as they are, Like in blood, there is glucose, other hormones, we can show them as we are when zoomed out, but if one zooms in on the particles, they should see the 3d-structure of those molecules. For meal yes take the latest option new meal takes over the mark"
- utkarsh: "the 3d design of those particles can be a seperate task taken by a seperate thread, where it uses blender on ssh first to create the asset." → thread "3D molecule assets".
- Merged PRs #3, #4 (new, 2026-10-05 commit), #2, #1 into simulate. Only conflict package.json.
- Meal wave built (`6f2c307`): For 60 g carbs after 2 h: 33 g liver glycogen, 11 g burned, 7.6 g in gut. Limit: arterial glucose ~2/3 meal-derived at 30 min (faster than tracer studies).
- Heart plan: atlas already has 4 closed cavities (LV 98 mL, RV 117, RA 84, LA 52), 11 valve leaflets, papillary muscles, coronaries; missing conduction system. utkarsh: **"take simulation first approach and go"**.
- Four-chamber elastance heart (`7f94ca8`): LV 124→54 mL, 115/73 mmHg, 22% atrial kick. Limits: typical constants not from source file; radial motion only.
- utkarsh: "blender is already setup on uxserver, you just have to use it. Go ahead with building the hinges and conduction system and valves, And yes push the current work".
- Blender on uxserver (`daf897b`): open shapes for all 11 leaflets; conduction system (10 parts). Cords were already in leaflet meshes (agent's earlier claim wrong). Limits: constructed from landmarks, not imaging; faceted leaflets; fixed-interval conduction timing.
- **Failure:** a script twice left a shared file empty (docs/PHYSICAL_ANATOMY.md, then body view file) while the molecule thread shared the same checkout; restored.
- **Failure:** molecule thread reported the new heart browser test timed out on its machine (poll at line 84) even on a clean archive of 7f94ca8.
- utkarsh "yes go ahead" → PR #5 pushed (meal wave + heart + valves), then merged.
- Look-back scrubber (`b73b96a`) and hormone colour option (`5c88903`, 8 family colours + names since 31 distinct colours aren't distinguishable). utkarsh: "YES" → PR #7.
- **2026-10-08 rule (via coordinator):** all heavy work on uxserver at ~/Documents/proj; repo cloned to ~/Documents/proj/human_atlas there. GitHub on uxserver is read-only → push from user's machine.
- Simulator timing tests flake when run alongside other suites with 4 workers.
- Meal route stomach → left thigh muscle (`a3dc160`): 2.38 m, 8 stations. Limits: straight dashed lines through liver/heart/lungs/muscle (no graph inside organs); thigh reached via "Set of perforating arteries" mesh. utkarsh: "yes push and merge then continue on next tasks" → PR #7 merged.
- Tissue uptake zoom (`36b1766`, PR #8): dots cross capillary→fibre at simulated rate; 18.6 mg/min 1 h after meal. Limits: one muscle compartment; straight-line crossing.
- utkarsh 2026-10-15: "Go ahead then build a plan for it and do the next steps" → knee-jerk plan; found **no nerves below the head in the atlas** (no cord, roots, femoral nerve, patellar ligament). utkarsh: "plan approved complete all 4".
- Knee-jerk (`50838d3`): 18.4 ms to muscle, ~84 N peak, ~11° swing; Blender-built cord, L2–L4 roots, femoral nerve, spindle, ligament; dev server http://192.168.88.8:3016 (uxserver.local refused by host check). GPU headless flag made body suite ~1 min vs ~18.
- **utkarsh feedback 2026-10-20 on knee-jerk-nerves.png:** "The nerves dont look like they are part of body. And in no way reflect real nerves. It looks like its coming out of body. A proper visual synchornisation is needed."
- Fix (`2c600bd`): re-routed femoral nerve inside psoas, branches enter muscles from deep side, impulse dots were drawn 3 cm in front of body (bug) — fixed. Vessel-dive test fails in GPU mode (timing quirk). Awaiting push — superseded by the reset (thread 04) and then the Z-Anatomy rebuild (thread 08).
