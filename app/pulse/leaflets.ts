import * as T from "three";
import type { HeartRig } from "../physical/heart-motion";
import { VALVES, type Valve, type HeartCycle } from "../simulation/heart";
import { motion } from "../surfaces/light";
import { cutGLSL, sectionMotion, partId, pickGLSL } from "./section";
import { refine } from "./refine";
import { swing } from "./valveTiming";

// Look approximately along each valve's flow axis in the local atlas frame.
export const axes: Record<Valve, number[]> = {
  mitral: [-0.62, 0.48, -0.66],
  tricuspid: [-0.56, 0.35, -0.76],
  aortic: [-0.45, 0.89, 0.05],
  pulmonary: [0.31, 0.95, 0.03],
};
export async function rigData(signal: AbortSignal) {
  const [index, binary] = await Promise.all(
    ["json", "bin"].map((ext) => fetch("/models/heart-motion." + ext, { signal })),
  );
  if (!index.ok || !binary.ok) throw new Error("Leaflet motion unavailable");
  const rig: HeartRig = await index.json();
  return { rig, values: new Float32Array(await binary.arrayBuffer()) };
}
export function leaflets(
  data: Awaited<ReturnType<typeof rigData>>,
  grain: T.Texture,
  shared: { focus: T.IUniform; picking: T.IUniform },
) {
  const { rig, values } = data;
  const group = new T.Group();
  const sets = new Map(VALVES.map((k) => [k, new T.Group()] as const));
  const openings = new Map<Valve, { value: number }>(VALVES.map((k) => [k, { value: 0 }]));
  const pose = {
    integrated: { value: 0 },
    squeeze: { value: 0 },
    atrium: { value: 0 },
    plane: { value: 200 },
    planeNormal: { value: new T.Vector3(0, 1, 0) },
    shortening: { value: new T.Vector2() },
  };
  const surfaces: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  for (const set of sets.values()) group.add(set);
  function add(id: string, geometry: T.BufferGeometry) {
    const part = rig.parts[id];
    if (part?.valve === undefined || part.delta === undefined) return;
    const k = VALVES[part.valve];
    const pos = geometry.attributes.position;
    const offset = (rig.vertices + part.delta) * 3;
    if (part.count !== pos.count || offset + pos.count * 3 > values.length)
      throw new Error("Leaflet rig mismatch");
    const delta = values.subarray(offset, offset + pos.count * 3);
    const g = refine(geometry, 2);
    // Use the same weld and subdivision topology at both ends of the morph.
    const opened = refine(geometry, 2, delta);
    g.setAttribute("opened", opened.attributes.position);
    g.setAttribute("openNormal", opened.attributes.normal);
    const material = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        ...pose,
        focus: shared.focus,
        picking: shared.picking,
        keyId: { value: partId(k) },
        amount: openings.get(k)!,
        grain: { value: grain },
        variation: { value: (surfaces.length % 3) * 0.045 },
      },
      vertexShader: `
${motion}
${sectionMotion}
 uniform float amount,integrated,squeeze,atrium;attribute vec3 opened,openNormal;
 varying vec3 local;
 varying vec3 E,N,P;
 void main(){
 vec3 q=mix(position,opened,amount),normalAtPose=mix(normal,openNormal,amount);
 if(integrated>.5)deform(q,normalAtPose,squeeze,atrium);
 local=q;
 vec4 p=modelViewMatrix*vec4(q,1.);
 E=-p.xyz;N=normalMatrix*normalAtPose;P=position;
 gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `
${cutGLSL}
${pickGLSL}
 uniform float keyId;
 varying vec3 local;
 uniform sampler2D grain;
 uniform float integrated;
 uniform float variation;
 varying vec3 E,N,P;
 void main(){
 if(integrated>.5 && focus!=keyId && (acrossCut(local)>0. || (keyId==8. && plane< -16.)))discard;
 if(picking>.5){gl_FragColor=idColor(keyId);return;}
 vec3 n=normalize(N),v=normalize(E);
 if(dot(n,v)<0.)n=-n;
 vec3 light=normalize(vec3(-.45,.7,.56));
 vec2 uv=vec2(P.x+.5*P.y,P.z-.35*P.y);
 float fiber=texture2D(grain,vec2(uv.x*5.+sin(uv.y),uv.y*1.4)/256.).r;
 float soft=texture2D(grain,P.xy*.0035).r;
 float diffuse=clamp(.28+.72*dot(light,n),0.,1.);
 float spec=pow(max(0.,dot(normalize(light+v),normalize(n+vec3(.025*(fiber-.5))))),34.);
 float edge=pow(1.-dot(v,n),2.);
 vec3 base=mix(vec3(.46,.13,.12),vec3(1.,.76,.57),.32+.48*soft+.18*fiber-variation);
 vec3 c=base*(.43+.78*diffuse)+vec3(.82,.58,.53)*edge*.52+vec3(1.,.88,.78)*spec*.36;
 gl_FragColor=vec4(c+integrated*vec3(.23,.157,.13),integrated>.5?emphasis(keyId):1.);
 }`,
    });
    const m = new T.Mesh(g, material);
    m.frustumCulled = false;
    m.name = k;
    sets.get(k)!.add(m);
    surfaces.push(m);
  }
  return {
    group,
    add,
    sets,
    surfaces,
    update(k: Valve, cycle: HeartCycle, phase: number) {
      for (const [key, set] of sets) set.visible = key === k;
      pose.integrated.value = 0;
      for (const m of surfaces) {
        m.material.depthWrite = true;
        m.material.transparent = false;
      }
      const amount = openings.get(k)!;
      amount.value = swing(cycle, k, phase);
      return amount.value;
    },
    inHeart(
      cycle: HeartCycle,
      phase: number,
      squeeze: number,
      atrium: number,
      height: number,
      normal: T.Vector3,
      shortening: T.Vector2,
    ) {
      pose.integrated.value = 1;
      pose.squeeze.value = squeeze;
      pose.atrium.value = atrium;
      pose.plane.value = height;
      pose.planeNormal.value.copy(normal);
      pose.shortening.value.copy(shortening);
      for (const [key, set] of sets) {
        set.visible = true;
        openings.get(key)!.value = swing(cycle, key, phase);
      }
    },
    dispose() {
      for (const m of surfaces) {
        m.material.dispose();
        m.geometry.dispose();
      }
    },
  };
}
