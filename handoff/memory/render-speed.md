---
name: render-speed
description: Browser rendering speed work (2026-10-30): why BioSim froze on utkarsh's no-GPU laptop, what was changed, branch, and rules for keeping it fast
---

Thread "Speed up browser rendering", branch `claude/project-thread-wv17tv`; MERGED into simulate as part of PR #12 (2026-11-11).

- utkarsh tests on his own laptop, which has no GPU (2026-10-29). Optimisations must work with and without a GPU, and must not lower visual quality.
- Root cause: with no GPU, Chrome composites in software and reads back every WebGL frame on the page's main thread (LayerTreeHost::DoUpdateLayers -> ReadPixels), so the page is blocked for the whole GPU frame. Each body frame drew all 2.46M triangles (2.6 s on SwiftShader).
- rAF interval is NOT draw rate on software: measure draws per second (count renders) and long-task busy %.
- Fixes: app/physical/still-layer.ts (cache still objects with depth in an XR-flagged MSAA target so tone mapping matches; per frame copy + moving/see-through parts), createFramePacer (wait 2x measured frame cost), app/physical/lod.worker.ts (meshoptimizer LOD, LockBorder + ErrorAbsolute, used while error < 0.5 px, 1.5 px while dragging), gut joins the still layer when not digesting, brain draws nothing while idle and redraws the head shell only inside the medulla's screen box.
- Software results (cloud SwiftShader, 1440x900): body animation 0.4 -> 5.5 frames/s, page busy 100% -> ~55%, hover 2.5 s -> 25 ms per move; brain ready 44 s -> 8 s.
- The beads (tracers, ~7.7k points) are the largest remaining per-frame cost on software. The LOD worker competes for CPU for ~15 s after load on slow machines.

Related: [[brain-view]], [[verification-harness]]
