import * as T from "three";
import { lighting } from "../surfaces/light";
import { terminalCluster } from "./terminalCluster";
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
  // Saved links count patches across all the pieces of a segment.
  // Append the extra sites after the last original piece, in atlas order.
  return (branch.pieces ?? [branch])
    .flatMap((p) => airwayTips(p.id))
    .sort((a, b) => Number(a.extra) - Number(b.extra));
}
export function distalTissue(branch: Detail, breath: T.IUniform) {
  const sites = tissueSites(branch);
  if (!sites.length) return;
  return tissueMesh(
    sites.map((s, index) => ({ ...s, index })),
    breath,
    false,
  );
}

// Preserve the ordering and shape of each segment's own samples. One
// instanced draw covers the open tree without rebuilding each lobe.
export function tissueOverview(branches: Detail[]) {
  const sites = branches.flatMap((branch) =>
    tissueSites(branch).map((s, index) => ({ ...s, branch, index })),
  );
  if (!sites.length) return;
  const mesh = tissueMesh(sites, { value: 0 }, true);
  mesh.material.transparent = true;
  mesh.material.depthWrite = false;
  mesh.renderOrder = 1;
  mesh.visible = false;
  return { mesh, sites };
}

// This cut shows the lining through the openings of a single unit.
// Sample at rest so the wall texture and its fine vessels expand with it.
const acinarWall = `
varying vec3 resting;
uniform float local,opening;
// Soft, irregular mesh within the wall. The loops indicate capillaries,
// not individual paths from the vascular atlas or a map of oxygen levels.
float meshEdge(vec3 p){
  vec3 cell=floor(p), f=fract(p);
  float first=9., second=9.;
  for(int z=-1; z<=1; z++)
    for(int y=-1; y<=1; y++)
      for(int x=-1; x<=1; x++){
        vec3 q=vec3(x,y,z), index=cell+q;
        vec3 jitter=vec3(hash3(index),hash3(index.yzx+8.7),hash3(index.zxy+4.3));
        vec3 d=q-f+.13+.74*jitter;
        float dist=dot(d,d);
        second=min(second,max(dist,first));
        first=min(first,dist);
      }
  return sqrt(second)-sqrt(first);
}
vec3 sectionWall(){
  float section=resting.y+.028+.08*resting.x+1.11*(1.-opening);
  vec3 v=normalize(E);
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  vec3 key=normalize(vec3(-.48,.74,.66));
  float mottling=field(P*2.8);
  vec3 coord=resting*11.+.34*mottling+.19*sin(resting.yzx*9.);
  float seam=meshEdge(coord);
  float aa=min(.22,fwidth(seam)*.62);
  float mesh=1.-smoothstep(.023,.086+aa,seam);
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
  float pore=field(coord*1.97);
  float lit=.52+.48*dot(n,key);
  float film=pow(max(0.,dot(n,normalize(v+key))),27.);
  float recess=mix(.31,1.,smoothstep(.13,.88,openSpace));
  vec3 tissue=mix(vec3(.49,.115,.099),vec3(.96,.49,.38),mottling);
  tissue*=mix(vec3(1.),vec3(.61,.19,.26),mesh*(.79-.41*aa));
  tissue*=recess*(.4+.69*lit)*(.78+.36*pore);
  tissue+=vec3(.75,.47,.36)*recess*(.26*rim+.44*film+.08*mesh);
  if(!gl_FrontFacing){
    // Retain the sheltered recesses as the direction changes. Streaks
    // advance with regional expansion and retreat on the same path.
    float travel=length(resting+vec3(0.,0.,.46));
    vec3 air=abs(flow)<.001 ? vec3(.74,.76,.73) : flow>0. ? vec3(.09,.72,.94) : vec3(.98,.43,.09);
    float front=pow(.5+.5*cos(24.*(travel-.81*local)+1.4*mottling),6.);
    float stria=smoothstep(.23,.8,field(coord*.88));
    float deep=exp(-3.2*section);
    float sheen=.12+.38*front+.22*stria+.15*film;
    tissue=tissue*.61+air*(.115+sheen*(.47+.67*lit))*(.22+.78*deep);
    tissue+=vec3(1.,.79,.59)*film*.36;
  }
  // A pale lip marks the cut. Do not paint over its cavity.
  float edge=1.-smoothstep(.003,.018+min(.018,fwidth(section)*.45),section);
  if(section<0.)discard;
  return mix(tissue,vec3(1.,.67,.43)*(.61+.45*lit),edge);
}
`;

