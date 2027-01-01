import * as T from "three";
import { inlets } from "./atrialInlets";
import { wallGrain, sampleGrain } from "./wallGrain";
import { leafletIds } from "./valveParts";
import { headKeys, heads } from "./supports";
import { lighting, motion } from "../surfaces/light";
import { CHAMBERS, VALVES, atPhase, type Chamber, type HeartCycle, type Valve } from "../simulation/heart";

// Best-fit plane through the centres of the four source cavities. The
// offset is in the same local millimetres used by the heart renderer.
export const fourChamberNormal = new T.Vector3(0.259, 0.905, 0.338).normalize();
// At the aortic root a parallel cut leaves a band of myocardium over
// the path into the valve. Tip the slice towards the left ventricle
// between the two neighbouring valve levels, returning to the original
// plane before reaching the pulmonary root. Keep dot(n,base) equal
// to one so the slider still measures distance along the original axis.
const tiltTowardLeft = new T.Vector3(1, 0, 0).projectOnPlane(fourChamberNormal).normalize();
export function outletNormal(height: number, out: T.Vector3) {
  const amount = T.MathUtils.smoothstep(height, -22, -2) * (1 - T.MathUtils.smoothstep(height, -2, 16));
  return out.copy(fourChamberNormal).addScaledVector(tiltTowardLeft, 0.155 * amount);
}
// A plane through the aortic root can miss the contracting left
// ventricle entirely. Continue the cut along its long axis on the
// far side of the valve. While we open the wall, no tissue point
// should disappear and then reappear. Keep the slope below one.
export const outletDepthAt = (height: number) =>
  Math.max(0, Math.min(22, (height + 26) * 0.92)) * (1 - T.MathUtils.smoothstep(height, -2, 16));
const shoulder = 3,
  flank = 29;
export function sectionDistance(point: T.Vector3, normal: T.Vector3, height: number) {
  const weight = T.MathUtils.smoothstep(point.dot(tiltTowardLeft), shoulder, flank);
  return (
    T.MathUtils.lerp(point.dot(normal), point.dot(fourChamberNormal) + outletDepthAt(height), weight) - height
  );
}
// Only this direction curves. Use matching strips for blood and muscle.
export function cutSheet() {
  const up = new T.Vector3().crossVectors(fourChamberNormal, tiltTowardLeft);
  return new T.PlaneGeometry(265, 265, 160).applyMatrix4(
    new T.Matrix4().makeBasis(tiltTowardLeft, up, fourChamberNormal),
  );
}
const profile = `
 uniform float cutBack;
 const vec3 cutAxis=vec3(${fourChamberNormal.toArray().join(",")});
 const vec3 lateralAxis=vec3(${tiltTowardLeft.toArray().join(",")});
 float surfacePoint(vec3 p){
   float bank=smoothstep(${shoulder.toFixed(1)},${flank.toFixed(1)},dot(p,lateralAxis));
   return mix(dot(p,planeNormal), dot(p,cutAxis)+cutBack,bank);
 }
`;
export const sliceVertex = `
 ${profile}
 vec3 onCut(vec3 point){return point-cutAxis*surfacePoint(point);}
 vec3 faceDirection(vec3 point){
    vec3 stepAlong=lateralAxis*.5;
    return normalize(cutAxis+lateralAxis*(surfacePoint(point+stepAlong)-surfacePoint(point-stepAlong)));
 }
`;
// Keep the valve depths. At the closed end, clear the last of the arch
// (~61.5 mm) with a small margin so the first drag cuts actual tissue.
export const cutAt = (wall: number) =>
  // Reach the inlet openings behind the front of the valve rings.
  // Leave the two shallower outflow views unchanged.
  -23 -
  10.6 * (1 - T.MathUtils.smoothstep(wall, 0, 23)) +
  wall * (0.67 + (0.48 * wall) / 100) -
  0.0081 * Math.max(0, wall - 40) ** 2;
// The inflow valves and the two outflow valves lie at different depths.
export function viewForValve(k: Valve) {
  return k === "aortic" ? 23 : k === "pulmonary" ? 38 : 7;
}
export function contraction(cycle: HeartCycle, phase: number, id: "lv" | "rv") {
  const fill = atPhase(cycle.volume[id], phase) / cycle.summary.endDiastolic[id];
  // The cast also descends and twists. Match its *relative* loss of
  // volume after that motion, leaving the annulus and outflow behind.
  return 1 - Math.pow(Math.min(1, Math.max(0.18, fill)), id === "lv" ? 0.62 : 0.52);
}

