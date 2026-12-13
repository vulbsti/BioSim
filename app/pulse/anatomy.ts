import { loadSurface } from "../surfaces/data";
import { lighting, motion } from "../surfaces/light";
import { leaflets, rigData } from "./leaflets";
import { cast, moveCast, markers } from "./chambers";
import * as T from "three";
import type { Atlas } from "../anatomy";
import { decodeModelResponse } from "../model-download";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { HeartCycle } from "../simulation/heart";
import { atPhase, type Chamber } from "../simulation/heart";
import { pulse, stroke, type Circulation } from "./model";

const vertexShader = `
${motion}
attribute float kind;
#ifdef SURFACE
attribute float contact,fat;
varying vec2 baked;
#endif
varying vec3 pos,norm,eye;
varying float tissue;
uniform float squeeze,atrium,breath;
void main(){
 pos=position;
 tissue=kind;
 vec3 p=position;
 vec3 n=normal;
 #ifdef SURFACE
 baked=vec2(contact,fat);
 #endif
 contract(p,n,squeeze,atrium);
 if(kind>5.5){p=position;n=normal;if(kind>6.5){p.xz*=1.+.025*breath;p.y-=breath*5.;}}
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 norm=normalMatrix*n;eye=-mv.xyz;
}`;
const fragmentShader = `
${lighting}
#ifdef SURFACE
varying vec2 baked;
#endif
varying vec3 pos,norm,eye;
varying float tissue;
uniform float deficit,highlight,chest,reveal;
void main(){
 vec3 n=normalize(norm);
 vec3 view=normalize(eye);
 if(!gl_FrontFacing)n=-n;
 float edge=pow(1.-max(0.,dot(n,view)),2.);
 if(tissue>5.5){
 float bone=1.-step(6.5,tissue);
 float alpha=mix(.066+edge*.29,.038+edge*.17,bone)*chest;
 gl_FragColor=vec4(mix(vec3(.23,.54,.69),vec3(.58,.73,.86),bone),alpha);
 return;
 }
 // Compare the same projection at the same phase. This moves the
 // boundary between two renderings, not a slicing plane through tissue.
 #ifdef GHOST
 if(gl_FragCoord.x<reveal)discard;
 #else
 if(gl_FragCoord.x>=reveal)discard;
 #endif
 #ifndef SURFACE
 if(tissue>.5&&tissue<2.5&&(pos.y>76.||pos.y< -81.||pos.x>60.||pos.x< -62.))discard;
 vec2 baked=vec2(0.);
 #endif
 vec3 c=illuminate(pos,eye,norm,pigment(tissue),.65,baked.x,baked.y,tissue);
 if(tissue<.5){
 float local=1.-smoothstep(15.,56.,length(pos-vec3(36.,-55.,28.)));
 c=mix(c,vec3(.18,.105,.23),local*min(1.,deficit*1.95));
 }
 if(tissue>4.5)c+=vec3(.44,.27,.16)*highlight;
 #ifdef GHOST
 gl_FragColor=vec4(c,.047+.17*edge);
 #else
 gl_FragColor=vec4(c,1.);
 #endif
}`;

