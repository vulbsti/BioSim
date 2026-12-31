import { extendTips, type Branch } from "./arbor";
import twigs from "./pulmonaryTree.json" with { type: "json" };
const trees = twigs as unknown as Record<string, Branch[]>;
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { VesselGraph } from "../physical/vessel-flow";
import { refine } from "../pulse/refine";

type Link = { segment: number; from: T.Vector3; dir: T.Vector3; span: number; base: number; sign: number };
type Registry = Map<string, Link[]>;
// Parent indices precede their children. Once a link relies on an
// inferred gap or a detached component, the chain stops carrying flow.
export function connectedSegments(graph: VesselGraph) {
  const valid = new Uint8Array(graph.segments.length);
  for (const [i, s] of graph.segments.entries()) {
    valid[i] = +(
      (s.junction === "source" || s.junction === "contact") &&
      (s.parent === null || valid[s.parent] === 1)
    );
  }
  return valid;
}
export function stations(graph: VesselGraph) {
  const paths: Registry = new Map();
  const ends = new Float32Array(graph.segments.length);
  for (const [i, p] of graph.segments.entries()) {
    const route = paths.get(p.part) ?? [];
    const points = p.points;
    const sign = p.away ? 1 : -1;
    let at = p.parent === null ? 0 : ends[p.parent];
    // Stations start on the heart side of each pulmonary root. The sign
    // reverses travel for return paths and keeps tributaries continuous.
    let from = new T.Vector3().fromArray(points, 0).multiplyScalar(0.1);
    for (let j = 3; j < points.length; j += 3) {
      const to = new T.Vector3().fromArray(points, j).multiplyScalar(0.1);
      const dir = to.clone().sub(from);
      const span = dir.length();
      if (span > 0) {
        dir.divideScalar(span);
        route.push({ segment: i, from, dir, span, base: at, sign });
        at += span;
      }
      from = to;
    }
    paths.set(p.part, route);
    ends[i] = at;
  }
  return paths;
}
// Bucket neighbouring links along this vessel, preserving the atlas
// order at a fork. The previous projection is a point on the same
// path and gives an upper bound for the next vertex's search.
const blockSize = 12;
export function wallIndex(route: Link[]) {
  const size = blockSize;
  if (route.length <= size * 2) return;
  const boxes: T.Box3[] = [];
  const tip = new T.Vector3();
  for (let j = 0; j < route.length; j += size) {
    const box = new T.Box3();
    for (let k = j; k < Math.min(j + size, route.length); k++) {
      const { from, dir, span } = route[k];
      box.expandByPoint(from);
      box.expandByPoint(tip.copy(from).addScaledVector(dir, span));
    }
    boxes.push(box.expandByScalar(1e-6));
  }
  return { boxes, size, last: route[0].from.clone() };
}
// Project a real wall vertex onto its own part's centerline. Atlas
// branches can be very close to each other, so never use a neighboring
// vessel to decide which way the color on this one should move.
export function locate(p: T.Vector3, route: Link[], index?: ReturnType<typeof wallIndex>) {
  let near = index ? p.distanceToSquared(index.last) + 1e-6 : Infinity,
    segment = -1,
    best = 0;
  // This projection runs for every mapped wall vertex on first display.
  // Use the same dot product and squared residual without temporary vectors.
  const x = p.x,
    y = p.y,
    z = p.z;
  const size = index?.size ?? route.length;
  for (let b = 0, start = 0; start < route.length; b++, start += size) {
    if (index) {
      const { min, max } = index.boxes[b];
      const u = Math.max(0, min.x - x, x - max.x),
        v = Math.max(0, min.y - y, y - max.y),
        w = Math.max(0, min.z - z, z - max.z);
      if (u * u + v * v + w * w > near) continue;
    }
    const end = Math.min(route.length, start + size);
    for (let j = start; j < end; j++) {
      const { from, dir, span, base, sign, segment: id } = route[j];
      const dx = x - from.x,
        dy = y - from.y,
        dz = z - from.z;
      const t = Math.min(span, Math.max(0, dx * dir.x + dy * dir.y + dz * dir.z));
      const rx = dx - dir.x * t,
        ry = dy - dir.y * t,
        rz = dz - dir.z * t;
      const d = rx * rx + ry * ry + rz * rz;
      if (d < near) {
        near = d;
        segment = id;
        best = (base + t) * sign;
        index?.last.copy(from).addScaledVector(dir, t);
      }
    }
  }
  return { mm: best, segment };
}
export function alongRoute(p: T.Vector3, route: Link[]) {
  return locate(p, route).mm;
}
export function wallsOn(
  paths: Registry,
  structures: Map<string, T.BufferGeometry>,
  ids: string[],
  byPiece = false,
  segments?: ReadonlySet<number>,
) {
  const pieces: T.BufferGeometry[] = [];
  const used: string[] = [];
  const v = new T.Vector3();
  for (const id of ids) {
    const source = structures.get(id);
    const route = paths.get(id);
    if (!source || !route?.length) continue;
    const g = refine(source, source.getAttribute("position").count > 280 ? 2 : 1);
    const p = g.getAttribute("position");
    const distance = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const match = locate(v.fromBufferAttribute(p, i), route);
      distance[i] = segments && !segments.has(match.segment) ? -1e6 : match.mm;
    }
    g.setAttribute("station", new T.BufferAttribute(distance, 1));
    if (byPiece) used.push(id);
    pieces.push(extendTips(g, trees[id.slice(2)], route[0].sign));
  }
  if (!pieces.length) return;
  const g = mergeGeometries(pieces, byPiece);
  if (byPiece) g.userData.atlasPieces = used;
  for (const p of pieces) p.dispose();
  return g;
}
export function perfusion(g: T.BufferGeometry, warm: boolean, length = 52, trace = false) {
  const uniforms = {
    sweep: { value: 0 },
    speed: { value: 0 },
    accent: { value: 0 },
    oxygen: { value: 1 },
    warm: { value: +warm },
    wave: { value: length },
    alpha: { value: 1 },
    retreat: { value: 0 },
    course: { value: 0 },
    upper: { value: 2000 },
    lower: { value: 0 },
  };
  const m = new T.ShaderMaterial({
    defines: trace ? { TRACE_COURSE: 1 } : {},
    uniforms,
    vertexShader: `
 attribute float station;
 #ifdef LUNG_PATH
 uniform float inflate;
 #endif
 varying float s;
 varying vec3 pos,eye,n;
 void main(){
  vec3 point=position;
  #ifdef LUNG_PATH
  float base=1.-smoothstep(1200.,1430.,point.y);
  float fill=inflate*smoothstep(12.,58.,abs(station));
  point.xz*=1.+(.014+.032*base)*fill*(1.-smoothstep(1370.,1450.,point.y));
  point.y-=16.*fill*base;
  #endif
  vec4 p=modelViewMatrix*vec4(point,1.);
  gl_Position=projectionMatrix*p;
  eye=-p.xyz;n=normalMatrix*normal;
  pos=position;s=station;
 }`,
    fragmentShader: `
 varying float s;
 varying vec3 pos,eye,n;
 uniform float warm,sweep,speed,oxygen,wave,accent,alpha,upper,lower,retreat,course;
 #ifdef INSULIN_PATH
uniform vec4 passage;
uniform vec2 spanMm;
#endif
#ifdef CIRCUIT_FLOW
uniform vec2 nearHeart;
 uniform vec3 cursor;
 uniform float inPassage;
 #endif
 void main(){
  if(pos.y<lower||pos.y>upper)discard;
  vec3 v=normalize(eye),N=normalize(n);
  vec3 key=normalize(vec3(-.5,.78,.65));
  float d=clamp(.29+.7*dot(key,N),0.,1.);
  float edge=pow(1.-clamp(dot(v,N),0.,1.),2.);
  float glint=pow(max(dot(normalize(key+v),N),0.),34.);
  float u=s/wave-sweep;
  float gr=sin(dot(pos,vec3(.37,.45,.36))+sin(dot(pos,vec3(-1.2,1.,.4))));
  float ribbon=.5+.5*sin(6.2832*u+.17*gr);
  float fine=pow(.5+.5*cos(6.2832*u*3.+.34*gr+dot(N,vec3(3.,-5.,6.))),6.);
  vec3 pigment=mix(vec3(.052,.211,.395),vec3(.535,.085,.067),warm);
  vec3 lit=mix(vec3(.32,.83,1.),vec3(1.,.48,.23),warm);
  #ifdef LUNG_PATH
  pigment=mix(vec3(.34,.025,.093),vec3(.784,.15,.063),warm)*(.58+.55*oxygen);
  lit=mix(vec3(.92,.25,.435),vec3(1.,.64,.315),warm);
  #endif
  vec3 c=pigment*(.52+.66*d+.019*gr)+lit*(.18*edge+.048*d*d+.038);
  float stream=(.052+.39*pow(ribbon,4.)+.18*fine)*speed;
  #ifdef CIRCUIT_FLOW
  // In the great vessels, the moving ridge waits for outflow or return.
  // Blend the light fields rather than interpolating two wrapping clocks.
  float crest=.5+.5*cos(6.2832*(s/wave-nearHeart.x)+.17*gr);
  float root=(.08+.83*pow(crest,4.))*nearHeart.y;
  stream=mix(root,stream,smoothstep(29.,152.,abs(s)));
  float front=1.-smoothstep(6.,46.,distance(pos,cursor));
  c+=inPassage*(.13*lit+vec3(1.,.82,.5)*front*(.63+.47*d));
  #endif
  c+=lit*stream*(.52+.48*oxygen);
  c+=lit*accent*(.074+.32*edge)+vec3(.85,.96,1.)*glint*.2;
  #ifdef TRACE_COURSE
  // One pass along the mapped tree per beat, independent of local velocity.
  float lead=fract((s/675.-course)+.5)-.5;
  float band=1.-smoothstep(.0,.097,abs(lead));
  c+=vec3(1.,.67,.287)*band*speed*(.65+.55*d);
  #endif
  #ifdef INSULIN_PATH
// Signed station along the registered surface. Only the part between
// the chosen tributary and the actual junction carries this sample.
float covered=step(spanMm.x,s)*step(s,spanMm.y);
vec3 mint=vec3(.12,1.,.78), amber=vec3(1.,.57,.12);
float both=step(passage.w,s);
vec3 tint=mix(mint,amber,passage.z);
float dist=passage.x-s;
float here=1.-smoothstep(.0,passage.y,abs(dist));
float trail=smoothstep(-passage.y*.38,passage.y,dist);
vec3 weave=mix(mint,amber,.5+.5*sin(s*.39+N.x*7.+N.y*2.+sweep));
tint=mix(tint,weave,both);
c=mix(c,c*.41+tint*(.12+.17*d+.087*edge+.19*stream+.28*trail)+
  here*(tint*.96+vec3(.65,.8,.72)*(.32+.17*glint)),covered);
#endif
float fade=smoothstep(lower,lower+24.,pos.y)*smoothstep(0.,20.,upper-pos.y);
  float back=retreat*smoothstep(130.,176.,s);
 gl_FragColor=vec4(c,alpha*fade*(1.-back));
 }`,
  });
  const mesh = new T.Mesh(g, m);
  return mesh;
}
export function highlight(m: T.ShaderMaterial, selected: boolean, muted: boolean) {
  m.uniforms.alpha.value = muted ? 0.085 : 1;
  m.uniforms.accent.value = +selected;
  m.transparent = muted;
  m.depthWrite = !muted;
}
