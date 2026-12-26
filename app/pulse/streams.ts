import * as T from "three";
import { motion, lighting } from "../surfaces/light";
import { type HeartCycle, type Valve, VALVES } from "../simulation/heart";
import { cutGLSL, sectionMotion, partId, pickGLSL } from "./section";
import { progress, swing, across } from "./valveTiming";

// Representative streamlines through the atlas valve rings, local mm.
// The sampled forward pressure difference controls the intensity. The
// flow pattern describes direction only, not a measured speed or jet size.
const path: Record<Valve, number[][]> = {
  mitral: [
    [-5, -16, -34],
    [3, -24, -25],
    [9, -29, -18],
    [16, -36, -9],
    [23, -43, -2],
    [32, -50, 6],
  ],
  tricuspid: [
    [-36, -22, -6],
    [-28, -27, 2],
    [-20, -31, 10],
    [-12, -37, 19],
    [-4, -40, 24],
    [5, -44, 29],
  ],
  aortic: [
    [25, -45, -1],
    [15, -33, -5],
    [6, -21, -7],
    [0, -9, -3],
    [-4, 3, 0],
    [-8, 15, 3],
  ],
  pulmonary: [
    [-4, -40, 25],
    [6, -30, 26],
    [8, -16, 24],
    [8, -1, 21],
    [11, 13, 18],
    [10, 22, 14],
  ],
};
export function valveFlow(cycle: HeartCycle, key: Valve, phase: number) {
  const elapsed = progress(cycle, key, phase);
  if (elapsed === null) return null;
  const [up, down] = across[key],
    sample = Math.floor(phase * cycle.samples) % cycle.samples;
  const gradient = Math.max(0, cycle.pressure[up][sample] - cycle.pressure[down][sample]);
  return { elapsed, aperture: swing(cycle, key, phase), gradient };
}
export function bloodStreams(shared: Record<string, T.IUniform>) {
  const group = new T.Group();
  const streams = VALVES.map((k) => {
    const curve = new T.CatmullRomCurve3(path[k].map((p) => new T.Vector3().fromArray(p)));
    const inlet = k === "mitral" || k === "tricuspid";
    const geometry = new T.TubeGeometry(curve, 60, inlet ? 9.7 : 7.9, 22, false);
    const centres = [];
    for (let i = 0; i <= 60; i++) {
      const p = curve.getPointAt(i / 60);
      for (let j = 0; j <= 22; j++) centres.push(p.x, p.y, p.z);
    }
    geometry.setAttribute("centre", new T.Float32BufferAttribute(centres, 3));
    const material = new T.ShaderMaterial({
      uniforms: {
        ...shared,
        keyId: { value: partId(k) },
        left: { value: +(k === "mitral" || k === "aortic") },
        elapsed: { value: 0 },
        aperture: { value: 0 },
        gradient: { value: 0 },
      },
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      vertexShader: `
  ${motion}
  ${sectionMotion}
  uniform float squeeze,atrium,elapsed,aperture;
  attribute vec3 centre;
  varying vec3 local,eye,N;
  varying vec2 st;
  void main(){
    st=uv;
    float turn=uv.y*6.283185;
    float r=.91-.27*exp(-60.*(uv.x-.48)*(uv.x-.48))+.12*sin(5.*turn+16.*uv.x-14.*elapsed);
    r+=.055*sin(9.*turn-24.*(uv.x-elapsed));
    vec3 p=centre+(position-centre)*r*sqrt(aperture);
    vec3 n=normal;
    deform(p,n,squeeze,atrium);
    local=p;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    eye=-mv.xyz;N=normalMatrix*n;
    gl_Position=projectionMatrix*mv;
  }`,
      fragmentShader: `
   ${lighting}
   ${cutGLSL}
   ${pickGLSL}
   uniform float keyId;
   uniform float elapsed,aperture,left,gradient,roomKey;
   uniform vec2 oxygenShade,tracerKeys;
   varying vec2 st;
   varying vec3 local,eye,N;
   void main(){
     if(acrossCut(local)>0.||picking>.5) discard;
     float turn=st.y*6.283185+.84*st.x;
     float travel=st.x-1.85*elapsed;
     vec3 v=vec3(cos(turn),sin(turn),travel);
     float ribbon=field(v*vec3(10.,10.,5.));
     float eddy=field(v*vec3(22.,22.,11.)+.62*ribbon);
     float light=pow(max(0.,dot(normalize(N),normalize(vec3(-.4,.4,.8)))),7.);
     float wave=smoothstep(.62,.91,eddy*.45+ribbon*.55);
     float dye=mix(oxygenShade.x,oxygenShade.y,left);
     vec3 c=mix(vec3(.38,.016,.102),vec3(.78,.038,.036),dye)*(.58+.74*ribbon);
     c+=mix(vec3(.7,.44,.51),vec3(1.,.56,.35),dye)*(.92*wave+.32*light);
     float plume=smoothstep(.01,.24,st.x)*(1.-smoothstep(.74,1.,st.x));
     float alpha=plume*aperture*(.63+.29*min(1.,gradient/4.))*(.73+.37*eddy);
     // Tint the moving liquid within this opening only. No individual
    // molecules or local concentrations are inferred from the light.
    if(tracerKeys.x==keyId){
      float glow=smoothstep(.28,.78,.6*eddy+.4*ribbon);
      c=mix(c,vec3(.17,.85,.8)+vec3(.52,.17,.12)*wave,.56+.43*glow);
      alpha=clamp(alpha*1.3,0.,1.);
    }
    if(roomKey>0.)alpha*=.76*smoothstep(4.,18.,length(eye));
     alpha*=emphasis(keyId)*(.45+.42*abs(dot(normalize(eye),normalize(N))));
 gl_FragColor=vec4(c,alpha);
   }`,
    });
    const mesh = new T.Mesh(geometry, material);
    mesh.renderOrder = 2;
    group.add(mesh);
    return { mesh, k };
  });
  return {
    group,
    update(cycle: HeartCycle, phase: number) {
      for (const { mesh, k } of streams) {
        const state = valveFlow(cycle, k, phase);
        mesh.visible = !!state && state.aperture > 0;
        if (!state) continue;
        const u = mesh.material.uniforms;
        u.elapsed.value = state.elapsed;
        u.aperture.value = state.aperture;
        u.gradient.value = state.gradient;
      }
    },
    dispose() {
      for (const { mesh } of streams) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}