export async function anatomy(signal: AbortSignal) {
  const catalogue = async (file: string): Promise<Atlas> => {
    const res = await fetch("/models/" + file + ".json", { signal });
    if (!res.ok) throw Error(file);
    return res.json();
  };
  const [atlas, lungs, rig, surface] = await Promise.all([
    catalogue("atlas"),
    catalogue("lung-surfaces"),
    rigData(signal).catch(() => null),
    loadSurface("heart", signal),
  ]);
  const noise = new Uint8Array(256 * 256);
  let seed = 47;
  for (let i = 0; i < noise.length; i++) noise[i] = (seed = (seed * 16807) % 2147483647) % 256;
  const grain = new T.DataTexture(noise, 256, 256, T.RedFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.magFilter = grain.minFilter = T.LinearFilter;
  grain.needsUpdate = true;
  const uniforms = {
    squeeze: { value: 0 },
    atrium: { value: 0 },
    breath: { value: 0 },
    deficit: { value: 0 },
    highlight: { value: 0 },
    chest: { value: 1 },
    reveal: { value: 1000 },
  };
  const tissue = new T.ShaderMaterial({
    defines: surface ? { SURFACE: 1 } : {},
    vertexShader,
    fragmentShader,
    uniforms,
    side: T.DoubleSide,
  });
  const context = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const valves = rig ? leaflets(rig, grain) : null;
  const heart = new T.Group();
  const ribs = new T.Group();
  const cavities = new T.Group();
  const chambers: Record<number, Chamber> = { 2422: "lv", 2423: "rv", 2424: "ra", 2425: "la" };
  const blood = new Map<Chamber, ReturnType<typeof cast>>();
  const arrows = markers();
  cavities.add(arrows.group);
  const ghost = tissue.clone();
  ghost.uniforms = uniforms;
  ghost.transparent = true;
  ghost.depthWrite = false;
  ghost.blending = T.AdditiveBlending;
  ghost.side = T.FrontSide;
  ghost.defines = { ...tissue.defines, GHOST: 1 };
  const greatRed = [3413, 3411, 3417, 3483, 3479, 3427, 2925, 2933, 3020];
  const greatBlue = [2966, 3019, 2924, 3645, 3441];
  function type(id: string, name: string) {
    const i = Number(id.slice(2));
    if (rig?.rig.parts[id]?.valve !== undefined) return 9;
    if (chambers[i]) return 8;
    if (/ rib$|thoracic vertebra$|clavicle$|sternum$|manubrium$/i.test(name)) return 6;
    if (id.startsWith("BP3D3")) return 7;
    if (surface) return -1;
    if ([2428, 2438, 2439].includes(i)) return 0;
    if (greatRed.includes(i)) return 1;
    if (greatBlue.includes(i)) return 2;
    if (i === 2631) return 5;
    if (i >= 2632 && i <= 2737) return /vein|sinus/i.test(name) ? 4 : 3;
    return -1;
  }
  async function build(a: Atlas, body: boolean) {
    const geometry: T.BufferGeometry[] = [];
    await Promise.all(
      a.chunks.map(async (chunk, ci) => {
        const selected = a.parts.filter(
          (p) => p.chunk === ci && type(p.id, p.name) >= 0 && [6, 7].includes(type(p.id, p.name)) === body,
        );
        if (!selected.length) return;
        const zip = !!chunk.gzip && typeof DecompressionStream !== "undefined";
        const data = await decodeModelResponse(
          await fetch(zip ? chunk.gzip! : chunk.url, { signal }),
          chunk.bytes,
          zip,
        );
        for (const p of selected) {
          const k = type(p.id, p.name);
          const g = new T.BufferGeometry();
          const coords = new Float32Array(data, p.positions, p.vertexCount * 3).slice();
          for (let j = 0; j < coords.length; j += 3) {
            coords[j] = coords[j] * 1000 - 20;
            coords[j + 1] = coords[j + 1] * 1000 - 1332;
            coords[j + 2] = coords[j + 2] * 1000 - 22;
          }
          g.setAttribute("position", new T.BufferAttribute(coords, 3));
          g.setAttribute(
            "normal",
            new T.BufferAttribute(new Int16Array(data, p.normals, p.vertexCount * 3), 3, true),
          );
          g.setAttribute("kind", new T.BufferAttribute(new Float32Array(p.vertexCount).fill(k), 1));
          g.setIndex(new T.BufferAttribute(new Uint32Array(data, p.indices, p.indexCount), 1));
          if (k === 9) {
            valves?.add(p.id, g);
            g.dispose();
          } else if (k === 8) {
            const id = chambers[Number(p.id.slice(2))];
            const m = cast(g, id, grain, uniforms.reveal);
            g.dispose();
            blood.set(id, m);
            cavities.add(m);
          } else geometry.push(g);
        }
      }),
    );
    if (signal.aborted) return;
    const combined = !body && surface ? surface.translate(-20, -1332, -22) : mergeGeometries(geometry);
    const mesh = new T.Mesh(combined, body ? context : tissue);
    (body ? ribs : heart).add(mesh);
    if (!body) heart.add(new T.Mesh(combined, ghost));
  }
  await build(atlas, false);
  return {
    heart,
    valves,
    ribs,
    cavities,
    blood,
    loadChest: () => Promise.all([build(atlas, true), build(lungs, true)]),
    update(
      model: Circulation,
      cycle: HeartCycle,
      phase: number,
      breath: number,
      hot: boolean,
      inside: boolean,
      room: Chamber,
      wall: number,
      pixelWidth: number,
    ) {
      const part = inside ? wall : 100;
      uniforms.reveal.value = (pixelWidth * part) / 100;
      heart.children[0].visible = part > 0;
      heart.children[1].visible = part < 100;
      cavities.visible = inside && part < 100;
      // Direction markers bypass depth testing. Keep them on the fully
      // exposed view to avoid painting them over the opaque muscle.
      arrows.group.visible = part === 0;
      if (inside) {
        for (const [id, mesh] of blood) moveCast(mesh, id, cycle, phase, room === id);
        arrows.update(cycle, phase);
      }
      uniforms.squeeze.value = (1 - stroke(cycle, phase)) / 0.61;
      uniforms.atrium.value = 1 - atPhase(cycle.volume.la, phase) / cycle.summary.endDiastolic.la;
      uniforms.breath.value = (1 - Math.cos(breath * 2 * Math.PI)) * 0.5;
      uniforms.deficit.value = 1 - model.met;
      uniforms.highlight.value = hot ? 1 : 0.2 * pulse(phase, cycle);
    },
    dispose() {
      valves?.dispose();
      ghost.dispose();
      arrows.dispose();
      for (const m of blood.values()) {
        m.geometry.dispose();
        m.material.dispose();
      }
      grain.dispose();
      tissue.dispose();
      context.dispose();
      (heart.children[0] as T.Mesh | undefined)?.geometry.dispose();
      ribs.children.forEach((m) => (m as T.Mesh).geometry.dispose());
    },
  };
}
