import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { type Section, scatter, smallBall } from "./cells";
import { tissue, pi, noise, sin, cos, v3 } from "./tissue";
import { displacement, surfaceAt, radius, papillaAt, movingBursts, sustainedBursts, response } from "./press";

type Vec = [number, number, number];
const line = (pts: Vec[]) => new T.CatmullRomCurve3(pts.map((p) => v3(...p)));
const coat = (color: number, opacity: number) => {
  const m = tissue(color, "vessel", 0.39, 3.1, 0.028);
  m.transparent = true;
  m.opacity = opacity;
  m.depthWrite = false;
  return m;
};
function oval(p: Vec, s: Vec, turn = 0, tip = 0, seed = 1) {
  const g = new T.SphereGeometry(1, 24, 15);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const r = 1 + 0.038 * sin(x * 5 + y * 4 + seed) * cos(9 * z + seed);
    pos.setXYZ(i, x * r, y * r + 0.048 * sin(4 * x + seed), z * r);
  }
  g.scale(...s)
    .rotateX(tip)
    .rotateZ(turn)
    .translate(...p);
  g.computeVertexNormals();
  return g;
}
const tube = (points: Vec[], r: number, n = 40) => new T.TubeGeometry(line(points), n, r, 9);
export function fingerEndings(d: Section) {
  // Keep groups by material AND ending so selection never lights the
  // neighbouring afferent. All solids bend in the same field as the cut.
  const groups = new Map<T.Material, { id: string; geos: T.BufferGeometry[] }>();
  function add(id: string, m: T.Material, ...geos: T.BufferGeometry[]) {
    if (!groups.has(m)) groups.set(m, { id, geos: [] });
    groups.get(m)!.geos.push(...geos);
  }
  function ending(id: string, color: number, pts: Vec[], bursts: number[]) {
    const sheath = coat(0xffe6af, 0.49),
      core = tissue(color, "vessel", 0.29, 6.5, 0.046);
    core.emissive.setHex(color);
    const c = line(pts);
    add(id, core, new T.TubeGeometry(c, 55, 0.074, 14));
    for (let i = 0; i < 5; i++) {
      const stub = Array.from(
        { length: 10 },
        (_, j) => c.getPoint((i + 0.025 + (0.95 * j) / 9) / 5).toArray() as Vec,
      );
      add(id, sheath, tube(stub, 0.129, 18));
    }
    const m = new T.MeshBasicMaterial({ color });
    const light = scatter(d, id, smallBall(), m, bursts.length * 8);
    return {
      core,
      update: (t: number, base: number) => {
        core.emissiveIntensity = 0.048 + response(bursts, t) * 0.96;
        for (const start of bursts) {
          const u = (t - start) / 0.061;
          if (u < 0 || u > 1.25) continue;
          for (let i = 0; i < 7; i++) {
            const at = u - 0.033 * i;
            if (at < 0 || at > 1) continue;
            const p = c.getPoint(at);
            const r = 0.153 - 0.014 * i;
            light.put(p.x, p.y + displacement(p.x, p.y, p.z, base), p.z, r);
          }
        }
        light.end();
      },
    };
  }
  const a = ending(
    "meissner",
    0xffbb35,
    [
      [-1.25, -0.658, 0.119],
      [-1.47, -1.22, 0.265],
      [-2.47, -1.68, 0.19],
      [-2.89, -2.31, 0.24],
      [-3.83, -3.07, 0.14],
    ],
    movingBursts,
  );
  const b = ending(
    "merkel",
    0x25ddee,
    [
      [1.36, -1.19, 0.226],
      [1.48, -1.53, 0.197],
      [2.46, -2.17, 0.324],
      [2.84, -2.62, 0.22],
      [3.62, -3.07, 0.14],
    ],
    sustainedBursts,
  );
  // Flattened lamellar cells around a sensory terminal in a dermal papilla.
  const lamella = tissue(0xf7c170, "vessel", 0.44, 4, 0.035);
  const edge = tissue(0xaf5b25, "vessel", 0.39, 6.5, 0.046);
  const capsule = coat(0xffdd8b, 0.24);
  const mx = -1.27;
  add("meissner", capsule, oval([mx, 0.137, 0.12], [0.56, 0.896, 0.429], -0.047));
  const thread: Vec[] = [[mx, -0.66, 0.119]];
  for (let i = 0; i < 11; i++) {
    const u = (i + 0.5) / 11,
      off = Math.sin(pi * u) ** 0.48;
    const x = mx + 0.077 * (u - 0.5),
      y = -0.674 + 1.524 * u;
    const side = i % 2 ? 1 : -1;
    const r = 0.447 * off;
    add(
      "meissner",
      lamella,
      oval([x, y, 0.09], [r, 0.076 + 0.03 * off, 0.37 * off], 0.052 * side, 0.09 * side, i * 2),
    );
    add(
      "meissner",
      edge,
      oval([x + side * 0.64 * r, y + 0.024, 0.09 + 0.22 * off], [0.26 * r, 0.057, 0.087], -0.15 * side, 0, i),
    );
    for (let j = 0; j <= 10; j++) {
      const alpha = i * 0.924 * pi + j * 0.0924 * pi;
      thread.push([x + 0.907 * r * cos(alpha), y + (j - 5) * 0.0139, 0.11 + 0.351 * off * sin(alpha)]);
    }
  }
  add("meissner", a.core, tube(thread, 0.039, 207));
  // Basal cell cluster with disc-shaped terminals immediately underneath.
  const cells = tissue(0x71ebd4, "fluid", 0.28, 4.7, 0.052),
    nuclei = tissue(0x21667d, "vessel", 0.28, 6.5, 0.046);
  const specks = tissue(0xf3eead, "vessel", 0.27, 6.5, 0.046);
  for (let i = 0; i < 7; i++) {
    const x = 0.311 + 0.307 * i,
      z = 0.115 + 0.077 * sin(i * 3.72);
    const y = papillaAt(x, z) + 0.114;
    const turn = 0.89 * Math.atan((papillaAt(x + 0.05, z) - papillaAt(x - 0.05, z)) / 0.1);
    const s = Math.sin(turn),
      c = Math.cos(turn);
    const below: Vec = [x + 0.118 * s, y - 0.126 * c, z + 0.035];
    const fork: Vec = [
      i < 3 ? 0.774 : i === 3 ? 1.26 : 1.89,
      i < 3 ? -0.451 : i === 3 ? -0.65 : -0.529,
      0.193 + 0.048 * cos(i),
    ];
    add("merkel", cells, oval([x, y, z], [0.181, 0.176 + 0.043 * noise(i), 0.187], turn, 0.1, i));
    add(
      "merkel",
      nuclei,
      oval([x - 0.03 * s, y + 0.034 * c, z + 0.128], [0.093, 0.102, 0.073], turn, -0.1, i),
    );
    for (let j = 0; j < 7; j++)
      add(
        "merkel",
        specks,
        oval(
          [x + 0.09 * s + (j - 3) * 0.028 * c, y - 0.09 * c + (j - 3) * 0.028 * s, z + 0.146],
          [0.013, 0.013, 0.017],
        ),
      );
    add(
      "merkel",
      b.core,
      oval(below, [0.164, 0.069, 0.153], turn, 0, i),
      tube(
        [below, [(below[0] + fork[0]) * 0.5 + 0.04 * sin(i * 2.7), below[1] - 0.21, 0.27], fork],
        0.039,
        25,
      ),
    );
  }
  for (const [x, y] of [
    [0.774, -0.451],
    [1.89, -0.529],
    [1.26, -0.65],
  ]) {
    add(
      "merkel",
      b.core,
      tube(
        [
          [x, y, 0.193],
          [0.88 * x + 0.16, y - 0.224, 0.175],
          [x * 0.7 + 0.446, -0.985, 0.27],
          [1.36, -1.19, 0.226],
        ],
        0.056,
      ),
    );
  }
  // Dermal loops stay separate from the two nerves.
  const arteriole = tissue(0x90213b, "vessel", 0.4, 5, 0.055),
    venule = tissue(0x70274b, "vessel", 0.45, 4, 0.059);
  for (const s of [-1, 1]) {
    const x = s < 0 ? -5.82 : 3.85;
    const cap = papillaAt(x, 0) - 0.276;
    for (const k of [-1, 1]) {
      const way: Vec[] = [
        [x + 0.77 * k, -3.04, -0.12],
        [x + 0.714 * k, -2.67, 0.01],
        [x + 0.59 * k, -1.61, 0.04],
        [x + 0.34 * k, -1.17, -0.08],
        [x + 0.1 * k, cap - 0.26, 0.014],
        [x + 0.07 * k, cap - 0.042, 0.038],
        [x, cap, 0.02],
      ];
      add("dermis", k < 0 ? arteriole : venule, tube(way, 0.069, 61));
    }
  }
  const pieces = Array.from(groups, ([m, { id, geos }]) => {
    const g = mergeGeometries(geos);
    const pos = g.attributes.position;
    d.add(id, new T.Mesh(g, m));
    // Cache spatial terms of displacement. Only pressure varies over time.
    const weights = new Float32Array(pos.count * 4);
    for (let i = 0, k = 0; i < pos.count; i++, k += 4) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const top = surfaceAt(x, z),
        r = x * x + z * z,
        d = Math.min(1, Math.max(0, (top - y) / (top + 3.14)));
      weights[k] = y;
      weights[k + 1] = (1 - d) ** 2;
      weights[k + 2] = top - (radius - Math.sqrt(Math.max(0, radius * radius - r)));
      weights[k + 3] = (1 - d) * d * Math.exp(-0.065 * r);
    }
    return (base: number) => {
      const wide = Math.max(0, 2.35 - base);
      for (let i = 0, k = 0; i < pos.count; i++, k += 4) {
        pos.setY(i, weights[k] - weights[k + 1] * Math.max(0, weights[k + 2] - base) - weights[k + 3] * wide);
      }
      pos.needsUpdate = true;
      g.boundingSphere = null;
    };
  });
  let prev = NaN;
  return (base: number, t: number) => {
    if (prev !== base) {
      for (const update of pieces) update(base);
      prev = base;
    }
    a.update(t, base);
    b.update(t, base);
  };
}
