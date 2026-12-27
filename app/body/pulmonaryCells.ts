import * as T from "three";
import { noise, smooth } from "./tissue";
import { pulmonaryPath } from "../pulse/pulmonaryPath";
import type { lungFlowAt } from "./pulmonaryFlow";
type Flow = ReturnType<typeof lungFlowAt>;
// A repeating sample column per branch. Its length and the equal
// visual allocation of cells are illustrative, not measured regional flow.
export function trunkFraction(flow: Flow, offset: number) {
  const passed = offset + flow.valve.progress;
  const held = 1 + flow.valve.progress - flow.lungs.progress;
  return 1 / 6 + ((5 / 6) * passed) / (passed < 0 ? 1 : held);
}

export const perBeat = 48;
export const branchSamples = 3 * perBeat;
// Rotate with travel, even while the inlet is closed. The same cell
// changes sample slots when the cardiac clock wraps through zero.
export function streamSpin(branch: number, index: number, p: T.Vector3) {
  return 131 * branch + (index % perBeat) + 0.03 * p.x + 0.086 * p.y - 0.056 * p.z;
}
export function pulmonaryCells() {
  const at = pulmonaryPath();
  return function sample(
    flow: Flow,
    aperture: number,
    branch: number,
    index: number,
    point: T.Vector3,
    sectionHeight = 100,
  ) {
    // Valve displacement sets entry. Downstream storage changes the
    // spacing between cells. Lung flow sets exit even after closure.
    const i = index % perBeat,
      n = 131 * branch + i;
    const start = (i + noise(n + 20) * 0.97) / perBeat + Math.floor(index / perBeat) - 1;
    const t = trunkFraction(flow, start);
    const a = noise(n + 6) * Math.PI * 2 + t * 0.56;
    const spread = 1.2 + noise(n + 1) * 6.25;
    const fade = at(point, t, branch, aperture, spread * Math.cos(a), spread * Math.sin(a));
    // The fork arcs in front of the cut then back into the retained tissue.
    // Bring the far limbs into view with the common bend (about 24 mm).
    const connected = 1 - (1 - smooth(17, 24, sectionHeight)) * smooth(0.22, 0.34, t);
    return connected * (0.44 + 0.425 * noise(n + 8)) * smooth(0, 0.1, t) * (1 - smooth(0.85, 1, t)) * fade;
  };
}
