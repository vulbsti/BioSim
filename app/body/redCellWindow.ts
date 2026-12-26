import * as T from "three";
import { smooth } from "./tissue";

// The field is a magnified comparison, not a count within one cell.
// Both sample windows use the same biconcave profile and the same opening.
// Pull the lips apart as the near wall recedes to retain a visible back.
const radius = 182;
const front = (value: number) => Math.max(0, (value - 0.18) / 0.82) * 462 - 231;
export const exposedAt = (value: number, x: number) => front(value) > x - 34;
const section = (edge: number, x: number) => radius * (1.02 - 1.126 * smooth(-48, 48, edge - x));
export const gasExposure = (open: number, x: number) => smooth(4, 42, front(open) - x);
function shape() {
  const path: T.Vector2[] = [];
  for (let j = 0; j <= 72; j++) {
    const t = (Math.PI * j) / 72,
      r = Math.sin(t),
      q = r * r;
    path.push(new T.Vector2(radius * r, (-radius * Math.cos(t) * (0.81 + q * (7.83 - 4.39 * q))) / 7.82));
  }
  return new T.LatheGeometry(path, 144);
}
const membrane = `
varying vec3 locationOnCell,axis,eye;
uniform float edgeAt, full, emphasis,now;
float hash(vec3 p){
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float grain(vec3 p){
  vec3 i=floor(p),q=fract(p);
  q=q*q*(3.-2.*q);
  vec3 x=vec3(1,0,0),y=x.zxy,z=x.yzx;
  return mix(mix(mix(hash(i),hash(i+x),q.x),mix(hash(i+y),hash(i+y+x),q.x),q.y),
           mix(mix(hash(i+z),hash(i+z+x),q.x),mix(hash(i+z+y),hash(i+1.),q.x),q.y),q.z);
}
void main(){
  vec3 p=locationOnCell;
  float limit=182.*(1.02-1.126*smoothstep(-48.,48.,edgeAt-p.x));
  if(p.z>limit)discard;
  vec3 v=normalize(eye), n=normalize(axis);
  bool inner=!gl_FrontFacing;
  if(inner)n=-n;
  vec3 l=normalize(vec3(-.54,.66,.62));
  float h=grain(.11*p);
  float wet=grain(.27*p+.7*h), fleck=grain(p*.87);
  float bump=(.52*h+.38*wet+.12*fleck)*.53;
  vec3 dx=dFdx(eye),dy=dFdy(eye),qx=cross(dy,n),qy=cross(n,dx);
  float a=dot(dx,qx);
  n=normalize(max(1.e-6,abs(a))*n-sign(a)*(dFdx(bump)*qx+dFdy(bump)*qy));
  float light=dot(n,l)*.48+.52;
  float grazing=pow(1.-max(0.,dot(n,v)),2.35);
  float shine=clamp(dot(n,normalize(l+v)),0.,1.);
  float dist=(limit-p.z)/max(.76,length(vec2(dFdx(limit-p.z),dFdy(limit-p.z))));
  float rim=1.-smoothstep(.3,6.,dist);
  float crease=1.-smoothstep(.1,1.35,dist);
  vec3 pigment=mix(vec3(.35,.025,.092),vec3(.758,.085,.064),pow(full,1.6));
  vec3 c=pigment*(.33+.75*light+.13*grazing)*(.835+.18*h+.108*wet);
  float ring=smoothstep(48.,146.,length(p.xz));
  float cavity=mix(.41,1.,ring);
  c*=.29+.71*cavity;
  float wrapLight=pow(clamp(dot(n,normalize(vec3(.87,.18,-.32))),0.,1.),2.);
  if(!inner)c+=vec3(.39,.101,.05)*wrapLight;
  c+=vec3(.085,.037,.014)*ring*wet;
  if(inner){
    float haze=grain(.052*p+vec3(now*.14,.28,0.));
    float dots=smoothstep(.58,.79,fleck);
    float border=1.-smoothstep(6.,45.,limit-p.z);
    c*=.305+.14*wet;
    c+=vec3(.164,.052,.044)*border;
    c+=vec3(.24,.046,.023)*(.3+haze)*dots;
    c+=vec3(.09,.01,.026)*haze;
  }
  c+=vec3(1.,.69,.53)*(.16*pow(shine,17.)+.38*pow(shine,81.))*(inner?.24:1.);
  c+=vec3(.21,.058,.041)*grazing;
  c+=vec3(.29,.14,.104)*pow(max(0.,dot(n,normalize(vec3(.29,.51,.81)))),56.)*wet;
  c=mix(c,vec3(1.,.37,.25)*(.58+.38*light),.76*rim);
  c+=vec3(.4,.25,.17)*crease;
  gl_FragColor=vec4(c,emphasis);
}`;
export function redCellWindow() {
  const geometry = shape(),
    original = geometry.getAttribute("position").clone();
  const mat = new T.ShaderMaterial({
    uniforms: {
      edgeAt: { value: front(1) },
      full: { value: 0.95 },
      emphasis: { value: 1 },
      now: { value: 0 },
    },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: true,
    vertexShader: `
      varying vec3 locationOnCell,axis,eye;
      void main(){
        locationOnCell=position;
        axis=normalMatrix*normal;
        vec4 v=modelViewMatrix*vec4(position,1.);
        eye=-v.xyz;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: membrane,
  });
  const mesh = new T.Mesh(geometry, mat);
  mesh.renderOrder = -2;
  mat.forceSinglePass = true;
  let last = -1;
  function expose(open: number) {
    if (open === last) return;
    last = open;
    const mouth = smooth(0.0, 0.206, open);
    const field = geometry.getAttribute("position");
    for (let i = 0; i < field.count; i++) {
      const x = original.getX(i) / radius,
        y = original.getY(i),
        z = original.getZ(i) / radius;
      const span = Math.sqrt(Math.max(0, 1 - x * x - z * z));
      const displaced =
        Math.sign(y) * radius * 0.421 * span * Math.sqrt(1 + x * x) * (1 - 0.071 * Math.exp(-x * x * 22));
      const peel = smooth(-65, 22, front(open) - 182 * x);
      field.setY(i, y + peel * (displaced - y));
    }
    field.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    mat.uniforms.edgeAt.value = front(open);
    mesh.scale.setScalar(0.705 + 0.255 * mouth + 0.04 * smooth(0.2, 0.5, open));
  }
  return {
    mesh,
    update(row: number, time: number, open: number, saturation: number, self: boolean) {
      expose(open);
      mesh.position.y = row;
      mesh.rotation.x =
        Math.atan(row / 936) +
        (0.438 + 0.016 * Math.sin(0.55 * time)) * (1 - smooth(0.0, 0.21, open)) +
        0.137 * (1 - open);
      mat.uniforms.now.value = time;
      mat.uniforms.full.value = saturation / 100;
      mat.uniforms.emphasis.value = self ? 1 : 0.27;
    },
    hit(ray: T.Raycaster) {
      return ray.intersectObject(mesh, false).find((h) => {
        const hit = mesh.worldToLocal(h.point.clone());
        return hit.z <= section(mat.uniforms.edgeAt.value, hit.x);
      });
    },
  };
}
