import * as T from "three";
import { lighting } from "../surfaces/light";
import { airwayTips } from "./arbor";
import { respiratoryPose } from "./breathing";
import { lobules } from "./lungSurface";
import type { Detail } from "./explore";
import { noise } from "./tissue";

// In the close-up keep a dark, porous back wall and a translucent rim.
// The selected airway may sit across a fissure in the independently
// registered atlases. Never write the backing over the selected wall.
export const parenchyma = `
${lighting}
${lobules}
varying vec3 N,E,P;
void main(){
  vec3 v=normalize(E), n=normalize(N);
  float rim=pow(1.-clamp(abs(dot(v,n)),0.,1.),2.);
#ifdef NEAR_EDGE
  gl_FragColor=vec4(vec3(.9,.48,.4),.014+.29*rim);
#else
  float mottling=field(P*.14);
  float grain=field(P*.94+mottling);
  float septum=pulmonaryPartition(P).y;
  float wet=pow(max(0.,dot(normalize(vec3(-.45,.84,.5)+v),-n)),33.);
  vec3 base=mix(vec3(.133,.044,.061),vec3(.38,.147,.147),mottling);
  base*=.74+.61*grain;
  base+=vec3(.21,.115,.09)*(.49*septum+rim+.38*wet);
  gl_FragColor=vec4(base,1.);
#endif
}
`;

// Other airways share the lobe, but the phase colour belongs to
// the selected path. Draw the main and its neighbours quietly behind it.
export const adjacentAirway = `
varying vec3 N,E;
void main(){
  vec3 v=normalize(E),n=normalize(N);
  float light=max(0.,dot(n,normalize(vec3(-.37,.78,.52))));
  float rim=pow(1.-clamp(abs(dot(v,n)),0.,1.),2.);
  vec3 c=vec3(.83,.55,.47)*(.57+.43*light);
  gl_FragColor=vec4(c,.21+.24*rim+.17*light);
}
`;

// Representative patches at the ends of the display tree. One patch
// does not stand for a measured unit or a count of microscopic sacs.
export function tissueSites(branch: Detail) {
  return (branch.pieces ?? [branch]).flatMap((p) => airwayTips(p.id));
}
export function distalTissue(branch: Detail, breath: T.IUniform) {
  const sites = tissueSites(branch);
  if (!sites.length) return;
  const material = new T.ShaderMaterial({
    uniforms: {
      breath,
      chosen: { value: -1 },
      local: { value: 0 },
      flow: { value: 0 },
      inspect: { value: false },
    },
    vertexShader: `
uniform float breath,chosen,local;
varying float which;
varying vec3 P,E,N;
void main(){
  which = chosen<0. ? 0. : (float(gl_InstanceID)==chosen ? 1. : -1.);
  vec3 off=instanceMatrix[3].xyz;
  vec3 aim=position;
  // Unequal lobules dilate around an attached inlet. Preserve the
  // footprint of the inlet at the tip even on a deep inspiration.
  vec3 l=aim.yzx*3.8+off.yzx;
  float bulge=.095*sin(l.x)*cos(l.z)+.14*cos(l.y+l.x)*sin(l.z+.6);
  bulge+=.047*cos(l.x*2.+l.z)*sin(1.74*l.y+1.4);
  vec3 dir=aim*(1.+bulge)+vec3(0.,0.,.46);
  mat3 basis=mat3(instanceMatrix);
  P=off+basis*dir;
  float fill = which>0. ? local : breath;
  vec3 p=off+basis*dir*(1.+.164*min(1.8,fill));
  // Match the common airway displacement, with zero lobe weight.
  float w=1.-smoothstep(1200.,1430.,p.y);
  p.xz*=1.+(.014+.032*w)*breath*(1.-smoothstep(1370.,1450.,p.y));
  p.y-=16.*w*breath;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  E=-mv.xyz;N=normalMatrix*basis*aim;
  gl_Position=projectionMatrix*mv;
}`,
    fragmentShader: `
${lighting}
varying float which;
uniform float flow;
uniform bool inspect;
varying vec3 P,E,N;
void main(){
  vec3 v=normalize(E);
  vec3 n=normalize(cross(dFdx(-E),dFdy(-E)));
  n=normalize(n*.55+normalize(N)*.45);
  float grain=field(P*1.1);
  float net=1.-smoothstep(.01,.14,abs(field(.64*P+grain*.21)-.52));
  float wet=pow(max(0.,dot(n,normalize(v+vec3(-.48,.56,.68)))),17.);
  float light=clamp(.61+.48*dot(n,normalize(vec3(-.32,.73,.58))),.31,1.);
  float rim=pow(1.-max(0.,dot(n,v)),2.);
  vec3 pink=mix(vec3(.42,.092,.069),vec3(.97,.51,.38),grain);
  vec3 c=pink*(.85+.27*net)*light+vec3(.35,.18,.15)*rim;
  c+=vec3(.52,.32,.25)*(.45*wet+.19*net);
  if(inspect){
    float film=field(2.8*P+.16*grain);
    float pits=.71+.38*smoothstep(.19,.65,film);
    vec3 wall=mix(vec3(.59,.25,.21),vec3(1.,.69,.57),grain);
    wall*=.82+.18*net+.26*light;
    c=wall*pits*(.45+.52*light)+vec3(.27,.19,.16)*rim+.16*wet;
    if(which<0.) c=mix(vec3(.51,.34,.35),c,.65);
    if(which>0.){
      vec3 air=abs(flow)<.001 ? vec3(.86,.86,.83) : flow>0. ? vec3(.33,.89,.99) : vec3(1.,.65,.25);
      c+=air*(.08+.65*rim+.17*net);
    }
  }
  gl_FragColor=vec4(c,which<0.?.4:1.);
}`,
  });
  const mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 4), material, sites.length);
  mesh.name = "Tissue at fitted airway tips";
  mesh.frustumCulled = false;
  const axis = new T.Vector3(0, 0, 1),
    pose = new T.Object3D();
  sites.forEach(({ end, direction }, i) => {
    pose.position.copy(end);
    pose.quaternion.setFromUnitVectors(axis, direction);
    pose.rotateZ(noise(i) * Math.PI * 2);
    const r = 2.4 + 0.84 * noise(i + 7);
    pose.scale.set(r * (0.84 + 0.28 * noise(i + 45)), r * 0.87, r * 1.04);
    pose.updateMatrix();
    mesh.setMatrixAt(i, pose.matrix);
  });
  return mesh;
}

