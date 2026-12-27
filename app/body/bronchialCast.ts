import * as T from "three";
import { unzlibSync } from "three/examples/jsm/libs/fflate.module.js";
import { bronchialCurrent } from "./bronchialCurrent";
import { passageEye } from "./insideBend";
import { alongAirway } from "./insideBreath";
import { joinWindpipe } from "./airwayFork";
import type { sheet } from "./tissue";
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

// Every route leaves the same camera at the last position in the windpipe.
const fork = alongAirway(1);
const initialBack = fork.eye.clone().sub(fork.aim).normalize();
const frames = new Map<string, ReturnType<typeof follow>>();
// Camera targets in the same atlas coordinates as the cast. The last
// station of a route can face a wall where the lumen bends. Aim into
// an open continuation without moving the camera out of the selected
// tree. The targets sit on rays through the far opening, chosen by
// comparing nearby sightlines at 95% and 100% travel. They only
// direct the view. Straight passages need no turn.
const onward: Record<string, number[]> = {
  FJ2454: [-44.69, 1412, -1.99],
  FJ2453: [-86.16, 1370.39, -8.7],
  FJ2458: [-67.38, 1380.2, -50.46],
  FJ2442: [95.52, 1266.03, -7.25],
  FJ2535: [105.14, 1267.45, 12.02],
  FJ2451: [-55.99, 1286.6, 40.51],
  FJ2456: [-14.14, 1296.08, -5.89],
  FJ2452: [-84.69, 1282.3, -30.38],
  FJ2455: [-79.22, 1258.09, -35.09],
  FJ2444: [54.67, 1399.68, -8.33],
  FJ2447: [73.71, 1396.6, -40.89],
  FJ2443: [58.86, 1340.63, 37.22],
  FJ2476: [105.27, 1306.71, 21.29],
  FJ2441: [86.3, 1307.13, 9.11],
  FJ2448: [45.08, 1362.44, -63.28],
  FJ2445: [102.85, 1245.08, -31.54],
};
function follow(id: string) {
  const stations = data!.paths[id.slice(2)];
  const path = stations.map((row) => v3().fromArray(row));
  path[0].copy(fork.eye);
  const curve = new T.CatmullRomCurve3(path);
  const length = curve.getLength();
  const ahead = onward[id] ? v3().fromArray(onward[id]) : null;
  // Transport a horizontal direction along the route. A world-up rule
  // rolls abruptly as the apical and basal branches turn vertically.
  const backAt = (u: number) => {
    const v = u * length;
    const back = curve
      .getPointAt(Math.max(0, (v - 3) / length))
      .sub(curve.getPointAt(Math.min(1, (v + 5) / length)))
      .normalize()
      .lerp(initialBack, 1 - smooth(0, 7, v))
      .normalize();
    if (ahead && length - v < 18) {
      const toward = curve.getPointAt(u).sub(ahead).normalize();
      back.lerp(toward, 1 - smooth(5, 18, length - v)).normalize();
    }
    return back;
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
export function bronchialCast(s: Section, root: T.Group, windpipe: ReturnType<typeof sheet>) {
  const current = bronchialCurrent(s, root);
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
  joinWindpipe(geometry, windpipe);
  const surface = geometry.getAttribute("position"),
    ownership = geometry.getAttribute("airPath");

  // The IDs are discrete at atlas boundaries. Feather the displayed
  // selection along connected triangles only. Picking retains the raw IDs.
  const chosen = new T.BufferAttribute(new Float32Array(surface.count), 1);
  geometry.setAttribute("airSelection", chosen);
  const sum = new Float32Array(surface.count),
    degree = new Uint16Array(surface.count);
  const faces = geometry.getIndex()!.array;
  for (const i of faces) degree[i]++;
  let lastTarget = 0;
  function soften(id: number) {
    if (id === lastTarget) return;
    lastTarget = id;
    if (!id) return;
    const weight = chosen.array;
    for (let i = 0; i < surface.count; i++) weight[i] = ownership.getY(i) === id ? 1 : 0;
    for (let step = 0; step < 5; step++) {
      sum.fill(0);
      for (let i = 0; i < faces.length; i += 3) {
        const a = faces[i],
          b = faces[i + 1],
          c = faces[i + 2];
        sum[a] += weight[b] + weight[c];
        sum[b] += weight[c] + weight[a];
        sum[c] += weight[a] + weight[b];
      }
      for (let i = 0; i < surface.count; i++)
        if (degree[i]) weight[i] = 0.25 * weight[i] + (0.375 * sum[i]) / degree[i];
    }
    chosen.needsUpdate = true;
  }
  // Paint the route on the existing mucosa. The stored center line includes
  // the local clearance to the wall. Weight nearby surface vertices in
  // radii so a narrow segment remains legible next to a wider side opening.
  const corridor = new T.BufferAttribute(new Float32Array(surface.count), 1);
  geometry.setAttribute("corridor", corridor);
  let active = "";
  function trace(path: string) {
    if (active === path) return;
    active = path;
    const stations = cast.paths[path.slice(2)],
      owner = Number(path.slice(2));
    if (!stations) {
      corridor.array.fill(0);
      corridor.needsUpdate = true;
      return;
    }
    for (let i = 0; i < surface.count; i++) {
      const x = surface.getX(i),
        y = surface.getY(i),
        z = surface.getZ(i);
      if (ownership.getY(i) === owner) {
        corridor.setX(i, 1);
        continue;
      }
      let near = 6;
      for (const q of stations) {
        const dx = x - q[0],
          dy = y - q[1],
          dz = z - q[2];
        near = Math.min(near, (dx * dx + dy * dy + dz * dz) / (q[3] * q[3]));
      }
      corridor.setX(i, 1 - smooth(1.26, 4.33, near));
    }
    corridor.needsUpdate = true;
  }
  const tracing = { value: 0 };
  const paint = tissue(0xf49d96, "mucosa", 0.235, 3.55, 0.047);
  const flow = { value: new T.Vector4() };
  const base = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "bronchial-cast";
  paint.onBeforeCompile = (shader, renderer) => {
    base.call(paint, shader, renderer);
    shader.uniforms.bronchialFlow = flow;
    shader.uniforms.tracing = tracing;
    shader.vertexShader =
      "attribute vec2 airPath; attribute float airSelection; attribute float corridor; varying vec3 pathHere;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      pathHere=vec3(airPath.x,airSelection,corridor);
    `,
      );
    shader.fragmentShader =
      "varying vec3 pathHere; uniform vec4 bronchialFlow; uniform float tracing;\n" +
      shader.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
      #include <roughnessmap_fragment>
      // Carry the relief along the wall's travel field, including at a turn.
// Short samples keep it local at the ridge between two passages.
vec3 dx=dFdx(posLocal),dy=dFdy(posLocal);
vec3 across=dx*dFdy(pathHere.x)-dy*dFdx(pathHere.x);
vec3 axis=cross(across,cross(dx,dy));
axis/=max(1.e-13,length(axis));
vec3 site=posLocal*1.22+.14*medium;
float relief=.33*tissueField(site)+.23*(tissueField(site+.48*axis)+tissueField(site-.48*axis))
+.105*(tissueField(site+.86*axis)+tissueField(site-.86*axis));
float groove=1.-smoothstep(.04,.28,abs(relief-.67));
float crease=smoothstep(.12,.68,relief);
float rim=sin(1.21*pathHere.x+medium);
float moisture=smoothstep(.38,.7,.34*marbling+.48*pores+.18*speck);
float wetLine=pow(max(0.,1.-abs(relief-.545)*7.2),4.)*moisture;
roughnessFactor=clamp(roughnessFactor+.07*crease-.14*moisture,.1,.39);
bumpHeight+=.22*rim+.86*groove+.29*wetLine;
diffuseColor.rgb*=(.89+.085*rim-.14*groove+.17*crease);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.043,.038),.32*vein);
diffuseColor.rgb+=wetLine*vec3(.21,.135,.095);
float wave=pathHere.x*.44+80.*.147-22.*bronchialFlow.x+.34*medium+.51*relief;
float band=pow(.5+.5*cos(wave),14.)*bronchialFlow.z*smoothstep(0.,5.,pathHere.x)*(.68+.28*groove+.16*medium);
vec3 direction=mix(vec3(.046,.90,1.),vec3(1.,.605,.1),bronchialFlow.y);
float route=smoothstep(.1,.92,pathHere.z);
          diffuseColor.rgb=mix(diffuseColor.rgb,direction,band*mix(.51,.13+.087*route,tracing));
          if(tracing>.5 && bronchialFlow.w==0.){
            // The selected ring stays visible at the turn of the breath.
            float edge=4.*route*(1.-route);
            diffuseColor.rgb*=.72+.35*route;
            diffuseColor.rgb+=vec3(.015,.115,.109)*edge;
          }
      if(bronchialFlow.w>0.){
        float chosen=smoothstep(0.,1.,pathHere.y);
        diffuseColor.rgb*=mix(.38,1.16,chosen);
        diffuseColor.rgb+=vec3(.09,.046,.022)*chosen;
      }
    `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      // The far side of a small bend receives less of the viewing light.
      // Attenuate specular reflections as well as the diffuse lining.
      float reach=smoothstep(28.,76.,pathHere.x)*tracing;
      float deep=smoothstep(6.,19.,length(vViewPosition))*reach;
      outgoingLight*=mix(vec3(1.),vec3(.14,.079,.088),deep);
      float high=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
      outgoingLight/=1.+tracing*.26*max(0.,high-.64);
      #include <opaque_fragment>
      `,
        );
  };

  const wall = s.add("bronchial lumen", new T.Mesh(geometry, paint), root);
  wall.matrixAutoUpdate = false;
  wall.visible = false;
  const here = v3(),
    at = v3();
  return {
    wall,
    hide() {
      wall.visible = false;
      current.hide();
    },
    branch(hit: T.Intersection) {
      if (!hit.face) return;
      const { a, b, c } = hit.face;
      wall.worldToLocal(here.copy(hit.point));
      let closest = Infinity,
        id = 0;
      for (const i of [a, b, c]) {
        const d = at.fromBufferAttribute(surface, i).distanceToSquared(here);
        if (d < closest) {
          closest = d;
          id = ownership.getY(i);
        }
      }
      return "FJ" + id;
    },
    update(b: Breath, target: string, path = "") {
      trace(path);
      tracing.value = path ? 1 : 0;
      wall.visible = true;
      const id =
        target === "right-main"
          ? 2539
          : target === "left-main"
            ? 2450
            : target === "airway"
              ? 2541
              : Number(target.slice(2)) || 0;
      soften(id);
      current.update(b, path, !!id, (u) => onBranch(path, u));
      flow.value.set(b.full, b.flow < 0 ? 1 : 0, smooth(0, 0.22, Math.abs(b.flow)), id);
    },
  };
}
