import * as T from "three";
import { refine } from "../pulse/refine";
import { cos, sin, smooth, v3, tissue, type diorama } from "./tissue";

type Inlet = { center: T.Vector3; dir: T.Vector3; out: T.Vector3 };
export const mouthRadius = 9.7,
  coatRadius = 13.6;
const collar = 8.9;

// Retain the atlas curvature away from the cardia. Its upper mouth was
// capped for the exterior view. Flare it back into a common ring with
// the esophagus and cut a second, folded surface inside the same skin.
function receiver(g: T.BufferGeometry, { center, dir, out }: Inlet, passes: number) {
  const outer = refine(g, passes);
  const shell = outer.attributes.position,
    normals = outer.attributes.normal;
  const inner = outer.clone(),
    wall = inner.attributes.position;
  const slice = new Float32Array(shell.count),
    ring = new Float32Array(shell.count);
  const outside = new T.Float32BufferAttribute(new Float32Array(3 * shell.count), 3);
  const inside = outside.clone();
  const p = v3(),
    n = v3(),
    d = v3(),
    unit = v3(),
    base = v3(),
    lining = v3(),
    rim = v3();
  for (let i = 0; i < shell.count; i++) {
    p.fromBufferAttribute(shell, i);
    n.fromBufferAttribute(normals, i);
    d.copy(p).sub(center);
    const along = d.dot(dir),
      r = d.length();
    ring[i] = r - collar;
    unit.copy(d).addScaledVector(dir, -along).normalize();
    const a = unit.dot(out);
    const t = Math.max(0, r - collar);
    const bend = smooth(0, 19, t);
    const { x, y, z } = p;
    // The folds turn with the long axis. Suppress them at the inlet
    // and the lowest part, where a small swallowed sip collects.
    const drift = 0.056 * y - 0.11 * z;
    const phase = 0.61 * x + 0.25 * z + 1.38 * sin(drift) + 0.64 * sin(0.17 * x + 0.16 * y + 0.23 * z);
    const ridge = (0.5 + 0.5 * cos(phase)) ** 2;
    const twigs = (0.5 + 0.5 * cos(1.86 * phase + 2.4 * sin(0.22 * y + 0.12 * z))) ** 4;
    const relief =
      (1.95 * ridge + 0.92 * twigs + 0.4 * sin(0.47 * x - 0.19 * y) ** 2) * smooth(1122, 1141, y);
    base.copy(p);
    lining.copy(p).addScaledVector(n, -(2.27 + relief));
    if (bend < 1) {
      rim
        .copy(center)
        .addScaledVector(dir, 0.52 * t)
        .addScaledVector(unit, coatRadius + 0.17 * t);
      base.lerp(rim, 1 - bend);
      rim.addScaledVector(unit, mouthRadius - coatRadius);
      lining.lerp(rim, 1 - bend);
    }
    shell.setXYZ(i, base.x, base.y, base.z);
    wall.setXYZ(i, lining.x, lining.y, lining.z);
    const shade = 0.68 + 0.12 * ridge + 0.09 * twigs + 0.026 * relief;
    inside.setXYZ(i, shade, shade * (0.87 + 0.13 * ridge), shade * (0.85 + 0.15 * ridge));
    const pattern = 0.93 + 0.07 * sin(0.09 * x + 0.7 * sin(0.24 * y) + 0.13 * z) ** 2;
    outside.setXYZ(i, pattern, pattern, pattern);
    // Turn from the circular cut to the plane of the gastric pocket.
    const plane = 16 + Math.min(58, 0.66 * (1208 - y)) - 0.05 * (x - 24);
    slice[i] = a * (1 - bend) + bend * Math.min(0.998, (z - plane) / 49);
  }
  outer.setAttribute("color", outside);
  inner.setAttribute("color", inside);
  const index = outer.index!.array;
  const faces: number[] = [];
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i],
      b = index[i + 1],
      c = index[i + 2];
    if (Math.max(ring[a], ring[b], ring[c]) >= 0) faces.push(a, b, c);
  }
  outer.setIndex(faces);
  inner.setIndex(outer.index);
  inner.computeVertexNormals();
  outer.computeVertexNormals();
  return { outer, inner, slice };
}

