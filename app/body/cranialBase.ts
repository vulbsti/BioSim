import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { closeUp, detailsFor } from "./explore";
import { refine } from "../pulse/refine";
import { contour } from "./incision";
import { spinalCord } from "./touchPath";

// The registered neck connections are also used by the aortic arch.
// Keep the same identity as the receiving cerebral wall for picking.
export const neckInlets = [
  ["RECON-ICA-R", "carotidRight", "FJ1682"],
  ["RECON-ICA-L", "carotidLeft", "FJ1682M"],
  ["RECON-VA-R", "vertebralRight", "FJ1725"],
  ["RECON-VA-L", "vertebralLeft", "FJ1725M"],
] as const;

// Match only the illustrated neck extension. The registered atlas
// ends in a closed cap, so measure across two complete rings above it.
export function neckWall(meshes: BodyMeshes, source: string) {
  const g = meshes.structures.get(source)!.clone();
  const inlet = neckInlets.find((n) => n[0] === source)!;
  const receiving = refine(meshes.structures.get(inlet[2])!, 1);
  receiving.computeBoundingBox();
  const y0 = receiving.boundingBox!.min.y;
  function section(dy: number) {
    const rim = contour(receiving, "y", y0 + dy)[0];
    const point = new T.Box2().setFromPoints(rim).getCenter(new T.Vector2());
    return { point, radius: Math.sqrt(Math.abs(T.ShapeUtils.area(rim)) / Math.PI) };
  }
  const start = section(2.8),
    next = section(6.8);
  receiving.dispose();
  // scripts/vessels/build-reconstructed-vessels.py writes rings of
  // sixteen positions followed by the two cap centres.
  const p = g.attributes.position,
    sides = 16;
  const end = p.count - 2;
  const mid = new T.Vector3(),
    q = new T.Vector3(),
    at = new T.Vector3();
  const lastY = p.getY(end + 1);
  for (let first = 0; first < end; first += sides) {
    mid.set(0, 0, 0);
    for (let j = first; j < first + sides; j++) mid.add(q.fromBufferAttribute(p, j));
    mid.divideScalar(sides);
    const taper = T.MathUtils.smoothstep(mid.y, y0 - 32, y0);
    if (!taper) continue;
    const align = T.MathUtils.smoothstep(mid.y, y0 - 12, y0 + 0.1);
    const seat = T.MathUtils.smoothstep(mid.y, y0 - 6, lastY);
    const y = mid.y + seat * (y0 + 3.6 - lastY);
    const c = start.point.clone().lerp(next.point, (y - y0 - 2.8) / 4);
    at.set(c.x, y, c.y).lerp(mid, 1 - align);
    // Tuck the cap inside the destination, away from the lit surface.
    const r = start.radius * (1 - 0.24 * T.MathUtils.smoothstep(y, y0 + 0.5, y0 + 3.6));
    for (let j = first; j < first + sides; j++) {
      q.fromBufferAttribute(p, j).sub(mid);
      const size = T.MathUtils.lerp(q.length(), r, taper);
      q.y *= 1 - align;
      q.setLength(size).add(at);
      p.setXYZ(j, q.x, q.y, q.z);
    }
    if (first + sides === end) p.setXYZ(end + 1, at.x, at.y, at.z);
  }
  const wall = refine(g, 2);
  g.dispose();
  return wall;
}

export function cranialBase(meshes: BodyMeshes) {
  const group = new T.Group();
  const bone = meshes.get("bones")!.geometry;
  const artery = meshes.get("cerebral")!.material;
  const section = { value: 200 },
    strength = { value: 1 };
  // The bones are landmarks. Keep both openings at the base readable
  // without obscuring the posterior lobes or intercepting a touch.
  const layers: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  function context(g: T.BufferGeometry, name: string, tone: T.Color, amount: number, top: number) {
    const paint = new T.ShaderMaterial({
      uniforms: { section, strength, tone: { value: tone }, amount: { value: amount }, top: { value: top } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec3 P,N,E;
      void main(){
        vec4 point=modelViewMatrix*vec4(position,1.);
        N=normalMatrix*normal;E=-point.xyz;P=position;
        gl_Position=projectionMatrix*point;
      }`,
      fragmentShader: `
      varying vec3 P,N,E;
      uniform float section,strength,top,amount;
      uniform vec3 tone;
      void main(){
        if(P.z>section)discard;
        float fade=smoothstep(1454.,1499.,P.y)*(1.-smoothstep(top-21.,top+14.,P.y));
        float light=max(0.,dot(normalize(N),normalize(vec3(-.54,.64,.72))));
        float rim=pow(1.-clamp(dot(normalize(N),normalize(E)),0.,1.),2.);
        vec3 c=tone*(.43+.55*light+.31*rim);
        gl_FragColor=vec4(c,amount*strength*fade*(.61+.38*rim));
      }`,
    });
    const m = new T.Mesh(g, paint);
    m.name = name;
    m.renderOrder = 0;
    layers.push(m);
    group.add(m);
  }
  const bones = new Set([3176, 3177, 3161, 3164, 3167, 3170, 3172]);
  const base = new Set([3281, 3386, 3394, 3309]);
  for (const part of detailsFor(bone)) {
    const id = Number(part.id.slice(2));
    if (!bones.has(id) && !base.has(id)) continue;
    const skull = base.has(id);
    const g = closeUp(bone, part, false);
    context(g, part.id, new T.Color(0.63, 0.71, 0.74), skull ? 0.235 : 0.486, skull ? 1579 : 1578);
  }
  context(spinalCord(), "cord", new T.Color(0.94, 0.65, 0.42), 0.85, 1559);
  const vessels = neckInlets.flatMap(([source, id]) => {
    const raw = meshes.structures.get(source);
    if (!raw) return [];
    const paint = artery.clone();
    paint.defines.CERVICAL = 1;
    paint.transparent = true;
    paint.depthWrite = false;
    paint.uniforms.brainClip = section;
    paint.uniforms.beat = artery.uniforms.beat;
    paint.uniforms.transfer = artery.uniforms.transfer;
    paint.uniforms.context.value = 0;
    paint.uniforms.tissueCells = artery.uniforms.tissueCells;
    paint.uniforms.neckOpacity = { value: 1 };
    const m = new T.Mesh(neckWall(meshes, source), paint);
    m.name = "surface~" + id;
    m.userData.source = source;
    m.renderOrder = 3;
    group.add(m);
    return [m];
  });
  return {
    group,
    update(clip: number, site: string) {
      group.visible = true;
      section.value = clip;
      strength.value = site ? 0.5 : 1;
      for (const m of vessels) {
        const current = site.split("~")[1] === m.name.split("~")[1];
        m.material.uniforms.neckOpacity.value = !site || current ? 1 : 0.065;
      }
    },
    hit(ray: T.Raycaster, limit = Infinity) {
      if (!group.visible) return;
      return ray
        .intersectObjects(vessels, false)
        .find((h) => h.distance <= limit && h.point.z <= section.value && h.point.y > 1465)?.object.name;
    },
    dispose() {
      for (const m of [...layers, ...vessels]) {
        m.geometry.dispose();
        m.material.dispose();
      }
    },
  };
}
