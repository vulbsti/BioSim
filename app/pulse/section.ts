import * as T from "three";
import { leafletIds } from "./valveParts";
import { headKeys, heads } from "./supports";
import { lighting, motion } from "../surfaces/light";
import { CHAMBERS, VALVES, atPhase, type Chamber, type HeartCycle, type Valve } from "../simulation/heart";

// Best-fit plane through the centres of the four source cavities. The
// offset is in the same local millimetres used by the heart renderer.
export const fourChamberNormal = new T.Vector3(0.259, 0.905, 0.338).normalize();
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
] as const;
export const arteryRoom = (key: string) =>
  key === "aorta-lining" ? "lv" : key === "trunk-lining" ? "rv" : undefined;
export type ChamberPart = (typeof chamberParts)[number];
export const chamberPartId = (id: ChamberPart) => chamberParts.indexOf(id);
export const pickGLSL = `
 uniform float focus,picking;
 vec4 idColor(float key){return vec4(key/255.,0.,0.,1.);}
 float emphasis(float key){return focus<.5||abs(focus-key)<.1?1.:.17;}
`;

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
 vec3 r=narrow(p-vec3(-20.,-29.,10.),normalize(vec3(32.,-16.,31.)),shortening.y);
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
  const section = new T.ShaderMaterial({
    uniforms,
    stencilWrite: true,
    stencilRef: 0,
    stencilFunc: T.NotEqualStencilFunc,
    stencilZPass: T.ReplaceStencilOp,
    stencilFail: T.ReplaceStencilOp,
    stencilZFail: T.ReplaceStencilOp,
    vertexShader: `
       uniform vec3 planeNormal;uniform float plane;
       varying vec3 pos,eye,N;
       void main(){
          pos=position+planeNormal*plane;
          vec4 mv=modelViewMatrix*vec4(position,1.);
          eye=-mv.xyz;
          N=normalMatrix*normal;
          gl_Position=projectionMatrix*mv;
       }
     `,
    fragmentShader: `
       ${lighting}
       ${pickGLSL}
       uniform float squeeze;
       varying vec3 pos,eye,N;
       void main(){
         if(picking>.5){gl_FragColor=idColor(1.);return;}
         vec3 p=pos;
         p.y-=squeeze*9.*(1.-smoothstep(-47.,22.,p.y));
         float strands=field(p*.76);
         float fieldA=field(p*.13+.24*strands);
         float marbling=field(p*2.25+fieldA*.3);
         // Vary the orientation of the fascicles over the curved cut.
         vec2 root=p.xz-vec2(-7.,-3.);
         float along=dot(root,vec2(.67,.742));
         float crosswise=dot(root,vec2(.742,-.67));
         float bend=crosswise*(1.+.00026*along*along)+4.*fieldA+strands;
         float bundles=field(vec3(along*.158,bend*.52,.17*p.y));
         float fibres=field(vec3(along*.44,bend*2.6,.3*p.y)+bundles);
         float d=.86+.11*strands+.09*marbling+.23*fibres;
         float tone=.27*fieldA+.24*marbling+.49*bundles;
         vec3 pigment=mix(vec3(.45,.116,.142),vec3(1.,.58,.44),smoothstep(.04,1.11,tone));
         vec3 col=illuminate(p,eye,N,pigment,.37,0.,0.,-1.);
         // Pale strands on the cut face separate it from the darker blood beyond.
    float split=smoothstep(.56,.92,.72*fibres+.28*strands);
    vec3 strandsLit=vec3(.18,.153,.13)*split;
    gl_FragColor=vec4(col*d+strandsLit+vec3(.095,.055,.037),emphasis(1.));
       }
     `,
  });
  const face = new T.Mesh(new T.PlaneGeometry(265, 265), section);
  face.renderOrder = -10;
  face.geometry.applyQuaternion(
    new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), fourChamberNormal),
  );
  group.add(face);
  function include(g: T.BufferGeometry) {
    for (const m of [behind, ahead]) {
      const copy = new T.Mesh(g, m);
      copy.renderOrder = m === behind ? -12 : -11;
      group.add(copy);
    }
  }
  function update(height: number) {
    face.position.copy(fourChamberNormal).multiplyScalar(height);
  }
  function dispose() {
    face.geometry.dispose();
    section.dispose();
    behind.dispose();
    ahead.dispose();
  }
  return { group, include, update, dispose, material: section };
}
