import * as T from "three";
import { downstreamOpening } from "../simulation/coronary";
import { noise, tissue, pi, cos, sin, diorama, v3, sheet, bump, smooth } from "./tissue";
import { type Section, scatter, spot, disc } from "./cells";

// Representative longitudinal cut. The four capillary paths run in the
// spaces between muscle fibres. Cells and wall thickness are enlarged.
const wave = (x: number) => 0.27 * sin(0.72 * x + 0.54) + 0.12 * sin(1.1 * x);
function bundles(s: Section) {
  const paint = tissue(0xc77766, "muscle", 0.36, 0.8, 0.06);
  const nuclei = scatter(s, "myocardium", new T.SphereGeometry(1, 21, 12), spot(0x944f61, 0.085), 45);
  for (let i = -3; i <= 3; i++) {
    const y = i * 2,
      z = -0.29 + 0.15 * cos(2 * i);
    const mid = (x: number) => y + wave(x) + 0.075 * sin(2.4 * x + i);
    const seed = 0.28 + noise(i + 3.8);
    const cuts = [-10 + seed, -4 + seed, 3.32 + seed, 10.5 + seed];
    const shape = sheet(290, 30);
    for (let j = 0, k = 0; j <= shape.rows; j++) {
      const x = 26 * (j / shape.rows - 0.5);
      const phase = (x + seed) * 27;
      for (let l = 0; l <= shape.columns; l++, k++) {
        const a = (2 * pi * l) / shape.columns;
        const stripe = cos(0.88 * phase + 1.32 * sin(a) + 0.69 * sin(3 * x + 0.66 * a));
        // Stepped, dark intercalated discs between adjoining cells.
        let joint = 0;
        for (const cut of cuts)
          joint += bump((x - cut - 0.15 * Math.round(2.5 * sin(2 * a)) - 0.14 * cos(6 * a)) / 0.086);
        const ridge = 0.025 * sin(11 * a + 0.44 * x) + 0.047 * sin(4 * a - 0.85 * x) + 0.028 * cos(16 * a);
        const r = 1.016 + 0.094 * sin(x + i) + 0.017 * stripe + ridge - 0.033 * joint;
        const shade =
          (0.84 + 0.08 * sin(11 * a + x) + 0.122 * stripe + 0.065 * cos(2 * phase + sin(a)) - 0.41 * joint) *
          (0.97 + 0.096 * cos(i * 5));
        shape.points.setXYZ(k, x, mid(x) + r * cos(a), z + r * sin(a));
        shape.color.setXYZ(k, shade, shade * (0.82 + 0.11 * cos(a)), shade * 0.88);
      }
    }
    shape.finish();
    s.add("myocardium", new T.Mesh(shape.g, paint));
    for (let j = 1; j < cuts.length; j++) {
      const x = (cuts[j - 1] + cuts[j]) * 0.5 + noise(i + j) * 0.62;
      const y0 = mid(x);
      nuclei.put(x, y0, z + 0.87, 0.54, 0.2, 0.12, 0.1 * sin(x));
    }
    if (i < 3) {
      const x0 = -9 + noise(i + 4.1) * 14;
      const bridge = new T.CatmullRomCurve3([
        v3(x0, mid(x0), z),
        v3(x0 + 1, mid(x0 + 1) + 0.39, z + 0.09),
        v3(x0 + 1.96, mid(x0 + 1.96) + 1.52, z - 0.25),
        v3(x0 + 3, mid(x0 + 3) + 2, z),
      ]);
      const muscle = tissue(0xa95042, "vessel", 0.36, 0.71, 0.12);
      s.add("myocardium", new T.Mesh(new T.TubeGeometry(bridge, 24, 0.62, 16), muscle));
    }
  }
  nuclei.end();
}
type Mouth = { nodes: T.Vector3[]; points: T.Vector3[]; radii: number[]; pressure: number };
type Channel = ReturnType<typeof channel>;
function channel(
  s: Section,
  route: T.Vector3[],
  part: "capillary" | "arteriole" | "venule",
  from: number,
  to: number,
  pressure: number,
) {
  const curve = new T.CatmullRomCurve3(route);
  const len = curve.getLength(),
    n = Math.max(20, Math.round(len * 7));
  const lining = sheet(n, 30);
  const paint = tissue(
    part === "venule" ? 0x9f6176 : part === "arteriole" ? 0xed765d : 0xe57a61,
    "mucosa",
    0.31,
    0.37,
    0.02,
  );
  const seam = part === "arteriole" ? 0.24 : part === "venule" ? 0.14 : 0.081;
  const points = curve.getSpacedPoints(n),
    sides = points.map((_, i) => {
      const d = curve.getTangentAt(i / n);
      return v3(-d.y, d.x, 0).normalize();
    });
  const radii = points.map((_, i) => from + (to - from) * smooth(0.04, 0.95, i / n));
  const mesh = s.add(part, new T.Mesh(lining.g, paint));
  let last = -1;
  function adjust(size: number, links: Mouth[]) {
    const opening = 1 + (size - 1) * pressure;
    if (last === size) return;
    last = size;
    // The branches meet along a shared channel. Where the cut rim of
    // one branch crosses a neighbour, continue down to the far wall of
    // that lumen. A square tube end would run straight across the fork.
    const near: { p: T.Vector3; r2: number }[] = [];
    for (const other of links) {
      if (other.nodes === route) continue;
      const first = route.includes(other.nodes[0]);
      const end = route.includes(other.nodes[other.nodes.length - 1]);
      if (!first && !end) continue;
      for (let j = 0; j < other.points.length; j++) {
        if (!((first && j <= 15) || (end && other.points.length - 1 - j <= 15))) continue;
        const r = other.radii[j] * (1 + (size - 1) * other.pressure);
        near.push({ p: other.points[j], r2: (r + 0.036) ** 2 });
      }
    }
    for (let i = 0, k = 0; i <= n; i++) {
      const center = points[i],
        side = sides[i];
      const rad = radii[i] * opening;
      // From the cut edge across the lining and back over the wall.
      for (let j = 0; j <= 30; j++, k++) {
        const outside = j >= 17;
        const angle = (outside ? (30 - j) / 13 : j / 16) * pi;
        const r = rad + (outside ? seam + 0.016 * sin(3.5 * i + angle) : 0);
        const y = r * cos(angle);
        const lip = j === 0 || j === 16 || j === 17 || j === 30;
        const v = lip ? 1.19 : outside ? 0.83 : 0.36 + 0.13 * cos(6 * angle);
        const x0 = center.x + y * side.x,
          y0 = center.y + y * side.y,
          z0 = center.z - r * sin(angle);
        let z = z0;
        if (i < 20 || n - i < 20)
          for (const { p, r2 } of near) {
            const d = r2 - (x0 - p.x) ** 2 - (y0 - p.y) ** 2;
            if (d > 0) z = Math.min(z, p.z - Math.sqrt(d));
          }
        const shade = v * (1 - 0.64 * smooth(0.024, 0.32, z0 - z));
        lining.points.setXYZ(k, x0, y0, z);
        lining.color.setXYZ(k, shade, shade * (lip ? 1.16 : 0.77), shade * 0.87);
      }
    }
    lining.finish();
    mesh.geometry.boundingSphere = null;
  }
  return { len, points, sides, adjust, nodes: route, radii, pressure };
}
export function muscleBed() {
  const s = diorama();
  bundles(s);
  const trunk = v3(-7.24, 0.25, 1.1),
    drain = v3(7.51, -0.16, 1.04);
  const feed = channel(s, [v3(-13, 0.72, 1.12), v3(-10, 0.36, 1.04), trunk], "arteriole", 1, 0.94, 1);
  const vein = channel(s, [drain, v3(9.62, -0.09, 1.12), v3(13, 0.06, 1.03)], "venule", 1.06, 1.23, 0);
  const links = [feed, vein];
  const paths: Channel[][] = [];
  for (const side of [-1, 1]) {
    const a = v3(-5.61, side * 1.96 + 0.071, 1.08),
      b = v3(5.87, side * 1.95 - 0.03, 1.09);
    const start = channel(s, [trunk, v3(-6.27, side * 1.04 + 0.23, 1.04), a], "arteriole", 0.58, 0.46, 0.66);
    const end = channel(s, [b, v3(6.63, side * 1.17 - 0.06, 1.08), drain], "venule", 0.49, 0.75, 0);
    links.push(start, end);
    for (const index of [1, 3]) {
      const y = side * index;
      const points = [a];
      for (let i = 0; i <= 11; i++) {
        const x = -4.36 + i * 0.814;
        points.push(
          v3(
            x,
            y + wave(x) + 0.123 * sin(x * (1.2 + 0.17 * index) + index + 0.85 * side),
            1.09 + 0.19 * sin(x * 1.4 + side * 0.71 + index),
          ),
        );
      }
      points.push(b);
      const middle = channel(s, points, "capillary", 0.31, 0.35, 0);
      links.push(middle);
      paths.push([feed, start, middle, end, vein]);
    }
  }
  const blood = scatter(
    s,
    "erythrocyte",
    disc(20),
    new T.MeshStandardMaterial({ color: 0xd8332e, emissive: 0x34030a, roughness: 0.265, side: T.DoubleSide }),
    165,
  );
  const red = new T.Color(0xffdfc4),
    dark = new T.Color(0xa1a2c6),
    tone = new T.Color();
  const p = v3(),
    vec = v3();
  const ring = s.add(
    "erythrocyte",
    new T.Mesh(
      new T.RingGeometry(0.405, 0.49, 50),
      new T.MeshBasicMaterial({ color: 0xffef9b, side: T.DoubleSide, depthWrite: false }),
    ),
  );
  ring.name = "erythrocyte";
  ring.userData.cellIndex = 2 * 31;
  ring.visible = false;
  // In a single sample the thin broken circle shows where the same
  // marked cell would be if the upstream artery were open.
  const reference = s.add(
    "erythrocyte",
    new T.Mesh(
      new T.RingGeometry(0.46, 0.535, 48),
      new T.MeshBasicMaterial({ color: 0x93ffff, side: T.DoubleSide, depthWrite: false }),
    ),
  );
  reference.userData.openReference = true;
  reference.visible = false;
  const arc = reference.geometry.index!.array;
  reference.geometry.setIndex(Array.from(arc).filter((_, i) => i % 24 < 15));
  // Mark a single real instance in the upper central capillary. Start
  // both cells at its first junction. One unit of distance reaches the
  // next junction, independent of the different upstream diameters.
  const laneOfInterest = paths[2],
    run = laneOfInterest[2].len;
  const approach = laneOfInterest[0].len + laneOfInterest[1].len;
  const laneOffset = (lane: number, j: number) => (j + 0.43 * noise(j + 0.6 * lane) + 0.2 * lane) / 31;
  const original = laneOffset(2, 0) * laneOfInterest.reduce((sum, q) => sum + q.len, 0);
  function update(
    model: Parameters<typeof downstreamOpening>[0],
    travel: number,
    phase: number,
    target: string,
    progress?: number,
    open?: number,
  ) {
    s.focus(target);
    ring.visible = progress !== undefined;
    reference.visible = open !== undefined && progress !== undefined && open > progress + 0.01;
    if (reference.visible) {
      const path = laneOfInterest[2].points,
        v = open! * (path.length - 1);
      const i = Math.min(path.length - 2, Math.floor(v));
      reference.position.copy(path[i]).lerp(path[i + 1], v - i);
      reference.position.z += 0.45;
    }
    const offsetTravel = progress === undefined ? travel * 1.71 : approach + run * progress - original;
    const widening = downstreamOpening(model);
    const beat = smooth(0.025, 0.235, phase) * (1 - smooth(0.245, 0.57, phase));
    // All passages shorten with the contracting tissue and remain attached.
    s.group.scale.set(1 - 0.073 * beat, 1 + 0.046 * beat, 1 + 0.022 * beat);
    for (const tube of links) tube.adjust(widening, links);
    let count = 0;
    for (const [lane, path] of paths.entries()) {
      const total = path.reduce((sum, q) => sum + q.len, 0);
      for (let j = 0; j < 31; j++) {
        let offset = ((laneOffset(lane, j) + offsetTravel / total) % 1) * total;
        let segment = 0;
        while (segment < 4 && offset >= path[segment].len) offset -= path[segment++].len;
        const link = path[segment],
          u = (offset / link.len) * (link.points.length - 1),
          i = Math.min(link.points.length - 2, Math.floor(u));
        p.copy(link.points[i]).lerp(link.points[i + 1], u - i);
        vec.copy(link.sides[i]).lerp(link.sides[i + 1], u - i);
        const root = segment === 0 || segment === 4;
        const shift = root
          ? (lane - 1.5) * 0.358 * (segment === 0 ? widening : 1)
          : segment === 2
            ? 0
            : ((lane % 2) - 0.5) *
              0.315 *
              (segment === 1
                ? 1 - smooth(0.54, 0.99, offset / link.len)
                : smooth(0.01, 0.51, offset / link.len));
        p.addScaledVector(vec, shift);
        const a = Math.atan2(-vec.x, vec.y);
        const twist = 0.42 * sin(p.x * 0.78 + lane) + noise(j + lane) * 0.74;
        const size = 0.251 + 0.028 * noise(j + lane * 0.21);
        blood.put(
          p.x,
          p.y,
          p.z + 0.024 * cos(j),
          size * 1.14,
          size * 0.96,
          size * 0.965,
          a,
          0.65 + twist,
          0.54 * twist,
        );
        const marked = ring.visible && count === ring.userData.cellIndex;
        if (marked) {
          ring.position.copy(p);
          ring.position.z += 0.42;
        }
        blood.mesh.setColorAt(
          count++,
          marked ? tone.setRGB(2.1, 3.1, 1.4) : tone.copy(red).lerp(dark, smooth(-3, 6, p.x)),
        );
      }
    }
    blood.end();
    if (blood.mesh.instanceColor) blood.mesh.instanceColor.needsUpdate = true;
  }
  return { ...s, pose: update };
}
