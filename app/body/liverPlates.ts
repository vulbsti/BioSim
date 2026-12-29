import * as T from "three";
import { noise, cos, sin, smooth, v3, tissue } from "./tissue";
import { channel, scatter, type Section } from "./cells";
import { cut, insideCell, sectionSurface, nuclearEnvelope, type CutCell, type Seed } from "./cellSection";
import { cellsPerPlate, liverCells } from "./liverSites";

// A section across two one-cell-thick plates. Blood channels run along
// both faces. Length and depth are illustrative, with the narrow gap
// under the sinusoidal endothelium enlarged to make exchange visible.
export function sinusoid(u: number) {
  return v3(
    (u - 0.5) * 224,
    6.3 * sin(8.2 * u) + 3.2 * sin(15.6 * u) + 1.66 * sin(36 * u + 0.35),
    3.9 + 1.73 * sin(9 * u),
  );
}
export function hepaticPoint(x: number, side: number, d: number) {
  const u = x / 224 + 0.5;
  const p = sinusoid(u);
  const t = smooth(0, 37, d);
  p.y =
    p.y * (1 - 0.51 * t) +
    side *
      (13.35 +
        0.51 * sin(22 * u) +
        d +
        t * (4.54 * sin(16 * u + side) + 2.34 * cos(43 * u) + 0.79 * sin(0.93 * x)) +
        0.72 * sin(d * 0.241 + x * 0.32) * smooth(0, 7, d));
  // Bend the shared cell boundaries with the plate, including the cut
  // rim, organelles and glycogen sites.
  p.x +=
    smooth(0, 16, d) *
    (0.91 * sin(x * 0.41 + 0.25 * d) + 0.37 * cos(0.63 * x - 0.48 * d) + 2.31 * sin(0.16 * x + 0.097 * d));
  p.z +=
    1.52 + 0.54 * sin(0.125 * x + 0.72 * side) * sin(0.24 * d) + 0.19 * cos(0.34 * x - 0.36 * d) - 0.08 * t;
  return p;
}

export type GranuleSite = { x: number; d: number; point: T.Vector3; a: number; r: number };
export function plates() {
  const out: CutCell[] = [];
  for (const side of [1, -1]) {
    const seeds: Seed[] = [];
    for (let i = 0; i < cellsPerPlate; i++) {
      const n = i + (side < 0 ? cellsPerPlate : 0),
        seed = 463 + 19 * n;
      seeds.push({
        x: ((i + 0.5 + 0.46 * (noise(seed) - 0.5)) / cellsPerPlate - 0.5) * 222,
        d: 11.7 + 13.51 * noise(seed + 43),
        side,
        seed,
        id: liverCells[n],
      });
    }
    for (const c of seeds) {
      let boundary = [
        { x: -111, d: 0 },
        { x: 111, d: 0 },
        { x: 111, d: 37 },
        { x: -111, d: 37 },
      ];
      for (const b of seeds) if (c !== b) boundary = cut(boundary, c, b);
      const ends = boundary.filter((p) => p.d < 0.001).map((p) => p.x);
      out.push({ ...c, boundary, contact: [Math.min(...ends), Math.max(...ends)] });
    }
  }
  return out;
}

export const plateTilt = new T.Euler(0.096, -0.088, -0.143);

// Use the same local growth order for the illustrated deposit and the
// camera. Its position stays fixed even at a minute with no meal stores.
export const granuleOffset = (cell: number, site: number) => ((cell * 9 + site * 17) % 98) / 98;

// Derive this view from the same bent plate as the selected cell.
// Leave room for the blood channel and both sides of the cut face.
export function hepaticWindow(id: string, close = false) {
  const c = plates().find((c) => c.id === id)!;
  if (close) {
    const sites = granuleSites(c);
    const i = liverCells.indexOf(id);
    let first = 0;
    for (let j = 1; j < 7; j++) if (granuleOffset(i, j) < granuleOffset(i, first)) first = j;
    const a = sites[first * 2].point;
    const b = sites
      .filter((_, j) => j % 2)
      .map((s) => s.point)
      .sort((x, y) => x.distanceToSquared(a) - y.distanceToSquared(a))[0];
    const center = a.clone().lerp(b, 0.5).applyEuler(plateTilt);
    center.z += 1;
    const span = a.distanceTo(b) + 7;
    return { center, width: span, height: span };
  }
  const bounds = new T.Box3();
  for (const p of c.boundary) bounds.expandByPoint(hepaticPoint(p.x, c.side, p.d).applyEuler(plateTilt));
  for (const x of c.contact!) bounds.expandByPoint(sinusoid(x / 224 + 0.5).applyEuler(plateTilt));
  const size = bounds.getSize(v3());
  return { center: bounds.getCenter(v3()), height: size.y + 15, width: size.x + 15 };
}

