import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Frame } from "./model";
import type { VesselGraph } from "../physical/vessel-flow";
import { stations, wallsOn, perfusion, highlight } from "./vascular";
import { refine } from "../pulse/refine";

function ids(...keys: number[]) {
  return keys.map((x) => "FJ" + x);
}
const circuit = {
  aorta: ids(3413, 3411, 1931, 1932),
  iliac: ids(3464, 3466, 3565, 3567),
  feed: ids(2074, 2143, 2094, 2203, 2078, 2158, 2063, 2057, 2090, 2127),
  drain: ids(2099, 2102, 2135, 2144, 2188, 2189, 2201, 2202),
  pelvic: ids(3484, 3465, 3566, 3568),
  cava: ids(3441, 3659),
};
const muscles = ids(1433, 1441, 1442, 1443).flatMap((id) => [id, id + "M"]);
export const deliveryIds = [...Object.values(circuit).flat(), ...muscles];
type Segment = keyof typeof circuit;
export type Target = Segment | "muscle";
export const checkpoints: Record<Target, string> = {
  aorta: "Aorta",
  iliac: "Iliac arteries",
  feed: "Thigh arteries",
  muscle: "Quadriceps",
  drain: "Thigh veins",
  pelvic: "Iliac veins",
  cava: "Vena cava",
};
export const checkpointsList = Object.keys(checkpoints) as Target[];
export const stationKey = (value: string) =>
  Object.hasOwn(checkpoints, value) ? (value as Target) : undefined;
export function passageText(value: string, f: Frame) {
  const k = stationKey(value);
  const text: Record<Target, string> = {
    aorta:
      "Blood leaves the left ventricle through this arch and travels down in front of the spine. Small branches supply organs along the way.",
    iliac: "At the pelvis the aorta divides. Follow the two external iliac arteries into the thighs.",
    feed: "Femoral arteries supply the legs. Smaller branches carry oxygen-rich blood toward muscle. The figures cover all skeletal muscles together.",
    muscle:
      "These four muscles straighten each knee. Oxygen crosses from nearby capillaries into working fibres. Both thigh groups illustrate the wider response of all skeletal muscle.",
    drain:
      "Femoral veins collect blood from the legs. The sample represents all skeletal muscle. Compare what remains with the oxygen in arriving blood.",
    pelvic:
      "Blood travels up the legs toward the pelvis. The two common iliac veins join to form the inferior vena cava.",
    cava:
      "The inferior vena cava brings blood from the lower body to the right heart. Once blood from the whole body mixes, it carries about " +
      Math.round(f.venousContent) +
      " mL of oxygen per litre.",
  };
  return k ? { name: checkpoints[k], text: text[k] } : undefined;
}
export const deliveryIntro =
  "Follow red arteries to the thighs and blue veins back to the heart. Compare oxygen per litre before and after all skeletal muscles. Tap a vessel, a muscle or a sample.";

export function thighs(assets: Map<string, T.BufferGeometry>, leftOnly = false) {
  const parts = muscles
    .filter((id) => (!leftOnly || id.endsWith("M")) && assets.has(id))
    .map((id) => refine(assets.get(id)!, 1));
  if (!parts.length) return;
  const g = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { drive: { value: 0 }, phase: { value: 0 }, focus: { value: 0 }, alpha: { value: 1 } },
    vertexShader: `
 varying vec3 pos,n,eye;
 void main(){
 pos=position;vec4 p=modelViewMatrix*vec4(pos,1.);
 n=normalMatrix*normal;eye=-p.xyz;gl_Position=projectionMatrix*p;
 }`,
    fragmentShader: `
 varying vec3 pos,n,eye;
 uniform float drive,phase,alpha,focus;
 void main(){
 vec3 v=normalize(eye),N=normalize(n);
 float d=.43+.57*max(0.,dot(normalize(vec3(-.45,.62,.71)),N));
 float rim=pow(1.-max(dot(v,N),0.),2.);
 float l=abs(pos.x)+.17*pos.z+.0025*(pos.y-710.)*abs(pos.x);
 float strand=.5+.5*cos(l*2.15+1.2*sin(.41*l)+pos.z*.23);
 float mid=smoothstep(545.,616.,pos.y)*(1.-smoothstep(754.,886.,pos.y));
 float a=.5+.5*sin(phase*6.283+.038*pos.y+.035*pos.x);
 vec3 base=mix(vec3(.37,.12,.126),vec3(.96,.198,.083),drive);
 vec3 c=base*d*(.8+.32*strand)+vec3(1.,.48,.23)*(.37*rim+.18*a*mid*(drive+.17));
 c=mix(vec3(.36,.28,.23),c,.45+.55*mid);
 gl_FragColor=vec4(c,alpha*(.21+.29*drive+.36*focus+.22*rim));
 }`,
  });
  const tissue = new T.Mesh(g, m);
  tissue.name = "muscle";
  tissue.renderOrder = 2;
  return tissue;
}
export function legBlood(assets: Map<string, T.BufferGeometry>, graph: VesselGraph) {
  const index = stations(graph);
  const group = new T.Group(),
    leg = thighs(assets);
  if (leg) group.add(leg);
  const vessels = new Map<Segment, ReturnType<typeof perfusion>>();
  for (const key of Object.keys(circuit) as Segment[]) {
    const g = wallsOn(index, assets, circuit[key]);
    if (!g) continue;
    const m = perfusion(g, ["aorta", "iliac", "feed"].includes(key), 88);
    m.name = key;
    group.add(m);
    vessels.set(key, m);
  }
  let distance = 0;
  return {
    group,
    pick(ray: T.Raycaster) {
      const h = ray.intersectObjects([...vessels.values()], false);
      if (h.length) return stationKey(h[0].object.name);
      if (leg && ray.intersectObject(leg, false).length) return "muscle" as const;
      return undefined;
    },
    update(f: Frame, dt: number, beat: number, target?: Target) {
      const drive = Math.min(1, Math.sqrt(Math.max(0, f.muscleFlow - 0.85) / 10));
      distance = (distance + dt * (0.4 + drive * 0.82) * (0.64 + beat * 1.5)) % 1;
      if (leg) {
        const u = leg.material.uniforms;
        u.phase.value = distance;
        u.drive.value = drive;
        u.focus.value = +(target === "muscle");
        u.alpha.value = !target || target === "muscle" ? 1 : 0.19;
      }
      for (const [k, m] of vessels) {
        const u = m.material.uniforms;
        const supply = u.warm.value === 1;
        u.sweep.value = distance;
        u.speed.value = (0.65 + drive) * (0.85 + 0.32 * beat);
        u.oxygen.value = Math.min(1, (supply ? f.muscleInlet : f.muscleOutlet) / 200);
        highlight(m.material, target === k, !!target && target !== k);
      }
    },
    dispose() {
      for (const m of group.children)
        if (m instanceof T.Mesh) {
          m.material.dispose();
          m.geometry.dispose();
        }
    },
  };
}
