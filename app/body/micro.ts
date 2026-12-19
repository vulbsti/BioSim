import * as T from "three";
import type { Frame } from "./model";

// Enlarged cutaway. Distances, cell spacing and particle counts are for
// legibility. The frame supplies ventilation, O2 transfer, flow and use.
const pi = Math.PI;
export const oxygenPerPair = 201 / 4;
// A cell represents a moving sample of blood. Cyan pairs show its oxygen
// content on a common scale. The tint describes how full the carriers are.
// Cell number and cell shape do not follow a hemoglobin result.
export function bloodLoad(f: Frame, muscle: boolean, t: number) {
  const u = T.MathUtils.smoothstep(t, 0.22, 0.78);
  // Enter the capillary at the same current arterial sample as Exchange.
  // Deliver separately compares the volume-weighted interval samples.
  const content = muscle
    ? T.MathUtils.lerp(f.content, f.muscleOutlet, u)
    : T.MathUtils.lerp(f.venousContent, f.content, u);
  return {
    content,
    tint: T.MathUtils.clamp(content / f.capacity, 0, 1),
    pairs: Math.min(5, Math.round(content / oxygenPerPair)),
  };
}
export function cellGeometry() {
  const path: T.Vector2[] = [];
  for (let j = 0; j <= 40; j++) {
    const t = (pi * j) / 40,
      s = Math.sin(t);
    path.push(new T.Vector2(0.48 * s, 0.48 * Math.cos(t) * (0.24 + 0.72 * s * s)));
  }
  return new T.LatheGeometry(path, 48);
}
