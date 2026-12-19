import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { detailsFor } from "./explore";
import { right, pelvis, trunk } from "./strideRig";
import { smooth, type Pace } from "./walking";
import { calfPhase } from "./calf";
import { diorama, v3 } from "./tissue";

const names: Record<string, string> = {
  FJ2171: "popliteal",
  FJ2144: "femoral",
  FJ3568: "iliac",
  FJ3566: "iliac",
  FJ3659: "cava",
  FJ3441: "cava",
};

// Copy only the triangles in this path. The atlas has many other veins
// and still owns its source buffers, indices and neutral pose.
function portion(g: T.BufferGeometry, start: number, count: number) {
  const src = g.index!,
    vertices = new Map<number, number>(),
    faces: number[] = [];
  const xyz: number[] = [],
    normals: number[] = [];
  const p = g.getAttribute("position"),
    n = g.getAttribute("normal");
  for (let j = start; j < start + count; j++) {
    const i = src.getX(j);
    if (!vertices.has(i)) {
      vertices.set(i, vertices.size);
      xyz.push(p.getX(i), p.getY(i), p.getZ(i));
      normals.push(n.getX(i), n.getY(i), n.getZ(i));
    }
    faces.push(vertices.get(i)!);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  geo.setIndex(faces);
  return geo;
}
function bind(g: T.BufferGeometry) {
  const p = g.getAttribute("position");
  const joints = new Uint8Array(p.count * 4),
    weights = new Uint8Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const [a, b, u] =
      y > 950
        ? [pelvis, trunk, smooth(950, 1110, y)]
        : y > 708
          ? [right.femur, pelvis, smooth(739, 902, y)]
          : [right.tibia, right.femur, smooth(385, 505, y)];
    joints[4 * i] = a;
    joints[4 * i + 1] = b;
    weights[4 * i + 1] = Math.round(u * 255);
    weights[4 * i] = 255 - weights[4 * i + 1];
  }
  g.setAttribute("skinIndex", new T.Uint8BufferAttribute(joints, 4));
  g.setAttribute("skinWeight", new T.Uint8BufferAttribute(weights, 4, true));
}
// An illustrated channel in the lateral head of right gastrocnemius.
// Its outlet ends inside the atlas popliteal vein. Distances in atlas mm.
function branch(points: number[][], radius: number, steps = 18) {
  const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x, y, z)));
  const sides = 14;
  const geo = new T.TubeGeometry(curve, steps, radius, sides, false);
  const centers = curve.getSpacedPoints(steps);
  const pos = geo.getAttribute("position");
  const local = pos.array.slice();
  function reshape(open: number, standing: boolean) {
    for (let i = 0; i <= steps; i++) {
      const c = centers[i];
      const sinus = smooth(281, 331, c.y) * (1 - smooth(366, 414, c.y));
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j;
        const t = i / steps;
        const scale = 0.66 + 0.34 * smooth(0, 0.64, t);
        const lateral = scale + sinus * (standing ? 1.85 : 1.15);
        const depth = scale * (1 - 0.89 * sinus) + sinus * (standing ? 2.15 : open * 1.08);
        pos.setXYZ(
          k,
          c.x + (local[k * 3] - c.x) * lateral,
          local[k * 3 + 1],
          c.z + (local[k * 3 + 2] - c.z) * depth,
        );
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return { geo, curve, reshape };
}
export function walkingReturn(d: ReturnType<typeof diorama>, parts: BodyMeshes | undefined, rig: T.Skeleton) {
  const root = new T.Group();
  root.visible = false;
  d.group.add(root);
  const time = { value: 0 },
    kick = { value: 0 };
  const wall: T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  function add(name: string, geo: T.BufferGeometry, chamber = false) {
    bind(geo);
    const mat = new T.MeshStandardMaterial({
      color: chamber ? 0xba4d43 : 0x176abd,
      roughness: 0.34,
      side: T.DoubleSide,
    });
    mat.customProgramCacheKey = () => (chamber ? "return-heart" : "return-vein");
    mat.onBeforeCompile = (s) => {
      s.uniforms.advance = time;
      s.uniforms.kick = kick;
      s.vertexShader =
        "varying vec3 fixedSite;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
 fixedSite=position;`,
        );
      s.fragmentShader =
        "uniform float advance;uniform float kick;varying vec3 fixedSite;\n" +
        s.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
 float y=fixedSite.y;
 float band=pow(.5+.5*cos(6.283185*(y/104.-advance)),3.);
 ${
   chamber
     ? `float inlet=1.-smoothstep(16.,38.,length(fixedSite-vec3(-16.,1274.,16.)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.044,.24,.56),inlet);
 totalEmissiveRadiance+=vec3(.18,.59,.86)*inlet*band;`
     : `
 float accent=kick*(1.-smoothstep(390.,624.,y));
 totalEmissiveRadiance+=vec3(.14,.65,1.)*(.19+.76*band+accent*.5);
 diffuseColor.rgb+=accent*vec3(.07,.43,.29);`
 }`,
        );
    };
    const mesh = new T.SkinnedMesh(geo, mat);
    mesh.bindMode = T.DetachedBindMode;
    mesh.bind(rig, new T.Matrix4());
    mesh.boundingSphere = new T.Sphere(v3(0, 807, 0), 1200);
    mesh.frustumCulled = false;
    d.add(name, mesh, root);
    wall.push(mesh);
  }
  const veins = parts?.get("veins")?.geometry,
    heart = parts?.get("heart")?.geometry;
  if (veins)
    for (const p of detailsFor(veins)) {
      if (names[p.id]) add(names[p.id], portion(veins, p.start, p.count));
    }
  if (heart?.index) add("cava", portion(heart, 0, heart.index.count), true);
  const main = branch(
    [
      [-84, 240, -73],
      [-87, 279, -78],
      [-93, 327, -77],
      [-91, 359, -74],
      [-83, 403, -65],
      [-84, 438, -56],
      [-83, 460, -41],
    ],
    2.55,
    66,
  );
  add("sinus", main.geo);
  for (let j = 0; j < 12; j++) {
    const side = j % 2 === 0 ? 1 : -1;
    const end = main.curve.getPointAt(0.2 + j * 0.049);
    const start = end.clone().add(v3(side * (j < 3 ? 10 : 16), -29 - (j % 3) * 7, Math.sin(j * 1.5) * 4));
    const middle = end
      .clone()
      .lerp(start, 0.53)
      .add(v3(3.5 * side, -2, Math.sin(j) * 2.75));
    add("sinus", branch([start.toArray(), middle.toArray(), end.toArray()], 0.72 + (j % 3) * 0.23).geo);
    const twig = start.clone().add(v3(-side * 7, -3, 2));
    add("sinus", branch([twig.toArray(), middle.toArray()], 0.48, 6).geo);
  }
  let last = -1;
  function update(show: boolean, target: string, t: number, pace: Pace, active: boolean) {
    root.visible = show;
    if (!show) return;
    const phase = calfPhase(pace, t, active);
    // Repeated highlights encode direction, not the transit time of a cell.
    time.value = active ? t * 2 : 0;
    kick.value = phase.outflow;
    const opening = active ? phase.open : 2;
    if (last !== opening) {
      main.reshape(phase.open, !active);
      last = opening;
    }
    for (const m of wall) {
      const chosen = target === m.name,
        dim = !!target && !chosen;
      const mat = m.material;
      if (mat.transparent !== dim) mat.needsUpdate = true;
      mat.transparent = dim;
      mat.depthWrite = !dim;
      mat.opacity = dim ? 0.21 : 1;
      mat.emissive.set(chosen ? 0x57eeff : 0x000000);
      mat.emissiveIntensity = chosen ? 0.46 : 0;
    }
  }
  function pick(ray: T.Raycaster) {
    return ray.intersectObjects(wall, false)[0]?.object.name;
  }
  return { pick, update };
}
