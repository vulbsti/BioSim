import * as T from "three";
import { sheet, tissue, v3, pi, sin, cos, smooth, bump } from "./tissue";
import type { Section } from "./cells";

type Grid = ReturnType<typeof sheet>;

// Close the side which faces the viewer in the cutaway. The upper
// wall is a reflected continuation of the one-sided nose cast.
export function farPharynx(s: Section, root: T.Group, top: Grid, shift: T.Vector3) {
  const g = sheet(top.rows, top.columns + 20);
  const mesh = s.add("throat", new T.Mesh(g.g, tissue(0xc97468, "mucosa", 0.36, 1.1, 0.14)), root);
  mesh.visible = false;
  const p = v3();
  for (let i = 0; i <= g.rows; i++) {
    const u = i / g.rows,
      base = i * (top.columns + 1);
    for (let j = 0; j <= g.columns; j++) {
      const v = Math.min(top.columns, Math.max(0, j - 10));
      const blend = Math.min(1, j / 10, (g.columns - j) / 10);
      const k = i * (g.columns + 1) + j,
        n = base + v;
      p.fromBufferAttribute(top.points, n).add(shift);
      const lip = sin(pi * blend) * (v ? -1 : 1);
      p.y -= lip * 1.1 * (1 - smooth(0.04, 0.43, u));
      p.z += lip * 1.11 * smooth(0.04, 0.43, u);
      p.x += (shift.x - p.x) * 2 * blend;
      g.points.setXYZ(k, p.x, p.y, p.z);
      g.color.setXYZ(k, top.color.getX(n), top.color.getY(n), top.color.getZ(n));
    }
  }
  g.finish();
  return { g, mesh };
}

// Cut only the tracheal cap of the connected airway cast. Other branches
// can be above this plane too. Reuse each edge intersection in both
// adjacent triangles and join the single opening to the moving windpipe.
export function joinWindpipe(g: T.BufferGeometry, windpipe: Grid) {
  const trim = 1387.65;
  const positions = Array.from(g.getAttribute("position").array);
  const air = Array.from(g.getAttribute("airPath").array);
  const colors = Array.from(g.getAttribute("color").array);
  const index = g.getIndex()!.array;
  const faces: number[] = [];
  const upper = (i: number) => air[2 * i + 1] === 2541 && positions[3 * i + 1] > trim;
  const rim = new Map<number, number>(),
    count = positions.length / 3;
  const cut = (a: number, b: number) => {
    const key = Math.min(a, b) * count + Math.max(a, b);
    const old = rim.get(key);
    if (old !== undefined) return old;
    const slot = positions.length / 3;
    const t = (trim - positions[3 * a + 1]) / (positions[3 * b + 1] - positions[3 * a + 1]);
    const close = (v: number[], n: number, d: number) => T.MathUtils.lerp(v[n * a + d], v[n * b + d], t);
    positions.push(close(positions, 3, 0), trim, close(positions, 3, 2));
    colors.push(close(colors, 3, 0), close(colors, 3, 1), close(colors, 3, 2));
    air.push(close(air, 2, 0), 2541);
    rim.set(key, slot);
    return slot;
  };
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i],
      b = index[i + 1],
      c = index[i + 2];
    if (!upper(a) && !upper(b) && !upper(c)) {
      faces.push(a, b, c);
      continue;
    }
    if (upper(a) && upper(b) && upper(c)) continue;
    const polygon: number[] = [];
    for (let j = 0; j < 3; j++) {
      const u = index[i + j],
        v = index[i + ((j + 1) % 3)];
      if (!upper(u)) polygon.push(u);
      if (upper(u) !== upper(v)) polygon.push(cut(u, v));
    }
    for (let j = 2; j < polygon.length; j++) faces.push(polygon[0], polygon[j - 1], polygon[j]);
  }
  const lip = positions.length / 3;
  const scale = new T.Color(0xe89479),
    base = new T.Color(0xf5a095);
  for (let j = 0; j < windpipe.columns; j++) {
    positions.push(windpipe.points.getX(j), windpipe.points.getY(j), windpipe.points.getZ(j));
    colors.push(
      (windpipe.color.getX(j) * scale.r) / base.r,
      (windpipe.color.getY(j) * scale.g) / base.g,
      (windpipe.color.getZ(j) * scale.b) / base.b,
    );
    air.push(0, 2541);
  }
  // Both sections surround the centre of the windpipe. Walk each rim
  // once, advancing whichever next vertex lies earlier around the tube.
  function ring(ids: number[]) {
    const x = ids.reduce((s, i) => s + positions[3 * i], 0) / ids.length;
    const z = ids.reduce((s, i) => s + positions[3 * i + 2], 0) / ids.length;
    const polar = ids
      .map((i) => ({ i, angle: Math.atan2(positions[3 * i + 2] - z, positions[3 * i] - x) }))
      .sort((a, b) => a.angle - b.angle);
    return [...polar, { i: polar[0].i, angle: polar[0].angle + 2 * pi }];
  }
  const bottom = ring([...rim.values()]),
    top = ring(Array.from({ length: windpipe.columns }, (_, j) => lip + j));
  let l = 0,
    r = 0;
  while (l + 1 < bottom.length || r + 1 < top.length) {
    if (r + 1 === top.length || (l + 1 < bottom.length && bottom[l + 1].angle < top[r + 1].angle)) {
      faces.push(bottom[l].i, bottom[l + 1].i, top[r].i);
      l++;
    } else {
      faces.push(bottom[l].i, top[r + 1].i, top[r].i);
      r++;
    }
  }
  g.setIndex(faces);
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("airPath", new T.Float32BufferAttribute(air, 2));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.deleteAttribute("normal");
  g.computeVertexNormals();
}

