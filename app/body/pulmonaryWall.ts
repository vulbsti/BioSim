import * as T from "three";
import type { VesselGraph } from "../physical/vessel-flow";
import { pulmonaryBranch } from "./pulmonaryBranches";

type Tube = T.Mesh<T.BufferGeometry, T.ShaderMaterial>;

// Each graph segment points toward the root of its own tree. That
// is upstream on an artery and downstream on a vein.
export function connectedWalls(graph: VesselGraph, id: string) {
  const selected = pulmonaryBranch(id);
  if (!selected || selected.group === "trunk") return;
  const parts = new Set(selected.parts),
    path = new Set<string>();
  for (const s of graph.segments) {
    if (!parts.has(s.part)) continue;
    let parent = s.parent;
    while (parent !== null) {
      const p = graph.segments[parent];
      path.add(p.part);
      parent = p.parent;
    }
  }
  return { parts, path };
}

// Mirror LUNG_PATH at hit time. The attached cuffs already move on
// the CPU during a beat. The finer branches move in the vertex shader.
function pickSurface(mesh: Tube) {
  const g = mesh.geometry,
    p = g.getAttribute("position"),
    s = g.getAttribute("station");
  const index = (i: number) => (g.index ? g.index.getX(i) : i);
  const v = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  const ray = new T.Ray(),
    inverse = new T.Matrix4();
  const point = (q: T.Vector3, i: number, breath: number) => {
    q.fromBufferAttribute(p, i);
    const base = 1 - T.MathUtils.smoothstep(q.y, 1200, 1430);
    const fill = breath * T.MathUtils.smoothstep(Math.abs(s.getX(i)), 12, 58);
    const scale = 1 + (0.014 + 0.032 * base) * fill * (1 - T.MathUtils.smoothstep(q.y, 1370, 1450));
    q.x *= scale;
    q.z *= scale;
    q.y -= 16 * fill * base;
    return q;
  };
  // Each merged piece has its own triangle range. Away from the cuffs
  // the two breath extremes bound every pose. Refit the moving cuffs.
  const ranges = g.groups.map(({ start, count }) => {
    let lo = Infinity,
      hi = -1,
      moves = mesh.name === "trunk";
    for (let i = start; i < start + count; i++) {
      const j = index(i);
      lo = Math.min(j, lo);
      hi = Math.max(j, hi);
      if (!mesh.name.endsWith("A") && Math.abs(s.getX(j)) < 21) moves = true;
    }
    const box = new T.Box3();
    function fit() {
      box.makeEmpty();
      for (let i = lo; i <= hi; i++) {
        box.expandByPoint(point(v, i, 0));
        box.expandByPoint(point(v, i, 1));
      }
    }
    fit();
    return { start, end: start + count, box, refit: moves ? fit : undefined };
  });
  return (caster: T.Raycaster) => {
    ray.copy(caster.ray).applyMatrix4(inverse.copy(mesh.matrixWorld).invert());
    const breath = mesh.material.uniforms.inflate.value;
    let distance = Infinity,
      group = -1;
    for (const [j, piece] of ranges.entries()) {
      piece.refit?.();
      if (!ray.intersectsBox(piece.box)) continue;
      for (let i = piece.start; i < piece.end; i += 3) {
        point(a, index(i), breath);
        point(b, index(i + 1), breath);
        point(c, index(i + 2), breath);
        if (!ray.intersectTriangle(a, b, c, true, v)) continue;
        const d = caster.ray.origin.distanceTo(v.applyMatrix4(mesh.matrixWorld));
        if (d < distance && d >= caster.near && d <= caster.far) {
          group = j;
          distance = d;
        }
      }
    }
    if (group >= 0) return { group, distance };
  };
}

export function inspectWall(mesh: Tube) {
  const g = mesh.geometry,
    ids = g.userData.atlasPieces as string[];
  const intersect = pickSurface(mesh);
  const hidden = new T.MeshBasicMaterial({ visible: false });
  function accent(strength: number) {
    const m = mesh.material.clone();
    m.uniforms = { ...mesh.material.uniforms, alpha: { value: 1 }, accent: { value: strength } };
    m.depthWrite = true;
    m.transparent = false;
    return m;
  }
  const part = accent(2.8),
    connection = accent(0.34);
  const layers: T.Material[] = ids.map(() => hidden);
  const trace = new T.Mesh(g, layers);
  trace.visible = false;
  trace.userData.trace = mesh.name;

  return {
    trace,
    select(chosen: ReturnType<typeof connectedWalls>, muted = false) {
      for (const material of [part, connection]) {
        material.transparent = muted;
        material.depthWrite = !muted;
        material.uniforms.alpha.value = muted ? 0.38 : 1;
      }
      trace.visible = false;
      if (!chosen) return;
      for (const [i, id] of ids.entries()) {
        layers[i] = chosen.parts.has(id) ? part : chosen.path.has(id) ? connection : hidden;
        if (layers[i] !== hidden) trace.visible = true;
      }
    },
    hit(ray: T.Raycaster) {
      const hit = intersect(ray);
      if (hit) return { distance: hit.distance, id: pulmonaryBranch(ids[hit.group])?.id ?? mesh.name };
    },
    dispose() {
      part.dispose();
      connection.dispose();
      hidden.dispose();
    },
  };
}
