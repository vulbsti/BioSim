import * as T from "three";
import type { Atlas } from "../anatomy";
import { decodeModelResponse } from "../model-download";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { HeartCycle } from "../simulation/heart";
import { atPhase, type Chamber } from "../simulation/heart";
import { pulse, stroke, type Circulation } from "./model";

const vertexShader = `
attribute float kind;
varying vec3 pos,norm,eye;
varying float tissue;
uniform float squeeze,atrium,breath;
void main(){
 pos=position;
 tissue=kind;
 vec3 p=position;
 // Use a common deformation field for attached vessels and myocardium.
 float lower=1.-smoothstep(-47.,22.,p.y);
 float lift=squeeze*lower;
 float a=.115*lift;
 mat2 twist=mat2(cos(a),sin(a),-sin(a),cos(a));
 float shrink=1.-.092*lift-.035*atrium*(1.-lower)*(1.-smoothstep(-8.,45.,p.y));
 p.xz=twist*((p.xz-vec2(4.,7.))*shrink)+vec2(4.,7.);
 p.y+=9.*lift;
 vec3 n=normal;
 n.xz=twist*n.xz;
 if(kind>5.5){p=position;n=normal;if(kind>6.5){p.xz*=1.+.025*breath;p.y-=breath*5.;}}
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 norm=normalMatrix*n;eye=-mv.xyz;
}`;
const fragmentShader = `
varying vec3 pos,norm,eye;
varying float tissue;
uniform float flow,deficit,highlight,chest;
uniform sampler2D grain;
float noise(vec2 uv){return texture2D(grain,uv/256.).r;}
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
 if(tissue>.5&&tissue<2.5){
 if(pos.y>76.0+pos.x*.055||pos.x>22.0&&pos.y>68.0||pos.y< -81.0||pos.x>39.0+pos.y*.21||pos.x< -62.0)discard;
 if(!gl_FrontFacing){gl_FragColor=vec4(.12,.033,.04,1.);return;}
 }
 vec2 uv=vec2(pos.x+pos.z*.44,pos.y+pos.z*.65);
 vec2 uv2=vec2(pos.z-pos.y*.4,pos.x+pos.y*.33);
 float coarse=.58*noise(uv*.14)+.42*noise(uv2*.22);
 vec2 fiber=vec2(uv.x*.7+uv.y*.58,uv.x*-.58+uv.y*.7);
 float strand=noise(fiber*vec2(.45,2.)+vec2(0.,coarse*5.+.08*pos.z));
 float fine=(noise(uv*4.3)+noise(uv2*2.8))*.5;
 float surf=(.52*coarse+.18*strand+.30*fine);
 vec3 col=vec3(.63,.18,.135)*(.44+surf);
 if(tissue<.5){
 col=mix(vec3(.40,.048,.059),vec3(1.,.435,.29),surf*surf*1.78);
 float fat=smoothstep(.57,.81,coarse*.52+noise(uv*.066)*.39+strand*.09);
 col=mix(col,vec3(.96,.64,.37),fat*.54);
 float local=1.-smoothstep(15.,56.,length(pos-vec3(36.,-55.,28.)));
 col=mix(col,vec3(.18,.105,.23),local*min(1.,deficit*1.95));
 }else if(tissue<1.5) col=vec3(.83,.33,.26)*(.57+surf);
 else if(tissue<2.5) col=vec3(.29,.285,.398)*(.5+surf);
 else if(tissue<3.5) col=vec3(.97,.42,.25)*(.53+surf);
 else if(tissue<4.5) col=vec3(.32,.17,.228)*(.5+surf);
 else col=vec3(1.,.43,.23);
 vec3 dx=dFdx(-eye),dy=dFdy(-eye);
 float h=(surf-.5)*.125;
 vec3 r1=cross(dy,n),r2=cross(n,dx);
 float det=dot(dx,r1);
 n=normalize(n-sign(det)*(dFdx(h)*r1+dFdy(h)*r2)/max(abs(det),.0001));
 vec3 key=normalize(vec3(-.45,.75,.56));
 vec3 side=normalize(vec3(.75,.12,.28));
 float lambert=max(.0,(dot(n,key)+.24)/1.24);
 float rim=max(0.,dot(n,normalize(vec3(-.45,.36,-.84))));
 float wrap=max(0.,dot(n,side));
 float spec=pow(max(0.,dot(n,normalize(key+view))),44.);
 float glint=pow(max(0.,dot(n,normalize(side+view))),72.);
 float occlusion=.65+smoothstep(-74.,32.,pos.z)*.35;
 vec3 c=col*(.31+lambert*.82+wrap*.34)*occlusion;
 c+=vec3(1.,.41,.29)*rim*.48+vec3(.24,.25,.31)*edge*(.28+.66*wrap);
 c+=vec3(1.,.83,.69)*(spec*.49+glint*.44)*(.55+fine*.68);
 if(tissue>2.5 && tissue<3.5 || tissue>4.5){
 float wave=.5+.5*cos(pos.y*.052+flow);
 c+=vec3(.32,.12,.034)*wave*(1.-.72*deficit);
 if(tissue>4.5)c+=vec3(.38,.36,.15)*highlight;
 }
 gl_FragColor=vec4(c,1.);
}`;

