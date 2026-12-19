import type { Frame } from "./model";
import { cos, pi, sin, smooth, sat, sqrt } from "./tissue";

export const deliverySeconds = 13;
export function deliveryStage(phase: number, active: boolean) {
  if (!active) return "At rest";
  if (phase < 0.15) return "Binding insulin";
  if (phase < 0.27) return "Sending signal";
  if (phase < 0.47) return "Docking";
  if (phase < 0.75) return "Membranes join";
  if (phase < 0.83) return "GLUT4 arrives";
  return "Sugar crosses";
}
// Visual amplification of the *additional* response above rest. The scene
// illustrates a representative event. None of the displayed protein counts
// or time intervals are estimates for a real patch of muscle.
export function recruitment(f: Frame, phase: number) {
  const excess = Math.max(0, f.action - 1);
  const active = excess > 0.015;
  const signal = active ? smooth(0, 0.13, phase) : 0;
  const response = active ? smooth(0.115, 0.245, phase) : 0;
  const advance = active ? smooth(0.235, 0.47, phase) : 0;
  const opened = active && phase >= 0.47;
  const spread = opened ? smooth(0.47, 0.792, phase) : 0;
  const recruited = active ? Math.min(10, Math.max(1, Math.round(4 * excess))) : 0;
  const sugar = active && f.taggedArterial > 0.005 && f.muscleChange > 0.0001;
  return { active, signal, response, advance, opened, spread, recruited, sugar };
}
export const vesicleRadius = 13,
  neckRadius = 2.45,
  dock = 12,
  halfThickness = 1.68;
export type Profile = { r: number; y: number; theta: number };
// The mid-surface of a section through a spherical vesicle flattens
// continuously after pore opening. Equal t intervals in t² have equal
// area throughout. Embedded proteins keep the same (t, azimuth) address.
export function membraneProfile(
  { advance, opened, spread }: Pick<ReturnType<typeof recruitment>, "advance" | "opened" | "spread">,
  radius = vesicleRadius,
) {
  const R = neckRadius,
    d = 2 * radius;
  const a = opened ? (pi - (0.35 * vesicleRadius) / radius) * (1 - spread) : pi;
  const s = sin(0.5 * a),
    gap = (1 - advance) * 10;
  const rim = opened ? d * cos(0.5 * a) : 0;
  const end = rim + R * sin(a);
  const base = R * (cos(a) - 1);
  function cap(t: number): Profile {
    const l = sat(t) * s;
    return {
      r: d * t * sqrt(Math.max(0, 1 - l * l)),
      y: base - gap - d * s * (1 - t * t),
      theta: 2 * Math.asin(l),
    };
  }
  function neck(u: number): Profile {
    const theta = (1 - u) * a;
    return { r: end - R * sin(theta), y: R * (cos(theta) - 1), theta };
  }
  return { cap, neck, opened, diameter: d, edge: opened ? end : 0 };
}
export type Membrane = ReturnType<typeof membraneProfile>;
