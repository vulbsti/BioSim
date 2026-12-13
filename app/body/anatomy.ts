import { loadSurface, surfaces, type Surface } from "../surfaces/data";
import { lighting, motion } from "../surfaces/light";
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
  brain: "#e9ae94",
  heart: "#fc5f4b",
  lungs: "#ce8178",
  liver: "#af4b41",
  pancreas: "#d7965c",
  gut: "#d48469",
  stomach: "#bd735c",
  bladder: "#d39973",
  kidneys: "#a44636",
  muscle: "#a44a39",
  skin: "#86c4e7",
  bones: "#d5c7ac",
  vessels: "#f75043",
};
export const interior = {
  portal: ["liver", "#59d8ce", "Portal vein"],
  hepatic: ["liver", "#7599f7", "Hepatic veins"],
  ducts: ["liver", "#ffc75f", "Bile ducts"],
  supply: ["liver", "#f6755a", "Hepatic artery"],
  ventricles: ["brain", "#70c6ff", "Ventricles"],
  hippocampi: ["brain", "#ffac65", "Hippocampi"],
  callosum: ["brain", "#e4cdab", "Corpus callosum"],
} as const;
export type Interior = keyof typeof interior;
export type Lens = "Surface" | "Activity" | "Inside";
export type Piece = Region | Interior | "veins" | "airway" | "ureters";
function isInner(k: Piece): k is Interior {
  return k in interior;
}
export function region(k: Piece): Region {
  if (isInner(k)) return interior[k][0];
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
function innerPart(p: Part, k: Piece): Interior | undefined {
  if (k === "liver") {
    if (/portal vein/i.test(p.name)) return "portal";
    if (/hepatic vein/i.test(p.name)) return "hepatic";
    if (/duct|biliary/i.test(p.name)) return "ducts";
    if (/artery/i.test(p.name)) return "supply";
  }
  if (k === "brain") {
    if (/ventricle|cerebral aqueduct/i.test(p.name)) return "ventricles";
    if (/hippocampus/i.test(p.name)) return "hippocampi";
  }
  if (p.id === "FJ1742") return "callosum";
}
const vert = `
${motion}
#ifdef SURFACE
attribute float kind,contact,fat;
varying vec3 detail;
#endif
uniform float beat,breath,fill,meal;
uniform vec3 deform;
attribute float lobe;
varying vec3 N,E,P;
void main(){
 vec3 p=position;P=p;vec3 n=normal;
 #ifdef SURFACE
 detail=vec3(kind,contact,fat);
 #endif
 if(deform.x>0.5){
 vec3 origin=vec3(20.,1332.,22.);
 p-=origin;P=p;contract(p,n,beat,1.-beat);p+=origin;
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
 N=normalMatrix*n;E=-mv.xyz;
}`;
const frag = `
${lighting}
#ifdef SURFACE
varying vec3 detail;
#endif
uniform float coat;
uniform vec3 base;
uniform float ghost,signal,beat;
varying vec3 N,E,P;
void main(){
 vec3 n=normalize(N),v=normalize(E);
 float edge=pow(1.-clamp(dot(n,v),0.,1.),2.);
 if(ghost>0.){
 gl_FragColor=vec4(base+vec3(.35,.045,0.)*max(0.,signal),ghost*(.09+.63*edge));return;
 }
 #ifdef SURFACE
 vec3 c=illuminate(P,E,N,pigment(detail.x),coat,detail.y,detail.z,detail.x);
 #else
 vec3 c=illuminate(P,E,N,base,coat,0.,0.,-1.);
 #endif
 float activity=abs(signal);
 c=mix(c,signal>0.?vec3(1.,.39,.18):vec3(.18,.46,.97),activity*(.2+.25*edge+.08*beat));
 gl_FragColor=vec4(c,1.);
}`;
export async function loadBody(signal: AbortSignal, progress?: (n: number) => void) {
  const [a, display] = await Promise.all([
      loadAtlas(signal),
      Promise.all(surfaces.map((k) => loadSurface(k, signal))),
    ]),
    replacements = new Map<Surface, T.BufferGeometry | null>(surfaces.map((k, i) => [k, display[i]])),
    index = createAnatomyIndex(a);
  const bins = new Map<Piece, T.BufferGeometry[]>();
  // A replacement can leave a whole source chunk unused. Classify once
  // before downloading and count only the chunks this view actually uses.
  const chunks = a.chunks.map((ch) => ({ ch, parts: [] as [Part, Piece][] }));
  for (const part of a.parts) {
    let key = classify(part, index);
    if (part.id === "FJ1742" && replacements.get("brain")) key = "brain";
    if (key && replacements.get(key as Surface)) key = innerPart(part, key);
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
  for (const [k, g] of replacements) if (g) bins.set(k, [g]);
  const pieces = new Map<Piece, T.Mesh<T.BufferGeometry, T.ShaderMaterial>>();
  for (const [k, gs] of bins) {
    const special = !!replacements.get(k as Surface);
    const g = gs.length === 1 ? gs[0] : mergeGeometries(gs);
    if (k !== "lungs")
      g.setAttribute("lobe", new T.BufferAttribute(new Float32Array(g.getAttribute("position").count), 1));
    g.computeBoundingSphere();
    const hex =
      k in interior
        ? interior[k as Interior][1]
        : k === "veins"
          ? "#4f92f5"
          : k === "airway" || k === "ureters"
            ? "#ebc69d"
            : colors[region(k)];
    const m = new T.ShaderMaterial({
      defines: special ? { SURFACE: 1 } : {},
      side: k === "heart" ? T.DoubleSide : T.FrontSide,
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: {
        coat: {
          value:
            k === "bones"
              ? 0.13
              : k === "muscle"
                ? 0.27
                : k === "brain"
                  ? 0.4
                  : k === "lungs"
                    ? 0.36
                    : k === "liver"
                      ? 0.85
                      : 0.65,
        },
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
  lens: Lens = "Activity",
  reveal = 75,
  isolate: Interior | null = null,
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
                ? 0.34
                : 0;
    obj.visible = active || (!focus && (r !== "muscle" || f.muscleFlow > rest.muscleFlow * 1.1));
    if (stage === 2 && r === "vessels") {
      obj.visible = true;
      ghost = 0.12;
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
    if (lens === "Activity" && id === "heat" && (!focus || focus === "skin")) {
      if (r === "skin") {
        ghost = 0.93;
        const t = Math.min(1, Math.max(0, (f.air - 24) / 16));
        u.base.value.setRGB(0.29 + 0.71 * t, 0.64 - 0.38 * t, 0.93 - 0.82 * t);
      } else if (obj.visible) ghost = r === "bones" ? 0.22 : r === "vessels" ? 0.34 : 0.23;
    } else if (r === "skin") u.base.value.set(colors.skin).convertLinearToSRGB();
    if (k in interior) {
      obj.visible = active && lens === "Inside" && (!isolate || isolate === k);
      ghost = 0;
    } else if (active && lens === "Inside") {
      ghost = 0.02 + 0.72 * (1 - reveal / 100);
    }
    if (!obj.visible) continue;
    m.transparent = !!ghost;
    m.depthWrite = !ghost;
    m.blending = ghost ? T.AdditiveBlending : T.NormalBlending;
    u.ghost.value = ghost;
    u.signal.value = lens !== "Activity" || k in interior ? 0 : Math.max(-1, Math.min(1, signals[r] ?? 0));
    u.beat.value = beat;
    u.breath.value = breath * Math.min(2, f.tidal / 500);
    u.fill.value = 0.7 + Math.min(1.1, Math.cbrt(f.bladder / 600));
    u.meal.value = Math.min(1, f.stomach / 75 + f.water / 600);
  }
}
