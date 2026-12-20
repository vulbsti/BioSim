import { smooth, sin, cos, pi, noise, v3 } from "./tissue";
import { relayAt } from "./relaySignal";

export const floorY = -1.4,
  roofY = 1.87;
export const receptors = [0.2, -2.98, 3.32];
export const count = 99;
// A local pulse and one vesicle. Holding this sac is a local
// counterfactual. It does not silence the other synapses in the tuft.
export function cleftAt(t: number, pinched = false, held = false) {
  const relay = relayAt(0.194 + 0.316 * t, pinched);
  const trigger = relay.input < 0 ? 0 : smooth(0.054, 0.21, t) * (1 - smooth(0.36, 0.55, t));
  const active = !pinched && !held;
  const pore = active ? 0.68 * smooth(0.219, 0.365, t) : 0;
  const radius = 2.12 - (active ? 0.47 * smooth(0.48, 0.972, t) : 0);
  const center = floorY - radius - 0.31 + 0.19 * trigger;
  const gate = active ? smooth(0.598, 0.712, t) * (1 - smooth(0.852, 0.994, t)) : 0;
  const received = active ? smooth(0.628, 0.802, t) * (1 - smooth(0.908, 1, t)) : 0;
  return { t, pore, radius, center, trigger, active, gate, received };
}
export type ContactFrame = ReturnType<typeof cleftAt>;
// A few illustrated molecules bind. Their neighbors disperse in
// the extracellular gap. None crosses the receiving membrane.
export function glutamate(q: ContactFrame, i: number) {
  const n = i * 131,
    a = n * 2.123 + noise(n + 511) * 1.8,
    target = receptors[i % 3];
  const inner = 1.76 * Math.sqrt((i + 0.9) / count) * (0.77 + 0.23 * noise(n + 39));
  const start = v3(inner * cos(a), q.center + inner * sin(a), -0.22 + 0.16 * cos(7 * n));
  const u = q.active ? q.t - (i < 12 ? 0.069 : 0.204) * noise(n + 22) : 0;
  const hole = 0.308 * sin(n + 13),
    z = -0.181 + 0.13 * cos(n + 1.52);
  const pos = start.lerp(
    v3(hole, q.center + q.radius - 0.45 - 0.45 * noise(n + 5), z),
    smooth(0.261, 0.445, u),
  );
  const through = smooth(0.349, 0.453, u);
  pos.lerp(v3(hole, floorY + 0.27 + 0.22 * noise(n + 171), z), through);
  const bind = i < 12;
  const p = smooth(0.438, 0.578 + 0.078 * noise(n + 98), u);
  const x = bind ? target + Math.sign((i % 2) - 0.5) * (0.23 + 0.24 * noise(n + 67)) : 8.7 * (noise(n) - 0.5);
  const y = bind ? roofY - 1.15 + 0.34 * noise(n) : -0.067 + 1.72 * (noise(n + 9) - 0.5);
  pos.lerp(v3(x, y, bind ? 0.41 : -1.23 * noise(n + 6)), p);
  pos.x += 0.52 * sin(n + 7 * p) * sin(pi * p);
  pos.y += 0.33 * sin(n * 1.31 + 9 * p) * sin(pi * p);
  const leave = smooth(bind ? 0.789 : 0.619, 0.872, u);
  pos.x += leave * (1.9 + noise(n + 52) * 1.68) * Math.sign(x || 1);
  pos.y -= (bind ? 0.86 : 0.12) * leave;
  pos.z -= 1.42 * leave;
  return { pos, show: 1 - smooth(0.62, 1, leave), bind };
}
