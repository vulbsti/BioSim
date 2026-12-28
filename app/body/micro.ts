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
  // Use the same biconcave profile as the enlarged splenic slit.
  // Trace bottom to top so interpolated normals face out.
  const path: T.Vector2[] = [];
  for (let j = 0; j <= 40; j++) {
    const t = (pi * j) / 40,
      s = Math.sin(t);
    const q = s * s;
    const half = (0.81 + q * (7.83 - 4.39 * q)) / 7.82;
    path.push(new T.Vector2(0.48 * s, -0.48 * Math.cos(t) * half));
  }
  return new T.LatheGeometry(path, 48);
}

// A display key stays at the same material point as the cell bends or
// turns. The face is easier to read than the hemoglobin inside the disc.
export function markerVertices(profile: T.BufferGeometry, seats: number[][]) {
  const uv = profile.getAttribute("uv");
  return seats.map(([u, v]) => {
    let best = Infinity,
      chosen = 0;
    for (let i = 0; i < uv.count; i++) {
      const err = Math.abs(uv.getX(i) - u) + Math.abs(uv.getY(i) - v);
      if (err < best) {
        best = err;
        chosen = i;
      }
    }
    return chosen;
  });
}
export function oxygenSites(
  profile: T.BufferGeometry,
  seats = [0.085, 0.59, 0.285, 0.79, 0.45, 0.95].map((u) => [u, 0.795]),
) {
  const anchors = markerVertices(profile, seats);
  return (cell: T.Mesh, j: number, site: T.Vector3) => {
    cell.getVertexPosition(anchors[j], site);
    site.y += 0.019;
    return site;
  };
}
