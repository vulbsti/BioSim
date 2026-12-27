import * as T from "three";
import { v3, noise, pi, cos, sin } from "./tissue";

// One enlarged histological section. Positions are for drawing, not
// micrometres. Adjacent portal tracts share the surrounding parenchyma.
const axis = v3(0, 0, 1);
export const tractAngle = (i: number) => (i * pi) / 3 + 0.046 * sin(i * 7.91);
export function tractAt(i: number, x: number, y: number, z = 0) {
  return v3(x, y, z).applyAxisAngle(axis, tractAngle(i));
}
export function openings(i: number) {
  return {
    portal: tractAt(i, 53, -1.9),
    artery: tractAt(i, 50.3, -8.7),
    bile: tractAt(i, 51.7, 5.3),
  };
}
export const centralRadius = 7.45;
export const bed = (x: number, y: number) =>
  0.41 * sin(0.18 * x - 0.12 * y) + 0.19 * sin(0.61 * y + 0.16 * x) + 0.23 * cos(0.27 * x - 0.43 * y);
export type Flow = {
  curve: T.CatmullRomCurve3;
  role: "portal" | "artery" | "bile";
  width: number;
  source?: number;
  // Each lobular sector has four collecting channels and one larger shared outlet.
  canal?: number;
  feederAt?: number;
};

// Lay out a continuous bed with both divisions and confluences.
// Each step has a little less radius. Neighbouring portal territories
// meet within the bed, well before the central outlet.
function sinusoids(paths: Flow[]) {
  const turn = 2 * pi;
  const layers = [
    [31, 41.5],
    [34, 35.6],
    [30, 30.1],
    [25, 24.3],
    [22, 18.6],
    [16, 13.4],
    [12, 9.15],
  ] as const;
  const inlet: T.Vector3[] = [];
  function connect(a: T.Vector3, b: T.Vector3, role: "portal" | "artery", width: number, source?: number) {
    const n = paths.length;
    const distance = a.distanceTo(b);
    const twist = (0.48 + 0.91 * noise(n + 6.7)) * Math.min(1, distance / 7);
    const mid = a.clone().lerp(b, 0.44 + 0.15 * noise(34 * n));
    const lean = (noise(n + 351) - 0.5) * 2.63 * twist;
    const dx = (b.x - a.x) / distance,
      dy = (b.y - a.y) / distance;
    mid.x -= dy * lean;
    mid.y += dx * lean;
    mid.z = 0.58 * mid.z + 0.42 * bed(mid.x, mid.y) + 1.48 * twist * (noise(n * 12 + 32) - 0.5);
    const curve = new T.CatmullRomCurve3([a, mid, b]);
    curve.arcLengthDivisions = 27;
    paths.push({ curve, role, width, source });
  }
  for (let i = 0; i < 6; i++) {
    const o = openings(i);
    const origin = o.portal.clone().setZ(-1.19);
    const feed = o.artery.clone().setZ(-0.84);
    for (let j = 0; j < 3; j++) {
      const mid = tractAt(i, 46.3 + noise(37 * i + j), -1.9 + (j - 1) * 4.34, 0.85);
      inlet.push(mid);
      connect(origin, mid, "portal", 1.11 + 0.18 * noise(j * 13 + i), i);
      if (j === 0) connect(feed, mid, "artery", 0.83, i);
    }
  }
  const angle = (v: T.Vector3) => Math.atan2(v.y, v.x);
  const gap = (a: T.Vector3, b: T.Vector3) => {
    const span = angle(b) - angle(a);
    return Math.abs(Math.atan2(sin(span), cos(span)));
  };
  const closest = (p: T.Vector3, points: T.Vector3[]) =>
    points.reduce((best, v) => (gap(p, v) < gap(p, best) ? v : best));
  let previous = inlet;
  for (const [k, [count, radius]] of layers.entries()) {
    const points = Array.from({ length: count }, (_, index) => {
      const seed = 1000 * k + index;
      const u = ((index + 0.235 * sin(k * 3.62) + 0.61 * (noise(32.7 * seed + 53) - 0.5)) * turn) / count;
      const r = radius + (k === layers.length - 1 ? 0.84 : 2.8) * (noise(7.81 * seed + 3237) - 0.5);
      const x = r * cos(u),
        y = r * sin(u);
      return v3(x, y, bed(x, y) + 1.17 * (noise(52 * seed + 41) - 0.5));
    });
    for (const [j, a] of previous.entries()) {
      // Include the closest neighbour in each direction so that every
      // branch connects to both a source and an outlet.
      const b = closest(a, points);
      const joins = new Set([b, ...points.filter((p) => closest(p, previous) === a)]);
      const seed = 163 * k + j;
      if (joins.size === 1 && noise(seed * 32.1 + 0.3) < 0.53) {
        const side = noise(seed * 31.4) < 0.5 ? -1 : 1;
        const neighbour = points[(points.indexOf(b) + side + count) % count];
        if (gap(neighbour, a) * radius < 9.42) joins.add(neighbour);
      }
      for (const p of joins)
        connect(a, p, "portal", 0.66 + 0.32 * noise(paths.length * 32) + 0.065 * (k === 0 || k > 4 ? 1 : 0));
    }
    previous = points;
  }
  for (const a of previous) connect(a, a.clone().multiplyScalar(0.49).setZ(-2.62), "portal", 0.98);
}

