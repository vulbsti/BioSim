---
name: nerves-knee-jerk
description: Spinal cord and nerves from Z-Anatomy, and the knee-jerk reflex rebuilt on them (thread started 2026-10-27, branch claude/project-thread-dzv39y)
---

- 2026-10-27: utkarsh approved "take whatever is available online then create the missing pieces" for cord and nerves; Z-Anatomy (CC BY-SA 4.0) is approved. Knee-jerk must pass the reset gates before merging. Show utkarsh on a dev server before opening any PR.
- Now open as PR #13 (branch claude/project-thread-mvs4tg, which contains all of dzv39y), awaiting utkarsh.
- Build: scripts/nerves/export-z-anatomy.py (needs pip bpy, Startup.blend from Z-Anatomy, kept in git-ignored work/nerves/), then scripts/nerves/build-nerves.py (about 4 min). Output public/models/nerves.json/.bin, nerve-paths.json (reflex routes + leg joints), docs/nerves-provenance.json. Part ids start with "ZA-".
- Authored pieces (not in Z-Anatomy): muscular branches of femoral nerve to the four quadriceps heads and of sciatic to the hamstrings; reflex routes; seated leg pose (GLSL poseLeg on every material).
- Gate: `npm run verify:nerves` (inside skin, clear of bone, allowance 0.2%). Inferior alveolar and mental nerves are exempt: they run inside the jaw bone canal in life.
- Atlas quirk: BodyParts3D files subscapularis, tibialis anterior/posterior, fibularis brevis/longus/tertius, iliotibial tract and levator scapulae under system 'skeletal'. Exclude them when you mean "bone".
- Brain view thread (branch claude/project-thread-00vg3q) skips ZA- ids in brainMeshes() and wants a "Nerves leaving the brain" toggle later; cord top meets the atlas medulla.

Related: [[verification-harness]], [[brain-view]], [[sim-asset-coupling-rule]]
