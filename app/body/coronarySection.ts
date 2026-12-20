import * as T from "three";
import { coronaryBend, type Bend } from "./coronaryBend";
import { coronaryMotion } from "./coronaryTiming";
import { diorama, sheet, tissue, cos, sin, pi, noise, sat, type InteriorScene } from "./tissue";
import { sectionProfile, reach, type Profile } from "./coronaryProfile";
import { disc, scatter } from "./cells";
import type { VesselGraph } from "../physical/vessel-flow";

// An opened sector removes only the near wall. Each coat wraps around
// the same section, including the two changing cut lips and both ends.
const layers = [
  { id: "lining", inner: 1, outer: 1.064, color: 0xb35a55, edge: 0xffc4a1 },
  { id: "muscle", inner: 1.064, outer: 1.306, color: 0xac373a, edge: 0xbd514c },
  { id: "outer", inner: 1.306, outer: 1.425, color: 0xd5735a, edge: 0xffb888 },
  { id: "cap", inner: 1.064, outer: 1.064, color: 0xffd7a1, edge: 0xffdeb9 },
  { id: "plaque", inner: 1.064, outer: 1.064, color: 0xde922c, edge: 0xf9bb47 },
] as const;
// A Gaussian profile never quite reaches zero. Omit vanishing wedges
// from picking and rendering, especially when isolating the cap. Keeping
// a coincident shell here would light up the entire artery on selection.
function trimDeposit(p: ReturnType<typeof sheet>, profile: Profile, angle: (t: number) => number) {
  const index = p.g.index!;
  let count = 0;
  const stride = p.columns + 1;
  for (let row = 0; row < p.rows; row++) {
    const loss = 1 - profile.radius((row + 0.5) / p.rows);
    if (loss < 0.018) continue;
    for (let j = 0; j < p.columns; j++) {
      if (loss * (1 - sin(angle((j + 0.5) / p.columns))) < 0.037) continue;
      const k = row * stride + j;
      index.array[count] = k;
      index.array[count + 1] = k + stride;
      index.array[count + 2] = k + stride + 1;
      index.array[count + 3] = k + stride + 1;
      index.array[count + 4] = k + 1;
      index.array[count + 5] = k;
      count += 6;
    }
  }
  p.g.setDrawRange(0, count);
  index.needsUpdate = true;
}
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
  return (bend: Bend, gap: number, profile: Profile) => {
    for (const { inner, outer, i, lips, ends, back, front } of faces) {
      const visible = i < 3 || profile.narrow;
      for (const a of [front, back, ...ends, ...lips]) a.obj.visible = visible;
      if (!visible) continue;
      for (let row = 0; row <= n; row++) {
        const lost = 1 - profile.radius(row / n);
        const { p, up, front: z } = bend.at(row / n);
        for (let col = 0; col <= k; col++) {
          const a = gap + ((2 * pi - 2 * gap) * col) / k;
          const hoop = cos(1.65 * row + 1.2 * sin(2 * a + 0.14 * row) + 0.24 * sin(a * 8));
          const wave = sin(4 * a + 0.21 * row);
          const radius = bend.radius * (1 + 0.008 * wave + 0.004 * hoop);
          const r = sin(a) * radius,
            s = cos(a) * radius;
          const set = (g: typeof back, index: number, f: number, tint: number, across = 0) => {
            // Eccentric plaque displaces the lumen and its lining together.
            // The opposite wall stays fixed. Each cut lip shares the exact
            // contours of the adjoining layer, even at a partial opening.
            const shift =
              lost * (i === 0 ? 1 : i === 3 ? 1 - 0.15 * across : i === 4 ? 0.85 * (1 - across) : 0);
            tmp
              .copy(p)
              .addScaledVector(up, r * (f - shift) + radius * shift)
              .addScaledVector(z, s * (f - shift));
            g.points.setXYZ(index, tmp.x, tmp.y, tmp.z);
            g.color.setXYZ(index, tint, tint, tint);
          };
          const pattern = 0.81 + 0.16 * hoop + 0.07 * wave + 0.12 * noise(row * 65 + col);
          const idx = row * (k + 1) + col;
          set(back, idx, inner, i ? pattern : 1 + 0.08 * wave);
          set(front, idx, outer, i === 1 ? pattern : 1 + 0.08 * wave, 1);
          if (col === 0 || col === k) {
            const g = lips[col === 0 ? 0 : 1];
            g.obj.visible = gap > 0.0001;
            for (let j = 0; j <= 4; j++)
              set(
                g,
                row * 5 + j,
                inner + ((outer - inner) * j) / 4,
                (j === 0 ? 0.76 : 1) * (i === 1 ? pattern : i === 4 ? 0.75 + 0.35 * noise(row * 7 + j) : 1),
                j / 4,
              );
          }
          if (row === 0 || row === n) {
            for (let j = 0; j <= 4; j++)
              set(
                ends[row === 0 ? 0 : 1],
                col * 5 + j,
                inner + ((outer - inner) * j) / 4,
                i === 1 ? 0.84 + 0.12 * sin(j * 4 + col * 0.2) : 1,
                j / 4,
              );
          }
        }
      }
      if (i >= 3) {
        for (const a of ends) a.obj.visible = false;
        for (const a of [front, back]) trimDeposit(a, profile, (t) => gap + (2 * pi - 2 * gap) * t);
        trimDeposit(lips[0], profile, () => gap);
        trimDeposit(lips[1], profile, () => 2 * pi - gap);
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
  return (bend: Bend, gap: number, profile: Profile) => {
    for (let i = 0; i < 36; i++) {
      const a = ((i + 0.2 * noise(i)) * 2 * pi) / 36;
      if (a < gap + 0.042 || a > 2 * pi - gap - 0.042) continue;
      for (let j = 0; j < 32; j++) {
        const t = (j + 0.32 + 0.35 * (i % 2) + 0.2 * noise(i * 40 + j)) / 32;
        const { p, up, front } = bend.at(t);
        const q = a + 0.024 * cos(10 * t + i);
        const width = profile.radius(t);
        p.addScaledVector(front, 0.992 * bend.radius * width * cos(q)).addScaledVector(
          up,
          bend.radius * (1 - width + 0.992 * width * sin(q)),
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
  return (b: Bend, profile: Profile) => {
    for (let i = 0; i <= a.rows; i++) {
      const { p, up, front } = b.at(i / a.rows);
      const width = profile.radius(i / a.rows);
      p.addScaledVector(up, b.radius * (1 - width));
      for (let j = 0; j <= a.columns; j++) {
        const rad = (j * 2 * pi) / a.columns;
        const r = b.radius * 0.969 * width;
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
export function arterialTracks(bend: Bend, volume = 1) {
  const list: {
    u: number;
    count: number;
    side: number;
    rise: number;
    drift: number;
    size: number;
    key: number;
  }[] = [];
  const n = Math.round((172 * volume) / bend.radius);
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
    profile: Profile | undefined,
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
      if (!curve || curve.id !== id || !profile || profile.narrow !== !!study?.coronaryExample) {
        curve = graph && coronaryBend(graph, id);
        d.group.visible = !!curve;
        if (!curve) return;
        d.group.userData.branch = curve.id;
        profile = sectionProfile(curve, !!study?.coronaryExample);
        fluid(curve, profile);
        tracks = arterialTracks(curve, profile.volume);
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
        wall(curve, gap, profile);
        nuclei(curve, gap, profile);
      }
      const c = study?.pulse;
      const advance = c ? coronaryMotion(c, curve.right ? 1 : 0, phase) : phase;
      const met = reach(_f.output, profile.narrow).met;
      const r = curve.radius;
      for (const { u, count, side, rise, drift, size, key } of tracks) {
        const margin = (r * 0.17) / 104;
        // Keep the cell loop seamless. The readout uses the continuous model.
        const step = Math.round(drift * met);
        const t = profile.position(margin + (1 - 2 * margin) * ((u + (advance * step) / count) % 1));
        const width = profile.radius(t);
        const padding = width * (0.55 + 0.45 * width);
        const { p, up, front } = curve.at(t);
        const arc = 2 * pi * advance + key + t * 19;
        p.addScaledVector(up, r * (1 - width + padding * (rise + 0.028 * sin(arc)))).addScaledVector(
          front,
          r * padding * (side + 0.031 * cos(arc)),
        );
        const a = r * size * (1 + 0.076 * sin(arc + 1)) * (0.55 + 0.45 * width);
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
