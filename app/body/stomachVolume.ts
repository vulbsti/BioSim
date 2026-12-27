import * as T from "three";

// Atlas millimetres. Rasterize the closed display mesh once along Z.
// Parity keeps both sides of a folded surface, including a re-entrant
// contour near the outlet. A soft boundary lets the rendering inset the
// material and estimate a wall normal without assuming a sphere.
export const grid = { origin: [-40, 1108, -28], width: 80, height: 68, depth: 68, pitch: 2 };
export function gastricVolume(g: T.BufferGeometry) {
  const { width: w, height: h, depth: d } = grid;
  const map = new T.Data3DTexture(wallGrid(g, grid, 4), w, h, d);
  map.format = T.RedFormat;
  map.minFilter = map.magFilter = T.LinearFilter;
  map.generateMipmaps = false;
  map.needsUpdate = true;
  return map;
}
export function wallGrid(
  g: T.BufferGeometry,
  dimensions: typeof grid,
  passes: number,
  sections?: readonly [number, number],
) {
  const { origin, width: w, height: h, depth: d, pitch } = dimensions;
  const kinds = g.getAttribute("kind");
  if (sections && (!kinds || sections[1] - sections[0] >= 8))
    throw Error("Expected up to eight section labels");
  const slice = w * h;
  const cells = new Uint8Array(slice * d);
  const p = g.getAttribute("position"),
    faces = g.index?.array;
  const x = (i: number) => (p.getX(i) - origin[0]) / pitch - 0.5;
  const y = (i: number) => (p.getY(i) - origin[1]) / pitch - 0.5;
  const z = (i: number) => (p.getZ(i) - origin[2]) / pitch - 0.5;
  const n = faces?.length ?? p.count;
  for (let i = 0; i < n; i += 3) {
    const a = faces ? faces[i] : i,
      b = faces ? faces[i + 1] : i + 1,
      c = faces ? faces[i + 2] : i + 2;
    // Overlapping ends belong to the same passage. Track parity per
    // section so their shared space stays inside both at the join.
    let mask = 255;
    if (sections) {
      const label = kinds.getX(a);
      if (label < sections[0] || label > sections[1]) continue;
      mask = 1 << (label - sections[0]);
    }
    const x0 = x(a),
      x1 = x(b),
      x2 = x(c),
      y0 = y(a),
      y1 = y(b),
      y2 = y(c);
    const ux = x1 - x0,
      uy = y1 - y0,
      vx = x2 - x0,
      vy = y2 - y0;
    const det = ux * vy - uy * vx;
    if (Math.abs(det) < 1e-8) continue;
    const xmin = Math.ceil(Math.min(x0, x1, x2)),
      xmax = Math.floor(Math.max(x0, x1, x2));
    const ymin = Math.ceil(Math.min(y0, y1, y2)),
      ymax = Math.floor(Math.max(y0, y1, y2));
    for (let yp = ymin; yp <= ymax; yp++)
      for (let xp = xmin; xp <= xmax; xp++) {
        // Break exact edge ties consistently for all incident faces.
        const dx = xp + 1.12e-6 - x0,
          dy = yp + 1.73e-6 - y0;
        const u = (dx * vy - dy * vx) / det,
          v = (dy * ux - dx * uy) / det;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const layer = Math.ceil(z(a) * (1 - u - v) + z(b) * u + z(c) * v);
        cells[xp + yp * w + layer * slice] ^= mask;
      }
  }
  for (let i = slice; i < cells.length; i++) cells[i] ^= cells[i - slice];
  if (sections) for (let i = 0; i < cells.length; i++) if (cells[i]) cells[i] = 255;
  // The grid has a margin of at least four cells beyond this atlas.
  // Smooth in index space. Only the middle of the blur is used for the
  // wall, never its tail at the edge of a scan line.
  let a = cells,
    b = new Uint8Array(cells.length);
  for (let step = 0; step < passes; step++)
    for (const s of [1, w, slice]) {
      for (let i = s; i < a.length - s; i++) b[i] = (a[i - s] + 2 * a[i] + a[i + s] + 2) >> 2;
      const t = a;
      a = b;
      b = t;
    }
  return a;
}
