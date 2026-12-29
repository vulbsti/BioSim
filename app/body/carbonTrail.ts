import * as T from "three";
import type { Section } from "./cells";
import { pi, smooth, sin, cos, v3 } from "./tissue";

// A carbon tracer seen through the front of a thin optical section.
// The tracer's atoms are symbols. No local speciation or reaction rate
// is inferred from the bulk CO2 flux. The central carbon never vanishes.
export function carbonPath(t: number) {
  return {
    entry: smooth(0.047, 0.109, t),
    bicarbonate: smooth(0.104, 0.15, t) * (1 - smooth(0.843, 0.896, t)),
    plasma: smooth(0.15, 0.225, t) * (1 - smooth(0.773, 0.843, t)),
    escape: smooth(0.896, 0.954, t),
  };
}
export function carbonTracer(d: Section) {
  const ball = new T.SphereGeometry(1, 24, 16);
  const paint = (color: number, emissive: number) =>
    new T.MeshStandardMaterial({ color, emissive, roughness: 0.34 });
  const amber = paint(0xffad22, 0xea6706);
  const edge = paint(0xffef92, 0x80400e);
  const pale = paint(0xfff9ee, 0x704a41);
  const marker = (j: number) => {
    const g = new T.Group();
    d.group.add(g);
    function atom(m: T.MeshStandardMaterial, r: number) {
      const a = d.add("carbon", new T.Mesh(ball, m), g);
      a.scale.setScalar(r);
      return a;
    }
    atom(amber, 0.052);
    const o = [atom(edge, 0.036), atom(edge, 0.036), atom(edge, 0.036)],
      h = atom(pale, 0.02);
    const sources = d.group.getObjectsByProperty("name", "mitochondrion");
    // Anchor both departures to the visible centre of the cut. The
    // wall extends beyond the camera, especially on a tall screen.
    const localX = j ? -0.55 : 0;
    const origin = sources.reduce((best, site) =>
      Math.abs(site.position.x - localX) < Math.abs(best.position.x - localX) ? site : best,
    );
    const start = v3(),
      end = v3(j ? -0.155 : 0.18, 0.554, 0.42);
    const inCell = v3(),
      plasma = v3();
    const sign = j ? 1 : -1;
    return (time: number | undefined, cell: T.Object3D) => {
      g.visible = time !== undefined;
      if (time === undefined) return;
      const t = time + sign * 0.008;
      const { entry, bicarbonate: b, plasma: u, escape } = carbonPath(t);
      // CO2 is linear. The enlarged bicarbonate shows a planar arrangement
      // about its carbon with a hydrogen on one of the three oxygens.
      const angle = (b * pi) / 6;
      for (let i = 0; i < 2; i++) {
        const side = i === 0 ? -1 : 1;
        o[i].position.set(0.077 * side * cos(angle), 0.077 * sin(angle), 0);
      }
      o[2].position.y = -0.085 * b;
      h.position.set(0.042 * b, -0.112 * b, 0);
      o[2].visible = h.visible = b > 0.01;
      o[2].scale.setScalar(0.036 * b);
      h.scale.setScalar(0.02 * b);
      // Move to the cell, then stay on opposite sides of the plasma
      // gap as the lumen widens and a second stream comes into view.
      start.copy(origin.position).add(origin.parent!.position);
      start.z = 0.426;
      const spin = 2 * pi * time;
      inCell.set(cell.position.x - 0.132 * sign, cell.position.y + sign * 0.052, 0.383 + cell.position.z);
      const side = 0.425 + 0.059 * sin(3 * spin);
      plasma.set(-sign * side, 0.182 * sign + 0.092 * cos(4 * spin + j), 0.408 + 0.061 * sin(spin + j));
      g.position.copy(start).lerp(inCell, entry).lerp(plasma, u).lerp(end, escape);
      g.position.z += 0.069 * (sin(pi * entry) + sin(pi * escape));
      g.rotation.set(
        0.29 * sin(spin * 4 + j),
        0.25 * cos(spin * 3),
        0.57 * j + spin * 1.46 + sin(3 * spin + j),
      );
      g.scale.setScalar((1 - 0.427 * escape) * smooth(0.016, 0.048, t) * (1 - smooth(0.954, 0.983, t)));
    };
  };
  const markers = [marker(0), marker(1)];
  return (time: number | undefined, cell: T.Object3D) => {
    for (const marker of markers) marker(time, cell);
  };
}
