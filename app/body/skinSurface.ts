import * as T from "three";
import { noise, smooth } from "./tissue";

// FJ2810 contains distinct outer and inward-facing shells. The highest
// vertex belongs to the outer shell. A point of emission must be on the
// same connected surface. Weight by area, not by the number of vertices.
export function exteriorSkin(g: T.BufferGeometry) {
  const idx = g.getIndex()!,
    p = g.getAttribute("position");
  const parent = Int32Array.from({ length: p.count }, (_, i) => i);
  let top = 0;
  for (let i = 1; i < p.count; i++) if (p.getY(i) > p.getY(top)) top = i;
  function root(i: number) {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  }
  for (let i = 0; i < idx.count; i += 3) {
    const a = root(idx.getX(i));
    parent[root(idx.getX(i + 1))] = a;
    parent[root(idx.getX(i + 2))] = a;
  }
  const group = root(top),
    faces: number[] = [],
    areas: number[] = [];
  const tri = new T.Triangle();
  function triangle(i: number, out = tri) {
    return out.setFromAttributeAndIndices(p, idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
  }
  let area = 0;
  for (let i = 0; i < idx.count; i += 3) {
    if (root(idx.getX(i)) !== group) continue;
    const a = triangle(i).getArea();
    if (a < 1e-6) continue;
    area += a;
    areas.push(area);
    faces.push(i);
  }
  const q = new T.Vector3(),
    test = new T.Vector3();
  function nearest(point: T.Vector3) {
    let best = Infinity,
      id = faces[0];
    for (const i of faces) {
      triangle(i).closestPointToPoint(point, test);
      const d = test.distanceToSquared(point);
      if (d >= best) continue;
      best = d;
      id = i;
      q.copy(test);
    }
    return { point: q.clone(), normal: triangle(id).getNormal(new T.Vector3()) };
  }
  function drop(i: number) {
    let lo = 0,
      hi = faces.length - 1;
    const w = area * ((0.3721 + i * 0.618033989) % 1);
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (areas[mid] < w) lo = mid + 1;
      else hi = mid;
    }
    const v = triangle(faces[lo]);
    const u = Math.sqrt(noise(i + 2.612)),
      t = noise(i * 0.517 + 43);
    const point = v.a
      .clone()
      .multiplyScalar(1 - u)
      .addScaledVector(v.b, u * (1 - t))
      .addScaledVector(v.c, u * t);
    const normal = v.getNormal(new T.Vector3());
    return { point, normal, face: faces[lo] };
  }
  // Project each downhill step only on faces adjoining the current one.
  // A global nearest point would let a trickle jump to the opposite knee.
  const fan = new Map<number, number[]>();
  function downhill(start: ReturnType<typeof drop>, steps: number) {
    if (!fan.size) {
      for (const i of faces)
        for (let k = 0; k < 3; k++) {
          const j = idx.getX(i + k);
          if (!fan.has(j)) fan.set(j, []);
          fan.get(j)!.push(i);
        }
    }
    const path = [start];
    const step = new T.Vector3();
    for (let j = 0; j < steps; j++) {
      const cur = path[j];
      const target = step.set(0, -8, 0).projectOnPlane(cur.normal).add(cur.point);
      let err = target.distanceToSquared(cur.point),
        face = cur.face;
      q.copy(cur.point);
      for (let k = 0; k < 3; k++) {
        for (const i of fan.get(idx.getX(cur.face + k))!) {
          triangle(i).closestPointToPoint(target, test);
          const d = test.distanceToSquared(target);
          if (test.y <= cur.point.y && d < err) {
            face = i;
            err = d;
            q.copy(test);
          }
        }
      }
      path.push({ point: q.clone(), normal: triangle(face).getNormal(new T.Vector3()), face });
    }
    return path;
  }
  // Sample a disc in the tangent plane and reproject onto the surface.
  // A runoff trail follows downhill along neighboring triangles.
  function field(center: T.Vector3) {
    const spot = nearest(center);
    const right = new T.Vector3(0, 1, 0).cross(spot.normal);
    if (right.lengthSq() < 0.01) right.set(1, 0, 0).cross(spot.normal);
    right.normalize();
    const up = spot.normal.clone().cross(right);
    const nearby: T.Triangle[] = [];
    for (const i of faces) {
      const t = triangle(i);
      if (
        t.closestPointToPoint(spot.point, test).distanceToSquared(spot.point) < 65 * 65 &&
        t.getNormal(test).dot(spot.normal) > -0.1
      )
        nearby.push(t.clone());
    }
    function project(point: T.Vector3) {
      let best = Infinity,
        hit = nearby[0];
      for (const t of nearby) {
        const d = t.closestPointToPoint(point, test).distanceToSquared(point);
        if (d < best) {
          best = d;
          hit = t;
          q.copy(test);
        }
      }
      return { point: q.clone(), normal: hit.getNormal(new T.Vector3()) };
    }
    return Array.from({ length: 66 }, (_, i) => {
      const a = 2.39996 * i,
        r = Math.sqrt(noise(i + 0.3347)) * 34;
      const point = spot.point
        .clone()
        .addScaledVector(right, r * Math.cos(a))
        .addScaledVector(up, r * Math.sin(a));
      const path = [project(point)];
      for (let j = 1; j <= 9; j++) {
        const last = path[j - 1];
        const tangent = new T.Vector3(0, -2.85, 0).projectOnPlane(last.normal);
        path.push(project(last.point.clone().add(tangent)));
      }
      return path;
    });
  }
  return { area, faces, nearest, drop, downhill, field };
}

