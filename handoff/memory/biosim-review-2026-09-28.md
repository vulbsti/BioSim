---
name: biosim-review-2026-09-28
description: BioSim repo state and the prioritized task list (T0–T5) produced 2026-09-28; where the file lives
type: project
---

SUPERSEDED (by RESET 2026-10-20, then the 2026-11-19 rethink); historical only. Review of vulbsti/BioSim (branch `simulate`, da480b7) with a task list was archived 2026-11-22 into /mnt/project-files/biosim/archive/removed-2026-11-19.zip. Tasks are numbered T0.1–T5.3; user will pick which to execute.

Key facts: only one Blender package exists (procedural muscle pilot, `scripts/blender/build-muscle-pilot.py`); its `Mesh.tube()` leaves unwelded UV seam vertices (non-manifold). Blender 4.4.3 is expected at git-ignored `work/tools/` and is NOT in the cloud container; no `.github/` CI. Unit/verify suites all passed on 2026-09-28.

**Why:** user wants a near-replica human body with Blender assets and simulations; future threads executing tasks need this baseline.
**How to apply:** reference task IDs from the file; Blender tasks first need T0.1 (toolchain download) in the container.