function byEnd(paths: Flow[], inward: boolean) {
  const neighbour = new Map<T.Vector3, Flow[]>();
  for (const f of paths) {
    if (f.role === "bile") continue;
    const start = inward ? f.curve.points[0] : f.curve.points.at(-1)!;
    const list = neighbour.get(start) ?? [];
    list.push(f);
    neighbour.set(start, list);
  }
  return neighbour;
}

// The same curves define the inner surface, red cell positions and
// selectable paths. Cover every branch at least once. The number of
// example cells does not assign a perfusion rate to a particular fork.
export function bloodTrails(paths: Flow[]) {
  const outgoing = byEnd(paths, true),
    previous = byEnd(paths, false);
  const visits = new Map<Flow, number>();
  const tracks = [] as {
    source: number;
    steps: Flow[];
    length: number;
    ends: number[];
    inlets: { at: number; branch: Flow }[];
  }[];
  function least(options: Flow[] | undefined) {
    return options?.reduce((a, b) => ((visits.get(a) ?? 0) <= (visits.get(b) ?? 0) ? a : b));
  }
  for (const chosen of paths) {
    if (chosen.role === "bile" || visits.has(chosen)) continue;
    const steps = [chosen],
      ends: number[] = [];
    let left = least(previous.get(chosen.curve.points[0]));
    while (left) {
      steps.unshift(left);
      left = least(previous.get(left.curve.points[0]));
    }
    let right = least(outgoing.get(chosen.curve.points.at(-1)!));
    while (right) {
      steps.push(right);
      right = least(outgoing.get(right.curve.points.at(-1)!));
    }
    let length = 0;
    for (const step of steps) {
      length += step.curve.getLength();
      ends.push(length);
      visits.set(step, (visits.get(step) ?? 0) + 1);
    }
    // One incoming branch at each join supplies the side stream
    // in the interior. Keep the actual edge for the trip back up it.
    const inlets = steps.slice(0, -1).flatMap((f, i) => {
      const branch = previous.get(f.curve.points.at(-1)!)?.find((q) => q !== f);
      return branch ? [{ at: ends[i], branch }] : [];
    });
    tracks.push({ source: steps[0].source!, steps, length, ends, inlets });
  }
  return tracks;
}

export function bloodAt(track: ReturnType<typeof bloodTrails>[number], fraction: number, p: T.Vector3) {
  const d = track.length * Math.min(1, Math.max(0, fraction));
  const i = track.ends.findIndex((end) => end >= d);
  const step = track.steps[i],
    start = i ? track.ends[i - 1] : 0;
  step.curve.getPointAt((d - start) / (track.ends[i] - start), p);
  return step;
}

export function lobularPaths() {
  const paths: Flow[] = [];
  sinusoids(paths);
  for (let i = 0; i < 6; i++) {
    const o = openings(i);
    function arc(lane: number, r: number, j: number) {
      const a = 0.263 * lane + 0.034 * sin(0.29 * r + 2.51 * i + 0.34 * lane);
      const p = tractAt(i, r * cos(a), r * sin(a) + 0.83 * (noise(243 * i + j + 203.7 * lane) - 0.5));
      p.z = bed(p.x, p.y);
      return p;
    }
    function collect(points: T.Vector3[], width: number, canal?: number, feederAt?: number) {
      const curve = new T.CatmullRomCurve3(points);
      paths.push({ curve, role: "bile", width, source: i, canal, feederAt });
    }
    const root = tractAt(i, 44.8, 4.35, 1.54);
    // Bile starts between hepatocytes. The fine channels join a small
    // ductule at the outer edge, separated in depth from the sinusoids.
    for (let m = 0; m < 4; m++) {
      const lane = m - 1.36;
      const branch = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => {
        const p = arc(
          lane + 0.142 * sin(2 * j + i) + 0.17 * (noise(i * 92 + 64 * m + j) - 0.5),
          11 + 4.14 * j + noise(i * 33 + j),
          12 + j,
        );
        p.z += 1.09 + 0.29 * sin(j * 31 + i);
        return p;
      });
      const last = branch.at(-1)!;
      const canal = i * 4 + m;
      collect(
        [
          ...branch,
          tractAt(i, 41, last.clone().applyAxisAngle(axis, -tractAngle(i)).y * 0.79 + 1.8, 1.52),
          root,
        ],
        0.162,
        canal,
      );
      for (let n = 1; n <= 5; n += 2) {
        const sprig = arc(
          lane + (n === 3 ? -0.27 : 0.27),
          Math.hypot(branch[n].x, branch[n].y) - 1.82,
          51 + n,
        );
        sprig.z += 1.39;
        collect([sprig, branch[n]], 0.108, canal, n);
      }
    }
    // One continuous ductule feeds the cut opening, shared by all four channels.
    collect(
      [
        root,
        tractAt(i, 46.53, 4.71, 1.59),
        tractAt(i, 48.82, 5.15, 1.42),
        tractAt(i, 50.62, 5.16, 0.73),
        o.bile.clone().setZ(-1.62),
      ],
      0.49,
    );
  }
  return paths;
}
