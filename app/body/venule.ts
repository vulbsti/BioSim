import * as T from "three";
import { type Section, scatter, disc, smallBall } from "./cells";
import { v3, tissue, noise, sin, cos, pi, sat, smooth, sheet } from "./tissue";
import { exitLymph } from "./nodeSinus";
import type { patrolAt } from "../simulation/patrol";

// Centre of the open post-capillary venule. Its right wall is at
// x=-4.62 near y=0. Red cells stay in the same stream in both histories.
const path = new T.CatmullRomCurve3([
  v3(-3.71, 5.89, 0.573),
  v3(-5.04, 4.32, 0.573),
  v3(-5.58, 2.16, 0.573),
  v3(-5.58, 0, 0.573),
  v3(-5.57, -2.24, 0.573),
  v3(-4.73, -3.96, 0.573),
  v3(-2.56, -4.49, 0.573),
  v3(0.58, -4.28, 0.573),
  v3(4.87, -3.74, 0.573),
  v3(8.14, -3.14, 0.54),
  v3(11.48, -3.44, 0.46),
  v3(15.88, -3.13, 0.42),
]);
const check = new T.CatmullRomCurve3([
  v3(-3.34, 0, 1.04),
  v3(-2.42, 0.82, 1.01),
  v3(-1.72, 0.71, 1.09),
  v3(-1.03, 1.73, 1.05),
  v3(0.33, 1.59, 1.05),
  v3(0.48, 0.76, 1.05),
  v3(1.38, 0.21, 1.01),
  v3(1.82, 1.04, 0.885),
]);
const tangentAt = (u: number) => path.getTangentAt(u);
const wall = (u: number, side: number) => {
  const w = tangentAt(u);
  return path.getPointAt(u).addScaledVector(v3(-w.y, w.x, 0), side);
};
const junction = (() => {
  let a = 0,
    b = 0.5;
  for (let i = 0; i < 22; i++) {
    const u = (a + b) / 2;
    if (path.getPointAt(u).y > 0) a = u;
    else b = u;
  }
  return (a + b) / 2;
})();
type Visit = ReturnType<typeof patrolAt>;
export function patrolSpot(v: Visit) {
  const { t, crossing } = v;
  if (t <= 0.155) {
    const p = wall(smooth(0, 0.155, t) * junction, 0.41 * smooth(0.071, 0.153, t));
    p.z = 0.982;
    return p;
  }
  if (v.where === "blood") {
    const u = 1 - (1 - junction) * (1 - (t - 0.155) / 0.845);
    const p = wall(u, 0.41 * (1 - smooth(0.155, 0.29, t)));
    p.z = 0.982;
    return p;
  }
  if (t < 0.351) {
    const q = wall(junction, 0.41);
    q.z = 0.982;
    q.lerp(check.getPoint(0), crossing);
    q.y += 0.033 * sin(4 * pi * crossing);
    return q;
  }
  if (t <= 0.738) return check.getPoint((t - 0.351) / 0.387);
  const p = exitLymph.getPointAt((t - 0.738) / 0.262);
  p.z += 0.405;
  return p;
}

