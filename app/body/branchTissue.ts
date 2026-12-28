import * as T from "three";
import { lighting } from "../surfaces/light";
import { airwayTips } from "./arbor";
import type { Detail } from "./explore";
import { noise } from "./tissue";

// In the close-up keep a dark, porous back wall and a translucent rim.
// The selected airway may sit across a fissure in the independently
// registered atlases. Never write the backing over the selected wall.
export const parenchyma = `
${lighting}
varying vec3 N,E,P;
void main(){
  vec3 v=normalize(E), n=normalize(N);
  float rim=pow(1.-clamp(abs(dot(v,n)),0.,1.),2.);
#ifdef NEAR_EDGE
  gl_FragColor=vec4(vec3(.9,.48,.4),.014+.29*rim);
#else
  float mottling=field(P*.14);
  float grain=field(P*.94+mottling);
  float septum=1.-smoothstep(.004,.061,abs(field(P*.067+grain*.08)-.54));
  float wet=pow(max(0.,dot(normalize(vec3(-.45,.84,.5)+v),-n)),33.);
  vec3 base=mix(vec3(.17,.047,.054),vec3(.46,.169,.13),mottling);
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
export function distalTissue(branch: Detail, breath: T.IUniform) {
  const sites = (branch.pieces ?? [branch]).flatMap((p) => airwayTips(p.id));
  if (!sites.length) return;
  const material = new T.ShaderMaterial({
    uniforms: { breath },
    vertexShader: `
uniform float breath;
varying vec3 P,E,N;
void main(){
  vec3 off=instanceMatrix[3].xyz;
  vec3 aim=position;
  // Unequal lobules dilate around an attached inlet. Preserve the
  // footprint of the inlet at the tip even on a deep inspiration.
  vec3 l=aim.yzx*3.8+off.yzx;
  float bulge=.095*sin(l.x)*cos(l.z)+.14*cos(l.y+l.x)*sin(l.z+.6);
  vec3 dir=aim*(1.+bulge)+vec3(0.,0.,.46);
  mat3 basis=mat3(instanceMatrix);
  P=off+basis*dir;
  vec3 p=off+basis*dir*(1.+.164*min(1.8,breath));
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
  gl_FragColor=vec4(c,1.);
}`,
  });
  const mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), material, sites.length);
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