export async function anatomy(signal: AbortSignal) {
  const catalogue = async (file: string): Promise<Atlas> => {
    const res = await fetch("/models/" + file + ".json", { signal });
    if (!res.ok) throw Error(file);
    return res.json();
  };
  const [atlas, lungs] = await Promise.all([catalogue("atlas"), catalogue("lung-surfaces")]);
  const noise = new Uint8Array(256 * 256);
  let seed = 47;
  for (let i = 0; i < noise.length; i++) noise[i] = (seed = (seed * 16807) % 2147483647) % 256;
  const grain = new T.DataTexture(noise, 256, 256, T.RedFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.magFilter = grain.minFilter = T.LinearFilter;
  grain.needsUpdate = true;
  const uniforms = {
    grain: { value: grain },
    squeeze: { value: 0 },
    atrium: { value: 0 },
    breath: { value: 0 },
    flow: { value: 0 },
    deficit: { value: 0 },
    highlight: { value: 0 },
    chest: { value: 1 },
  };
  const tissue = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: T.DoubleSide });
  const context = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const heart = new T.Group();
  const ribs = new T.Group();
  const cavities = new T.Group();
  const chambers: Record<number, Chamber> = { 2422: "lv", 2423: "rv", 2424: "ra", 2425: "la" };
  const blood = new Map<Chamber, T.Mesh<T.BufferGeometry, T.MeshPhongMaterial>>();
  const ghost = tissue.clone();
  ghost.uniforms = uniforms;
  ghost.transparent = true;
  ghost.depthWrite = false;
  ghost.blending = T.AdditiveBlending;
  ghost.side = T.FrontSide;
  ghost.fragmentShader = fragmentShader.replace(
    "gl_FragColor=vec4(c,1.);",
    "gl_FragColor=vec4(c,.065+.18*edge);",
  );
  const key = new T.DirectionalLight(0xfff1de, 2.3);
  key.position.set(-3, 5, 4);
  const rim = new T.DirectionalLight(0xffc1bb, 1.4);
  rim.position.set(3, 1, -1);
  cavities.add(key, rim, new T.AmbientLight(0xffffff, 0.62));
  const greatRed = [3413, 3411, 3417, 3483, 3479, 3427, 2925, 2933, 3020];
  const greatBlue = [2966, 3019, 2924, 3645, 3441];
  function type(id: string, name: string) {
    const i = Number(id.slice(2));
    if (chambers[i]) return 8;
    if ([2428, 2438, 2439].includes(i)) return 0;
    if (greatRed.includes(i)) return 1;
    if (greatBlue.includes(i)) return 2;
    if (i === 2631) return 5;
    if (i >= 2632 && i <= 2737) return /vein|sinus/i.test(name) ? 4 : 3;
    if (/ rib$|thoracic vertebra$|clavicle$|sternum$|manubrium$/i.test(name)) return 6;
    if (id.startsWith("BP3D3")) return 7;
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
          if (k === 8) {
            const id = chambers[Number(p.id.slice(2))];
            g.computeBoundingBox();
            const center = g.boundingBox!.getCenter(new T.Vector3());
            g.translate(-center.x, -center.y, -center.z);
            const m = new T.Mesh(
              g,
              new T.MeshPhongMaterial({
                color: id[0] === "l" ? 0xea5744 : 0x417eca,
                shininess: 50,
                specular: 0x60504a,
                side: T.DoubleSide,
              }),
            );
            m.position.copy(center);
            blood.set(id, m);
            cavities.add(m);
          } else geometry.push(g);
        }
      }),
    );
    if (signal.aborted) return;
    const combined = mergeGeometries(geometry);
    const mesh = new T.Mesh(combined, body ? context : tissue);
    (body ? ribs : heart).add(mesh);
  }
  await build(atlas, false);
  return {
    heart,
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
    ) {
      cavities.visible = inside;
      (heart.children[0] as T.Mesh).material = inside ? ghost : tissue;
      if (inside)
        for (const [id, mesh] of blood) {
          mesh.material.emissive.setHex(room === id ? (id[0] === "l" ? 0x84210a : 0x143973) : 0);
          mesh.material.color.setHex(
            id[0] === "l" ? (id === room ? 0xff6047 : 0xa3483c) : id === room ? 0x549afa : 0x335d9b,
          );
          mesh.scale.setScalar(Math.cbrt(atPhase(cycle.volume[id], phase) / cycle.summary.endDiastolic[id]));
        }

      uniforms.squeeze.value = (1 - stroke(cycle, phase)) / 0.61;
      uniforms.atrium.value = 1 - atPhase(cycle.volume.la, phase) / cycle.summary.endDiastolic.la;
      uniforms.breath.value = (1 - Math.cos(breath * 2 * Math.PI)) * 0.5;
      uniforms.deficit.value = 1 - model.met;
      uniforms.flow.value = phase * 6.283;
      uniforms.highlight.value = hot ? 1 : 0.2 * pulse(phase, cycle);
    },
    dispose() {
      ghost.dispose();
      for (const m of blood.values()) {
        m.geometry.dispose();
        m.material.dispose();
      }
      grain.dispose();
      tissue.dispose();
      context.dispose();
      for (const group of [heart, ribs]) group.children.forEach((m) => (m as T.Mesh).geometry.dispose());
    },
  };
}
