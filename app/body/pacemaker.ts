import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { sectionMotion, contraction } from "../pulse/section";
import { lighting, motion } from "../surfaces/light";
import { refine } from "../pulse/refine";
import { activation, atPhase } from "../simulation/heart";
import { conduction, toWall } from "./conduction";
import { rhythmAt } from "./rhythm";
import { smooth, v3, type InteriorScene } from "./tissue";

export const rhythmIds = ["FJ2428", "FJ2438", "FJ2439"];
const material = () =>
  new T.ShaderMaterial({
    uniforms: {
      squeeze: { value: 0 },
      atrium: { value: 0 },
      shortening: { value: new T.Vector2() },
      elapsed: { value: 0 },
      alpha: { value: 1 },
      kind: { value: 0 },
      highlighted: { value: 0 },
    },
    vertexShader: `
${motion}
 ${sectionMotion}
 uniform float squeeze,atrium;
 attribute vec3 rest;
 attribute float onset;
 varying float delay;
 varying vec3 pigmentPosition,vNormal,vEye;
 void main(){
  pigmentPosition=rest;
  delay=onset;
  vec3 n=normal,p=rest;
  deform(p,n,squeeze,atrium);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  vNormal=normalMatrix*n;
  vEye=-mv.xyz;
 }`,
    fragmentShader: `
 ${lighting}
 uniform float elapsed,alpha,kind,highlighted;
 varying float delay;
 varying vec3 pigmentPosition,vNormal,vEye;
 void main(){
   vec3 p=pigmentPosition;
   float dt=elapsed-delay;
   bool conductor=kind>1.5;
   bool muscle=kind<.5;
   float pulse=1.-smoothstep(.002,conductor?.018:.014,abs(dt));
   float afterglow=smoothstep(-.002,.006,dt)*(1.-smoothstep(.01,muscle?.091:.067,dt));
   float edge=pow(1.-abs(dot(normalize(vEye),normalize(vNormal))),2.);
   float soft=field(p*.135),grain=field(.57*p);
   vec3 tissue=mix(vec3(.48,.15,.115),vec3(.77,.37,.306),soft);
   float fibre=p.y*2.28+sin(p.z*.14)*2.+.81*p.x-.7*p.z+soft*12.+grain*2.;
   tissue*=.865+.095*sin(fibre)+.14*grain;
   vec3 base=conductor?(kind>2.5?vec3(.4,.83,.67):vec3(.96,.58,.27)):muscle?tissue:(kind>1.2?vec3(.64,.25,.19):vec3(.35,.25,.33));
   vec3 lit=illuminate(p,vEye,vNormal,base,.92,.06,.135,kind);
   vec3 tint=kind>2.5?vec3(.54,1.,.83):vec3(1.,.73,.27);
   float gain=(pulse+.44*afterglow)*(muscle||conductor?1.:0.);
   if(conductor){
     lit+=base*(highlighted*.26+.37);
     lit+=vec3(.13,.065,.058)*edge;
   }else{
     lit+=base*highlighted*.22;
   }
   lit=mix(lit,tint,min(.98,gain))+gain*vec3(.23,.19,.16);
   float opacity=alpha;
   if(muscle&&alpha<.95)opacity*=.79+.51*edge+.69*min(1.,gain);
   gl_FragColor=vec4(lit,opacity);
 }`,
  });
const LV = v3(29, -24, 32).normalize(),
  RV = v3(32, -16, 31).normalize();
