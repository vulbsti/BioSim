---
name: hormone-engine
description: Reset plan steps 1-2 (engine pruned to 9 hormones, visible hormones): draft PR #11, branch, state and open follow-ups
type: project
---

- PR #11 (branch claude/project-thread-n1xlu1) MERGED into simulate 2026-11-11. The user approved it in their 2026-10-29 message ("rest all is approved").
- Engine now has 9 hormones (insulin, glucagon, GLP-1, adrenaline, cortisol, thyroid, ADH, aldosterone, melatonin), each carried per blood compartment. Inputs are exercise, oxygen, temperature, sleep and stress. PersonalBaseline params use the names agreed in [[personal-data-import]]. A 24 h day computes in about 5 s in node.
- Report (old pixel-diff style, archived 2026-11-22 in /mnt/project-files/biosim/archive/removed-2026-11-19.zip).
- User feedback (2026-10-29): checks like "something visible changes after a meal" are not good enough. Checks must judge whether what is shown and how it feels matches the intended experience. See [[verification-harness]]. The cards in PR #11 need rewording to match.
- Follow-ups: the molecule GLB still holds the pruned hormones. Leptin was dropped (body composition comes later).
- User 2026-10-29: personal data import is deferred; use published sample data as the base for now.
