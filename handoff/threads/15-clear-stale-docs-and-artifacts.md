# Thread: "Clear out stale docs and artifacts"
- Thread id: cmsg_01NQhhK7tJKFcoiwzJXiuXF4FV6ZiPbRAgcofMaAUxdweF
- 2026-11-19 → 2026-11-22 (resolved 2026-11-29).
- Output: PR #14 (branch claude/project-thread-eo2lkv) — **still OPEN** as of 2026-12-12.

## Ask (utkarsh, verbatim)
> "there might be lots of artifacts and old docs that might not be useful. Do a review on seperate tasks. So we can clear bloat that is confusing models or is un-neccesary. Remove very obvious ones and show me ones that might be a little harder to decice. Do this in new thread"

## Done without asking
- Shared folder: 41 files (28 old progress screenshots Oct 4–20, hormones patch, duplicate meal spec, brain-view v1 screenshots) moved into biosim/archive/removed-2026-11-19.zip.
- PR #14: drops October review sections from docs/VISION.md, README to visualiser direction, fixes "31 hormones" (engine has 9), removes ~7 MB unused Blender preview renders. Docs/images only.
- Memory corrected (PRs #8–#12 were merged).

## Harder calls and utkarsh's answers (2026-11-22: "go ahead with 1, 3, 4, 5, 7 and 8; skip 2 and 6")
1. Delete 12 merged branches — YES. **Cloud proxy and device auto-permission both blocked `git push --delete`**; utkarsh was asked to run it himself. As of 2026-12-12 the remote only has simulate, a0deci, eo2lkv, l1haom, l1haom-data, mvs4tg → the deletions were done.
2. Delete l1haom-data — NO, keep both real-person data branches.
3. Delete "Neck Vessel Fix Plan" and "BioSim Verification" artifacts — YES, deleted.
4. Archive REVIEW_AND_TASKS_2026-09-28.md and RESET_2026-10-20.md — YES (in zip; extracted into handoff/shared-folder/from-archive/).
5. Archive hormones/verify-report and verify/report-2026-10-27.html — YES.
6. Remove vercel.json — NO, Vercel will be used later.
7. VISION.md sections 4–5 to be replaced by rethink thread once spec approved — YES (keep section 6 and its #6-verification-system anchor).
8. Leave 38 unused exports / one-off import scripts — YES (leave).
