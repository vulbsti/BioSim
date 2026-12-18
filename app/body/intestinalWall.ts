import * as T from "three";
import { scatter, spot, type Section } from "./cells";
import type { Frame } from "./model";
import type { IntestinalRow, intestinalState } from "./intestine";
import { cos, sin, pi, noise, sat, smooth, sqrt, min, max, tissue, type sheet } from "./tissue";

function projections() {
  // Wider at the root, thin towards the edges. A light rounded tip turns
  // into a darker cleft between neighbours at the foot of each projection.
  const g = new T.LatheGeometry(
    [
      [0.69, -0.24],
      [0.52, 0.22],
      [0.43, 0.7],
      [0.39, 0.89],
      [0.29, 0.968],
      [0, 1],
    ].map(([r, y]) => new T.Vector2(r, y)),
    8,
  );
  const n = g.getAttribute("normal"),
    p = g.getAttribute("position"),
    c = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      tip = smooth(-0.2, 1, y);
    p.setXYZ(i, x + 0.14 * y * y, y, z * (0.79 + 0.075 * sin(8 * x + 2 * y)));
    n.setXYZ(i, n.getX(i), y > 0.99 ? 1 : n.getY(i), n.getZ(i) * 1.27);
    c.setXYZ(i, 0.43 + 0.57 * tip, 0.25 + 0.73 * tip, 0.29 + 0.67 * tip);
  }
  g.setAttribute("color", c);
  g.normalizeNormals();
  return g;
}

