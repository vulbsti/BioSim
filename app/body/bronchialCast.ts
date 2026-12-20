import * as T from "three";
import { unzlibSync } from "three/examples/jsm/libs/fflate.module.js";
import { passageEye } from "./insideBend";
import { smooth, v3, tissue } from "./tissue";
import type { Section } from "./cells";
import type { Breath } from "./breathing";
import { refine } from "../pulse/refine";
import { packedSurface } from "./packedSurface";

type Cast = {
  surface: string;
  owners: string;
  distance: string;
  stops: Record<string, number[]>;
  paths: Record<string, number[][]>;
};
let data: Cast | undefined;
let pending: Promise<void> | undefined;
export const castReady = () => !!data;
export const prepareCast = () =>
  (pending ??= import("./bronchialCast.json").then((v) => {
    data = v.default;
  }));
export const bearings = () => data?.paths;
export const splitStops = (id: string) => data?.stops[id.slice(2)];

const frames = new Map<string, ReturnType<typeof follow>>();
function follow(id: string) {
  const stations = data!.paths[id.slice(2)];
  const curve = new T.CatmullRomCurve3(stations.map((row) => v3().fromArray(row)));
  const length = curve.getLength();
  // Transport a horizontal direction along the route. A world-up rule
  // rolls abruptly as the apical and basal branches turn vertically.
  const backAt = (u: number) => {
    const v = u * length;
    return curve
      .getPointAt(Math.max(0, (v - 3) / length))
      .sub(curve.getPointAt(Math.min(1, (v + 5) / length)))
      .normalize();
  };
  const normals = [v3(1, 0, 0).projectOnPlane(backAt(0)).normalize()];
  const count = 144;
  const q = new T.Quaternion();
  for (let i = 1; i <= count; i++) {
    q.setFromUnitVectors(backAt((i - 1) / count), backAt(i / count));
    normals.push(normals[i - 1].clone().applyQuaternion(q));
  }
  return (at: number) => {
    const k = Math.min(Math.floor(at * count), count - 1);
    const eye = curve.getPointAt(at),
      back = backAt(at);
    const right = normals[k]
      .clone()
      .lerp(normals[k + 1], at * count - k)
      .projectOnPlane(back)
      .normalize();
    const up = back.clone().cross(right);
    const pivot = eye.clone().addScaledVector(back, -passageEye.radius);
    const frame = new T.Matrix4().makeBasis(right, up, back).setPosition(pivot).invert();
    const u = curve.getUtoTmapping(at, 0) * (stations.length - 1);
    const j = Math.min(Math.floor(u), stations.length - 2);
    const clearance = T.MathUtils.lerp(stations[j][3], stations[j + 1][3], u - j);
    return { eye, back, frame, clearance };
  };
}
export function onBranch(id: string, at: number) {
  if (!frames.has(id)) frames.set(id, follow(id));
  return frames.get(id)!(at);
}

function bytes(text: string) {
  return unzlibSync(Uint8Array.from(atob(text), (c) => c.charCodeAt(0)));
}

