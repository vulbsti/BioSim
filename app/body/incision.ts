import * as T from "three";

// An indexed, closed surface after subdivision. Join the cuts by their
// mesh edges, not by rounding the intersection positions. Several
// disjoint loops are possible as the plane grazes the organ.
export function contour(
  g: T.BufferGeometry,
  axis: "x" | "y" | "z",
  at: number,
  first = 0,
  count = g.index!.count,
) {
  const p = g.getAttribute("position"),
    indices = g.index!.array;
  const n = p.count,
    links = new Map<number, number[]>(),
    nodes = new Map<number, T.Vector2>();
  const side = (i: number) => (axis === "x" ? p.getX(i) : axis === "y" ? p.getY(i) : p.getZ(i)) - at;
  const x = axis === "x" ? (i: number) => p.getZ(i) : (i: number) => p.getX(i);
  const y = axis === "y" ? (i: number) => p.getZ(i) : (i: number) => p.getY(i);
  const hit = (a: number, b: number) => {
    const key = Math.min(a, b) * n + Math.max(a, b);
    if (!nodes.has(key)) {
      const t = side(a) / (side(a) - side(b));
      nodes.set(key, new T.Vector2(x(a) + (x(b) - x(a)) * t, y(a) + (y(b) - y(a)) * t));
      links.set(key, []);
    }
    return key;
  };
  const edge = (a: number, b: number, c: number) => {
    const first = hit(a, b),
      second = hit(a, c);
    links.get(first)!.push(second);
    links.get(second)!.push(first);
  };
  for (let k = first; k < first + count; k += 3) {
    const a = indices[k],
      b = indices[k + 1],
      c = indices[k + 2];
    const A = side(a) > 0,
      B = side(b) > 0,
      C = side(c) > 0;
    if (A === B && B === C) continue;
    if (B === C) edge(a, b, c);
    else if (A === C) edge(b, a, c);
    else edge(c, b, a);
  }
  const loops: T.Vector2[][] = [];
  for (const start of links.keys()) {
    let current = start,
      previous = -1;
    const path: T.Vector2[] = [];
    while (links.has(current)) {
      const point = nodes.get(current)!;
      if (!path.length || point.distanceToSquared(path[path.length - 1]) > 1e-12) path.push(point);
      const [a, b] = links.get(current)!;
      links.delete(current);
      const next = a === previous ? b : a;
      previous = current;
      current = next;
    }
    if (current === start && path.length > 2 && Math.abs(T.ShapeUtils.area(path)) > 1e-6) loops.push(path);
  }
  return loops.sort((a, b) => Math.abs(T.ShapeUtils.area(b)) - Math.abs(T.ShapeUtils.area(a)));
}
export function section(loops: T.Vector2[][]) {
  const surface = new T.ShapeGeometry(loops.map((c) => new T.Shape(c)));
  return surface;
}

// Opening moves across the organ in local X. The cut reveals the
// transverse face at z=0 and the upright face at the moving edge.
export function incision(
  shell: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
  wall: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
  plane: T.Plane,
  span?: readonly [number, number],
) {
  const g = shell.geometry;
  g.computeBoundingBox();
  const x0 = span?.[0] ?? g.boundingBox!.min.x - 0.5,
    x1 = span?.[1] ?? g.boundingBox!.max.x + 0.5;
  const leadingEdge = new T.Plane(new T.Vector3(1, 0, 0), -x0);
  shell.material.clipIntersection = true;
  shell.material.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, -1), 0), leadingEdge];
  wall.material.clippingPlanes = [new T.Plane(new T.Vector3(0, 0, 1), 0)];
  let opened = -1;
  return (u: number) => {
    if (u === opened) return;
    opened = u;
    const at = x0 + u * (x1 - x0);
    leadingEdge.constant = -at;
    plane.constant = at;
    const loops = u > 0 && u < 1 ? contour(g, "x", at) : [];
    wall.visible = loops.length > 0;
    if (wall.visible) {
      wall.geometry.dispose();
      wall.geometry = section(loops)
        .rotateY(-Math.PI / 2)
        .translate(at, 0, 0);
    }
  };
}