// Area and time are illustrative. The number of villi and number of
// crossings in this sample are not measurements of a patch of intestine.
export function intestinalWall(
  scene: Section,
  body: T.Group,
  inner: ReturnType<typeof sheet>,
  contour: IntestinalRow[],
  inside: boolean,
) {
  const across = inside ? 108 : 60,
    along = inside ? 154 : 125;
  const velvet = tissue(0xffb191, "fluid", 0.31, 5.7, 0.009);
  velvet.vertexColors = true;
  const pile = scene.add("villi", new T.InstancedMesh(projections(), velvet, across * along), body);
  pile.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const sugar = scatter(scene, "uptake", new T.TorusGeometry(0.74, 0.22, 5, 6), spot(0xffda52, 0.63), 1024);
  const amino = scatter(scene, "uptake", new T.OctahedronGeometry(1, 0), spot(0xff9274, 0.55), 1024);
  const lipid = scatter(scene, "uptake", new T.SphereGeometry(1, 7, 5), spot(0xffefbc, 0.41), 1024);
  const water = scatter(scene, "uptake", new T.SphereGeometry(1, 7, 5), spot(0x84eafa, 0.42), 1024);
  for (const [shape, set] of Object.entries({ sugar, amino, lipid, water })) {
    set.mesh.userData.form = shape;
    body.add(set.mesh);
  }
  const m = new T.Matrix4(),
    tint = new T.Color();
  const sites = Array.from({ length: pile.count }, (_, i) => {
    const u = (Math.floor(i / across) + 0.04 + 0.92 * noise(i + 671.4)) / along;
    const a = ((i % across) + 0.09 + 0.82 * noise(i + 19.1)) / across;
    const row = Math.floor(u * inner.rows),
      column = Math.floor(a * inner.columns);
    // Match the diagonal of the indexed sheet. A root doesn't slide over
    // the top or float away from a steep fold as its radius changes.
    const x = u * inner.rows - row,
      y = a * inner.columns - column;
    const base = row * (inner.columns + 1) + column;
    return {
      u,
      a,
      row,
      base,
      other: base + (x > y ? inner.columns + 1 : 1),
      corner: base + inner.columns + 2,
      l: 1 - max(x, y),
      q: Math.abs(x - y),
      r: min(x, y),
      height: 1.48 + 1.19 * noise(i + 9.4),
      width: 0.94 + 0.54 * noise(2 * i + 52.3),
      depth: 1.36 + 0.61 * noise(i + 44.3),
      lean: noise(i + 51) * 0.41 - 0.205,
      light: 0.67 + 0.33 * noise(i + 61),
      phase: noise(i + 113.3),
      select: noise(i + 3.27),
      kind: noise(i * 3 + 23),
      sa: 0,
      ca: 0,
    };
  });
  let lastAngle = -1;
  const points = inner.points.array,
    stride = (inner.columns + 1) * 3;
  return (f: Frame, state: ReturnType<typeof intestinalState>, time: number, open: number) => {
    const sugarRate = sqrt(sat(f.absorption / 0.83)),
      aminoRate = sqrt(sat(f.proteinUptake / 0.36)),
      fatRate = sqrt(sat(f.fatUptake / 0.31));
    const signal = state.water ? state.flux : sugarRate + aminoRate + fatRate;
    for (let i = 0; i < sites.length; i++) {
      const site = sites[i];
      if (lastAngle !== open) {
        const a = -open + (pi + 2 * open) * site.a;
        site.sa = sin(a);
        site.ca = cos(a);
      }
      const { l, q, r, ca, sa, height, width, depth } = site;
      const b = 3 * site.base,
        o = 3 * site.other,
        c = 3 * site.corner;
      const x = l * points[b] + q * points[o] + r * points[c];
      const y = l * points[b + 1] + q * points[o + 1] + r * points[c + 1];
      const z = l * points[b + 2] + q * points[o + 2] + r * points[c + 2];
      const slope =
        ca * (points[b + 1 + stride] - points[b + 1]) - sa * (points[b + 2 + stride] - points[b + 2]);
      const tilt =
        site.lean +
        0.33 * max(-1.68, min(1.68, slope)) +
        0.094 * sin(41 * site.u + site.phase * 5 - 3.17 * time);
      m.set(
        width,
        tilt * height,
        0,
        x,
        0,
        -ca * height,
        -sa * depth,
        y,
        0,
        sa * height,
        -ca * depth,
        z,
        0,
        0,
        0,
        1,
      );
      pile.setMatrixAt(i, m);
      const s = contour[site.row];
      const ridge = s.r - 3.15 - (ca * (y - s.y) - sa * (z - s.z));
      const light = site.light * (0.61 + 0.098 * ridge - 0.07 * ca);
      tint.setRGB(light, light * (0.78 + 0.22 * site.phase), light * (0.74 + 0.16 * site.kind));
      if (state.visible && signal && ca < 0.15 && site.select < 0.32 * signal) {
        const tx = x + height * tilt,
          ty = y - ca * height,
          tz = z + sa * height;
        const h = s.y - s.r + 3.27 + s.pool;
        const wet = smooth(-2, 0.45, h - ty) * smooth(5, 0.9, h - ty);
        if (wet > 0) {
          const phase = (site.phase + time * 0.59) % 1,
            meet = smooth(0.06, 0.73, phase),
            enter = smooth(0.71, 1, phase);
          // Material approaches in the meniscus. A short flush at the
          // contact site follows arrival. The next scale shows the two
          // destinations within one villus.
          const kind = site.kind * signal;
          const parcel = state.water
            ? water
            : kind < sugarRate
              ? sugar
              : kind < sugarRate + aminoRate
                ? amino
                : lipid;
          const px = tx - (1 - meet) * (3.2 + 2 * site.phase) + (x - tx) * enter;
          const py = h + 0.22 + (ty - h - 0.22) * meet + (y - ty) * enter;
          const pz = tz + (1 - meet) * (5.6 + 1.5 * site.phase) * sa + (z - tz) * enter;
          const w = wet * 0.49 * smooth(0, 0.22, phase) * (1 - enter);
          parcel.put(
            px,
            py,
            pz,
            w,
            w * (parcel === lipid ? 0.59 : 1),
            w,
            site.phase * 5 + 2 * phase,
            0.4 * cos(phase * 4),
            0.62 + phase * 0.81,
          );
          const pulse = smooth(0.48, 0.76, phase) * smooth(1, 0.8, phase) * wet;
          tint.r += pulse * (state.water ? 0 : 1.5);
          tint.g += pulse * 1.31;
          tint.b += pulse * (state.water ? 3.32 : 0.22);
        }
      }
      pile.setColorAt(i, tint);
    }
    pile.instanceMatrix.needsUpdate = true;
    pile.instanceColor!.needsUpdate = true;
    pile.boundingSphere = null;
    lastAngle = open;
    for (const set of [sugar, amino, lipid, water]) set.end();
  };
}
