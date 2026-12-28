import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { scatter, smallBall, type Section } from "./cells";
import { v3, noise, sin, cos, tissue, smooth } from "./tissue";

// Illustrative cancellous bone around the turnover example. Fuse each
// junction into one surface and retain the gaps for the marrow cells.
// Model units are those of the enlarged packet in boneLayers.
function lattice() {
  const n = 62,
    half = n / 2;
  const paint = new T.MeshBasicMaterial();
  const mc = new MarchingCubes(n, paint, false, false, 142000);
  mc.isolation = 0;
  const { field } = mc;
  field.fill(-15);
  const dx = 66 / half,
    dy = 48 / half,
    dz = 39 / half,
    mid = -28;
  function rod(p: T.Vector3, q: T.Vector3, r: number, thickness: number) {
    const x = q.x - p.x,
      y = q.y - p.y,
      z = (q.z - p.z) / thickness,
      scale = 1 / (x * x + y * y + z * z),
      margin = r + 6;
    const range = (a: number, b: number, unit: number) => {
      const low = Math.min(a, b) - margin,
        high = Math.max(a, b) + margin;
      return [Math.max(0, Math.floor(low / unit + half)), Math.min(n, Math.ceil(high / unit + half))];
    };
    const [x0, x1] = range(p.x, q.x, dx),
      [y0, y1] = range(p.y, q.y, dy),
      [z0, z1] = range((p.z - mid) / thickness, (q.z - mid) / thickness, dz / thickness);
    for (let k = z0; k < z1; k++)
      for (let j = y0; j < y1; j++)
        for (let i = x0; i < x1; i++) {
          const u = (i - half) * dx - p.x,
            v = (j - half) * dy - p.y,
            w = ((k - half) * dz + mid - p.z) / thickness;
          const t = Math.min(1, Math.max(0, (x * u + y * v + z * w) * scale));
          const dist = Math.sqrt((u - x * t) ** 2 + (v - y * t) ** 2 + (w - z * t) ** 2);
          const a = r * (1 - 0.15 * sin(Math.PI * t)) - dist,
            at = (k * n + j) * n + i,
            b = field[at];
          const h = Math.max(0, 3.9 - Math.abs(a - b));
          field[at] = Math.max(a, b) + (h * h) / 15.6;
        }
  }
  let seed = 10.6;
  const rnd = () => noise(seed++);
  const nodes = Array.from({ length: 3 }, (_, k) =>
    Array.from({ length: 5 }, (_, j) =>
      Array.from({ length: 5 }, (_, i) => {
        const x = (i - 2) * 26,
          y = (j - 2) * 22 - 5,
          z = -4 - 26 * k;
        if (!k && j === 2 && Math.abs(i - 2) === 1) return v3(x, -5, -4.5);
        return v3(x + 16 * (rnd() - 0.5), y + 13 * (rnd() - 0.5), z + 13 * (rnd() - 0.5));
      }),
    ),
  );
  for (const [k, plane] of nodes.entries())
    for (const [j, row] of plane.entries())
      for (const [i, p] of row.entries()) {
        // Leave a window for the moving centre. The main strut seats in
        // broad junctions at either end of the open surface.
        const gap = k === 0 && i === 2;
        if (gap && j !== 0 && j !== 4) continue;
        if (i && !(k === 0 && j > 0 && j < 4 && i === 3))
          rod(p, row[i - 1], 3.6 + 2.6 * rnd(), 0.86 + rnd() * 1.6);
        if (j && !gap) rod(p, plane[j - 1][i], 3.6 + 2.4 * rnd(), 0.8 + 1.25 * rnd());
        if (k < 2 && rnd() > 0.22) rod(p, nodes[k + 1][j][i], 3.7 + 1.7 * rnd(), 1);
        if (k > 0 && i && j && rnd() > 0.54) rod(p, plane[j - 1][i - 1], 2.4 + 2 * rnd(), 1.1);
      }
  for (const side of [-1, 1]) {
    const junction = nodes[0][2][side < 0 ? 1 : 3];
    rod(junction, v3(21 * side, -5, -4.7), 7.7, 1.15);
    rod(junction, v3(5 * side, -16, -23), 4.8, 1.13);
    rod(nodes[0][3][side < 0 ? 1 : 3], nodes[1][4][2], 4.5, 1.45);
  }
  for (let k = 0; k < n; k++)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const at = (k * n + j) * n + i;
        const x = (i - half) * dx,
          y = (j - half) * dy,
          z = mid + (k - half) * dz;
        const ripple =
          0.56 * sin(0.48 * x - 0.43 * y + 0.35 * z) +
          0.81 * sin(0.25 * x + 0.54 * y - 0.43 * z) +
          0.33 * cos(0.62 * x - 0.96 * z);
        // Keep the cut face of the central packet clear.
        const front =
          -12 + smooth(12, 24, Math.abs(x)) * (17.7 + 0.7 * cos(0.5 * y) + 1.8 * sin(0.33 * x + 0.3 * y));
        field[at] = Math.min(field[at] + ripple, front - z);
      }
  mc.update();
  const g = new T.BufferGeometry(),
    count = mc.geometry.drawRange.count;
  for (const id of ["position", "normal"]) {
    const a = mc.geometry.getAttribute(id);
    g.setAttribute(id, new T.BufferAttribute(a.array.slice(0, 3 * count), 3));
  }
  g.scale(dx * half, dy * half, dz * half).translate(0, 0, mid);
  g.normalizeNormals();
  mc.geometry.dispose();
  paint.dispose();
  const clear = (x: number, y: number, z: number) =>
    -field[
      ((Math.round((z - mid) / dz) + half) * n + Math.round(y / dy) + half) * n + Math.round(x / dx) + half
    ];
  return { g, clear };
}

