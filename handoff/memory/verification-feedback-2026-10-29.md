---
name: verification-feedback-2026-10-29
description: utkarsh rejected pixel-diff "something changed" checks; verification must judge whether the shown experience matches the intended one
type: feedback
---

utkarsh (2026-10-29): "something changes visually is not a good way to check." Verification must judge what the body is doing, how it looks and how the whole experience feels against the experience we have in mind.

**Why:** the pixel-diff A2 check passed the hormone card even though the wrong organ lit up.
**How to apply:** write experience specs (beat-by-beat storyboards) per scenario, record clips/screenshot sequences on uxserver, and have a vision model judge each beat against the spec (Opus 5.5 via CLAUDE_API_30, second opinion via OPENCODE_GO with model muse-spark-1.3-contributor; both keys are in uxserver ~/.bashrc, values not copied). Calibrate on known-bad cases first. Pixel diff stays only as a "nothing happened" alarm. Related: [[verification-harness]].

Same message: brain view looks "childlike, not real"; ports 3017/3018 make the browser crash or slow down (rendering optimisation goes to a separate thread); personal data import is later, use published sample datasets for now; set up knee-jerk on uxserver for review, everything else approved.