function nuclei(c: CutCell) {
  const i = liverCells.indexOf(c.id),
    paired = i === 1 || i === 10;
  return (paired ? [-1, 1] : [0]).map((k) => ({
    x: c.x + 2.41 * cos(c.seed * 0.3) + 3.62 * k,
    d: c.d + 1.57 * sin(c.seed * 0.66) + 3.85 * k,
    r: k ? 4.35 : 5.12 + 1.14 * noise(c.seed + 59),
  }));
}

// Pack deposits around the nuclei and keep them inside the same cell
// for every meal, including when the visitor scrubs backwards.
export function granuleSites(c: CutCell) {
  const sites: GranuleSite[] = [];
  const cores = nuclei(c);
  for (let i = 0; i < 400 && sites.length < 14; i++) {
    const a = i * 2.39996 + c.seed * 0.38;
    const d = 3.75 + 30.1 * noise(c.seed + 30 * i);
    const x = c.x + 17.7 * cos(a) * (0.34 + 0.66 * noise(c.seed + 12 * i));
    const r = 1.68 + 0.64 * noise(c.seed + 39 * i);
    if (insideCell(c, x, d) < r + 0.74 || cores.some((n) => Math.hypot(x - n.x, d - n.d) < r + n.r + 1.13))
      continue;
    if (sites.some((s) => Math.hypot(s.x - x, s.d - d) < s.r + r + 0.67)) continue;
    sites.push({ x, d, a, r, point: hepaticPoint(x, c.side, d) });
  }
  return sites.sort((a, b) => a.d - b.d);
}
export function buildPlates(scene: Section) {
  const surface = new Set<T.Material>();
  const envelope = nuclearEnvelope(),
    pore = new T.SphereGeometry(1, 12, 8);
  const platesHere = plates().map((c) => {
    const { seed, side, id } = c;
    const paint = tissue(0xc97658, "mucosa", 0.45, 1.63, 0.088);
    const nuclear = tissue(0x794461, "muscle", 0.41, 12, 0.045);
    paint.userData.cellPart = "tissue";
    nuclear.userData.cellPart = "nucleus";
    const filaments = tissue(0xe19a6e, "vessel", 0.38, 5, 0.034);
    filaments.userData.cellPart = "brush";
    const own = new Set<T.Material>([paint, nuclear, filaments]);
    for (const p of own) surface.add(p);
    scene.add(id, new T.Mesh(sectionSurface(c, hepaticPoint), paint));
    const sites = granuleSites(c),
      cores = nuclei(c);
    const details = (part: string, count: number) => {
      const material = tissue(0xffffff, "vessel", 0.44, 2.4, 0.047);
      material.userData.cellPart = part;
      own.add(material);
      surface.add(material);
      const batch = scatter(scene, id, pore, material, count);
      let index = 0;
      const tint = new T.Color();
      return { ...batch, paint: (hex: number) => batch.mesh.setColorAt(index++, tint.setHex(hex)) };
    };
    const chromatin = details("nucleus", 72),
      rough = details("reticulum", 600),
      mitochondria = details("mitochondria", 448);
    for (const n of cores) {
      const { x, d, r } = n,
        p = hepaticPoint(x, side, d);
      const m = scene.add(id, new T.Mesh(envelope, nuclear));
      m.position.copy(p);
      m.scale.set(r * 0.97, r, r * 0.62);
      m.rotation.z = seed + x;
      for (let i = 0; i < 36; i++) {
        const angle = i * 2.39996 + seed;
        const q = i < 2 ? 0.37 : 0.5 + 0.41 * noise(14 * i + seed);
        const sz = i < 2 ? 0.8 + noise(seed) * 0.48 : 0.2 + 0.27 * noise(i * 7 + seed);
        chromatin.put(
          p.x + r * 0.93 * q * cos(angle),
          p.y + r * q * sin(angle),
          p.z + Math.sqrt(1 - q * q) * r * 0.62,
          sz,
          sz * 0.82,
          sz * 0.61,
          angle,
        );
        chromatin.paint(i < 2 ? 0x441b39 : 0x67344d);
      }
      // Parallel profiles of rough endoplasmic reticulum with ribosomes.
      for (let j = 0; j < 4; j++) {
        let prev: T.Vector3 | undefined;
        for (let i = 0; i < 48; i++) {
          const angle = (i - 23.5) * 0.054 + 0.75 * sin(seed);
          const u = r + 1.15 + j * 0.75 + 0.23 * cos(0.225 * i + seed);
          const a = x + u * sin(angle),
            b = d + u * cos(angle);
          const q = hepaticPoint(a, side, b);
          if (
            insideCell(c, a, b) < 0.82 ||
            sites.some((s) => Math.hypot(a - s.x, b - s.d) < s.r) ||
            Math.hypot(q.x - p.x, q.y - p.y) < r + 0.34 ||
            cores.some((m) => m !== n && Math.hypot(a - m.x, b - m.d) < m.r + 0.62)
          ) {
            prev = undefined;
            continue;
          }
          if (prev) {
            const dx = q.x - prev.x,
              dy = q.y - prev.y;
            const a = Math.atan2(dy, dx);
            rough.put(
              (q.x + prev.x) / 2,
              (q.y + prev.y) / 2,
              (q.z + prev.z) / 2 + 0.37,
              Math.hypot(dx, dy) * 0.71 + 0.07,
              0.212,
              0.232,
              a,
            );
            rough.paint(j % 2 === 0 ? 0xa25768 : 0xc47f88);
          }
          if (i % 2 === 1) {
            rough.put(q.x, q.y, q.z + 0.59, 0.143, 0.152, 0.118);
            rough.paint(0x562640);
          }
          prev = q;
        }
      }
    }
    const used: T.Vector2[] = [];
    for (let i = 0; i < 112; i++) {
      const angle = seed + i * 2.39996;
      const x = c.x + 17 * cos(angle) * (0.36 + 0.64 * noise(seed + 37 * i)),
        d = 2.42 + 32.4 * noise(seed + i * 142 + 2.4);
      if (
        insideCell(c, x, d) < 1.55 ||
        sites.some((s) => Math.hypot(x - s.x, d - s.d) < s.r + 1.15) ||
        cores.some((n) => Math.hypot(x - n.x, d - n.d) < n.r + 1.3)
      )
        continue;
      const pos = new T.Vector2(x, d);
      if (used.some((u) => u.distanceToSquared(pos) < 4)) continue;
      used.push(pos);
      const p = hepaticPoint(x, side, d);
      const a = angle * 0.67,
        b = 0.68 + 0.83 * noise(i + seed * 3);
      mitochondria.put(p.x, p.y, p.z + 0.17, b, 0.53, 0.42, a);
      mitochondria.paint(0x9b3c2c);
      for (let j = -1; j <= 1; j++) {
        mitochondria.put(
          p.x + j * b * 0.41 * cos(a),
          p.y + j * b * 0.41 * sin(a),
          p.z + 0.52,
          0.115,
          0.37,
          0.12,
          a + 0.16 * cos(i + j),
        );
        mitochondria.paint(0xe59050);
      }
    }
    chromatin.end();
    rough.end();
    mitochondria.end();
    const [left, right] = c.contact!;
    // Short microvilli project into the perisinusoidal space.
    const brush = scatter(scene, id, pore, filaments, 104);
    for (let i = 0; i < 80; i++) {
      const u = (i + 0.5) / 80;
      const x = left + (right - left) * (0.12 + 0.76 * u);
      const p = hepaticPoint(x, side, 0);
      const height = 0.72 + 0.54 * noise(17 * i + seed);
      brush.put(
        x,
        p.y - side * height * 0.82,
        p.z + 0.05 - 0.22 * cos(i * 21),
        0.188,
        height,
        0.18,
        0.33 * sin(i + seed),
      );
    }
    brush.end();
    return { c, sites, own };
  });
  const flow = channel(scene, "blood", sinusoid, 9.9, 26, true);
  const edges = [-1, 1].map((side) =>
    channel(
      scene,
      "blood",
      (u) => {
        const p = hepaticPoint((u - 0.5) * 224, side, 37);
        p.y += side * 6.55;
        p.z -= 3.64;
        return p;
      },
      5.43,
      18,
      true,
    ),
  );

  const pores = scatter(
    scene,
    "blood",
    new T.TorusGeometry(1, 0.24, 5, 8),
    tissue(0xb65a5c, "vessel", 0.46),
    380,
  );
  const intima = scatter(scene, "blood", pore, tissue(0x84324b, "vessel", 0.53), 35);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 170; i++) {
      const u = (i + 0.47 * sin(i * 6.1)) / 170,
        p = sinusoid(u);
      const y = p.y + side * 9.9 * (1 + 0.05 * sin(22 * u));
      const r = 0.29 + 0.18 * noise(i + side * 3);
      pores.put(p.x, y + side * 0.42 * sin(i + 2), p.z + 1.32, r, r * 0.76, r, 0.28 * cos(17 * i));
      if (i % 14 === 1) intima.put(p.x, y + 0.51 * side, p.z + 0.93, 1.91, 0.62, 0.63, 0.21 * cos(i));
    }
  }
  pores.end();
  intima.end();
  return {
    cells: platesHere,
    surface,
    flow(t: number) {
      flow(t);
      for (const step of edges) step(t * 0.72);
    },
  };
}