export const parts = [null, "wall", "supports", ...CHAMBERS, ...VALVES, "ridges", ...headKeys] as const;
export type HeartPart = (typeof parts)[number];
export const partId = (part: HeartPart) => parts.indexOf(part);
// Append fine targets after the existing section IDs. Pulse has a
// separate six-slot hit map when a valve occupies its own view.
export const chamberParts = [
  ...parts,
  ...leafletIds,
  "lv-blood",
  "rv-blood",
  "lv-cell",
  "rv-cell",
  "la-blood",
  "ra-blood",
  "aorta-lining",
  "trunk-lining",
  ...inlets.map((p) => p.id),
] as const;
export const arteryRoom = (key: string) =>
  key === "aorta-lining" ? "lv" : key === "trunk-lining" ? "rv" : undefined;
export type ChamberPart = (typeof chamberParts)[number];
export const chamberPartId = (id: ChamberPart) => chamberParts.indexOf(id);
const supportRooms = new Map(headKeys.map((k) => [partId(k), partId(heads[k].room)]));
// In a ventricle or in the four-chamber cut the fine branches can be less than a pixel wide.
// Only a tap on the wall behind a visible bundle gets any tolerance.
// Use the nearest branch of this side. A cell or a leaflet at the
// centre stays selectable even when cords cross the same small tile.
export function supportHit(pixels: Uint8Array, radius: number, room: number) {
  const size = radius * 2 + 1;
  const center = pixels[4 * radius * (size + 1)];
  const backWall = room === 0 && (center === partId("lv") || center === partId("rv"));
  if (center !== partId("wall") && !backWall) return center;
  let best = radius * radius + 1,
    hit = center;
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const d = x * x + y * y;
      if (d >= best) continue;
      const id = pixels[4 * ((y + radius) * size + x + radius)];
      if (room ? supportRooms.get(id) === room : supportRooms.has(id)) {
        best = d;
        hit = id;
      }
    }
  }
  return hit;
}
export const pickGLSL = `
 uniform float focus,picking;
 vec4 idColor(float key){return vec4(key/255.,0.,0.,1.);}
 float emphasis(float key){return focus<.5||abs(focus-key)<.1?1.:.17;}
`;

// The pulmonary lining uses a CPU morph so a tap hits the same
// narrowing wall that is visible through the valve. Use the chamber
// axis below, in the atlas coordinate frame before the heart turns.
// Fit the taper to each atlas cavity. The wider right chamber wraps
// around the left. Its free wall moves towards the septum as it empties.
const leftWall = {
  base: new T.Vector3(8, -27, -18),
  axis: new T.Vector3(29, -24, 32).normalize(),
  atrium: new T.Vector3(-6, -16, -33),
  taper: new T.Vector2(26, 37),
  bias: 0,
};
const rightWall = {
  base: new T.Vector3(-20, -29, 10),
  axis: new T.Vector3(32, -16, 31).normalize(),
  atrium: new T.Vector3(-35, -19, -4),
  taper: new T.Vector2(37, 50),
  bias: 6,
};
function wallOffset(w: typeof leftWall, p: T.Vector3, radial: T.Vector3) {
  radial.subVectors(p, w.base);
  const along = radial.dot(w.axis);
  radial.addScaledVector(w.axis, -along);
  const influence =
    T.MathUtils.smoothstep(along, -3, 12) *
    (1 - T.MathUtils.smoothstep(radial.length(), w.taper.x, w.taper.y));
  return radial.addScaledVector(septal, -w.bias).multiplyScalar(influence);
}
const septal = new T.Vector3(1, 0, -1).projectOnPlane(rightWall.axis).normalize();
export function rightWallOffset(p: T.Vector3, radial: T.Vector3) {
  return wallOffset(rightWall, p, radial).multiplyScalar(1 - T.MathUtils.smoothstep(p.x - p.z, -10, 10));
}
const innerLeft = new T.Vector3(),
  innerRight = new T.Vector3();