// The shader uses the Pulse section and the undeformed rest attribute.
// Mirror that deformation on the CPU only when a tap needs raycasting.
function updatePickGeometry(
  g: T.BufferGeometry,
  squeeze: number,
  atrium: number,
  left: number,
  right: number,
) {
  const pos = g.getAttribute("position") as T.BufferAttribute;
  const rest = g.getAttribute("rest");
  const radial = v3(),
    l = v3();
  function narrow(x: number, y: number, z: number, axis: T.Vector3, fraction: number) {
    radial.set(x, y, z);
    const along = radial.dot(axis);
    radial.addScaledVector(axis, -along);
    return radial.multiplyScalar(fraction * smooth(-3, 18, along) * (1 - smooth(15, 34, radial.length())));
  }
  for (let k = 0; k < pos.count; k++) {
    let x = rest.getX(k),
      y = rest.getY(k),
      z = rest.getZ(k);
    l.copy(narrow(x - 8, y + 27, z + 18, LV, left));
    const shift = narrow(x + 20, y + 29, z - 10, RV, right).lerp(l, smooth(-10, 10, x - z));
    x -= shift.x;
    y -= shift.y;
    z -= shift.z;
    const lower = 1 - smooth(-47, 22, y),
      lift = squeeze * lower,
      a = 0.115 * lift;
    const scale = 1 - 0.092 * lift - 0.035 * atrium * (1 - lower) * (1 - smooth(-8, 45, y));
    const cs = Math.cos(a) * scale,
      sn = Math.sin(a) * scale;
    pos.setXYZ(k, 4 + (x - 4) * cs - (z - 7) * sn, y + 9 * lift, 7 + (x - 4) * sn + (z - 7) * cs);
  }
  g.boundingSphere = null;
}
export function pacemakerScene(meshes?: BodyMeshes): InteriorScene {
  const group = new T.Group();
  const parts: T.Mesh<T.BufferGeometry, ReturnType<typeof material>>[] = [];
  const bank = meshes!.structures;
  const wire = conduction(bank);
  function add(name: string, g: T.BufferGeometry, kind: number) {
    const mat = material();
    mat.uniforms.kind.value = kind;
    const m = new T.Mesh(g, mat);
    g.setAttribute("rest", g.getAttribute("position").clone());
    m.name = name;
    m.frustumCulled = false;
    m.renderOrder = kind === 2 ? 4 : kind === 3 ? 3 : kind;
    if (kind >= 2) mat.side = T.DoubleSide;
    parts.push(m);
    group.add(m);
  }
  for (const id of rhythmIds) {
    const chamber = refine(bank.get(id)!, 1).translate(-20, -1332, -22);
    const ventricle = id === "FJ2428";
    add(ventricle ? "ventricles" : "atria", toWall(chamber, ventricle ? wire.tips : []), 0);
  }
  const vein = refine(bank.get("FJ3645")!, 1).translate(-20, -1332, -22);
  add("cava", toWall(vein, []), 1);
  const vesselParts = (ids: number[], kind: number, level: number) => {
    const parts = ids.flatMap((id) => {
      const raw = bank.get("FJ" + id);
      return raw ? [refine(raw, level).translate(-20, -1332, -22)] : [];
    });
    if (!parts.length) return;
    const g = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    add("vessels", toWall(g, []), kind);
  };
  vesselParts([3413, 3411, 2925, 2933, 3020], 1.4, 1);
  vesselParts([2966, 2924, 3019], 1, 1);
  vesselParts(
    Array.from({ length: 107 }, (_, i) => i + 2631),
    1.4,
    0,
  );
  add("sinus", wire.sinus, 2);
  add("av", wire.av, 2);
  add("bundle", wire.bundle, 2);
  add("network", wire.network, 3);
  let through = true;
  return {
    group,
    pick(ray) {
      for (const m of parts) {
        const u = m.material.uniforms;
        updatePickGeometry(
          m.geometry,
          u.squeeze.value,
          u.atrium.value,
          u.shortening.value.x,
          u.shortening.value.y,
        );
      }
      const hits = ray.intersectObjects(parts, false);
      const hit = through
        ? (hits.find((h) => h.object.renderOrder >= 3) ??
          hits.find((h) => h.object.name !== "vessels") ??
          hits[0])
        : hits[0];
      return hit?.object.name;
    },
    update(_f, _dt, _b, target, _o, phase, _delayed, d) {
      const cycle = d?.pulse;
      if (!cycle || phase === undefined) return;
      const r = rhythmAt(cycle, phase),
        period = 60 / r.bpm;
      const fill = (key: "lv" | "rv") => atPhase(cycle.volume[key], phase) / cycle.summary.endDiastolic[key];
      const left = contraction(cycle, phase, "lv"),
        right = contraction(cycle, phase, "rv");
      const squeeze =
        (Math.max(0, 1 - fill("lv")) * cycle.summary.endDiastolic.lv) /
        Math.max(1, cycle.summary.strokeVolume);
      const atrium = activation(phase * period, period).atrium;
      through = !d?.held;
      for (const m of parts) {
        const mat = m.material,
          u = mat.uniforms;
        const selected = target === m.name,
          dim = !!target && !selected;
        const under = u.kind.value >= 2;
        const fade = through && !under && !selected;
        u.elapsed.value = r.elapsed;
        u.highlighted.value = +selected;
        u.alpha.value = dim
          ? under
            ? 0.125
            : 0.049
          : fade
            ? m.name === "cava"
              ? 0.44
              : m.name === "vessels"
                ? 0.165
                : 0.33
            : 1;
        mat.transparent = dim || fade;
        mat.depthWrite = !mat.transparent;
        mat.depthTest = !(through && under);
        u.squeeze.value = squeeze;
        u.atrium.value = atrium;
        u.shortening.value.set(left, right);
      }
    },
    dispose() {
      for (const p of parts) {
        p.geometry.dispose();
        p.material.dispose();
      }
    },
  };
}
