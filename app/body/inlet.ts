import { smooth, bump, sat, sin, cos, pi } from "./tissue";
import { gastricState, gastricMotion } from "./gastric";
import { gatePulse, pulseSpan } from "./gastricTiming";
import { intestinalState } from "./intestine";
import type { Frame } from "./model";
import { papillaAt, pylorusAt, bendLength, type Ring } from "./inletGeometry";
export {
  bend,
  ductEnds,
  ductOpening,
  taperToOpening,
  crossSection,
  papillaAt,
  pylorusAt,
  type Ring,
} from "./inletGeometry";

export function entryAt(f: Frame, elapsed: number, continued = false) {
  const load = gastricState(f),
    motion = gastricMotion(load, elapsed);
  const { water, incoming: received, amount: contents } = intestinalState(f);
  const amount = Math.sqrt(sat(contents / (water ? 100 : 9)));
  const fed = f.time > 0 && received > (water ? 0.01 : 0.001);
  const bile = fed ? sat(f.bileRelease / 1.4) : 0;
  const enzymes = fed && !water ? sat(f.lipaseSupply / 1.6) : 0;
  return { load, motion, water, received, contents, fed, amount, bile, enzymes, elapsed, continued };
}
export type Inlet = ReturnType<typeof entryAt>;
// These words belong to the local replay at the stomach window.
// The experiment may be holding an instant with no outflow.
export function outletAction(a: Inlet) {
  if (!a.load.amountVisible) return "Nearly empty";
  if (!a.fed || !a.amount) return a.water ? "No outflow" : "Mixing";
  const u = a.motion.phase;
  if (u < 0.46) return "Squeezing";
  if (u < 0.56) return "Opening";
  if (u < 0.8) return "Into intestine";
  return u < 0.91 ? "Closing" : "Outlet shut";
}
// Follow one pulse away from the gate. There is local mixing between
// pulses. This motion carries no clock or estimate of regional transit.
export function passing(r: Ring, a: Inlet) {
  const d = r.s - pylorusAt;
  const { motion: m, load } = a;
  const pinch = bump((d + 11 * (14 - m.wave)) / 9) * smooth(-33, -9, d) * smooth(4, -2, d);
  const turn = m.phase - d / pulseSpan;
  const pulse = gatePulse(m.phase, d);
  const ripple = 0.5 + 0.5 * cos(2 * pi * (turn - 0.42));
  const end = smooth(3, 21, d) * (1 - bump((r.s - papillaAt) / 7));
  const contraction = end * (0.046 * sin(d * 0.27 + 3 * m.phase * pi * 2) + 0.19 * ripple ** 4);
  const outside = r.radius * (1 - contraction - pinch * m.strength);
  const inside = (outside - r.wall) * (1 - r.gate * (0.94 - 0.77 * m.gate));
  const before = 0.33 + 0.51 * load.fill;
  const downstream =
    (0.21 + 0.12 * a.amount + 0.39 * Math.sqrt(load.out) * pulse + 0.061 * sin(2 * pi * turn)) * a.amount;
  const upstream = (load.amountVisible ? before : 0) * (a.continued ? 1 : smooth(0, 7, r.s));
  const wet = upstream * smooth(0, -11, d) + downstream * smooth(0, 9, d);
  const jet = a.water ? 0.28 + 0.65 * Math.sqrt(load.out) : 0.12 + 0.87 * Math.sqrt(load.out);
  const throat = a.fed ? Math.min(0.9, pulse) * jet * bump(d / 8) : 0;
  const fluid =
    inside * Math.min(0.86, wet + throat) * (a.continued ? 1 : smooth(bendLength, bendLength - 6, r.s));
  // Leave a shallow layer on the rear lining between fuller pulses.
  const depth = -Math.max(0, inside * 0.84 - fluid) * smooth(0, 13, d);
  return { outside, inside, fluid, pulse, ripple, depth };
}
