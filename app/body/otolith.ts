import * as T from "three";
import { motionAt } from "../simulation/inertia";
import { populate, shaftLength } from "./macule";
import { scatter } from "./cells";
import { type InteriorScene, v3, diorama, noise, pi, sin, cos, sheet, tissue } from "./tissue";

function otoconium() {
  const shape = new T.LatheGeometry(
    [
      [0, -1],
      [0.77, -0.57],
      [0.85, 0],
      [0.75, 0.64],
      [0, 1],
    ].map(([x, y]) => new T.Vector2(x, y)),
    6,
  );
  const g = shape.toNonIndexed();
  shape.dispose();
  g.computeVertexNormals();
  return g;
}
export function otolithScene(): InteriorScene {
  const d = diorama(),
    patch = new T.Group(),
    cells = populate(d);
  const crystals = otoconium();
  const layers = [0xf4dbb3, 0xe6dabb, 0xf9ebe1].map((tint) =>
    scatter(d, "stones", crystals, tissue(tint, "vessel", 0.285, 7, 0.026), 170),
  );
  for (let i = 0; i < 412; i++) {
    const x = ((i % 34) - 16.5) * 0.351 + 0.21 * (noise(i) - 0.5);
    const z = 1.51 - 0.346 * Math.floor(i / 34) + 0.224 * (noise(i + 192) - 0.5);
    const y = 0.03 + 0.15 * noise(i * 12.03) + 0.043 * sin(2 * x + z);
    const r = 0.123 + 0.063 * noise(73 + i * 1.42);
    layers[i % 3].put(
      x,
      y,
      z,
      r,
      r * (1.7 + 0.84 * noise(123 + i)),
      r,
      pi * 0.32 + 1.28 * noise(i + 13),
      0.6 * cos(i * 2),
      0.35 * sin(i),
    );
  }
  for (const layer of layers) layer.end();
  const film = sheet(42, 96);
  const wet = tissue(0x6ce1d9, "fluid", 0.21, 5.1, 0.031);
  wet.opacity = 0.39;
  wet.transparent = true;
  wet.depthWrite = false;
  const gel = d.add("gel", new T.Mesh(film.g, wet));
  const threads = scatter(
    d,
    "gel",
    new T.CylinderGeometry(1, 1, 1, 6),
    tissue(0xa4dec7, "vessel", 0.4, 5, 0.015),
    246,
  );
  const objects = [...d.group.children].filter((o) => o instanceof T.Mesh);
  for (const m of objects) patch.add(m);
  d.group.add(patch);
  let previous = "";
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(f, dt, b, target, opening, t = 0.215, delayed, study) {
      const mode = study?.motion ?? "tilt",
        key = [mode, t].join("/");
      if (previous !== key) {
        previous = key;
        const s = motionAt(t, mode);
        const shift = 0.84 * s.shift,
          angle = Math.asin(shift / shaftLength),
          drop = shaftLength * (1 - cos(angle));
        patch.rotation.z = s.upright ? pi / 2 : s.roll;
        cells(s, angle);
        for (const layer of layers) {
          layer.mesh.position.set(shift, 2.61 - drop, 0);
          layer.mesh.userData.slide = shift;
        }
        const ellipse = (v: number) => Math.sign(v) * Math.abs(v) ** 0.28;
        for (let i = 0; i <= film.rows; i++) {
          const a = (2 * pi * i) / film.rows,
            depth = ellipse(cos(a)),
            v = ellipse(sin(a));
          for (let j = 0; j <= film.columns; j++) {
            const x = 12.38 * (j / film.columns - 0.5);
            const z = depth * 1.996 - 0.512;
            const y =
              1.925 + 0.546 * v + 0.052 * sin(x * 1.41 + z * 0.68) + 0.029 * sin(x * 3.42 - z * 2.5) - drop;
            film.points.setXYZ(i * (film.columns + 1) + j, x + shift * (0.88 + 0.12 * v), y, z);
          }
        }
        film.finish();
        gel.userData.shift = shift;
        for (let j = 0; j < 215; j++) {
          const x = 12.05 * (noise(j * 7) - 0.5),
            z = 3.7 * noise(j + 85) - 2.44;
          const rise = 0.24 + noise(j + 682) * 0.31;
          threads.put(
            x + 0.874 * shift,
            1.85 - drop + 0.28 * noise(742 + j),
            z,
            0.01,
            rise,
            0.01,
            -0.42 * angle + 0.28 * cos(j),
          );
        }
        threads.end();
      }
      d.focus(target);
    },
  };
}
