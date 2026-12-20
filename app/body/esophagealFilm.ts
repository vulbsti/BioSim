import * as T from "three";
import { smooth, cos, sin, sheet, bump, noise, type diorama } from "./tissue";
import type { junctionAt } from "../simulation/reflux";
type Phase = ReturnType<typeof junctionAt>;

// In the spread view the returning liquid, residue in grooves and
// the later swallow are separate surfaces on the same moving tissue.
export function coating(room: ReturnType<typeof diorama>, span: number, height: number) {
  const layer = (id: string, color: number, opacity: number, n: number) => {
    const q = sheet(n, 110);
    const mat = new T.MeshPhysicalMaterial({
      color,
      roughness: 0.205,
      clearcoat: 0.86,
      clearcoatRoughness: 0.12,
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
      side: T.DoubleSide,
    });
    const mesh = room.add(id, new T.Mesh(q.g, mat));
    return { ...q, mesh, mat, opacity };
  };
  const current = layer("juice", 0xffac35, 0.74, 80);
  const residue = layer("juice", 0xffd369, 0.47, 96);
  const wash = layer("saliva", 0x82d8ff, 0.77, 54);
  const layers = [current, residue, wash];
  // A thin ridge of residue descends along each wetted furrow. Fit its
  // entire underside to the wall, including while the muscle contracts.
  const runoff = Array.from({ length: 19 }, (_, j) => {
    const q = sheet(42, 12);
    const material = new T.MeshPhysicalMaterial({
      color: 0xffc756,
      roughness: 0.145,
      clearcoat: 1,
      clearcoatRoughness: 0.098,
      transparent: true,
      depthWrite: false,
      opacity: 0.66,
      side: T.DoubleSide,
    });
    const mesh = room.add("juice", new T.Mesh(q.g, material));
    mesh.renderOrder = 2;
    const lane = j % 5,
      rate = 1.03 + noise(j + 9) * 0.64;
    return {
      ...q,
      mesh,
      material,
      rate,
      key: j,
      offset: noise(j + 12),
      lane,
      width: 0.09 + 0.24 * noise(j + 13) ** 1.6,
      length: 2.8 + 5.6 * noise(j * 5 + 1),
    };
  });
  const low = 10 - height / 2,
    high = 10 + height / 2;
  function update(phase: Phase, cut: number, sample: (x: number, y: number) => number, focus: string) {
    const { second: s, top, wash: edge } = phase;
    for (const layer of layers) {
      const film = layer === residue,
        blue = layer === wash;
      // Leave the film after the plug drains, until the swallow sweeps it.
      const lo = blue ? Math.max(low, edge - 7.5) : low;
      const hi = blue
        ? Math.min(high, edge + 7.5)
        : film
          ? Math.min(high, edge + 0.85, s > 13 && phase.film(low) > 0 ? 64 : top)
          : Math.min(high, top);
      const opacity = (1 - 0.95 * cut) * layer.opacity;
      layer.mesh.visible = hi > lo && (!blue || phase.rinsing) && opacity > 0.06;
      if (!layer.mesh.visible) continue;
      layer.mat.opacity = opacity * (!focus || focus === layer.mesh.name ? 1 : 0.15);
      for (let i = 0, k = 0; i <= layer.rows; i++) {
        const q = i / layer.rows;
        for (let j = 0; j <= layer.columns; j++, k++) {
          const x = (j / layer.columns - 0.5) * span;
          const y0 = lo + q * (hi - lo);
          const crest =
            0.44 * sin(0.94 * x + 0.62 * s) + 0.18 * sin(3.46 * x - 0.74 * s) + 0.18 * cos(s * 1.6 - 6 * x);
          const y = y0 + crest * (blue ? 1 : q ** 5);
          const dir = blue || s >= 15 ? 1 : -1;
          const stream = sin(
            x * 5.62 + 0.67 * sin(x * 3.62 + y * 0.84) + 1.52 * sin(0.53 * x + y * 0.61 + dir * 2 * s),
          );
          const glint = sin(1.6 * x - 0.76 * y - 2.4 * dir * s + stream);
          const home = sample(x, y);
          const shine = blue
            ? bump((y - edge) / 6.6)
            : film
              ? 0.5 + 0.5 * phase.film(y)
              : smooth(0, 0.05, 1 - q);
          const cap = blue ? bump((y - edge) / 5.8) : film ? 0.18 : smooth(0, 0.14, 1 - q);
          const z =
            home +
            (film
              ? 0.076 + 0.058 * stream
              : blue
                ? 0.49 + 0.86 * cap + 0.16 * glint
                : 0.32 + cap * 1.5 + 0.19 * stream + 0.07 * glint);
          layer.points.setXYZ(k, x, y - 10, z);
          const sheen = 0.7 + 0.39 * shine + 0.11 * glint + 0.09 * stream + 0.22 * (1 - cap);
          layer.color.setXYZ(
            k,
            sheen,
            sheen * (blue ? 1 : 0.89 + 0.19 * glint),
            sheen * (blue ? 1 : 0.92 + 0.52 * stream),
          );
        }
      }
      layer.finish();
    }
    for (const r of runoff) {
      const head = r.offset * 13 + 8.6 * Math.floor(r.key / 5) - (s - 18) * r.rate;
      const strength =
        (1 - cut) *
        smooth(17.4, 20.5, s) *
        smooth(0.02, 0.8, Math.min(1, phase.film(head))) *
        smooth(21, 17, top);
      r.mesh.visible = strength > 0.025 && head < high && head + r.length > low;
      if (!r.mesh.visible) continue;
      r.material.opacity = strength * (focus && focus !== "juice" ? 0.085 : 0.72);
      for (let i = 0, k = 0; i <= r.rows; i++) {
        const q = i / r.rows,
          y = head + r.length * q;
        // Keep the surface tension ridge broad at the descending edge.
        const width =
          r.width *
          Math.sqrt(1 - (q * 2 - 1) ** 2) *
          (0.35 + 1.32 * bump((q - 0.115) / 0.108)) *
          (1 + 0.21 * sin(y * 1.22));
        const mid =
          1.7 +
          (r.lane - 2) * 7.33 +
          0.024 * y +
          0.54 * sin(y * 0.153 + r.lane * 1.3) +
          0.42 * cos(y * 0.24 + r.lane) +
          r.offset * 1.45;
        const wet = phase.film(y) * smooth(top - 0.12, top + 0.64, y);
        for (let j = 0; j <= r.columns; j++, k++) {
          const u = (j * 2) / r.columns - 1,
            x = mid + width * u * wet;
          const z = sample(x, y) + 0.068 + width * 0.83 * (1 - u * u) * wet;
          r.points.setXYZ(k, x, y - 10, z);
        }
      }
      r.finish();
    }
  }
  return update;
}