function tissueMesh(
  sites: { end: T.Vector3; direction: T.Vector3; index: number; extra: boolean }[],
  breath: T.IUniform,
  overview: boolean,
) {
  const material = new T.ShaderMaterial({
    uniforms: {
      breath,
      cover: { value: 1 },
      chosen: { value: -1 },
      local: { value: 0 },
      flow: { value: 0 },
      inspect: { value: false },
    },
    vertexShader: `
uniform float breath,chosen,local;
#ifdef SAMPLE
uniform mat4 tissuePose;
varying vec3 resting;
#define instanceMatrix tissuePose
#endif
attribute float exposure;
varying float openSpace;
varying float which;
varying vec3 P,E,N;
void main(){
  #ifdef SAMPLE
  which=1.;
#else
  which = chosen<0. ? 0. : (float(gl_InstanceID)==chosen ? 1. : -1.);
#endif
  vec3 off=instanceMatrix[3].xyz;
  vec3 aim=position;
openSpace=exposure;
  // Unequal lobules dilate around an attached inlet. Preserve the
  // footprint of the inlet at the tip even on a deep inspiration.
  vec3 l=aim.yzx*3.8+off.yzx;
  float bulge=.068*sin(l.x)*cos(l.z)+.076*cos(l.y+l.x)*sin(l.z+.6);
  vec3 dir=aim*(1.+bulge)+vec3(0.,0.,.46);
  mat3 basis=mat3(instanceMatrix);
  P=off+basis*dir;
  float fill = which>0. ? local : breath;
  float stretch=1.+.164*min(1.8,fill);
#ifdef SAMPLE
  // Look up the inlet. Preserve the patch proportions and the same
  // mapped creases even though the small duct now faces the viewer.
  resting=position;
  vec3 scale=vec3(length(basis[0]),length(basis[1]),length(basis[2]));
  vec3 p=dir*scale/scale.z*stretch;
  N=normalMatrix*(normal/scale);
#else
  vec3 p=off+basis*dir*stretch;
  // Match the common airway displacement, with zero lobe weight.
  float w=1.-smoothstep(1200.,1430.,p.y);
  p.xz*=1.+(.014+.032*w)*breath*(1.-smoothstep(1370.,1450.,p.y));
  p.y-=16.*w*breath;
  N=normalMatrix*basis*normal;
#endif
  vec4 mv=modelViewMatrix*vec4(p,1.);
  E=-mv.xyz;
  gl_Position=projectionMatrix*mv;
}`,
    fragmentShader: `
${lighting}
varying float which;
uniform float flow;
uniform bool inspect;
uniform float cover;
varying float openSpace;
varying vec3 P,E,N;
#ifdef SAMPLE
${acinarWall}
void main(){gl_FragColor=vec4(sectionWall(),1.);}
#else
void main(){
  vec3 v=normalize(E);
  vec3 n=normalize(cross(dFdx(-E),dFdy(-E)));
  n=normalize(n*.26+normalize(N)*.74);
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
  float vessel=1.-smoothstep(.015,.078,abs(field(P*.94+.072*grain)-.46));
 c*=.5+.65*openSpace;
 c=mix(c,c*vec3(.96,.55,.54),.54*vessel);
 gl_FragColor=vec4(c,(which<0.?.4:1.)*cover);
}
#endif
`,
  });
  const mesh = new T.InstancedMesh(terminalCluster(overview ? "overview" : false), material, sites.length);
  mesh.name = "Tissue at fitted airway tips";
  mesh.frustumCulled = false;
  const axis = new T.Vector3(0, 0, 1),
    pose = new T.Object3D();
  sites.forEach(({ end, direction, index: i, extra }, instance) => {
    pose.position.copy(end);
    pose.quaternion.setFromUnitVectors(axis, direction);
    pose.rotateZ(noise(i) * Math.PI * 2);
    // Smaller peripheral clusters fit the thinner tissue at the edges.
    const r = (extra ? 0.75 : 1) * (2.4 + 0.84 * noise(i + 7));
    pose.scale.set(r * (0.84 + 0.28 * noise(i + 45)), r * 0.87, r * 1.04);
    pose.updateMatrix();
    mesh.setMatrixAt(instance, pose.matrix);
  });
  return mesh;
}

