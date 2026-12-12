# Thread: "Merge all approved PRs"
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF4W1xy4R5f4pV6mbeaacifw6
- 2026-11-11 (resolved 2026-11-18). Cloud container.

## Ask (utkarsh, verbatim)
> "merge all pending PRs, All approved. And you are allowed to download dataset on uxserver"

## Done
- Merged #9 (cleanup), #10 (harness), #11 (hormones) into simulate in stack order, no conflicts. Pre-merge: typecheck clean; physiology 18/18, anatomy 32/32, verify 27 pass/2 skip. Browser tests not run for these.
- Coordinator read "all approved" as covering brain/speed and knee-jerk too.
- Resolved body-scene conflicts with the hormone view → **PR #12 (brain view + no-GPU speed) merged**. Browser tests (cloud software Chromium) 13/15: dive.spec fails on simulate too (pre-existing); "body moves" test fails only when tests run in parallel, passes alone.
- Knee-jerk fitted onto new drawing code → **PR #13 opened** (branch claude/project-thread-mvs4tg): typecheck, 42/42 unit tests, nerve containment pass; browser 14/15 (same dive failure). Nerves view back as whole-body nerves; body redrawn every frame only during kick. Frame: shared-folder/nerves/knee-jerk-merged-kick.png.

## Open
- Decision card "Merge the knee-jerk reflex now, before you've looked at it on uxserver?" (options: Merge once tests pass [recommended] / Show me on uxserver first) — **never answered. PR #13 remains open as of 2026-12-12.**
- Data intake (l1haom) left unmerged on purpose (on hold).
