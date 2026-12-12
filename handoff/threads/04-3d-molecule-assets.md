# Thread: "3D molecule assets" (became "Dive into a vessel at true scale")
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF48gaiJGJbuNorhf8eAK2EQg
- Active 2026-10-07 → 2026-10-08 (session archived). Device session in ~/proj/human_atlas; Blender on uxserver.
- Screenshots then attached (molecules-zoomed-in, contact-sheet, molecules-fit-in-vessels, dive-1..4) were archived 2026-11-22 into the shared-folder zip.

## Origin
utkarsh (in thread 03): "we need to show molecules as they are... if one zooms in on the particles, they should see the 3d-structure of those molecules." + "the 3d design of those particles can be a seperate task taken by a seperate thread, where it uses blender on ssh first to create the asset."

## Chronology
- Found: blood particles are one THREE.Points cloud (PhysicalScene.tsx) fed by beads on vessel centerlines (vessel-flow.ts). Sim tracked 5 transported substances + 31 hormones as body-wide levels. Blender 5.2.2 LTS on uxserver.
- Plan: 36 molecules from PubChem conformers / RCSB PDB, ball-and-stick vs low-poly surface, GLB pack + manifest, swap near beads to instanced meshes, mix shares follow sim. utkarsh: **"go"** (all 36).
- (Side note: a "kill the oldest one" message was meant for the coordinator to free a Remote Control slot — device session limit.)
- Built 36 meshes (93k tris, 2.4 MB); no AlphaFold: LH and inhibin B shown as stand-ins (hCG, activin A); amino acids/lipids/thyroid as glutamine, palmitic acid, T3.
- Shared checkout friction with thread 03 (both editing PhysicalScene.tsx); used scratch copy on port 3027; staging-by-name rules; zero-byte file incidents caused by thread 03's script.
- Browser suite 39/40; "brain connections, anatomy link and model disclosure" test failed on port 3016 only (unexplained, timing under load).
- utkarsh feedback (implicit from fix): molecules popped out of vessels → sized to 80% lumen. Agent explained true ratio impossible (aorta/glucose = 35 million).
- Options Lens / Dive / Keep → **Dive** chosen, **Full** (all four scales).
- Dive built: 47 Blender models; vessel → red cells (true count) → plasma proteins → molecules to 4 nm; nearest-hormone readout (insulin ~2.9 µm away) + go-to; glucose in view +15% 30 min after a meal. Not exact: hormone concentrations = sim level × clinical resting reference (≈, could be off severalfold); TRH, GnRH, renin not drawn; positions illustrative, frozen motion, no water; red cells solid.
- utkarsh: "push" / "push it, you are good to go" → **PR #6** (branch claude/project-thread-szh8io, commit 10afdd7), retargeted to simulate after PR 5 merged; later merged.
- 2026-10-08: heavy-work-on-uxserver rule; uxserver checkout ~/Documents/proj/human_atlas, use own worktree per thread.

## Later fate
The dive view was flagged as a trim candidate in the 2026-11-19 status review; dive.spec browser test fails on simulate under software Chromium (pre-existing).