export function trabecularBed(d: Section) {
  const { g, clear } = lattice();
  // Mute the rear surface so the fresh layer on the central strut
  // stays visible during the 150-day example.
  const p = g.getAttribute("position"),
    tones = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const level = smooth(-57, 8, p.getZ(i)),
      shade = 0.095 + 0.57 * level;
    tones.setXYZ(i, shade, 0.89 * shade, 0.77 * shade);
  }
  g.setAttribute("color", tones);
  const struts = d.add("struts", new T.Mesh(g, tissue(0xe6c698, "edge", 0.48, 1.9, 0.11)));
  const cell = new T.SphereGeometry(1, 20, 13);
  const points = cell.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const v = v3().fromBufferAttribute(points, i);
    const round = (a: number) => Math.sign(a) * Math.abs(a) ** 0.86;
    const s = 0.99 + 0.06 * sin(v.x * 4 + v.y * 3.7) + 0.048 * cos(v.y * 4.7 - v.z * 4);
    points.setXYZ(i, s * round(v.x), s * round(v.y), s * round(v.z));
  }
  cell.computeVertexNormals();
  const fat = scatter(d, "fat", cell, tissue(0xe4a44f, "vessel", 0.56, 1.4, 0.1), 250);
  const nuclei = scatter(d, "fat", smallBall(), tissue(0x77384c, "vessel", 0.29), 250);
  const sites: T.Vector3[] = [];
  for (let i = 0; i < 3000 && sites.length < 250; i++) {
    const x = noise(i + 0.32) * 112 - 56,
      y = noise(i + 0.73) * 76 - 38,
      z = -11 - 46 * noise(i + 0.07);
    if (Math.abs(x) < 22 && y > -17 && y < 15 && z > -23) continue;
    const r = 2.76 + 1.36 * noise(i + 0.21);
    if (clear(x, y, z) < 0.63 * r || clear(x, y, z) > r * 1.6) continue;
    const v = v3(x, y, z);
    if (sites.some((u) => u.distanceToSquared(v) < 29)) continue;
    sites.push(v);
    const tilt = 3.7 * noise(i + 0.48);
    fat.put(x, y, z, r, 0.93 * r, 1.14 * r, tilt);
    fat.mesh.setColorAt(sites.length - 1, new T.Color().setScalar(0.12 + 0.38 * smooth(-58, 0, z)));
    nuclei.put(x + 0.77 * r * cos(tilt), y + 0.77 * r * sin(tilt), z + 0.63 * r, 0.38, 0.95, 0.46, tilt);
  }
  fat.end();
  nuclei.end();
  return (show: boolean) => {
    for (const piece of [struts, fat.mesh, nuclei.mesh]) piece.visible = show;
  };
}
