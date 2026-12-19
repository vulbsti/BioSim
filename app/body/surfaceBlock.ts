import * as T from "three";
import { contour, section } from "./incision";

// Extract a solid interval along a display surface's X axis. Clip the
// outside to exact shared borders. Only the exposed ends need new faces.
export function surfaceBlock(g: T.BufferGeometry, kind: number, lo: number, hi: number) {
  const index = g.index!,
    p = g.getAttribute("position"),
    n = g.getAttribute("normal"),
    contact = g.getAttribute("contact");
  const vertices: number[] = [],
    normals: number[] = [],
    shadow: number[] = [];
  const at = (i: number) => ({
    p: new T.Vector3().fromBufferAttribute(p, i),
    n: new T.Vector3().fromBufferAttribute(n, i),
    contact: contact.getX(i),
  });
  type V = ReturnType<typeof at>;
  function clip(rows: V[], x: number, lower: boolean) {
    const out: V[] = [];
    for (let j = 0; j < rows.length; j++) {
      const a = rows[j],
        b = rows[(j + 1) % rows.length];
      const first = a.p.x > x === lower;
      if (first) out.push(a);
      if (first === (b.p.x > x === lower)) continue;
      const f = (x - a.p.x) / (b.p.x - a.p.x);
      out.push({
        p: a.p.clone().lerp(b.p, f),
        n: a.n.clone().lerp(b.n, f).normalize(),
        contact: a.contact + (b.contact - a.contact) * f,
      });
    }
    return out;
  }
  function add(v: V) {
    vertices.push(v.p.x, v.p.y, v.p.z);
    normals.push(v.n.x, v.n.y, v.n.z);
    shadow.push(v.contact);
  }
  for (let j = 0; j < index.count; j += 3) {
    const i = index.getX(j),
      k = index.getX(j + 1),
      l = index.getX(j + 2);
    const a = p.getX(i),
      b = p.getX(k),
      c = p.getX(l),
      min = Math.min(a, b, c),
      max = Math.max(a, b, c);
    if (min > hi || max < lo) continue;
    let rows = [at(i), at(k), at(l)];
    if (min < lo) rows = clip(rows, lo, true);
    if (max > hi) rows = clip(rows, hi, false);
    for (let r = 1; r + 1 < rows.length; r++) {
      add(rows[0]);
      add(rows[r]);
      add(rows[r + 1]);
    }
  }
  for (const x of [lo, hi]) {
    if (!Number.isFinite(x)) continue;
    const q = section(contour(g, "x", x));
    const a = q.getAttribute("position");
    for (let j = 0; j < q.index!.count; j++) {
      const k = q.index!.getX(x === hi ? q.index!.count - 1 - j : j);
      vertices.push(x, a.getY(k), a.getX(k));
      normals.push(x === hi ? 1 : -1, 0, 0);
      shadow.push(0.19);
    }
    q.dispose();
  }
  const out = new T.BufferGeometry();
  out.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  out.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  out.setAttribute("contact", new T.Float32BufferAttribute(shadow, 1));
  out.setAttribute("kind", new T.BufferAttribute(new Uint8Array(shadow.length).fill(kind), 1));
  for (const k of ["fat", "lobe"])
    out.setAttribute(k, new T.BufferAttribute(new Float32Array(shadow.length), 1));
  out.computeBoundingSphere();
  return out;
}
