import * as T from "three";
import { lighting } from "../surfaces/light";
import { contour } from "./incision";
import { detailsFor, picked, type Detail } from "./explore";
import { brainParts, brainRegion } from "./brainSurface";

// The outer folds come from the fitted surface. The structures on the
// cut face come from the named BodyParts3D source volumes in atlas mm.
type Layer = { id: string; label: string; note: string; paint: number; rank: number };
const layers: Layer[] = [];
function add(n: number, label: string, paint: number, rank: number, note: string) {
  layers.push({ id: "FJ" + n, label, note, paint, rank });
}
function both(a: number, b: number, name: string, paint: number, rank: number, note: string) {
  add(a, "Left " + name, paint, rank, note);
  add(b, "Right " + name, paint, rank, note);
}
add(
  1742,
  "Corpus callosum",
  0xffdbb1,
  4,
  "This arch of nerve fibres connects the two cerebral hemispheres. Look for it above the paired fluid spaces.",
);
both(
  1750,
  1751,
  "internal capsule",
  0xffd6ac,
  4,
  "Nerve fibres pass between deep structures here. Some connect the cortex with the brainstem and spinal cord.",
);
both(
  1754,
  1802,
  "caudate nucleus",
  0xc88566,
  5,
  "This curved nucleus borders the lateral ventricle. It belongs to the basal ganglia, circuits that help select actions.",
);
both(
  1776,
  1823,
  "putamen",
  0xb86754,
  5,
  "This part of the basal ganglia participates in circuits for movement. Find the paler internal capsule toward the midline.",
);
both(
  1757,
  1805,
  "globus pallidus",
  0xd69464,
  6,
  "This structure lies next to the putamen. It helps regulate movement through circuits with other parts of the basal ganglia.",
);
both(
  1782,
  1827,
  "thalamus",
  0xc78072,
  5,
  "On either side of the third ventricle, the thalamus relays signals to cortex, including signals about touch.",
);
both(
  1760,
  1808,
  "hypothalamus",
  0xf37856,
  6,
  "Below the thalamus, this region helps regulate temperature and water balance. The model reports circulation for the entire brain.",
);
both(
  1759,
  1807,
  "hippocampus",
  0xf4945a,
  6,
  "This curved structure helps form memories. Look for the lower horn of the lateral ventricle beside it.",
);
both(
  1753,
  1829,
  "amygdala",
  0xc65f53,
  6,
  "This cluster of nuclei sits near the front of the hippocampus and contributes to learning the emotional significance of events.",
);
const fluid = 0x6dc5d7;
both(
  1767,
  1814,
  "lateral ventricle",
  fluid,
  7,
  "A curved space filled with cerebrospinal fluid. It communicates with the third ventricle through a small opening. The blue shimmer illustrates a pulse.",
);
add(
  1752,
  "Interventricular foramen",
  fluid,
  7,
  "A small opening on each side joins a lateral ventricle to the third ventricle. These narrow passages sit near the midline.",
);
add(
  1730,
  "Third ventricle",
  fluid,
  7,
  "This narrow fluid space divides the two thalami. Trace it back toward the cerebral aqueduct.",
);
add(
  1738,
  "Cerebral aqueduct",
  fluid,
  7,
  "This narrow channel runs through the midbrain between the third and fourth ventricles. Fluid oscillates with the heartbeat.",
);
add(
  1731,
  "Fourth ventricle",
  fluid,
  7,
  "Between the brainstem and cerebellum, this space has outlets to fluid around the brain and spinal cord.",
);
both(
  1755,
  1803,
  "choroid plexus",
  0xc14d41,
  8,
  "This vascular fringe sits inside a ventricle. Its lining secretes much of the cerebrospinal fluid. The model does not estimate a local secretion rate.",
);
export const deepBrainIds = layers.map((a) => a.id);
const spaces = new Set(layers.filter((a) => a.rank >= 7).map((a) => "surface~" + a.id));
export function fluidSite(id: string) {
  return spaces.has(id);
}
export function isPlexus(id: string) {
  return id === "surface~FJ1755" || id === "surface~FJ1803";
}
export function deepBrainSite(id: string) {
  return deepBrainIds.includes(id.split("~")[1]);
}
export function brainInteriorParts(structures: Map<string, T.BufferGeometry>) {
  return layers.flatMap((a) => {
    const g = structures.get(a.id);
    if (!g) return [];
    if (!g.boundingBox) g.computeBoundingBox();
    const site = { name: a.label, scope: "Whole brain and circulation", text: a.note };
    const part: Detail = {
      name: site.name,
      id: "surface~" + a.id,
      key: "brain",
      start: 0,
      count: g.index!.count,
      bounds: g.boundingBox!,
      site,
    };
    return [part];
  });
}
export function brainPlane(amount: number) {
  return 73.05 - 1.746 * amount;
}
export function brainDepth(id: string) {
  const entry = layers.find((a) => a.id === id.split("~")[1]);
  if (!entry) return 0;
  return entry.id === "FJ1752"
    ? 45
    : entry.id === "FJ1738"
      ? 56
      : entry.id === "FJ1731"
        ? 64
        : entry.id === "FJ1730"
          ? 49
          : entry.rank === 8
            ? 58
            : 52;
}