// Each tip is anchored to one moving bronchus. During a local narrowing
// only the inflation about that anchor changes. Use the same displacement
// for picking, even after rotating the tree or holding a deep breath.
type Patches = NonNullable<ReturnType<typeof distalTissue>>;
// One upstream tube and the chosen copy of the air spaces. The group
// can be drawn by the lens without a second simulation or another
// traversal of every patch in the lobe.
export function patchWindow(patches: Patches) {
  const group = new T.Group(),
    tissuePose = { value: new T.Matrix4() },
    opening = { value: 1 };
  const { vertexShader, fragmentShader, uniforms } = patches.material;
  const skin = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { ...uniforms, tissuePose, opening },
    side: T.DoubleSide,
    forceSinglePass: true,
    defines: { SAMPLE: 1 },
  });
  // Only the single selected patch gets the finer surface.
  let sacs: T.Mesh<T.BufferGeometry, T.ShaderMaterial> | undefined;
  const tube = new T.CylinderGeometry(1, 1, 1, 48, 56, true);
  const duct = new T.ShaderMaterial({
    uniforms: { flow: uniforms.flow, local: uniforms.local, opening, narrow: { value: 0 } },
    side: T.DoubleSide,
    vertexShader: `
uniform float narrow;
varying vec2 st;
varying vec3 N;
void main(){
  st=uv;
  float at=uv.y;
  float r=mix(.236,.115,smoothstep(.64,1.,at));
  float waist=smoothstep(.19,.48,at)*(1.-smoothstep(.62,.87,at));
  r*=(1.-narrow*waist)*(1.+.033*sin(50.265*st.x+2.*at)+.014*cos(47.*at));
  vec3 p=vec3(position.x*r,-position.z*r,1.59*(at-1.));
  N=normalMatrix*vec3(normal.x,-normal.z,0.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,
    fragmentShader: `
${lighting}
uniform float flow,local,opening;
varying vec2 st;
varying vec3 N;
void main(){
  vec3 n=normalize(N);
  // Peel away a strip of the near wall so the narrowing and the
  // reversal can be read even when the displayed airway is small.
  float plane=mix(1.25,.56,opening);
  if(n.z>plane)discard;
  float ridge=.5+.5*cos(54.*st.y+sin(25.1327*st.x));
  float wet=field(vec3(33.*st.x,19.*st.y,.55));
  float diffuse=max(0.,dot(n,normalize(vec3(-.3,.77,.57))));
  vec3 wall=vec3(.68,.21,.133)*(.38+.34*diffuse+.32*wet+.36*ridge);
  wall+=vec3(.48,.39,.26)*smoothstep(plane-.19,plane,n.z);
  if(!gl_FrontFacing){
    vec3 air=abs(flow)<.001?vec3(.81,.84,.87):flow>0.?vec3(.3,.91,1.):vec3(1.,.66,.24);
    float line=sin(17.*(st.y-.75*local)+cos(25.1327*st.x)+.54*sin(75.398*st.x));
    float fold=.5+.5*sin(81.6814*st.x+1.31*sin(9.*st.y));
    float stream=pow(.5+.5*line,4.)*smoothstep(.16,.88,fold);
    wall=wall*(.17+.28*fold)+air*(.32+.86*stream)*(.51-.47*n.z);
    wall+=vec3(.22,.13,.08)*pow(fold,8.);
  }
  gl_FragColor=vec4(wall,1.);
}`,
  });
  group.add(new T.Mesh(tube, duct));
  group.rotation.set(-Math.PI / 2, 0, -1.02, "ZXY");
  group.position.set(-0.34, -0.22, 0);
  group.traverse((o) => {
    o.frustumCulled = false;
  });
  return {
    group,
    acinar: true,
    update(index: number, narrow: number, wall = 100) {
      opening.value = wall / 100;
      if (!sacs) {
        sacs = new T.Mesh(terminalCluster(true), skin);
        sacs.frustumCulled = false;
        group.add(sacs);
      }
      patches.getMatrixAt(index, tissuePose.value);
      duct.uniforms.narrow.value = narrow * 0.01;
    },
    dispose() {
      sacs?.geometry.dispose();
      skin.dispose();
      tube.dispose();
      duct.dispose();
    },
  };
}
export function centreOfPatch(tissue: Patches, i: number, point: T.Vector3, basis: T.Matrix4) {
  tissue.getMatrixAt(i, basis);
  const u = tissue.material.uniforms;
  const fill = i === u.chosen.value ? u.local.value : u.breath.value;
  const factor = 1 + 0.164 * Math.min(1.8, fill);
  point.set(0, 0, 0.46 * factor).applyMatrix4(basis);
  respiratoryPose(point, u.breath.value).applyMatrix4(tissue.matrixWorld);
  return 0.99 * factor * basis.getMaxScaleOnAxis() * tissue.matrixWorld.getMaxScaleOnAxis();
}
export function pickPatch(tissue: Patches, ray: T.Raycaster, margin: number, limit = Infinity) {
  const p = new T.Vector3(),
    basis = new T.Matrix4();
  let within = limit,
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