// Continue the whole circumference down from the posterior throat.
// Build the two prominences and the vestibular folds in this same
// surface so the edges stay attached on a trip past the epiglottis.
export function vestibule(s: Section, root: T.Group, top: Grid, shift: T.Vector3) {
  const mirror = farPharynx(s, root, top, shift);
  const count = top.columns + mirror.g.columns;
  const upperRing = v3(),
    cuff = v3(),
    next = v3();
  function edge(g: Grid, j: number, p: T.Vector3) {
    const a = Math.min(g.columns - 1, Math.floor(j)),
      n = g.rows * (g.columns + 1) + a;
    return p.fromBufferAttribute(g.points, n).lerp(next.fromBufferAttribute(g.points, n + 1), j - a);
  }
  // Include every vertex on both boundaries. The lower ring begins
  // at the subject's left, the upper ring near the front midline.
  const start = 5 / count + 0.25;
  const at = (u: number) => (u + 1) % 1;
  const samples = new Set(Array.from({ length: count * 2 }, (_, j) => j / (count * 2)));
  for (let j = 0; j < 44; j++) samples.add(at(j / 44 - start));
  const knots = [...samples].sort((a, b) => a - b).filter((v, j, a) => !j || v - a[j - 1] > 0.000001);
  knots.push(1);
  const panels = [0, 1].map((k) => {
    const g = sheet(54, knots.length - 1);
    const mesh = s.add(
      k ? "throat" : "vestibule",
      new T.Mesh(g.g, tissue(0xe38678, "mucosa", 0.316, 1.7, 0.105)),
      root,
    );
    mesh.visible = false;
    return { g, mesh, k };
  });
  let built = false;
  return (inside: boolean, ring: Grid) => {
    mirror.mesh.visible = inside;
    for (const { mesh } of panels) mesh.visible = inside;
    if (!inside || built) return;
    for (const [j, q] of knots.entries()) {
      const a = at(q + start),
        theta = a * 2 * pi,
        w = cos(theta),
        v = sin(theta);
      const as = at(q) * count;
      if (as <= top.columns) edge(top, as, upperRing).add(shift);
      else edge(mirror.g, count - as, upperRing);
      edge(ring, a * ring.columns, cuff);
      const hill = bump((Math.abs(w) - 0.46) / 0.29) * smooth(0.4, 0.8, -v);
      for (const { g, k } of panels) {
        for (let i = 0; i <= g.rows; i++) {
          const t = (k + i / g.rows) / 2;
          const r = t * (upperRing.y - cuff.y);
          const cuffIn = smooth(0, 2.6, r);
          const widen = smooth(0.18, 1, t);
          const bulge = hill * bump((r - 5.05 - 0.46 * w) / 3.5) * cuffIn;
          const fold = bump((r - 1.97) / 1.83) * cuffIn * (1 - 0.57 * v * v);
          const depth = sin(pi * t);
          const width = 6.79 - 2.42 * fold - 0.84 * bulge + 0.36 * sin(4 * theta + r * 0.31);
          const height = 7.12 + 0.28 * cos(theta * 3) - 0.74 * fold;
          const xMid = -0.6 + width * w;
          const zMid = 5.8 + height * v + 2.26 * bulge - 0.55 * fold;
          const x = cuff.x + (xMid - cuff.x) * cuffIn;
          const z = cuff.z + (zMid - cuff.z) * cuffIn;
          const y = cuff.y + r + 0.7 * bulge;
          const id = i * (g.columns + 1) + j;
          g.points.setXYZ(
            id,
            x + (upperRing.x - x) * widen,
            y,
            z + (upperRing.z - z) * widen + 2.71 * smooth(0.42, 0.96, v) * depth,
          );
          const shade =
            0.7 + 0.19 * bulge + 0.08 * fold + 0.037 * depth * sin(r * 0.86 + 3 * v) - 0.28 * widen;
          g.color.setXYZ(id, shade, shade * 0.93, shade * 0.94);
        }
        if (j === g.columns) g.finish();
      }
    }
    built = true;
  };
}
