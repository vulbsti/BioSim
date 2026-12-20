import * as T from "three";
import { type BodyMeshes } from "./anatomy";
import { type Section, scatter, smallBall } from "./cells";
import { refine } from "../pulse/refine";
import { bite } from "./bite";
import { chewingAt, readyTongue } from "./jaw";
import { tissue, sheet, smooth, sin, cos, pi, bump, noise, v3 } from "./tissue";
import type { FlavorState } from "./flavorReplay";

// Share the open side of the dental arch between the two nasal sections.
export function oralSection(s: Section, meshes: BodyMeshes, root: T.Group) {
  const group = new T.Group();
  root.add(group);
  group.position.set(0.6, -1590, -47);
  const enamel = tissue(0xffecd6, "vessel", 0.28, 1, 0.035);
  const gum = tissue(0xb85451, "vessel", 0.34, 1.6, 0.065);
  for (const num of [1252, 1253, ...Array.from({ length: 14 }, (_, i) => 1268 + i)]) {
    const src = meshes.structures.get("FJ" + num);
    if (!src) continue;
    const g = refine(src, 1);
    if (num <= 1253) {
      const p = g.getAttribute("position"),
        idx = g.index!,
        tris = [];
      for (let i = 0; i < idx.count; i += 3)
        if (p.getX(idx.getX(i)) < -0.6) tris.push(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
      g.setIndex(tris);
    }
    s.add("palate", new T.Mesh(g, num <= 1253 ? gum : enamel), group);
  }
  const muscle = refine(meshes.structures.get("FJ2761")!, 2);
  const red = tissue(0xd6656a, "vessel", 0.35, 2.7, 0.15);
  s.add("tongue", new T.Mesh(muscle, red), group);
  return { group, muscle };
}

// The tongue and the bolus share the final pose of chewing.
export function tasting(s: Section, meshes: BodyMeshes, root: T.Group) {
  const { group, muscle } = oralSection(s, meshes, root);
  const support = readyTongue(muscle);
  const food = bite(s, group, undefined, support)(chewingAt(1));
  // The palate is drawn here. Flatten the yielding upper surface of the
  // chewed food beneath it while keeping its contact with the tongue.
  for (const { surface, pos } of food) {
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > 1545) pos.setY(i, 1545 + (y - 1545) * 0.51);
    }
    surface.geometry.computeVertexNormals();
  }
  const sheen = tissue(0xd96a73, "fluid", 0.18, 2, 0.034);
  const tips = scatter(s, "tongue", smallBall(), sheen, 396);
  group.add(tips.mesh);
  const buds = tissue(0xf29088, "vessel", 0.3, 1, 0.042);
  const responding = scatter(s, "tongue", smallBall(), buds, 82);
  group.add(responding.mesh);
  for (let row = 0; row < 18; row++)
    for (let j = 0; j < 22; j++) {
      const n = row * 22 + j,
        x = -10 + row * 1.33 + noise(n + 0.5) * 0.83,
        z = 29 + j * 1.63 + noise(n) * 1.08;
      const y = support(x, z);
      if (y === undefined || y < 1530) continue;
      const sweet = ((x - 9.8) / 4.3) ** 2 + ((z - 48) / 10.6) ** 2 < 0.95 + 0.32 * noise(n);
      const rad = (sweet ? 0.59 : 0.42) * (0.77 + 0.58 * noise(n + 0.15));
      (sweet ? responding : tips).put(x, y - 0.08, z, rad, 0.38 + noise(n + 0.2) * 0.38, rad * 1.1);
    }
  tips.end();
  responding.end();
  return (state: FlavorState) => {
    buds.color.set(0xf28f87).lerp(new T.Color(0x63dfc5), state.taste);
    buds.emissive.set(0x29dec9);
    buds.emissiveIntensity = state.taste * (0.31 + 0.072 * sin(44 * state.t));
    sheen.roughness = 0.52 - state.wet * 0.33;
    food[0].surface.material.roughness = 0.7 - state.wet * 0.42;
  };
}