export function venule(d: Section) {
  const channel = sheet(224, 30);
  for (let i = 0; i <= channel.rows; i++) {
    const u = i / channel.rows;
    for (let j = 0; j <= channel.columns; j++) {
      const k = i * (channel.columns + 1) + j,
        f = (2 * j) / channel.columns - 1;
      const p = wall(u, 0.967 * f);
      channel.points.setXYZ(k, p.x, p.y, p.z + 0.155 * f * f);
    }
  }
  channel.finish();
  d.add("hev", new T.Mesh(channel.g, tissue(0x6f0923, "fluid", 0.29, 5.4, 0.008)));
  const red = scatter(d, "hev", disc(), tissue(0xd82434, "fluid", 0.33, 1.75, 0.0006), 34);
  const paint = tissue(0xcb6666, "vessel", 0.41, 3.8, 0.003);
  const endothelium = scatter(d, "hev", new T.SphereGeometry(1, 18, 12), paint, 90);
  const nuclei = scatter(d, "hev", smallBall(), tissue(0x912a4b, "fluid", 0.37, 1.67, 0.001), 90);
  const rim = new T.SphereGeometry(0.621, 56, 33);
  const material = tissue(0x26d7ad, "vessel", 0.46, 8.52, 0.0049);
  material.emissive.setRGB(0.011, 0.266, 0.172);
  material.side = T.FrontSide;
  material.transparent = true;
  material.opacity = 0.74;
  const cell = d.add("patrol", new T.Mesh(rim, material));
  const core = d.add(
    "patrol",
    new T.Mesh(new T.SphereGeometry(0.437, 32, 19), tissue(0x206572, "vessel", 0.48, 3.6, 0.002)),
  );
  const contact = v3(-4.61, 0, 1);
  const bodies = scatter(d, "patrol", smallBall(), tissue(0x8edcd6, "fluid", 0.39, 2.24, 0.0007), 87);
  const rest = rim.getAttribute("position").array.slice();
  // Offset the paired lining cells while the nucleus comes through.
  const lining: { x: number; y: number; z: number; r: number; w: number; a: number; offset: number }[] = [];
  for (const s of [-1, 1]) {
    for (let i = -8; i <= 27; i++) {
      const u = junction + (i + 0.5) / 32.4;
      if (u < 0 || u > 1) continue;
      const { x, y, z } = wall(u, (0.978 + 0.041 * cos(4.1 * i)) * s),
        n = tangentAt(u);
      const r = 0.519 + 0.048 * noise(i * 14 + s),
        w = 0.309 + 0.054 * noise(i + 33);
      const a = Math.atan2(n.y, n.x);
      const offset =
        s > 0 && i >= -2 && i <= 1 ? -Math.sign(i + 0.5) * (Math.abs(i + 0.5) < 1 ? 0.326 : 0.137) : 0;
      lining.push({ x, y, z: z + 0.19, r, w, a, offset });
    }
  }
  function update(v: Visit) {
    const { t, compression } = v;
    for (let j = 0; j < 34; j++) {
      const f = (t * 2.63 + (j + 0.23 * noise(j * 9.1)) / 34) % 1;
      const p = wall(f, 0.239 * cos(j * 11 + f * 48) - 0.214 * Number(f > 0.09 && f < 0.344));
      const r = (0.249 + 0.11 * noise(j + 49)) * sat(51 * Math.min(f, 1 - f));
      red.put(
        p.x,
        p.y,
        p.z + 0.177,
        r,
        r,
        r,
        0.5 * sin(j * 8),
        1.5 + 0.872 * sin(j + 28 * f),
        0.29 * cos(j + 31 * f),
      );
    }
    red.end();
    for (const p of lining) {
      const y = p.y + p.offset * compression;
      endothelium.put(p.x, y, p.z, p.r - 0.37 * compression * Math.abs(p.offset), p.w, 0.375, p.a);
      nuclei.put(p.x + 0.061, y, p.z + 0.26, p.r * 0.56, p.w * 0.628, 0.142, p.a);
    }
    endothelium.end();
    nuclei.end();
    const c = patrolSpot(v);
    cell.position.copy(c);
    core.position.copy(c);
    const points = rim.getAttribute("position");
    for (let i = 0; i < points.count; i++) {
      const a = rest[3 * i],
        b = rest[3 * i + 1],
        z = rest[3 * i + 2];
      const r =
        1 +
        0.056 * sin(9 * a - 13 * b + 4 * z) * cos(8 * z + 11 * t) +
        0.029 * cos(24 * a + 9 * b - 16 * z + 52 * t);
      const x = a * r * (1 + 0.59 * compression) + 0.042 * sin(b * 9 + 66 * t) * cos(z * 7);
      const d = x + c.x - contact.x,
        neck = Math.exp(-13 * d * d);
      const f = 1 - 0.603 * neck * compression + 0.085 * sin(8 * a + 2 * b + 29 * t);
      points.setXYZ(i, x, b * f * r, z * r * (0.89 + 0.11 * f));
    }
    points.needsUpdate = true;
    rim.computeVertexNormals();
    rim.boundingSphere = null;
    core.scale.set(1 + 0.36 * compression, 1 - 0.48 * compression, 1 - 0.129 * compression);
    core.position.x -= 0.091 + 0.089 * compression;
    core.position.z += 0.057;
    for (let j = 0; j < 70; j++) {
      const u = noise(j * 39 + 442),
        x = (2 * u - 1) * 0.55 * (1 + 0.59 * compression),
        k = j * 2.399963;
      const radius = 0.579 * Math.sqrt(1 - (2 * u - 1) ** 2);
      const pinch = 1 - 0.603 * Math.exp(-13 * (x + c.x - contact.x) ** 2) * compression;
      const r = 0.018 + 0.028 * noise(j + 115);
      bodies.put(c.x + x, c.y + sin(k) * radius * pinch, c.z + cos(k) * radius, r, r * 0.81, r * 0.72, k);
    }
    bodies.end();
    core.material.emissive.setRGB(0.008, 0.071, 0.093).multiplyScalar(1 + v.grip);
  }
  return update;
}