// Each tip is anchored to one moving bronchus. During a local narrowing
// only the inflation about that anchor changes. Use the same displacement
// for picking, even after rotating the tree or holding a deep breath.
type Patches = NonNullable<ReturnType<typeof distalTissue>>;
export function centreOfPatch(tissue: Patches, i: number, point: T.Vector3, basis: T.Matrix4) {
  tissue.getMatrixAt(i, basis);
  const u = tissue.material.uniforms;
  const fill = i === u.chosen.value ? u.local.value : u.breath.value;
  const factor = 1 + 0.164 * Math.min(1.8, fill);
  point.set(0, 0, 0.46 * factor).applyMatrix4(basis);
  respiratoryPose(point, u.breath.value).applyMatrix4(tissue.matrixWorld);
  return 0.99 * factor * basis.getMaxScaleOnAxis() * tissue.matrixWorld.getMaxScaleOnAxis();
}
export function pickPatch(tissue: Patches, ray: T.Raycaster, margin: number) {
  const p = new T.Vector3(),
    basis = new T.Matrix4();
  let within = Infinity,
    near = Infinity,
    hit = -1,
    other = -1;
  for (let i = 0; i < tissue.count; i++) {
    const r = centreOfPatch(tissue, i, p, basis);
    const d = p.distanceTo(ray.ray.origin);
    const offset = ray.ray.distanceSqToPoint(p);
    if (offset < r * r) {
      const depth = d - Math.sqrt(r * r - offset);
      if (depth < within) {
        hit = i;
        within = depth;
      }
    } else {
      const gap = (Math.sqrt(offset) - r) / d;
      if (gap < margin && gap < near) {
        other = i;
        near = gap;
      }
    }
  }
  return hit < 0 ? other : hit;
}

// Choose an example facing the viewer. Recheck the projected point so
// a nearer cluster owns the result just as it would for a tap.
export function examplePatch(tissue: Patches, camera: T.PerspectiveCamera) {
  const p = new T.Vector3(),
    basis = new T.Matrix4(),
    centre = new T.Vector2();
  let best = Infinity;
  for (let i = 0; i < tissue.count; i++) {
    const radius = centreOfPatch(tissue, i, p, basis);
    const depth = p.distanceTo(camera.position);
    p.project(camera);
    if (Math.abs(p.z) > 1) continue;
    const margin = Math.hypot(p.x * camera.aspect, p.y + 0.04);
    const score =
      (depth / radius) * (1 + 0.7 * margin) + (Math.abs(p.x) > 0.84 || Math.abs(p.y) > 0.62 ? 1000 : 0);
    if (score < best) {
      best = score;
      centre.set(p.x, p.y);
    }
  }
  const ray = new T.Raycaster();
  ray.setFromCamera(centre, camera);
  return pickPatch(tissue, ray, 0);
}