// Fold of tissue below the floor of the air space. These soft-tissue
// margins bridge different sources and are deliberately illustrative.
export function softPalate(s: Section, g: T.Group) {
  const shelf = sheet(96, 44);
  for (let i = 0; i <= shelf.rows; i++) {
    const u = i / shelf.rows,
      z = 29 - 63 * u;
    const center = -30.95 - 0.72 * cos(7 * u) - 6.4 * smooth(0.71, 1, u);
    const rad = (2.76 + 1.2 * bump((u - 0.81) * 7)) * Math.sqrt(smooth(0, 0.035, u) * smooth(1, 0.94, u));
    for (let j = 0; j <= shelf.columns; j++) {
      const k = i * (shelf.columns + 1) + j;
      const a = (2 * pi * j) / shelf.columns,
        x = -7.5 + 13.1 * cos(a);
      const r = rad * (1 + 0.053 * sin(4.7 * z + 0.44 * x));
      shelf.points.setXYZ(k, x, center + sin(a) * r - 0.009 * x * x, z);
      const d = 0.9 + 0.094 * cos(a) + 0.123 * noise(k);
      shelf.color.setXYZ(k, d, d * 0.92, d * 0.87);
    }
  }
  shelf.finish();
  s.add("palate", new T.Mesh(shelf.g, tissue(0xda7c75, "mucosa", 0.38, 2.3, 0.094)), g);
}
// Rounded section margins, drawn to the sagittal profile of atlas skin
// FJ2810. The lips part around the bite. Only the right side is shown.
// Separate the skin, the oral mucosa and the thin bony roof visually.
export function facialMargins(s: Section, g: T.Group) {
  function margin(pairs: number[][], tone: number, width: number, lat: number, peak: number) {
    const outer = new T.CatmullRomCurve3(pairs.map(([a, b]) => v3(0, a, b)));
    const inner = new T.CatmullRomCurve3(pairs.map(([, , c, d]) => v3(0, c, d)));
    const m = sheet(144, 40);
    for (let i = 0; i <= m.rows; i++) {
      const u = i / m.rows;
      const a = outer.getPoint(u),
        b = inner.getPoint(u);
      for (let j = 0; j <= m.columns; j++) {
        const w = j / m.columns;
        const k = i * (m.columns + 1) + j;
        const angle = 2 * pi * w;
        const q = a.clone().lerp(b, 0.5 - 0.5 * cos(angle));
        const side = sin(angle);
        const f = smooth(0, 0.087, u) * smooth(1, 0.964, u);
        q.x = lat + width * side * (0.26 + 0.74 * f);
        m.points.setXYZ(k, q.x, q.y, q.z);
        const value =
          (0.87 + 0.07 * sin(37 * u) * sin(w * 9) + 0.08 * noise(k * 0.11)) *
          (1 - 0.29 * smooth(0, -1, side)) *
          (0.6 + 0.4 * f);
        const blush = peak ? bump((q.y - peak) / 4) : 0;
        m.color.setXYZ(k, value * (1 - 0.14 * blush), value * (1 - 0.59 * blush), value * (1 - 0.45 * blush));
      }
    }
    m.finish();
    const mat = tissue(tone, "mucosa", 0.49, 1.37, 0.095);
    s.add("", new T.Mesh(m.g, mat), g);
  }
  margin(
    [
      [24, 34, 22, 22],
      [14, 36, 11, 20],
      [1, 45, 2, 24],
      [-9, 52, -6, 31],
      [-17, 59, -12, 40],
      [-25, 62, -20, 51],
      [-31, 59, -27, 54],
      [-34, 54, -31, 52],
      [-34, 49, -33, 49],
    ],
    0xe3a483,
    7,
    -9,
    0,
  );
  margin(
    [
      [-32, 37, -31, 37],
      [-34, 43, -30, 32],
      [-39, 43, -35, 31],
      [-45, 46, -42, 33],
      [-50, 44, -48, 31],
      [-51, 39, -51, 38],
    ],
    0xdd997f,
    9,
    -9,
    -49,
  );
  margin(
    [
      [-55, 36, -55, 34],
      [-55, 43, -57, 29],
      [-60, 42, -61, 24],
      [-67, 37, -65, 21],
      [-75, 38, -71, 16],
      [-81, 36, -74, 8],
      [-86, 30, -78, 0],
      [-83, 17, -83, 10],
    ],
    0xd58e71,
    10,
    -8,
    -57,
  );
  margin(
    [
      [12, 27, 11, 27],
      [17, 19, 7, 19],
      [17, 8, 10, 8],
      [16, -3, 11, -3],
      [14, -17, 10, -17],
      [9, -29, 5, -29],
      [3, -37, 1, -37],
      [-5, -44, -5, -44],
    ],
    0xf2ce9d,
    6.4,
    -11.3,
    0,
  );
  // Cut edge of the roof below the olfactory bulb.
  margin(
    [
      [18.7, 24, 15, 22],
      [19.8, 11, 14, 11],
      [19, 1, 14.6, 0],
      [17.8, -10, 13, -10],
      [15, -22, 11, -22],
      [7, -32, 3, -32],
    ],
    0xeccfa5,
    6.8,
    -9.4,
    0,
  );
}
