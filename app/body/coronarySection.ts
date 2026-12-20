import * as T from "three";
import { coronaryBend, type Bend } from "./coronaryBend";
import { coronaryMotion } from "./coronaryTiming";
import { diorama, sheet, tissue, cos, sin, pi, noise, sat, type InteriorScene } from "./tissue";
import { disc, scatter } from "./cells";
import type { VesselGraph } from "../physical/vessel-flow";

// An opened sector removes only the near wall. Each coat wraps around
// the same section, including the two changing cut lips and both ends.
const layers = [
  { id: "lining", inner: 1, outer: 1.064, color: 0xb35a55, edge: 0xffc4a1 },
  { id: "muscle", inner: 1.064, outer: 1.306, color: 0xac373a, edge: 0xbd514c },
  { id: "outer", inner: 1.306, outer: 1.425, color: 0xd5735a, edge: 0xffb888 },
] as const;
function coats(d: ReturnType<typeof diorama>) {
  const n = 128,
    k = 52;
  const faces = layers.map(({ id, color, edge, inner, outer }, i) => {
    const patch = (rows: number, cols: number, shade: number, edge = false) => {
      const a = sheet(rows, cols);
      const paint = tissue(
        shade,
        edge ? "edge" : id === "muscle" ? "muscle" : "vessel",
        id === "lining" ? 0.3 : 0.53,
        0.75,
      );
      paint.vertexColors = true;
      const obj = d.add(id, new T.Mesh(a.g, paint));
      return { ...a, obj };
    };
    const lips = [patch(n, 4, edge, true), patch(n, 4, edge, true)];
    const ends = [patch(k, 4, edge, true), patch(k, 4, edge, true)];
    const back = patch(n, k, color),
      front = patch(n, k, color);
    return { inner, outer, i, lips, ends, back, front };
  });
  const tmp = new T.Vector3();
  return (bend: Bend, gap: number) => {
    for (const { inner, outer, i, lips, ends, back, front } of faces) {
      for (let row = 0; row <= n; row++) {
        const { p, up, front: z } = bend.at(row / n);
        for (let col = 0; col <= k; col++) {
          const a = gap + ((2 * pi - 2 * gap) * col) / k;
          const hoop = cos(1.65 * row + 1.2 * sin(2 * a + 0.14 * row) + 0.24 * sin(a * 8));
          const wave = sin(4 * a + 0.21 * row);
          const radius = bend.radius * (1 + 0.008 * wave + 0.004 * hoop);
          const r = sin(a) * radius,
            s = cos(a) * radius;
          const set = (g: typeof back, index: number, f: number, tint: number) => {
            tmp
              .copy(p)
              .addScaledVector(up, r * f)
              .addScaledVector(z, s * f);
            g.points.setXYZ(index, tmp.x, tmp.y, tmp.z);
            g.color.setXYZ(index, tint, tint, tint);
          };
          const pattern = 0.81 + 0.16 * hoop + 0.07 * wave + 0.12 * noise(row * 65 + col);
          const idx = row * (k + 1) + col;
          set(back, idx, inner, i ? pattern : 1 + 0.08 * wave);
          set(front, idx, outer, i === 1 ? pattern : 1 + 0.08 * wave);
          if (col === 0 || col === k) {
            const g = lips[col === 0 ? 0 : 1];
            g.obj.visible = gap > 0.0001;
            for (let j = 0; j <= 4; j++)
              set(
                g,
                row * 5 + j,
                inner + ((outer - inner) * j) / 4,
                (j === 0 ? 0.76 : 1) * (i === 1 ? pattern : 1),
              );
          }
          if (row === 0 || row === n) {
            for (let j = 0; j <= 4; j++)
              set(
                ends[row === 0 ? 0 : 1],
                col * 5 + j,
                inner + ((outer - inner) * j) / 4,
                i === 1 ? 0.84 + 0.12 * sin(j * 4 + col * 0.2) : 1,
              );
          }
        }
      }
      for (const patch of [front, back, ...lips, ...ends]) patch.finish();
    }
  };
}
function innerWall(d: ReturnType<typeof diorama>) {
  const nuclei = scatter(
    d,
    "lining",
    new T.SphereGeometry(1, 10, 7),
    tissue(0x812e42, "vessel", 0.3, 0.55),
    1250,
  );
  return (bend: Bend, gap: number) => {
    for (let i = 0; i < 36; i++) {
      const a = ((i + 0.2 * noise(i)) * 2 * pi) / 36;
      if (a < gap + 0.042 || a > 2 * pi - gap - 0.042) continue;
      for (let j = 0; j < 32; j++) {
        const t = (j + 0.32 + 0.35 * (i % 2) + 0.2 * noise(i * 40 + j)) / 32;
        const { p, up, front } = bend.at(t);
        const q = a + 0.024 * cos(10 * t + i);
        p.addScaledVector(front, 0.992 * bend.radius * cos(q)).addScaledVector(
          up,
          0.992 * bend.radius * sin(q),
        );
        nuclei.put(p.x, p.y, p.z, 0.91 + 0.35 * noise(j * 33 + i), 0.265, 0.265, Math.atan2(-up.x, up.y));
      }
    }
    nuclei.end();
  };
}
// The exposed column meets the wall and the transverse cuts. Use a
// thin transparent shell so cells read as suspended in blood.
function column(d: ReturnType<typeof diorama>) {
  const a = sheet(128, 40),
    cap = [sheet(40, 5), sheet(40, 5)];
  const paint = tissue(0x951222, "fluid", 0.28, 0.38, 0.05);
  paint.transparent = true;
  paint.depthWrite = false;
  paint.opacity = 0.19;
  const ends = tissue(0x9e1a23, "fluid", 0.43, 0.6, 0.035);
  ends.transparent = true;
  ends.depthWrite = false;
  ends.opacity = 0.52;
  d.add("blood", new T.Mesh(a.g, paint)).renderOrder = 2;
  for (const c of cap) d.add("blood", new T.Mesh(c.g, ends)).renderOrder = 1;
  return (b: Bend) => {
    for (let i = 0; i <= a.rows; i++) {
      const { p, up, front } = b.at(i / a.rows);
      for (let j = 0; j <= a.columns; j++) {
        const rad = (j * 2 * pi) / a.columns;
        const r = b.radius * 0.969;
        const q = p
          .clone()
          .addScaledVector(up, r * sin(rad))
          .addScaledVector(front, r * cos(rad));
        a.points.setXYZ(i * (a.columns + 1) + j, q.x, q.y, q.z);
        if (i === 0 || i === a.rows) {
          const c = cap[i ? 1 : 0];
          for (let k = 0; k <= c.columns; k++) {
            const v = p.clone().lerp(q, k / c.columns);
            c.points.setXYZ(j * (c.columns + 1) + k, v.x, v.y, v.z);
          }
        }
      }
    }
    a.finish();
    for (const c of cap) c.finish();
  };
}
// Each lane repeats an integral number of spacings in one cardiac cycle.
// The faster central stream and red cell size are visual conventions.
// There is no jump at the beat seam, even when the clock is scrubbed.
export function arterialTracks(bend: Bend) {
  const list: {
    u: number;
    count: number;
    side: number;
    rise: number;
    drift: number;
    size: number;
    key: number;
  }[] = [];
  const n = Math.round(172 / bend.radius);
  for (let r = 0; r < 3; r++) {
    const count = r ? r * 6 : 1;
    for (let j = 0; j < count; j++) {
      const key = 67 * r + j;
      const amount = n - (r === 2 ? 2 : 0);
      for (let i = 0; i < amount; i++) {
        const a = ((j + 0.25 * r) * 2 * pi) / count,
          distance = r * 0.355;
        const laneKey = key * 53;
        list.push({
          u: (i + noise(key + 1)) / amount,
          side: distance * cos(a),
          rise: distance * sin(a),
          drift: 6 - r,
          count: amount,
          size: 0.116 + 0.031 * noise(laneKey + 88),
          key: laneKey,
        });
      }
    }
  }
  return list;
}
export function coronarySection(): InteriorScene {
  const d = diorama(),
    wall = coats(d),
    nuclei = innerWall(d),
    fluid = column(d);
  const red = scatter(d, "blood", disc(22), tissue(0xc7202a, "vessel", 0.26, 0.48, 0.07), 410);
  let graph: VesselGraph | undefined,
    curve: Bend | undefined,
    tracks: ReturnType<typeof arterialTracks> = [],
    gap = -1;
  const color = new T.Color();
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    connect(g) {
      graph = g;
      curve = undefined;
    },
    update(_f, _seconds, _breath, target, opening, phase = 0, _late, study) {
      const id = study?.parent.split("~")[1] ?? "lad";
      if (!curve || curve.id !== id) {
        curve = graph && coronaryBend(graph, id);
        d.group.visible = !!curve;
        if (!curve) return;
        d.group.userData.branch = curve.id;
        fluid(curve);
        tracks = arterialTracks(curve);
        for (let i = 0; i < tracks.length; i++) {
          const key = tracks[i].key;
          red.mesh.setColorAt(
            i,
            color.setRGB(0.72 + 0.28 * noise(key + 42), 0.57 + 0.41 * noise(key), 0.62 + 0.37 * noise(key)),
          );
        }
        if (red.mesh.instanceColor) red.mesh.instanceColor.needsUpdate = true;
        gap = -1;
      }
      const angle = pi * 0.49 * sat(opening);
      if (gap !== angle) {
        gap = angle;
        wall(curve, gap);
        nuclei(curve, gap);
      }
      const c = study?.pulse;
      const advance = c ? coronaryMotion(c, curve.right ? 1 : 0, phase) : phase;
      const r = curve.radius;
      for (const { u, count, side, rise, drift, size, key } of tracks) {
        const margin = (r * 0.17) / 104;
        const t = margin + (1 - 2 * margin) * ((u + (advance * drift) / count) % 1);
        const { p, up, front } = curve.at(t);
        const arc = 2 * pi * advance + key + t * 19;
        p.addScaledVector(up, r * (rise + 0.028 * sin(arc))).addScaledVector(
          front,
          r * (side + 0.031 * cos(arc)),
        );
        const a = r * size * (1 + 0.076 * sin(arc + 1));
        red.put(
          p.x,
          p.y,
          p.z,
          a,
          a,
          a,
          0.67 * sin(arc) + noise(key + 9),
          1.1 + 0.75 * cos(arc),
          0.55 * sin(arc + 0.6),
        );
      }
      red.end();
      d.focus(target);
    },
  };
}
