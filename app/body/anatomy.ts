import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { loadAtlas } from "../atlas-loader";
import type { Part } from "../anatomy";
import { createAnatomyIndex } from "../physical/anatomy-view";
import { decodeModelResponse } from "../model-download";
import { type Region } from "./organs";
import { refine } from "../pulse/refine";
import type { Frame, Case } from "./model";

const colors: Record<Region, string> = {
  brain: "#efa895",
  heart: "#fc5f4b",
  lungs: "#df9496",
  liver: "#af4b41",
  pancreas: "#ffcc6e",
  gut: "#e59372",
  stomach: "#ffb789",
  bladder: "#ffc46e",
  kidneys: "#e76746",
  muscle: "#ba5440",
  skin: "#86c4e7",
  bones: "#e9d9b5",
  vessels: "#f75043",
};
export type Piece = Region | "veins" | "airway" | "ureters";
export function region(k: Piece): Region {
  return k === "veins" ? "vessels" : k === "airway" ? "lungs" : k === "ureters" ? "kidneys" : k;
}
export function classify(p: Part, index: ReturnType<typeof createAnatomyIndex>): Piece | undefined {
  const { name: n, id } = p;
  if (id.startsWith("BP3D3-")) return "lungs";
  if (id === "FJ2810") return "skin";
  if (["FJ2428", "FJ2438", "FJ2439"].includes(id)) return "heart";
  if (index.groups.liver.has(id)) return "liver";
  if (index.groups.brain.has(id)) return "brain";
  if (/^(left |right )?(main bronchus( proper)?|trachea)$/i.test(n)) return "airway";
  if (n === "Pancreas") return "pancreas";
  if (n === "Stomach") return "stomach";
  if (n === "Urinary bladder") return "bladder";
  if (/ kidney$/i.test(n)) return "kidneys";
  if (/ ureter$/i.test(n)) return "ureters";
  if (/colon|rectum|ileum|jejunum|duodenum|cecum/i.test(n) && p.system === "digestive") return "gut";
  if (p.system === "arterial") return "vessels";
  if (p.system === "venous") return "veins";
  if (p.system === "skeletal" || p.system === "connective") return "bones";
  if (p.system === "muscular") return "muscle";
}
const vert = `
uniform float beat,breath,fill,meal;
uniform vec3 deform;
attribute float lobe;
varying vec3 N,E,P;
void main(){
 vec3 p=position;P=p;
 if(deform.x>0.5){
 vec3 q=p-vec3(20.,1310.,22.);
 float w=1.-smoothstep(-46.,30.,q.y);
 p.xz-=q.xz*beat*.104*w;p.y+=beat*8.*w;
 }
 if(deform.y>0.5){
 float w=1.-smoothstep(1200.,1430.,p.y);
 float expansion=breath*(1.+lobe*.054);
 p.xz*=1.+(.024+.022*w)*expansion;p.y-=w*expansion*16.;
 }
 if(deform.z>1.5)p.y+=(p.y-1118.)*meal*.14;
 else if(deform.z>.5)p=vec3(0.,868.,-7.)+(p-vec3(0.,868.,-7.))*fill;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 N=normalMatrix*normal;E=-mv.xyz;
}`;
const frag = `
uniform vec3 base;
uniform float ghost,signal,beat;
varying vec3 N,E,P;
void main(){
 vec3 n=normalize(N),v=normalize(E),light=normalize(vec3(-.6,.8,.6));
 float edge=pow(1.-max(0.,dot(n,v)),2.);
 if(ghost>0.){
 gl_FragColor=vec4(base+vec3(.35,.045,0.)*max(0.,signal),ghost*(.09+.63*edge));return;
 }
 float speckle=sin(.51*P.x+sin(P.y*.6)+P.z*.5)*sin(P.z*.37+P.y*.71);
 float diffuse=max(0.,dot(n,light)*.78+.22);
 float rim=max(0.,dot(n,normalize(vec3(.84,.35,-.32))));
 float spec=pow(max(0.,dot(n,normalize(light+v))),32.);
 vec3 c=base*(.37+.72*diffuse+.36*rim+.035*speckle);
 c+=vec3(.49,.58,.75)*edge*.55+vec3(.94,.81,.65)*spec*.45;
 c+=max(0.,signal)*vec3(.34,.09,.017)*(.4+.6*beat);
 c=mix(c,vec3(.18,.36,.75),max(0.,-signal)*.56);
 gl_FragColor=vec4(c,1.);
}`;
export async function loadBody(signal: AbortSignal, progress?: (n: number) => void) {
  const a = await loadAtlas(signal),
    index = createAnatomyIndex(a);
  const bins = new Map<Piece, T.BufferGeometry[]>();
  // A replacement can leave a whole source chunk unused. Classify once
  // before downloading and count only the chunks this view actually uses.
  const chunks = a.chunks.map((ch) => ({ ch, parts: [] as [Part, Piece][] }));
  for (const part of a.parts) {
    const key = classify(part, index);
    if (key) chunks[part.chunk].parts.push([part, key]);
  }
  const needed = chunks.filter(({ parts }) => parts.length);
  const bytes = needed.reduce((sum, { ch }) => sum + ch.bytes, 0);
  let done = 0;
  await Promise.all(
    needed.map(async ({ ch, parts }) => {
      const zipped = !!ch.gzip && typeof DecompressionStream !== "undefined";
      const data = await decodeModelResponse(
        await fetch(zipped ? ch.gzip! : ch.url, { signal }),
        ch.bytes,
        zipped,
      );
      done += ch.bytes;
      if (!signal.aborted) progress?.(Math.round((done * 100) / bytes));
      for (const [p, k] of parts) {
        const g = new T.BufferGeometry();
        g.setAttribute(
          "position",
          new T.BufferAttribute(new Float32Array(data, p.positions, p.vertexCount * 3).slice(), 3),
        );
        g.setAttribute(
          "normal",
          new T.Int16BufferAttribute(new Int16Array(data, p.normals, p.vertexCount * 3), 3, true),
        );
        g.setIndex(new T.BufferAttribute(new Uint32Array(data, p.indices, p.indexCount), 1));
        g.scale(1000, 1000, 1000);
        if (k === "lungs") {
          const weight = /lower/i.test(p.name) ? 1 : /upper/i.test(p.name) ? -1 : 0;
          g.setAttribute("lobe", new T.BufferAttribute(new Float32Array(p.vertexCount).fill(weight), 1));
        }
        if (!bins.has(k)) bins.set(k, []);
        bins.get(k)!.push(["pancreas", "kidneys", "stomach", "bladder"].includes(k) ? refine(g, 1) : g);
      }
    }),
  );
  const pieces = new Map<Piece, T.Mesh<T.BufferGeometry, T.ShaderMaterial>>();
  for (const [k, gs] of bins) {
    const g = mergeGeometries(gs);
    if (k !== "lungs")
      g.setAttribute("lobe", new T.BufferAttribute(new Float32Array(g.getAttribute("position").count), 1));
    g.computeBoundingSphere();
    const hex = k === "veins" ? "#4f92f5" : k === "airway" || k === "ureters" ? "#ebc69d" : colors[region(k)];
    const m = new T.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        base: { value: new T.Color(hex).convertLinearToSRGB() },
        ghost: { value: 0 },
        signal: { value: 0 },
        beat: { value: 0 },
        breath: { value: 0 },
        fill: { value: 1 },
        meal: { value: 0 },
        deform: {
          value: new T.Vector3(+(k === "heart"), +(k === "lungs"), k === "stomach" ? 2 : +(k === "bladder")),
        },
      },
    });
    const mesh = new T.Mesh(g, m);
    mesh.name = k;
    pieces.set(k, mesh);
  }
  return pieces;
}
export type BodyMeshes = Awaited<ReturnType<typeof loadBody>>;
export function paint(
  pieces: BodyMeshes,
  focus: Region | null,
  f: Frame,
  rest: Frame,
  beat: number,
  breath: number,
  stage = -1,
  id: Case = "run",
  detail = false,
) {
  const signals: Partial<Record<Region, number>> = {
    muscle: Math.log2(f.muscleFlow / rest.muscleFlow),
    brain: Math.log2(f.brainFlow / rest.brainFlow),
    skin: Math.log2(f.skinFlow / rest.skinFlow),
    heart: Math.log2(f.output / rest.output),
    kidneys: Math.log2(f.urine / rest.urine),
    pancreas: Math.log2(f.insulin / rest.insulin),
    liver: Math.log2(f.portal / rest.portal),
    gut: f.gut / 30,
    stomach: f.stomach / 75 + f.water / 600,
    lungs: Math.log2(f.breaths / rest.breaths),
  };
  for (const [k, obj] of pieces) {
    const r = region(k),
      m = obj.material,
      u = m.uniforms,
      active = focus === r;
    let ghost = active
      ? 0
      : focus
        ? 0
        : r === "skin"
          ? 0.65
          : r === "bones"
            ? 0.16
            : r === "muscle"
              ? 0.16
              : r === "vessels"
                ? 0.85
                : 0;
    obj.visible = active || (!focus && (r !== "muscle" || f.muscleFlow > rest.muscleFlow * 1.1));
    if (stage === 2 && r === "vessels") {
      obj.visible = true;
      ghost = 0.21;
    }
    if (stage === 3 && r === "vessels") ghost = k === "veins" ? 0.44 : 0.65;
    if (stage === 3 && r === "skin") {
      obj.visible = true;
      ghost = 0.45;
    }
    if (stage === 3 && r === "heart") {
      obj.visible = true;
      ghost = 0;
    }
    if (focus === "kidneys" && r === "bladder") {
      obj.visible = true;
      ghost = 0.76;
    }
    if (detail) {
      const important =
        id === "meal" ? ["stomach", "gut", "liver", "pancreas"] : ["kidneys", "bladder", "stomach"];
      obj.visible = important.includes(r) || r === "bones" || r === "skin" || (id === "drink" && r === "gut");
      ghost = important.includes(r) ? 0 : r === "skin" ? 0.46 : r === "gut" ? 0.18 : 0.095;
    }
    if (id === "heat" && (!focus || focus === "skin")) {
      if (r === "skin") {
        ghost = 0.93;
        const t = Math.min(1, Math.max(0, (f.air - 24) / 16));
        u.base.value.setRGB(0.29 + 0.71 * t, 0.64 - 0.38 * t, 0.93 - 0.82 * t);
      } else if (obj.visible) ghost = r === "bones" ? 0.22 : r === "vessels" ? 0.34 : 0.23;
    } else if (r === "skin") u.base.value.set(colors.skin).convertLinearToSRGB();
    if (!obj.visible) continue;
    m.transparent = !!ghost;
    m.depthWrite = !ghost;
    m.blending = ghost ? T.AdditiveBlending : T.NormalBlending;
    u.ghost.value = ghost;
    u.signal.value = Math.max(-1, Math.min(1, signals[r] ?? 0));
    u.beat.value = beat;
    u.breath.value = breath * Math.min(2, f.tidal / 500);
    u.fill.value = 0.7 + Math.min(1.1, Math.cbrt(f.bladder / 600));
    u.meal.value = Math.min(1, f.stomach / 75 + f.water / 600);
  }
}
