# Thread: "Neck artery limits research"
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF42ZL17cTbmU1Dby86toathX
- Active 2026-10-04 → 2026-10-07 (resolved 2026-10-16)

## Opening ask (utkarsh, 2026-10-04), quoting limits reported by the blood-flow thread
> "* These are smooth curves between the existing vessel ends, not measured anatomy. No imaging was used.
> * The right vertebral segment's wall touches a neck vertebra by 0.2 mm where it enters the bone canal...
> * The vertebral share (10%) is lower than in a real person, because the atlas vertebral arteries are thin...
> * The external carotids (face and scalp) are still missing from the atlas.
> Do a seperate research task, on How can we ideally address these limits."

## Output
- Report artifact "Neck Vessel Fix Plan" (https://claude.ai/artifact/WVbD7nxMpPdPXcHey7W4FY) — **deleted 2026-11-22** by the cleanup thread; not recoverable here.
- Recommendations: use one open TotalSegmentator neck CT (CC BY 4.0), trace and TPS-warp onto atlas at bones; route vertebral through foramen centres with ≥0.5 mm clearance; calibre table rows per vertebral section and published carotid/vertebral flow split (vertebrals ~1/4–1/3 of brain flow); external carotids: check Z-Anatomy, else OMFAtlas-style landmark fitting; separate face/scalp outflow at each carotid fork.
- Caveat: some paper pages blocked, so diameters/flows were ranges from summaries, need checking against full papers.

## Decisions
- utkarsh 2026-10-05: "My pick is one open neck CT from the TotalSegmentator — Yes approving this."
- CC BY-SA (Z-Anatomy) for external carotids: **never answered; still open**.

## Execution (Remote Control on user's device, heavy work on uxserver)
- Licence confirmed CC BY 4.0; subject **s0504**; TotalSegmentator + VMTK centerlines; thin-plate-spline warp on landmarks; ends pinned to atlas stubs.
- Result: vertebral walls 0.75 mm from bone; leave-one-out landmark fit error median 2.7 mm; tests pass. Before pinning, warped courses missed atlas vessel ends by 11–21 mm ("one person's arteries on another skeleton").
- Added 4 calibre ledger entries (overlapping with blood-flow thread's PR #2).
- Coordination: blood-flow thread owned `sim-driven-assets`; neck work done in separate worktree `~/proj/human_atlas-neck-registration`.
- utkarsh: "push". PR #3 (branch claude/project-thread-qbuskw, commit 8dbb605) into `sim-driven-assets`; **merged 2026-10-07**.
- Friction: device paused on shell permission prompt.