type Scene = ReturnType<typeof diorama>;
export function swallowBasin(
  scene: Pick<Scene, "add">,
  root: T.Group,
  g: T.BufferGeometry,
  entry: Inlet,
  passes = 2,
) {
  const { outer, inner, slice } = receiver(g, entry, passes);
  const a = outer.attributes,
    b = inner.attributes;
  const indices = outer.index!.array;
  const edgePaint = tissue(0xffffff, "edge", 0.43, 1, 0.1);
  const bands = [0xda8a6a, 0xb24038, 0x80212b, 0xdb8071, 0xeaa674, 0xffc394, 0xdc6358].map(
    (v) => new T.Color(v),
  );
  const windowed = (surface: T.BufferGeometry) => {
    // Reserve room for crossings. Full triangles reuse the
    // original attributes and the same new index on both surfaces.
    const geo = new T.BufferGeometry();
    const n = surface.attributes.position.count;
    const p = surface.attributes;
    for (const key of ["position", "normal", "color"]) {
      const buffer = new Float32Array(3 * (n + indices.length / 3));
      buffer.set(p[key].array);
      geo.setAttribute(key, new T.BufferAttribute(buffer, 3));
    }
    surface.computeBoundingSphere();
    geo.boundingSphere = surface.boundingSphere;
    return geo;
  };
  const serosa = scene.add(
    "stomach",
    new T.Mesh(windowed(outer), tissue(0xa83c3a, "muscle", 0.37, 1.28, 0.11)),
    root,
  );
  const lining = scene.add(
    "folds",
    new T.Mesh(windowed(inner), tissue(0xe9755e, "mucosa", 0.36, 1.65, 0.1)),
    root,
  );
  const border = scene.add("stomach", new T.Mesh(new T.BufferGeometry(), edgePaint), root);
  const n = a.position.count;
  const order = new T.BufferAttribute(new Uint32Array(indices.length * 2), 1);
  serosa.geometry.setIndex(order);
  lining.geometry.setIndex(order);
  const temp = v3(),
    end = v3(),
    left = v3(),
    right = v3();
  let last = -1;
  function move(opening: number) {
    if (opening === last) return;
    last = opening;
    const cut = cos(opening * 1.58);
    let size = 0,
      extra = n;
    const points: number[] = [],
      colors: number[] = [],
      faces: number[] = [];
    const outerP = serosa.geometry.attributes,
      innerP = lining.geometry.attributes;
    function crossing(x: number, y: number) {
      const mix = (cut - slice[x]) / (slice[y] - slice[x]);
      for (const key of ["position", "normal", "color"]) {
        temp.fromBufferAttribute(a[key], x).lerp(end.fromBufferAttribute(a[key], y), mix);
        outerP[key].setXYZ(extra, temp.x, temp.y, temp.z);
        temp.fromBufferAttribute(b[key], x).lerp(end.fromBufferAttribute(b[key], y), mix);
        innerP[key].setXYZ(extra, temp.x, temp.y, temp.z);
      }
      return extra++;
    }
    function triangle(x: number, y: number, z: number) {
      // Use the same triangle for both sides of the shell.
      order.array[size++] = x;
      order.array[size++] = y;
      order.array[size++] = z;
    }
    function rim(x: number, y: number) {
      let k = points.length / 3;
      for (let i = 0; i < bands.length; i++, k += 2) {
        const c = bands[i],
          t = i / (bands.length - 1);
        for (const side of [x, y]) {
          left
            .fromBufferAttribute(outerP.position, side)
            .lerp(right.fromBufferAttribute(innerP.position, side), t);
          points.push(left.x, left.y, left.z);
          colors.push(c.r, c.g, c.b);
        }
        if (i) faces.push(k - 2, k - 1, k, k, k - 1, k + 1);
      }
    }
    // x is the lone vertex on the opposite side of this cut.
    function chop(x: number, y: number, z: number) {
      const l = crossing(x, y),
        r = crossing(x, z);
      if (slice[x] <= cut) triangle(x, l, r);
      else {
        triangle(l, y, z);
        triangle(l, z, r);
      }
      rim(l, r);
    }
    for (let i = 0; i < indices.length; i += 3) {
      const x = indices[i],
        y = indices[i + 1],
        z = indices[i + 2];
      const f = slice[x] <= cut,
        h = slice[y] <= cut,
        j = slice[z] <= cut;
      if (f === h && h === j) {
        if (f) triangle(x, y, z);
      } else if (h === j) chop(x, y, z);
      else if (j === f) chop(y, z, x);
      else chop(z, x, y);
    }
    order.addUpdateRange(0, size);
    order.needsUpdate = true;
    for (const mesh of [serosa, lining]) {
      mesh.geometry.setDrawRange(0, size);
      for (const attr of Object.values(mesh.geometry.attributes)) {
        if (attr instanceof T.BufferAttribute && extra > n) attr.addUpdateRange(3 * n, 3 * (extra - n));
        attr.needsUpdate = true;
      }
    }
    border.visible = points.length > 0;
    border.geometry.dispose();
    border.geometry = new T.BufferGeometry().setIndex(faces);
    border.geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    border.geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    border.geometry.computeVertexNormals();
  }
  // Keep only triangles that can touch this small pool. The fill
  // surface meets the folds, and remains behind the outer coat.
  const floor: number[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    const x = indices[i],
      y = indices[i + 1],
      z = indices[i + 2];
    if (Math.min(b.position.getY(x), b.position.getY(y), b.position.getY(z)) < 1131.1) floor.push(x, y, z);
  }
  const bowl = new T.BufferGeometry().setAttribute("position", b.position).setIndex(floor);
  return {
    move,
    bowl,
    cavity: inner,
    dispose() {
      bowl.dispose();
      inner.dispose();
      outer.dispose();
    },
  };
}
