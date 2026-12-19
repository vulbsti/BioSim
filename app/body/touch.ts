import * as T from "three";
import { diorama, type InteriorScene } from "./tissue";
import type { BodyMeshes } from "./anatomy";
import { context, central, nerves, type Builder } from "./touchPath";
import { touchSignal } from "./touchSignal";

const color: Record<string, number> = {
  finger: 0xffc072,
  median: 0xffbf6c,
  plexus: 0xffcf94,
  cord: 0x53e4db,
  crossing: 0xc09afd,
  relay: 0xbf92ef,
  cortex: 0xff836f,
  brain: 0xe6a29c,
  stem: 0xc99384,
  bones: 0xe3c99e,
  skin: 0x80d1eb,
};
const envelope: Record<string, number> = { skin: 0.143, bones: 0.158, brain: 0.188, stem: 0.265, cord: 0.31 };
const vertex = `
 attribute float arrival;
 varying float at;
 varying vec3 P,N,local;
 uniform float width;
 void main(){
  at=arrival;
  local=position;
  vec4 q=modelViewMatrix*vec4(position,1.);
  vec3 n=normalize(normalMatrix*normal);
  // A widened outline at a distance keeps subpixel branches traceable.
  q.xyz+=n*min(3.0,-q.z*.00128)*width;
  P=q.xyz;N=n;
  gl_Position=projectionMatrix*q;
 }
`;
const fragment = `
 varying float at;
 varying vec3 P,N,local;
 uniform vec3 pigment;
 uniform float phase,halt,alpha,gain,ghost,skin,side,energized,chosen;
 void main(){
  vec3 n=normalize(N);
  float rim=pow(1.-max(0.,dot(n,normalize(-P))),2.);
  float l=.24+.68*max(0.,dot(n,normalize(vec3(-.37,.55,.96))))+.19*rim;
  float ridges=.78+.14*sin(.9*local.y+sin(local.x*.28))+.08*sin(3.6*local.x+.8*local.z);
  vec3 c=pigment*(l+.16)*(.79+.21*ridges);
  float a=alpha;
  if(ghost>.5){
    a*=.44+1.52*rim;
  }else{
    float prev=1.-smoothstep(phase-.006,phase+.002,at);
    float wave=energized*(1.-halt)*exp(-pow(abs((phase-at)*39.),2.));
    float trace=energized*prev*(.56+.24*smoothstep(.88,.994,phase));
    float stop=energized*halt*(1.-smoothstep(.004,.009,abs(at-.185)));
    float fire=max(trace,wave);
    float seen=smoothstep(.015,.31,fire);
    c=mix(vec3(.062,.114,.169)*(.49+l*.77),c*.82,seen);
    float available=.36+.53*rim;
    c=mix(c,vec3(.24,.32,.42)*(.71+l*.82),.85*chosen*(1.-seen));
    available=mix(available,1.,chosen);
    c+=pigment*fire*(.38+gain*.34);
    c+=vec3(.94,.72,.42)*wave*(.83+.17*ridges);
    c=mix(c,vec3(1.45,.083,.036),stop);
    a*=mix(available,1.,max(seen,stop));
    a=max(a,alpha*max(gain*fire,.66*stop));
  }
  if(skin>.5){
    a*=smoothstep(640.,740.,local.y);
    float r=length(local-vec3(310.*side,740.5,82.5));
    float circle=exp(-pow(abs((r-8.5)*.54),2.));
    float press=(.37+.63*(1.-smoothstep(.08,.21,phase)))*(1.-smoothstep(2.,10.,r));
    c+=vec3(1.12,.52,.12)*(circle+press);
    a=max(a,.45*circle+.86*press);
  }
  gl_FragColor=vec4(c,clamp(a,0.,1.));
  #include <colorspace_fragment>
 }`;

export function touchScene(body?: BodyMeshes): InteriorScene {
  const d = diorama();
  const phase = { value: 0 },
    halt = { value: 0 },
    hand = { value: 1 };
  const items: {
    mesh: T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
    id: string;
    s: number;
    base: number;
    ghost: boolean;
  }[] = [];
  let arm = true;
  const build: Builder = (id, g, s, when, width = 0, gain = 0) => {
    const p = g.getAttribute("position"),
      uv = g.getAttribute("uv");
    const at = new Float32Array(p.count);
    const landmark = s === 0 || id === "";
    if (!landmark)
      for (let i = 0; i < p.count; i++) at[i] = when(p.getX(i), p.getY(i), p.getZ(i), uv?.getX(i) ?? 0);
    g.setAttribute("arrival", new T.BufferAttribute(at, 1));
    const base = landmark ? (envelope[id] ?? 0.41) : 1;
    const mat = new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        phase,
        halt,
        side: hand,
        pigment: { value: new T.Color(color[id] ?? 0xd8cbab) },
        alpha: { value: base },
        gain: { value: gain },
        chosen: { value: 0 },
        energized: { value: 0 },
        width: { value: width },
        ghost: { value: landmark ? 1 : 0 },
        skin: { value: id === "skin" ? 1 : 0 },
      },
    });
    const named = landmark ? (id === "cord" ? "cord" : "") : id;
    const mesh = d.add(named, new T.Mesh(g, mat));
    if (arm && s === -1) mesh.scale.x = -1;
    mesh.renderOrder = landmark ? -3 : gain === 2 ? 0 : gain === 1 ? 1 : 3;
    items.push({ mesh, id: named, s, base, ghost: landmark });
  };
  nerves(build);
  arm = false;
  context(body!, build);
  central(build, body!);
  return {
    ...d,
    pick(ray) {
      const meshes = items.filter((o) => o.id && (o.s === 0 || o.s === hand.value));
      return ray.intersectObjects(
        meshes.map((o) => o.mesh),
        false,
      )[0]?.object.name;
    },
    update(_f, _dt, _breath, target, _opening, t = 0, _late, study) {
      const cue = touchSignal(t, study?.hand ?? "left", !!study?.blocked);
      phase.value = cue.at;
      halt.value = cue.stopped ? 1 : 0;
      hand.value = cue.hand === "left" ? 1 : -1;
      for (const item of items) {
        const { mesh, id, s, base, ghost } = item;
        const chosen = s === hand.value;
        const dim = target && target !== id;
        const u = mesh.material.uniforms;
        u.energized.value = chosen ? 1 : 0;
        u.chosen.value = chosen && target === id && id ? 1 : 0;
        u.alpha.value =
          base * (dim ? (ghost ? 0.51 : 0.18) : 1) * (s === 0 ? 1 : chosen ? 1 : ghost ? 0.42 : 0.155);
        mesh.visible = u.alpha.value > 0;
      }
    },
  };
}
