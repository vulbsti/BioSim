import * as T from "three";
import type { Section } from "./cells";
import { sin, cos, noise, smooth, sheet, tissue, pi } from "./tissue";

// Across a short cut in a capillary, from the vessel side. Depths and
// widths are exaggerated independently to resolve them at inset size.
// The moment at which the wall opens comes from the same local
// coordinate as bloodLoad, *before* the sample starts to exchange.
export function exchangeWindow(id: string, part: number) {
  const lung = id === "lung",
    muscle = id === "muscle";
  if (!lung && !muscle) return 0;
  return smooth(0, lung ? 0.112 : 0.17, part) * (1 - smooth(lung ? 0.735 : 0.84, 1, part));
}

export function boundary(x: number) {
  return 0.021 * sin(x * 7) + 0.008 * cos(x * 21) + 0.012 * sin(x * 13.6);
}
export function exchangeTissue(d: Section, lung: boolean) {
  const side = lung ? 1 : -1;
  const field = new T.Group();
  field.name = lung ? "air wall" : "working fibre";
  d.group.add(field);
  const cross = lung ? "air" : "fibre";
  const ball = new T.SphereGeometry(1, 24, 13);
  const purple = tissue(0x652039, "vessel", 0.29, 7.1, 0.008);
  const colors = new T.Color();
  // Keep the cut continuous past both edges on a wide or turned view.
  // Reserve most of the resolution for the exchange in the middle.
  const across = (u: number) => 1.86 * u + 1.68 * u ** 7;
  // The margin includes a gently rolled edge over the open cut.
  function band(key: string, from: number, to: number, tone: number, z: number) {
    const flat = to - from > 0.3;
    const s = sheet(flat ? 38 : 10, flat ? 214 : 172);
    const paint = tissue(
      0xffffff,
      !flat ? "edge" : lung ? "mucosa" : "muscle",
      flat ? 0.39 : 0.28,
      7.3,
      0.012,
    );
    for (let i = 0, k = 0; i <= s.rows; i++) {
      const u = i / s.rows;
      for (let j = 0; j <= s.columns; j++, k++) {
        const x = across((2 * j) / s.columns - 1);
        const v = from + (to - from) * u;
        const y = boundary(x) + v;
        let depth = z + 0.009 * sin(17 * x + u * 0.9);
        let intensity = 0.84 + 0.26 * noise(6 * k + 21);
        if (flat && lung) {
          // Across the air space the next wall sits further back.
          depth -= 0.11 * smooth(0, 0.47, u);
          intensity *= 0.72 + 0.46 * smooth(0.06, 0.32, u);
        } else if (flat) {
          const a = x * 3.3 + 0.15 * sin(3.8 * y) + 0.021 * sin(48 * y);
          const edge = Math.abs(sin(2 * pi * a));
          const zBand = 1 - smooth(0.07, 0.19, edge);
          const light = 1 - smooth(0.3, 0.48, edge);
          const thread = 0.5 + 0.5 * cos(y * 132 + sin(6 * x) + 0.39 * cos(27 * x));
          intensity *= 0.5 + 0.44 * thread + 0.66 * light - 0.52 * zBand;
          depth += 0.019 * thread - 0.012 * zBand;
        } else {
          const roll = Math.sin(pi * u);
          intensity *= 0.54 + 0.46 * roll;
          depth += 0.014 * roll;
        }
        s.points.setXYZ(k, x, side * y, depth);
        colors.set(tone).multiplyScalar(intensity);
        s.color.setXYZ(k, colors.r, colors.g, colors.b);
      }
    }
    s.finish();
    d.add(key, new T.Mesh(s.g, paint), field);
  }
  band("endothelium", 0, 0.075, 0xe47862, 0.32);
  band("basal", 0.069, 0.09, 0xffc396, 0.312);
  band(cross, 0.086, lung ? 0.151 : 0.121, lung ? 0xf89677 : 0xe89064, 0.314);
  band(cross, lung ? 0.14 : 0.11, 1.31, lung ? 0x24637b : 0xbb3623, 0.24);
  for (let i = 0; i < 12; i++) {
    const x = -2.77 + i * 0.49 + 0.092 * sin(i * 7.85);
    const m = d.add("nucleus", new T.Mesh(ball, purple), field);
    const ep = lung && i % 2 === 1;
    m.position.set(x, side * (boundary(x) + (ep ? 0.116 : 0.034)), 0.323);
    m.scale.set(0.083 + 0.027 * noise(i), 0.023 + 0.007 * cos(i * 2), 0.026);
    m.rotation.z = 0.09 * sin(i * 3);
  }
  if (lung) {
    // A thin polished film sits along the side facing the air.
    const border = Array.from({ length: 149 }, (_, j) => {
      const x = across(j / 74 - 1);
      return new T.Vector3(x, 0.153 + boundary(x), 0.324);
    });
    const film = tissue(0x98edea, "fluid", 0.12, 8.2, 0.003);
    d.add(
      cross,
      new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(border), 182, 0.009, 9, false), film),
      field,
    );
  } else {
    const flesh = tissue(0xeb8b33, "vessel", 0.4, 6, 0.016);
    const fold = tissue(0x9e4418, "vessel", 0.38, 8, 0.016);
    const unit = new T.Object3D();
    const pleats = d.add("cristae", new T.InstancedMesh(ball, fold, 19 * 7), field);
    for (let i = 0; i < 19; i++) {
      const x = (i - 9) * 0.275 + 0.03 * sin(i * 1.47);
      const y = -0.224 - boundary(x) - 0.124 * noise(21 + i);
      const width = 0.075 + 0.059 * noise(811 + i);
      const height = 0.044 + 0.018 * noise(96 + i);
      const m = d.add("mitochondrion", new T.Mesh(ball, flesh), field);
      const a = 0.41 * cos(i * 1.94);
      m.position.set(x, y, 0.304);
      m.scale.set(width, height, 0.034);
      m.rotation.z = a;
      for (let j = 0; j < 7; j++) {
        const u = (j - 3) / 4,
          v = 0.013 * (1 - 2 * (j % 2));
        unit.scale.set(width * 0.065, height * 0.63 * Math.sqrt(1 - u * u), 0.011);
        unit.rotation.z = a + 0.225 * sin(76 * i + j);
        unit.position.set(
          x + 0.96 * width * u * cos(a) - v * sin(a),
          y + 0.96 * width * u * sin(a) + v * cos(a),
          0.337,
        );
        unit.updateMatrix();
        pleats.setMatrixAt(7 * i + j, unit.matrix);
      }
    }
  }
  return (part: number, amount: number) => {
    field.visible = amount > 0.0001;
    if (!field.visible) return;
    field.position.set((0.5 - part) * 0.85, side * (0.184 + 0.73 * (1 - amount)), 0);
  };
}