// Each label comes from a named atlas surface. The inside and short
// connections between surfaces are a reconstruction for this view.
export function bronchialCast(s: Section) {
  const cast = data!;
  const raw = packedSurface(cast.surface, 0);
  const labels = Array.from(bytes(cast.owners));
  const mm = bytes(cast.distance);
  const distances = labels.map((_, i) => (mm[i * 2] + 256 * mm[i * 2 + 1]) / 100);
  const geometry = refine(raw, 1, undefined, (i, a, b) => {
    distances[i] = (distances[a] + distances[b]) / 2;
    labels[i] = distances[a] > distances[b] ? labels[a] : labels[b];
  });
  raw.dispose();
  geometry.translate(0, 1350, 0);
  const point = geometry.getAttribute("position");
  const attributes = new T.BufferAttribute(new Float32Array(point.count * 2), 2);
  const colors = new T.BufferAttribute(new Float32Array(point.count * 3), 3);
  const p = v3(),
    n = v3();
  const normal = geometry.getAttribute("normal");
  for (let i = 0; i < point.count; i++) {
    const d = distances[i];
    p.fromBufferAttribute(point, i);
    n.fromBufferAttribute(normal, i);
    const fold = Math.cos(1.21 * d + 0.26 * Math.sin(p.x * 0.54 + p.y * 0.3));
    const ridge = 0.095 * fold * (1 - 0.64 * smooth(48, 122, d));
    p.addScaledVector(n, ridge);
    point.setXYZ(i, p.x, p.y, p.z);
    const tone = 0.86 + ridge + 0.076 * Math.sin(p.x * 1.02 + p.y * 0.56 + p.z * 0.61);
    colors.setXYZ(i, tone, tone * 0.94, tone * 0.89);
    attributes.setXY(i, d, labels[i] + 2440);
  }
  geometry.setAttribute("position", point);
  geometry.setAttribute("color", colors);
  geometry.setAttribute("airPath", attributes);
  geometry.computeVertexNormals();

  const paint = tissue(0xf5a095, "mucosa", 0.265, 2.25, 0.065);
  const flow = { value: new T.Vector4() };
  const base = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "bronchial-cast";
  paint.onBeforeCompile = (shader, renderer) => {
    base.call(paint, shader, renderer);
    shader.uniforms.bronchialFlow = flow;
    shader.vertexShader =
      "attribute vec2 airPath; varying vec2 pathHere; uniform vec4 bronchialFlow;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      pathHere=vec2(airPath.x,1.-step(.45,abs(bronchialFlow.w-airPath.y)));
    `,
      );
    shader.fragmentShader =
      "varying vec2 pathHere; uniform vec4 bronchialFlow;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      #include <roughnessmap_fragment>
      float wave=pathHere.x*.44-17.*bronchialFlow.x+.51*medium;
      float band=pow(.5+.5*cos(wave),13.)*bronchialFlow.z;
      vec3 direction=mix(vec3(.035,.95,1.),vec3(1.,.62,.115),bronchialFlow.y);
      float rim=sin(1.21*pathHere.x+medium);
      bumpHeight+=.33*rim;
      diffuseColor.rgb*=.86+.14*rim;
      diffuseColor.rgb=mix(diffuseColor.rgb,direction,band*.51);
      if(bronchialFlow.w>0.){
        float chosen=smoothstep(.32,.68,pathHere.y);
        diffuseColor.rgb=mix(.35*diffuseColor.rgb,diffuseColor.rgb,chosen);
        diffuseColor.rgb+=vec3(.07,.22,.17)*4.*chosen*(1.-chosen);
      }
    `,
      );
  };

  const wall = s.add("bronchial lumen", new T.Mesh(geometry, paint));
  wall.matrixAutoUpdate = false;
  wall.visible = false;
  const here = v3(),
    at = v3();
  let oldID = "",
    oldAt = -1,
    light = 0;
  return {
    wall,
    pick(ray: T.Raycaster) {
      const hit = ray.intersectObject(wall, false)[0];
      if (!hit?.face) return;
      const { a, b, c } = hit.face;
      wall.worldToLocal(here.copy(hit.point));
      let closest = Infinity,
        id = 0;
      for (const i of [a, b, c]) {
        const d = at.fromBufferAttribute(point, i).distanceToSquared(here);
        if (d < closest) {
          closest = d;
          id = labels[i] + 2440;
        }
      }
      return "FJ" + id;
    },
    update(id: string, u: number, b: Breath, target: string) {
      wall.visible = true;
      flow.value.set(
        b.full,
        b.flow < 0 ? 1 : 0,
        smooth(0, 0.22, Math.abs(b.flow)),
        Number(target.slice(2)) || 0,
      );
      if (id !== oldID || oldAt !== u) {
        const { frame, clearance } = onBranch(id, u);
        wall.matrix.copy(frame);
        wall.matrixWorldNeedsUpdate = true;
        light = 37 * Math.pow(clearance / 6.6, 1.48);
        oldID = id;
        oldAt = u;
      }
      return light;
    },
  };
}