type Skin = ReturnType<typeof exteriorSkin>;
export function magnifiedDrops(skin: Skin) {
  const group = new T.Group();
  const bead = new T.MeshPhysicalMaterial({
    color: 0x63d0ec,
    transparent: true,
    opacity: 0.82,
    roughness: 0.13,
    clearcoat: 0.92,
    metalness: 0.06,
    depthWrite: false,
  });
  const lift = new T.MeshBasicMaterial({
    color: 0xbaf7ff,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const water = new T.InstancedMesh(new T.SphereGeometry(1, 18, 10), bead, 66);
  const mist = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), lift, 66 * 5);
  const shine = new T.InstancedMesh(
    new T.SphereGeometry(1, 7, 5),
    new T.MeshBasicMaterial({ color: 0xe4fbff, transparent: true, opacity: 0.83, depthWrite: false }),
    66,
  );
  for (const m of [water, mist, shine]) {
    group.add(m);
    m.frustumCulled = false;
    m.renderOrder = 7;
  }
  const key = new T.DirectionalLight(0xffffff, 2.02);
  key.position.set(-0.25, 0.53, 1);
  group.add(key, new T.HemisphereLight(0xf5fdff, 0x774132, 1.75));
  let spots: ReturnType<Skin["field"]> = [],
    last = new T.Vector3(-900, -900, -900);
  const m = new T.Object3D(),
    normal = new T.Vector3();
  function put(mesh: T.InstancedMesh, r: number, elongation = 1) {
    m.scale.set(r, r * elongation, r);
    m.updateMatrix();
    mesh.setMatrixAt(mesh.count++, m.matrix);
  }
  function update(center: T.Vector3 | undefined, t: number, sweat: number, evaporating: number) {
    group.visible = !!center;
    if (!center) return;
    if (!center.equals(last)) {
      spots = skin.field(center);
      last.copy(center);
    }
    water.count = mist.count = shine.count = 0;
    const total = Math.min(spots.length, Math.round(sweat * 9.4));
    for (let i = 0; i < total; i++) {
      const path = spots[i],
        vapor = (i * 0.754877666 + 0.521) % 1 < evaporating;
      const u = (t + i * 0.696817) % 1;
      const phase = smooth(0.38, 0.97, u),
        p = vapor ? 0 : phase * 9,
        index = Math.min(8, Math.floor(p));
      const r =
        (0.45 + 0.95 * noise(i * 1.21 + 0.427)) *
        smooth(0, 0.372, u) *
        (vapor ? 1 - phase : smooth(1, 0.809, u));
      normal.lerpVectors(path[index].normal, path[index + 1].normal, p - index).normalize();
      m.position
        .lerpVectors(path[index].point, path[index + 1].point, p - index)
        .addScaledVector(normal, 0.42 * r);
      put(water, r, vapor ? 1 : 1 + 0.67 * Math.sin(Math.PI * phase));
      m.position.addScaledVector(normal, 0.847 * r);
      m.position.x -= 0.285 * r;
      m.position.y += 0.299 * r;
      put(shine, r * 0.238);
      if (vapor && u > 0.338)
        for (let j = 0; j < 5; j++) {
          const x = smooth(0.346 + 0.032 * j, 1, u);
          m.position.copy(path[0].point).addScaledVector(normal, 1 + (5.7 + 4 * noise(i * 7 + j)) * x);
          m.position.y += 9.6 * x * x;
          m.position.x += x * 4 * Math.cos(i + j * 1.28 + x * 3.93);
          put(mist, 0.227 * Math.sin(x * Math.PI));
        }
    }
    for (const mesh of [water, shine, mist]) mesh.instanceMatrix.needsUpdate = true;
  }
  return { group, water, mist, update };
}
