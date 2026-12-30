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
export const sliceVertex = `
 const vec3 cutAxis=vec3(${fourChamberNormal.toArray().join(",")});
 vec3 onCut(vec3 point){return point-cutAxis*dot(point,planeNormal);}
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
  return 1 - Math.pow(Math.min(1, Math.max(0.18, fill)), 0.395);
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
const rvBase = new T.Vector3(-20, -29, 10);
const rvAxis = new T.Vector3(32, -16, 31).normalize();
export function rightWallOffset(p: T.Vector3, radial: T.Vector3) {
  radial.subVectors(p, rvBase);
  const along = radial.dot(rvAxis);
  radial.addScaledVector(rvAxis, -along);
  return radial.multiplyScalar(
    T.MathUtils.smoothstep(along, -3, 18) *
      (1 - T.MathUtils.smoothstep(radial.length(), 15, 34)) *
      (1 - T.MathUtils.smoothstep(p.x - p.z, -10, 10)),
  );
}

// The wall, its cut face, supporting structures and flow share this motion.
// Pull the inner wall radially toward each chamber's long axis. Keep the
// valve ring and outer epicardium anchored to the shared twist. This is a
// display deformation, not a reconstruction of myocardial strain.
export const sectionMotion = `
uniform vec2 shortening;
vec3 narrow(vec3 q,vec3 axis,float fraction){
 float along=dot(q,axis);
 vec3 radial=q-along*axis;
 float influence=smoothstep(-3.,18.,along)*(1.-smoothstep(15.,34.,length(radial)));
 return radial*(influence*fraction);
}
void deform(inout vec3 p,inout vec3 n,float squeeze,float atrium){
 vec3 l=narrow(p-vec3(8.,-27.,-18.),normalize(vec3(29.,-24.,32.)),shortening.x);
 vec3 r=narrow(p-vec3(${rvBase
   .toArray()
   .map((v) => v.toFixed(1))
   .join(",")}),vec3(${rvAxis.toArray().join(",")}),shortening.y);
 p-=mix(r,l,smoothstep(-10.,10.,p.x-p.z));
 contract(p,n,squeeze,atrium);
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
float acrossCut(vec3 p){return dot(p,planeNormal)-plane;}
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
      attribute float kind;
      varying vec3 local;
      varying float materialKind;
      void main(){
        vec3 p=position,n=normal;
        deform(p,n,squeeze,atrium);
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
          N=normalMatrix*normalize(planeNormal);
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
  const face = new T.Mesh(new T.PlaneGeometry(265, 265), section);
  face.name = "Cut through muscle";
  face.renderOrder = -10;
  face.geometry.applyQuaternion(
    new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), fourChamberNormal),
  );
  group.add(face);
  let wall: T.BufferGeometry | undefined;
  const supports: T.Mesh[] = [];
  function include(g: T.BufferGeometry, part: "wall" | "ridges" | "supports") {
    if (part === "wall") wall = g;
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
