---
name: neck-artery-imaging-source
description: utkarsh approved one open TotalSegmentator neck CT as the source for registered neck artery centerlines (2026-10-05)
---

2026-10-05: utkarsh approved replacing the smoothly reconstructed neck arteries (internal carotids, lower vertebrals) with centerlines from one open neck CT from the TotalSegmentator CT dataset (doi 10.5281/zenodo.6802613, listed CC BY 4.0), warped onto the atlas by bone landmarks. Radii come from the calibre ledger, not the scan. Plan artifact deleted 2026-11-22 (work done in PR #3). Work runs as a Remote Control session in the human_atlas folder, on a branch off `sim-driven-assets`, unpushed until the user says push.

2026-10-07: done and merged as PR #3 into `sim-driven-assets` (subject s0504, branch claude/project-thread-qbuskw, provenance docs/registered-vessels-provenance.json; added 4 calibre ledger entries).

Still open: whether CC BY-SA (Z-Anatomy) is acceptable for the external carotids; otherwise use OMFAtlas-style landmark fitting.

**Why:** smooth curves were not measured anatomy.
**How to apply:** label registered segments "registered from imaging" with scan ID and residuals in provenance. Related: [[sim-asset-coupling-rule]].