// The valve plane already descends during ejection, increasing the
// space above it. Only apply the remaining volume change to each atrium.
// The two factors fit the envelopes of the atlas, not patient data.
export function atrialPull(c: HeartCycle, t: number, out: T.Vector2) {
  const full = c.summary.endDiastolic;
  const base = (atPhase(c.volume.lv, t) - c.summary.endSystolic.lv) / full.lv;
  const l = atPhase(c.volume.la, t) / full.la;
  const r = atPhase(c.volume.ra, t) / full.ra;
  return out.set(
    1 - Math.pow(Math.min(1, l / (1 - 0.36 * base)), 0.42),
    1 - Math.pow(Math.min(1, r / (1 - 0.28 * base)), 0.56),
  );
}
const upper = new T.Vector3();
function atrialOffset(w: typeof leftWall, p: T.Vector3, amount: number) {
  const height = upper.subVectors(w.base, p).dot(w.axis);
  upper.subVectors(p, w.atrium);
  return upper.multiplyScalar(
    amount * T.MathUtils.smoothstep(height, 1, 11) * (1 - T.MathUtils.smoothstep(upper.length(), 31, 53)),
  );
}
export function narrowWalls(p: T.Vector3, left: number, right: number, atrialDraw: T.Vector2) {
  const weight = T.MathUtils.smoothstep(p.x - p.z, -10, 10);
  // Measure both offsets before moving the point.
  rightWallOffset(p, innerRight);
  wallOffset(leftWall, p, innerLeft);
  innerLeft.multiplyScalar(left * weight).add(atrialOffset(leftWall, p, atrialDraw.x * weight));
  innerRight.multiplyScalar(right).add(atrialOffset(rightWall, p, atrialDraw.y * (1 - weight)));
  return p.sub(innerLeft).sub(innerRight);
}

// Both faces belong to one continuous sheet. Follow the outside as a
// single envelope while the two inner faces squeeze independently.
// Average the facing direction along neighbouring triangles so texture
// and small ridges do not turn into dimples as the muscle thickens.
export function wallFacing(g: T.BufferGeometry) {
  const { position, normal, kind } = g.attributes;
  const side = new Float32Array(position.count),
    sum = new Float32Array(side.length),
    degree = new Uint16Array(side.length);
  const p = new T.Vector3(),
    n = new T.Vector3();
  for (let i = 0; i < side.length; i++) {
    if (kind.getX(i) > 0) {
      side[i] = 1;
      continue;
    }
    p.fromBufferAttribute(position, i);
    const wall = p.x > p.z ? leftWall : rightWall;
    p.sub(wall.base).projectOnPlane(wall.axis).normalize();
    side[i] = T.MathUtils.smoothstep(p.dot(n.fromBufferAttribute(normal, i)), -0.42, 0.32);
  }
  const index = g.index?.array;
  if (index) {
    for (let pass = 0; pass < 5; pass++) {
      sum.fill(0);
      for (let j = 0; j < index.length; j += 3) {
        const a = index[j],
          b = index[j + 1],
          c = index[j + 2];
        if (kind.getX(a) > 0) continue;
        if (!pass) {
          degree[a]++;
          degree[b]++;
          degree[c]++;
        }
        sum[a] += side[b] + side[c];
        sum[b] += side[a] + side[c];
        sum[c] += side[a] + side[b];
      }
      for (let j = 0; j < side.length; j++)
        if (degree[j]) side[j] = 0.48 * side[j] + (0.26 * sum[j]) / degree[j];
    }
  }
  return new T.BufferAttribute(side, 1);
}
const vector = (v: T.Vector3 | T.Vector2) =>
  "vec" +
  v.toArray().length +
  "(" +
  v
    .toArray()
    .map((x) => x.toFixed(9))
    .join(",") +
  ")";
