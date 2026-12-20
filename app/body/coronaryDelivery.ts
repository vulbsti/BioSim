import { muscleBed } from "./heartMuscleFlow";
import { coronaryMotion } from "./coronaryTiming";
import { reach } from "./coronaryProfile";
import type { InteriorScene } from "./tissue";

// Replay the same short capillary transit each beat. The reference
// covers one path between junctions. Equal cross-sections turn the
// relative volume reaching this tissue into a relative distance.
export function coronaryDelivery(): InteriorScene {
  const bed = muscleBed();
  return {
    ...bed,
    update(f, _seconds, _breath, target, _opening, phase = 0, _delayed, d) {
      const right = d?.parent.includes("surface!right-coronary");
      const progress = d?.pulse ? coronaryMotion(d.pulse, right ? 1 : 0, phase) : phase;
      const rate = reach(f.output, !!d?.coronaryExample);
      const open = reach(f.output, false);
      const fraction = open.supply > 0 ? Math.min(1, rate.supply / open.supply) : 1;
      bed.pose(rate, 0, phase, target, progress * fraction, progress);
    },
  };
}
