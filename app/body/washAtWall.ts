import * as T from "three";
import { v3, type sheet } from "./tissue";
import { epithelialBase } from "./villusSite";
import type { Ring } from "./inlet";

// Measure clearance on the rendered, rippled sheet. Positive is
// above the surface. This describes the display, never an uptake rate.
// Work in one local frame, projecting along +front at the selected row.
export function washAtWall(tip: T.Mesh, rows: Ring[], surface: ReturnType<typeof sheet>, width: number) {
  const points = surface.points;
  const steps = surface.columns,
    rowWidth = steps + 1;
  const p = v3(),
    uv = v3();
  const pos = tip.geometry.getAttribute("position");
  const heights = new T.BufferAttribute(new Float32Array(pos.count), 1);
  heights.array.fill(1);
  tip.geometry.setAttribute("clearance", heights);
  const projected = new Float32Array(pos.count * 3);
  const a = v3(),
    b = v3(),
    c = v3(),
    d = v3();
  function triangle(a: T.Vector3, b: T.Vector3, c: T.Vector3) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      ex = c.x - a.x,
      ey = c.y - a.y;
    const det = dx * ey - dy * ex;
    if (Math.abs(det) < 1e-9) return;
    const minX = Math.min(a.x, b.x, c.x),
      maxX = Math.max(a.x, b.x, c.x);
    const minY = Math.min(a.y, b.y, c.y),
      maxY = Math.max(a.y, b.y, c.y);
    for (let k = 0; k < projected.length; k += 3) {
      const x = projected[k],
        y = projected[k + 1];
      if (x < minX || x > maxX || y < minY || y > maxY) continue;
      const u = ((x - a.x) * ey - (y - a.y) * ex) / det;
      const v = (dx * (y - a.y) - dy * (x - a.x)) / det;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const h = a.z * (1 - u - v) + b.z * u + c.z * v;
      heights.setX(k / 3, Math.min(heights.getX(k / 3), projected[k + 2] - h));
    }
  }
  let active = false;
  return (id: number | undefined) => {
    if (id === undefined && !active) return;
    active = id !== undefined && tip.visible;
    heights.array.fill(1);
    heights.needsUpdate = true;
    if (!active || id === undefined) return;
    const index = Math.floor(id / width),
      r = rows[index];
    function project(q: T.Vector3, out: T.Vector3) {
      q.sub(r.p);
      return out.set(q.dot(r.side), q.dot(r.along), q.dot(r.front));
    }
    let left = Infinity,
      right = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      project(p.fromBufferAttribute(pos, i).applyMatrix4(tip.matrix), uv).toArray(projected, 3 * i);
      left = Math.min(left, uv.x);
      right = Math.max(right, uv.x);
    }
    // The top half of the stream uses the same triangles as sheet().
    for (let row = Math.max(0, index - 2); row < Math.min(surface.rows, index + 3); row++) {
      for (let col = -steps / 4; col < steps / 4; col++) {
        const start = row * rowWidth + (col < 0 ? steps + col : col);
        project(p.fromBufferAttribute(points, start), a);
        project(p.fromBufferAttribute(points, start + rowWidth), b);
        project(p.fromBufferAttribute(points, start + rowWidth + 1), c);
        project(p.fromBufferAttribute(points, start + 1), d);
        if (Math.max(a.x, b.x, c.x, d.x) < left || Math.min(a.x, b.x, c.x, d.x) > right) continue;
        triangle(a, b, c);
        triangle(c, d, a);
      }
    }
    let low = Infinity,
      high = -Infinity;
    // The skirt is embedded in the fold. Keep its signed distances for
    // interpolation but classify only exposed epithelium.
    for (let i = 0; i < pos.count; i++) {
      if (pos.getZ(i) < epithelialBase) continue;
      const h = heights.getX(i);
      low = Math.min(low, h);
      high = Math.max(high, h);
    }
    return low > 0 ? "above" : high < 0 ? "below" : "edge";
  };
}