// The source exports separate normal islands. Reunite indices that
// share the exact same position before walking a closed contour.
// Never join nearby banks of a sulcus or mutate the shared atlas.
export function weldForSection(g: T.BufferGeometry) {
  const p = g.getAttribute("position");
  const points = new Map<string, number>(),
    map = new Uint32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const key = p.getX(i) + "," + p.getY(i) + "," + p.getZ(i);
    const n = points.get(key) ?? i;
    if (n === i) points.set(key, n);
    map[i] = n;
  }
  const source = g.index!.array;
  const out = new T.BufferGeometry();
  out.setAttribute("position", p);
  out.setIndex(
    new T.BufferAttribute(
      Uint32Array.from(source, (i) => map[i]),
      1,
    ),
  );
  out.computeBoundingBox();
  return out;
}

// One planar mesh keeps the cut registered through rotation. A contour
// stores the identity of its source so picking can use the triangles that
// actually cover the pointer. The shallow bevel gives small folds a rim.
function buildSlice(
  surfaces: { g: T.BufferGeometry; rank: number; paint: number; part: number }[],
  z: number,
) {
  const xyz: number[] = [],
    tint: number[] = [],
    codes: number[] = [],
    indices: number[] = [];
  const color = new T.Color();
  for (const { g, rank, paint, part } of surfaces) {
    if (g.boundingBox && (g.boundingBox.min.z > z || g.boundingBox.max.z < z)) continue;
    const loops = contour(g, "z", z);
    if (!loops.length) continue;
    color.set(paint).convertLinearToSRGB();
    const at = z + 0.019 * rank;
    for (const loop of loops) {
      const area = T.ShapeUtils.area(loop);
      if (Math.abs(area) < 0.005) continue;
      const triangles = T.ShapeUtils.triangulateShape(loop, []);
      const start = xyz.length / 3;
      const point = (x: number, y: number, level: number, light: number) => {
        xyz.push(x, y, level);
        tint.push(color.r * light, color.g * light, color.b * light);
        codes.push(part, rank);
      };
      for (const q of loop) point(q.x, q.y, at, 1);
      for (const [a, b, c] of triangles) indices.push(start + a, start + b, start + c);
      const offset = xyz.length / 3;
      const n = loop.length;
      const width = Math.sign(area) * Math.min(Math.sqrt(Math.abs(area)) * 0.046, rank <= 2 ? 0.78 : 0.48);
      for (let j = 0; j < n; j++) {
        const p = loop[j],
          prev = loop[(j + n - 1) % n],
          next = loop[(j + 1) % n];
        const dx = next.x - prev.x,
          dy = next.y - prev.y;
        const r = width / Math.max(0.0001, Math.hypot(dx, dy));
        point(p.x, p.y, at + 0.009, 0.52);
        point(p.x - r * dy, p.y + r * dx, at + 0.009, 1.03);
        const a = offset + 2 * j,
          b = offset + 2 * ((j + 1) % n);
        indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("paint", new T.Float32BufferAttribute(tint, 3));
  g.setAttribute("sector", new T.Float32BufferAttribute(codes, 2));
  return g;
}

export function brainSection(shell: T.BufferGeometry, structures: Map<string, T.BufferGeometry>) {
  const parts = [...detailsFor(shell), ...brainInteriorParts(structures)];
  const source = [{ g: shell, rank: 0, paint: 0xb27060, part: -1 }];
  const register = (id: string, paint: number, rank: number) => {
    const g = structures.get(id);
    if (!g) return;
    const part = parts.findIndex((s) => s.id === "surface~" + brainRegion(id));
    if (part < 0) return;
    if (!g.boundingBox) g.computeBoundingBox();
    source.push({ g: weldForSection(g), rank, paint, part });
  };
  for (const id of brainParts) {
    const white = id === "FJ1758" || id === "FJ1806";
    register(id, white ? 0xf0cda6 : 0xc78470, white ? 2 : 1);
  }
  for (const a of layers) register(a.id, a.paint, a.rank);
  const mat = new T.ShaderMaterial({
    uniforms: { pulse: { value: 0 }, selected: { value: -2 } },
    side: T.DoubleSide,
    vertexShader: `
      attribute vec3 paint;
      attribute vec2 sector;
      varying vec3 pos,tint;
      varying vec2 identity;
      void main(){
        pos=position;tint=paint;identity=sector;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      ${lighting}
      uniform float pulse,selected;
      varying vec3 pos,tint;
      varying vec2 identity;
      void main(){
        vec3 p=pos-vec3(0.,1620.,0.);
        float n=field(.17*p);
        vec3 pigment=tint;
        float tissue=identity.y;
        float tone=.88+.21*field(.7*p)+.14*(n-.5);
        float angle=.3*sign(p.x)-atan(p.x,15.+p.y);
        vec2 axis=vec2(cos(angle),sin(angle));
        if(tissue>1.5 && tissue<4.5){
          float strand=field(vec3(dot(axis,p.xy)*1.43+1.7*n,dot(axis.yx*vec2(-1.,1.),p.xy)*.14,p.z*.47));
          tone+=.19*(strand-.42);
        }
        if(abs(tissue-7.)<.25){
          // Short reversible motion at heart rate. No local flow rate.
          float arc=sin(6.283185*pulse-.6);
          vec3 fluid=p+.88*vec3(sign(p.x)*.56*arc,arc*1.79,.15*cos(pulse*6.283185));
          float swell=field(.32*fluid+vec3(n,-n,.21));
          float caustic=1.-smoothstep(.01,.106,abs(swell-.51));
          float glow=field(.91*fluid+1.8*swell);
          pigment=mix(pigment*.48,pigment+vec3(.06,.092,.06),.23+.72*swell)+.22*vec3(.6,.92,1.)*caustic*(.25+glow);
          tone+=.06*arc;
        }
        if(tissue>7.5)tone+=.11*cos(pulse*6.283185);
        vec3 col=pigment*tone+.017*field(p*3.4);
        float match=1.-step(.4,abs(identity.x-selected));
        if(selected>-.5)col=mix(col*.69,col*1.07+.025,match);
        gl_FragColor=vec4(col,selected>-.5?mix(.54,1.,match):1.);
      }`,
  });
  const mesh = new T.Mesh(new T.BufferGeometry(), mat);
  mesh.frustumCulled = false;
  mesh.name = "Coronal section";
  let last = -1;
  const update = (amount: number, pulse: number, selected: Detail | null | undefined, close: boolean) => {
    const z = brainPlane(amount);
    mesh.visible = amount > 0 && !close;
    if (!mesh.visible) return 200;
    if (last !== amount) {
      mesh.geometry.dispose();
      mesh.geometry = buildSlice(source, z);
      last = amount;
    }
    mat.uniforms.pulse.value = pulse;
    mat.transparent = !!selected;
    mat.depthWrite = !selected;
    mat.uniforms.selected.value = selected ? parts.findIndex((p) => p.id === selected.id) : -2;
    return z;
  };
  function hit(ray: T.Raycaster, visible: T.Intersection<T.Object3D>[] = []) {
    if (!mesh.visible) return;
    const z = brainPlane(last);
    const face = ray.intersectObject(mesh, false)[0];
    const other = visible.find((h) => h.point.z <= z && h.faceIndex != null);
    if (other && (!face || other.distance < face.distance - 0.2)) {
      return picked((other.object as T.Mesh).geometry, other.faceIndex!);
    }
    if (!face?.face) return;
    const id = mesh.geometry.getAttribute("sector").getX(face.face.a);
    if (id >= 0) return parts[id];
    const original = visible.find((h) => h.object.name === "brain" && h.faceIndex != null);
    if (original) return picked(shell, original.faceIndex!);
  }
  return {
    mesh,
    hit,
    update,
    dispose() {
      mesh.geometry.dispose();
      mat.dispose();
    },
  };
}