function pull(w: typeof leftWall) {
  return (
    "narrow(p-" +
    vector(w.base) +
    "," +
    vector(w.axis) +
    "," +
    vector(w.taper) +
    "," +
    vector(septal.clone().multiplyScalar(w.bias)) +
    ")"
  );
}
// The wall, its cut face, attachments, camera and blood share these
// offsets before the whole heart twists. This illustrates motion only.
export const sectionMotion = `
uniform vec2 shortening,atrialDraw;
vec3 atrialOffset(vec3 q,vec3 start,vec3 axis,vec3 centre){
 float rise=dot(start-q,axis);
 vec3 local=q-centre;
 return local*(smoothstep(1.,11.,rise)*(1.-smoothstep(31.,53.,length(local))));
}
vec3 narrow(vec3 q,vec3 axis,vec2 taper,vec3 bias){
 float along=dot(q,axis);
 vec3 radial=q-along*axis;
 float influence=smoothstep(-3.,12.,along)*(1.-smoothstep(taper.x,taper.y,length(radial)));
 return (radial-bias)*influence;
}
void wallPose(inout vec3 p,inout vec3 n,float squeeze,float atrium,float facing){
 vec3 l=${pull(leftWall)}*shortening.x;
 vec3 r=${pull(rightWall)}*shortening.y;
 float leftWeight=smoothstep(-10.,10.,p.x-p.z);
 vec3 inner=mix(r,l,leftWeight);
 vec3 la=atrialOffset(p,${vector(leftWall.base)},${vector(leftWall.axis)},${vector(leftWall.atrium)});
 vec3 ra=atrialOffset(p,${vector(rightWall.base)},${vector(rightWall.axis)},${vector(rightWall.atrium)});
 vec3 axis=normalize(vec3(.536,-.431,.738)), q=p-vec3(-5.6,-35.9,-5.1);
 float d=dot(q,axis);
 vec3 envelope=(q-axis*d)*(.10*(shortening.x+shortening.y));
 p-=mix(inner,envelope*smoothstep(-12.,22.,d),facing)+mix(ra*atrialDraw.y,la*atrialDraw.x,leftWeight);
 contract(p,n,squeeze,atrium);
}
void deform(inout vec3 p,inout vec3 n,float squeeze,float atrium){
 wallPose(p,n,squeeze,atrium,0.);
}
`;
// The close-up keeps the blood optically thin for inspection.
// Let the colour of that chamber fill the distance between surfaces.
export const throughBlood = `
uniform vec2 oxygenShade;
vec3 inBlood(vec3 c,vec3 eye,float room){
  float dye=room<4.5?oxygenShade.y:oxygenShade.x;
  float path=max(0.,length(eye)-4.);
  vec3 haze=mix(vec3(.168,.012,.044),vec3(.265,.027,.021),dye);
  return mix(haze,c,exp(-path*vec3(.012,.023,.020)));
}
`;
export const cutGLSL = `
uniform float plane;
uniform vec3 planeNormal;
${profile}
float acrossCut(vec3 p){return surfacePoint(p)-plane;}
`;
export const chamberCenters: Record<Chamber, T.Vector3> = {
  la: new T.Vector3(-6.183, -14.518, -33.525),
  lv: new T.Vector3(22.797, -38.784, -1.65),
  ra: new T.Vector3(-36.515, -20.49, -4.942),
  rv: new T.Vector3(-4.358, -36.889, 25.756),
};
export const papillary = new Map<number, Chamber>(headKeys.map((id) => [heads[id].mesh, heads[id].room]));

