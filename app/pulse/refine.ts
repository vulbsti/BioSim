import * as T from "three";
// Join the source's split normals before smoothing. Loop subdivision preserves
// the shape of the cavity while giving the deformation a continuous surface.
export function refine(
  source: T.BufferGeometry,
  levels = 2,
  displacementMetres?: Float32Array,
  // The caller can carry a label or field over each new welded edge.
  midpoint?: (index: number, a: number, b: number) => void,
) {
  const attr = source.getAttribute("position"),
    ids = new Map<string, number>(),
    remap: number[] = [];
  let points: T.Vector3[] = [],
    faces: number[] = [];
  for (let i = 0; i < attr.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(attr, i),
      key = v.toArray().join(",");
    if (!ids.has(key)) {
      ids.set(key, points.length);
      if (displacementMetres) {
        const d = i * 3;
        v.x += 1000 * displacementMetres[d];
        v.y += 1000 * displacementMetres[d + 1];
        v.z += 1000 * displacementMetres[d + 2];
      }
      points.push(v);
    }
    remap.push(ids.get(key)!);
  }
  for (const i of source.index!.array) faces.push(remap[i]);
  while (levels--) {
    const out = points.map((p) => p.clone()),
      neighbors = points.map(() => new Set<number>()),
      edges = new Map<number, number>(),
      incidence: number[] = [],
      fixed = new Set<number>(),
      next: number[] = [];
    function edge(a: number, b: number, c: number) {
      const k = Math.min(a, b) * points.length + Math.max(a, b),
        e = edges.get(k);
      if (e !== undefined) {
        incidence[e - points.length]++;
        out[e].addScaledVector(points[c], 0.125);
        return e;
      }
      neighbors[a].add(b);
      neighbors[b].add(a);
      const i = out.length;
      edges.set(k, i);
      midpoint?.(i, a, b);
      incidence.push(1);
      out.push(points[a].clone().add(points[b]).multiplyScalar(0.375).addScaledVector(points[c], 0.125));
      return i;
    }
    for (let i = 0; i < faces.length; i += 3) {
      const a = faces[i],
        b = faces[i + 1],
        c = faces[i + 2],
        ab = edge(a, b, c),
        bc = edge(b, c, a),
        ca = edge(c, a, b);
      next.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
    }
    // Loop's 3/8 + 3/8 + 1/8 + 1/8 stencil assumes two incident faces.
    // At an open seam or a junction keep the original boundary and bisect
    // its edge. Otherwise the weights no longer sum to 1 and the result
    // depends on the model's displacement from the world origin.
    for (const [key, i] of edges) {
      if (incidence[i - points.length] === 2) continue;
      const a = Math.floor(key / points.length),
        b = key % points.length;
      fixed.add(a);
      fixed.add(b);
      out[i].lerpVectors(points[a], points[b], 0.5);
    }
    for (let i = 0; i < points.length; i++) {
      const n = neighbors[i].size;
      if (fixed.has(i) || !n) continue;
      const w = n === 3 ? 3 / 16 : 3 / (8 * n);
      out[i].multiplyScalar(1 - n * w);
      for (const j of neighbors[i]) out[i].addScaledVector(points[j], w);
    }
    points = out;
    faces = next;
  }
  const g = new T.BufferGeometry().setFromPoints(points).setIndex(faces);
  g.computeVertexNormals();
  return g;
}
