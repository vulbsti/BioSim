import * as T from "three";
import { VALVES, type Valve, type HeartCycle } from "../simulation/heart";
import { motion, lighting } from "../surfaces/light";
import { cutGLSL, sectionMotion, partId, pickGLSL } from "./section";
import { valveLeaflet, valveSeat, leafletGroup } from "./valveSeat";
import { swing } from "./valveTiming";

export function leaflets(grain: T.Texture, shared: { focus: T.IUniform; picking: T.IUniform }) {
  const group = new T.Group();
  const sets = new Map(VALVES.map((k) => [k, new T.Group()] as const));
  const openings = new Map<Valve, { value: number }>(VALVES.map((k) => [k, { value: 0 }]));
  const pose = {
    closeView: { value: 0 },
    squeeze: { value: 0 },
    atrium: { value: 0 },
    plane: { value: 200 },
    planeNormal: { value: new T.Vector3(0, 1, 0) },
    shortening: { value: new T.Vector2() },
  };
  const lining = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { ...pose, picking: shared.picking },
    vertexShader: `
    ${motion}
    ${sectionMotion}
    attribute float rim;
    uniform float squeeze,atrium;
    varying float edge;
    varying vec3 P,E,N;
    void main(){
      vec3 p=position,n=normal;
      deform(p,n,squeeze,atrium);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      edge=rim;
      N=normalMatrix*n;
      P=position;E=-mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `
    ${lighting}
    varying float edge;
    varying vec3 P,E,N;
    uniform float picking;
    void main(){
     if(picking>.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
     float noise=field(P*.72);
     float detail=field(P*2.24+noise);
     float tie=1.-smoothstep(.1,2.3,abs(edge)+.36*noise);
     float threads=.53+.47*cos(edge*8.+noise*3.+detail*1.6);
     float d=field(P*.29+noise*.49);
     vec3 color=mix(vec3(.28,.026,.046),vec3(.78,.275,.196),.53*d+.29*noise+.18*detail);
     color=mix(color,vec3(.96,.57,.41),tie*(.63+.26*threads));
     vec3 c=illuminate(P,E,N,color,.88,.15,0.,-1.);
     c*=.76+.33*smoothstep(-6.,.6,edge);
     c+=color*.32*(1.-smoothstep(-6.,2.,edge));
     c*=1.-.58*smoothstep(5.,12.,edge);
     gl_FragColor=vec4(c,1.);
    }`,
  });
  const collars = new Map(
    VALVES.map((k) => {
      const m = new T.Mesh(valveSeat(k), lining);
      m.visible = false;
      group.add(m);
      return [k, m] as const;
    }),
  );
  const surfaces: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  for (const set of sets.values()) group.add(set);
  function add(id: string) {
    const k = leafletGroup(id);
    if (!k) return;
    const g = valveLeaflet(k, id);
    const material = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        ...pose,
        focus: shared.focus,
        picking: shared.picking,
        keyId: { value: partId(k) },
        amount: openings.get(k)!,
        grain: { value: grain },
        variation: { value: (surfaces.length % 3) * 0.045 },
      },
      vertexShader: `
${motion}
${sectionMotion}
 uniform float amount,squeeze,atrium;attribute vec3 opened,openNormal;
 attribute float rim;varying float contact;
 varying vec3 local;
 varying vec3 E,N,P;
 void main(){
 vec3 q=mix(position,opened,amount),normalAtPose=mix(normal,openNormal,amount);
 deform(q,normalAtPose,squeeze,atrium);
 local=q;contact=rim;
 vec4 p=modelViewMatrix*vec4(q,1.);
 E=-p.xyz;N=normalMatrix*normalAtPose;P=position;
 gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `
${cutGLSL}
${pickGLSL}
 uniform float keyId;
 varying vec3 local;
 uniform sampler2D grain;
 uniform float variation,closeView;
 varying float contact;
 varying vec3 E,N,P;
 void main(){
 if(focus!=keyId && (acrossCut(local)>0. || (keyId==8. && plane< -16.)))discard;
 if(picking>.5){gl_FragColor=idColor(keyId);return;}
 vec3 n=normalize(N),v=normalize(E);
 if(dot(n,v)<0.)n=-n;
 vec3 light=normalize(vec3(-.45,.7,.56));
 vec2 uv=vec2(P.x+.5*P.y,P.z-.35*P.y);
 float fiber=texture2D(grain,vec2(uv.x*5.+sin(uv.y),uv.y*1.4)/256.).r;
 float soft=texture2D(grain,P.xy*.0035).r;
 float diffuse=clamp(.28+.72*dot(light,n),0.,1.);
 float spec=pow(max(0.,dot(normalize(light+v),normalize(n+vec3(.025*(fiber-.5))))),34.);
 float edge=pow(1.-dot(v,n),2.);
 vec3 base=mix(vec3(.46,.13,.12),vec3(1.,.76,.57),.32+.48*soft+.18*fiber-variation);
 vec3 c=base*(.43+.78*diffuse)+vec3(.82,.58,.53)*edge*.52+vec3(1.,.88,.78)*spec*.36;
 float crease=smoothstep(.75,1.,contact);
 c+=mix(vec3(.19,.13,.12),vec3(.079,.041,.026),closeView);
 c*=1.-.46*crease;
 gl_FragColor=vec4(c,emphasis(keyId));
 }`,
    });
    const m = new T.Mesh(g, material);
    m.frustumCulled = false;
    m.name = k;
    m.userData.part = id;
    sets.get(k)!.add(m);
    surfaces.push(m);
  }
  return {
    group,
    add,
    sets,
    surfaces,
    inHeart(
      cycle: HeartCycle,
      phase: number,
      squeeze: number,
      atrium: number,
      height: number,
      normal: T.Vector3,
      shortening: T.Vector2,
      lens: Valve | null = null,
    ) {
      pose.closeView.value = +!!lens;
      for (const [k, m] of collars) m.visible = k === lens;
      pose.squeeze.value = squeeze;
      pose.atrium.value = atrium;
      pose.plane.value = height;
      pose.planeNormal.value.copy(normal);
      pose.shortening.value.copy(shortening);
      for (const [key, set] of sets) {
        set.visible = !lens || key === lens;
        openings.get(key)!.value = swing(cycle, key, phase);
      }
    },
    dispose() {
      for (const m of collars.values()) m.geometry.dispose();
      lining.dispose();
      for (const m of surfaces) {
        m.material.dispose();
        m.geometry.dispose();
      }
    },
  };
}
