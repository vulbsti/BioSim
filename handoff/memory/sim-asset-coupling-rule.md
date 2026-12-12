---
name: sim-asset-coupling-rule
description: BioSim direction - every simulation must visibly drive the Blender/atlas body assets (flow, absorption, tissue change), not be pure math
type: feedback
---

utkarsh (2026-10-04): simulations and assets must work in tandem. Every simulated quantity must map onto the body assets, so users can see blood flowing, nutrients being pumped and absorbed, and tissues taking them up and changing over time. "This the level we have to create."

**Why:** the goal is a visual human-body replica, not a math model.
**How to apply:** a task is done only when the browser shows the simulated state on the real asset, with a test asserting it. Assets expose named ports/regions the sim binds to. Priority set 2026-10-04: vessel centerline graph with sim-driven flow -> heart pump -> meal route (gut->portal->liver->muscle) visualized -> muscle contraction/reflex. Blender runs on the user's `ssh uxserver` (RTX 2070 8GB). Related: [[biosim-review-2026-09-28]], [[worker-model-sonnet]].
