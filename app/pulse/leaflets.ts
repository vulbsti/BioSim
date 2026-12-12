import * as T from "three";
import type { HeartRig } from "../physical/heart-motion";
import { VALVES, type Valve, type HeartCycle } from "../simulation/heart";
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
export function leaflets(data: Awaited<ReturnType<typeof rigData>>, grain: T.Texture) {
  const { rig, values } = data;
  const group = new T.Group();
  const sets = new Map(VALVES.map((k) => [k, new T.Group()] as const));
  const amount = { value: 0 };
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
      uniforms: { amount, grain: { value: grain }, variation: { value: (surfaces.length % 3) * 0.045 } },
      vertexShader: `
 uniform float amount;attribute vec3 opened,openNormal;
 varying vec3 E,N,P;
 void main(){
 vec4 p=modelViewMatrix*vec4(mix(position,opened,amount),1.);
 E=-p.xyz;N=normalMatrix*mix(normal,openNormal,amount);P=position;
 gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `
 uniform sampler2D grain;
 uniform float variation;
 varying vec3 E,N,P;
 void main(){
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
 gl_FragColor=vec4(c,1.);
 }`,
    });
    const m = new T.Mesh(g, material);
    m.frustumCulled = false;
    sets.get(k)!.add(m);
    surfaces.push(m);
  }
  return {
    group,
    add,
    sets,
    update(k: Valve, cycle: HeartCycle, phase: number) {
      for (const [key, set] of sets) set.visible = key === k;
      amount.value = swing(cycle, k, phase);
      return amount.value;
    },
    dispose() {
      for (const m of surfaces) {
        m.material.dispose();
        m.geometry.dispose();
      }
    },
  };
}