// Count intersections with the moving, clipped wall in the stencil buffer.
// The resulting cut face has the actual outline of muscle and septum. The
// openings in the anatomical wall stay open, including when viewed obliquely.
export function cutSurface(uniforms: Record<string, T.IUniform>) {
  const group = new T.Group();
  const side = (back: boolean) => {
    const op = back ? T.IncrementWrapStencilOp : T.DecrementWrapStencilOp;
    return new T.ShaderMaterial({
      side: back ? T.BackSide : T.FrontSide,
      depthWrite: false,
      depthTest: false,
      colorWrite: false,
      stencilWrite: true,
      stencilFunc: T.AlwaysStencilFunc,
      stencilZPass: op,
      stencilZFail: op,
      stencilFail: op,
      uniforms,
      vertexShader: `
      ${motion}
      ${sectionMotion}
      uniform float squeeze,atrium;
      attribute float kind,wallSide;
      varying vec3 local;
      varying float materialKind;
      void main(){
        vec3 p=position,n=normal;
        wallPose(p,n,squeeze,atrium,wallSide);
        local=p;
        materialKind=kind;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `
      ${cutGLSL}
      varying vec3 local;
      varying float materialKind;
      void main(){
        if(materialKind>.5||acrossCut(local)>0.)discard;
        gl_FragColor=vec4(0.);
      }`,
    });
  };
  const behind = side(true),
    ahead = side(false);
  const cutGrain = { value: null as T.Data3DTexture | null };
  const section = new T.ShaderMaterial({
    uniforms: { ...uniforms, cutGrain },
    stencilWrite: true,
    stencilRef: 0,
    stencilFunc: T.NotEqualStencilFunc,
    stencilZPass: T.ReplaceStencilOp,
    stencilFail: T.ReplaceStencilOp,
    stencilZFail: T.ReplaceStencilOp,
    vertexShader: `
       uniform vec3 planeNormal;uniform float plane;
       ${sliceVertex}
       varying vec3 pos,eye,N;
       void main(){
          vec3 here=onCut(position);
          pos=here+cutAxis*plane;
          vec4 mv=modelViewMatrix*vec4(here,1.);
          eye=-mv.xyz;
          N=normalMatrix*faceDirection(position);
          gl_Position=projectionMatrix*mv;
       }
     `,
    fragmentShader: `
       ${lighting}
       ${pickGLSL}
       ${motion}
       ${sectionMotion}
       ${sampleGrain}
       uniform float squeeze,atrium;
       varying vec3 pos,eye,N;
       void main(){
         if(picking>.5){gl_FragColor=idColor(1.);return;}
         // Pull the cut point back to the reference tissue. Reuse
         // the actual contraction so texture follows a held bundle.
         vec3 p=pos;
         for(int i=0;i<3;i++){
           vec3 q=p,n=vec3(0.,1.,0.);
           deform(q,n,squeeze,atrium);
           p+=pos-q;
         }
         float nearWall=fromSurface(p);
         float layer=field(.16*p);
         float fleck=field(p*1.43);
         vec2 root=p.xz-vec2(-7.,-3.);
         float lengthwise=dot(root,vec2(.67,.742))-.35*p.y;
         // Start with long strands following the lining. In thick
         // muscle a greater share of the bundles cross the cut face.
         float deep=smoothstep(.27,.94,nearWall+.11*(layer-.5));
         float fold=nearWall*6.1+1.44*layer+.19*fleck;
         vec3 grain=vec3(lengthwise*.199,fold*1.08,p.y*.153);
         float bundling=field(grain);
         float strands=field(vec3(.28*lengthwise,fold*3.1,.19*p.y)+bundling*.74);
         float across=field(vec3(.56*lengthwise,.37*fold,.72*p.y)+.5*layer+.5*bundling);
         float grainTone=mix(.63*bundling+.37*strands,.59*across+.41*fleck,deep*.88);
         float cleft=1.-smoothstep(.16,.37,grainTone);
         float split=smoothstep(.58,.83,grainTone);
         float rim=1.-smoothstep(.03,.37,nearWall);
         float sheen=smoothstep(.47,.82,.33*fleck+.49*strands+.18*layer);
         float tone=.47*grainTone+.25*layer+.12*fleck+.16*strands;
         vec3 pigment=mix(vec3(.52,.115,.128),vec3(.99,.535,.4),smoothstep(.08,.97,tone));
         pigment*=1.-.095*deep-.24*cleft;
         // Carry a little of the relief of the bundles into the moist
         // reflection. Use screen derivatives only for shading.
         float relief=grainTone*.13+.32*nearWall;
         vec2 slope=vec2(dFdx(relief),dFdy(relief))/max(fwidth(lengthwise),.16);
         vec3 raised=normalize(N+vec3(clamp(slope,vec2(-.34),vec2(.34)),0.));
         vec3 col=illuminate(p,eye,raised,pigment,.36,0.,0.,-1.);
         col+=vec3(.152,.112,.093)*(split+sheen*.69)+vec3(.089,.036,.034);
         // A damp, lighter broken edge where the cut meets a surface.
         col+=vec3(.32,.21,.16)*rim*(.48+1.15*sheen);
         gl_FragColor=vec4(col,emphasis(1.));
       }
     `,
  });
  const face = new T.Mesh(cutSheet(), section);
  face.name = "Cut through muscle";
  face.renderOrder = -10;
  group.add(face);
  let wall: T.BufferGeometry | undefined;
  const supports: T.Mesh[] = [];
  function include(g: T.BufferGeometry, part: "wall" | "ridges" | "supports") {
    if (part === "wall") wall = g;
    g.setAttribute(
      "wallSide",
      part === "wall"
        ? wallFacing(g)
        : new T.BufferAttribute(new Float32Array(g.attributes.position.count), 1),
    );
    for (const m of [behind, ahead]) {
      const copy = new T.Mesh(g, m);
      copy.renderOrder = m === behind ? -12 : -11;
      if (part === "supports") supports.push(copy);
      group.add(copy);
    }
  }
  function update(height: number, keepSupports: boolean) {
    // An intact head has no cut face. Don't count it in the wall stencil.
    for (const mask of supports) mask.visible = !keepSupports;
    if (group.visible && wall && !cutGrain.value) cutGrain.value = wallGrain(wall);
    face.position.copy(fourChamberNormal).multiplyScalar(height);
  }
  function dispose() {
    face.geometry.dispose();
    cutGrain.value?.dispose();
    section.dispose();
    behind.dispose();
    ahead.dispose();
  }
  return { group, include, update, dispose, material: section };
}
