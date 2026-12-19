import { atPhase, type HeartCycle } from "../simulation/heart";
import { openings, swing } from "../pulse/valveTiming";
import { transport } from "./beat";

// Both readings integrate the existing flow solution at every solver step.
// Pressure drives an exaggerated radial excursion, not a local diameter.
export function outflowAt(c: HeartCycle, phase: number) {
  const valve = transport(c, "aortic", phase),
    beds = transport(c, "systemic", phase);
  const pressure = atPhase(c.pressure.aorta, phase);
  const stretch = Math.min(1.4, Math.max(0, (pressure - c.summary.aorticDiastolic) / 44));
  const aperture = swing(c, "aortic", phase);
  const state = valve.flux > beds.flux ? "Stretching" : "Recoiling";
  return { valve, beds, pressure, stretch, aperture, state };
}
export function recoilPhase(c: HeartCycle) {
  const noEntry = c.open.aortic.map((v, i) => Number(!v && c.passed.aortic[i + 1] === c.passed.aortic[i]));
  const closed = openings(noEntry)[0];
  return closed ? ((closed.start + closed.count / 2) % c.samples) / c.samples : null;
}
