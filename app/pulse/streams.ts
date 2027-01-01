import * as T from "three";
import { pulmonaryPath } from "./pulmonaryPath";
import { motion, lighting } from "../surfaces/light";
import { valveOrigin, valveNormal, seamOffset } from "./valveSeat";
import { transport, type HeartCycle, type Chamber, type Valve, VALVES } from "../simulation/heart";
import { cutGLSL, sectionMotion, partId, pickGLSL } from "./section";
import { progress, swing, across } from "./valveTiming";

// One envelope for the jet and the sampled discs. The centre follows
// the seam at closure. Past each inlet the current turns into the chamber.
const smooth = T.MathUtils.smoothstep;
export function valveRoute(k: Valve) {
  if (k === "pulmonary") {
    const path = pulmonaryPath();
    return (point: T.Vector3, u: number, x: number, y: number, opening: number) => {
      // Start in the turning blood inside the ventricle. Fade the extra
      // length out by the seat. Keep the shared trunk beyond the valve.
      const t = u / 3 - Math.max(0, 1 - 2 * u) ** 2 / 6;
      path(point, t, 0, opening, x * 6.35, y * 6.35);
      return point;
    };
  }
  const seam = seamOffset(k);
  const from = valveOrigin(k),
    z = valveNormal(k),
    x = new T.Vector3(0, 1, 0).cross(z).normalize(),
    y = z.clone().cross(x);
  const fill = k === "mitral" || k === "tricuspid";
  const a = fill ? -30 : -35,
    b = fill ? 28 : 21;
  const width = fill ? 5.6 : 4.7;
  return function at(point: T.Vector3, u: number, x0: number, y0: number, opening: number) {
    const d = T.MathUtils.lerp(a, b, u);
    const widen = 1 + (fill ? 0.53 : 0.38) * smooth(Math.abs(d), 6, 21);
    // Keep the enlarged discs within the free edges as the seam
    // separates. Outside the throat the original spread is unchanged.
    const throat = 1 - smooth(Math.abs(d), 10, 22);
    const margin = 1 - 0.32 * throat * (1 - smooth(opening, 0.38, 1));
    const r = width * widen * opening * margin;
    const turn = fill ? smooth(d, 5, 30) : 0;
    return point
      .copy(from)
      .addScaledVector(seam, throat * (1 - opening))
      .addScaledVector(z, d)
      .addScaledVector(x, x0 * r + 3.8 * turn)
      .addScaledVector(y, y0 * r - 4.2 * turn);
  };
}

function currentEnvelope(k: Valve) {
  const at = valveRoute(k),
    g = new T.PlaneGeometry(1, 1, 24, 48);
  const { position, normal, uv } = g.attributes;
  const centres = [],
    shifts = [],
    delta = new T.Vector3(),
    p = new T.Vector3(),
    axis = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    const u = 1 - uv.getY(i),
      v = uv.getX(i),
      angle = 2 * Math.PI * v;
    at(axis, u, 0, 0, 1);
    at(delta, u, 0, 0, 0).sub(axis);
    at(p, u, Math.cos(angle), Math.sin(angle), 1);
    position.setXYZ(i, p.x, p.y, p.z);
    p.sub(axis).normalize();
    normal.setXYZ(i, p.x, p.y, p.z);
    uv.setXY(i, u, v);
    centres.push(axis.x, axis.y, axis.z);
    shifts.push(delta.x, delta.y, delta.z);
  }
  g.setAttribute("centre", new T.Float32BufferAttribute(centres, 3));
  g.setAttribute("shift", new T.Float32BufferAttribute(shifts, 3));
  return g;
}
export function valveFlow(cycle: HeartCycle, key: Valve, phase: number) {
  // At the seam use the first sample, as for pressure and volume.
  if (phase === 1) phase = 0;
  const elapsed = progress(cycle, key, phase);
  if (elapsed === null) return null;
  const [up, down] = across[key],
    sample = Math.floor(phase * cycle.samples) % cycle.samples;
  const gradient = Math.max(0, cycle.pressure[up][sample] - cycle.pressure[down][sample]);
  const { progress: travel, flux } = transport(cycle, key, phase);
  // Scale the travelling reflection against the mean forward flow over
  // a whole beat. The sheet and the stream share this contrast, so the
  // opening alone cannot light up a crossing when nothing passes.
  const mean = (cycle.passed[key][cycle.samples] * cycle.point.heartRate) / 60;
  const light = flux > 0 ? flux / (flux + mean) : 0;
  return { elapsed, travel, flux, aperture: swing(cycle, key, phase), gradient, light };
}
export function bloodStreams(shared: Record<string, T.IUniform>) {
  const group = new T.Group();
  const streams = VALVES.map((k) => {
    const geometry = currentEnvelope(k);
    const [from, to] = across[k];
    const linked = new T.Vector2(partId(from), to === "lv" || to === "rv" ? partId(to) : -1);
    const material = new T.ShaderMaterial({
      uniforms: {
        ...shared,
        keyId: { value: partId(k) },
        left: { value: +(k === "mitral" || k === "aortic") },
        elapsed: { value: 0 },
        aperture: { value: 0 },
        gradient: { value: 0 },
        current: { value: 0 },
        linked: { value: linked },
      },
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      vertexShader: `
  ${motion}
  ${sectionMotion}
  uniform float squeeze,atrium,elapsed,aperture,roomKey;
  attribute vec3 centre,shift;
  varying vec3 local,eye,N;
  varying vec2 st;
  void main(){
    st=uv;
    float turn=uv.y*6.283185;
    float throat=1.-smoothstep(.14,.32,abs(uv.x-.53));
    float r=1.08-.12*throat+.12*sin(5.*turn+16.*uv.x-12.566371*elapsed);
    r+=.055*sin(9.*turn-25.132741*(uv.x-elapsed));
    float margin=1.-.32*throat*(1.-smoothstep(.38,1.,aperture));
    // Through the leaflets keep the shared throat. Farther away
    // let the section show the mixing layer around the sampled cells.
    float fan=smoothstep(.16,.44,abs(uv.x-.53));
    if(roomKey<.5) r+=fan*(.3+.14*sin(turn*3.+12.56637*(uv.x-elapsed)));
    vec3 p=centre+shift*(1.-aperture)+(position-centre)*r*aperture*margin;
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
   uniform float elapsed,aperture,left,gradient,roomKey,current;
   uniform vec2 oxygenShade,tracerKeys,linked;
uniform vec3 tracerTint;
   varying vec2 st;
   varying vec3 local,eye,N;
   void main(){
     if(acrossCut(local)>0.||picking>.5) discard;
     float turn=st.y*6.283185+.84*st.x;
     float travel=st.x-2.*elapsed;
     // Blend over a wrap when an open interval crosses beat zero.
     vec3 v=vec3(cos(turn),sin(turn),travel);
     float wrap=smoothstep(.87,1.,elapsed);
     float ribbon=field(v*vec3(10.,10.,5.));
     if(wrap>0.)ribbon=mix(ribbon,field((v+vec3(0.,0.,2.))*vec3(10.,10.,5.)),wrap);
     float eddy=field(v*vec3(22.,22.,11.)+.62*ribbon);
     if(wrap>0.)eddy=mix(eddy,field((v+vec3(0.,0.,2.))*vec3(22.,22.,11.)+.62*ribbon),wrap);
     float light=pow(max(0.,dot(normalize(N),normalize(vec3(-.4,.4,.8)))),7.);
     float wave=smoothstep(.62,.91,eddy*.45+ribbon*.55);
     float dye=mix(oxygenShade.x,oxygenShade.y,left);
     vec3 c=mix(vec3(.38,.016,.102),vec3(.78,.038,.036),dye)*(.58+.74*ribbon);
     c+=mix(vec3(.7,.44,.51),vec3(1.,.56,.35),dye)*(.92*wave+.32*light);
     float plume=smoothstep(.01,.24,st.x)*(1.-smoothstep(.74,1.,st.x));
     float alpha=plume*aperture*(.35+.18*min(1.,gradient/4.))*(.63+.42*eddy);
     // Tint the moving liquid within this opening only. No individual
    // molecules or local concentrations are inferred from the light.
    if(tracerKeys.x==keyId){
      float glow=smoothstep(.28,.78,.6*eddy+.4*ribbon);
      // Use the moving ridges of this jet as the signal. Keep the
      // translucent gaps between them so the valve remains visible.
      c=mix(c,tracerTint+vec3(.36,.14,.18)*wave,.68+.31*glow);
      alpha=clamp(alpha*(1.28+.84*glow),0.,1.);
    }
    if(roomKey<.5&&tracerKeys.x!=keyId){
      // Look through the fraying sides of the current. Deepest color
      // comes from looking through the middle, not the silhouette.
      float deep=smoothstep(.06,.87,abs(dot(normalize(eye),normalize(N))));
      float station=travel*6.283185;
      vec2 bend=vec2(cos(station),sin(station));
      float angle=st.y*6.283185-.89*st.x+.136*sin(station+turn*3.);
      vec2 radial=vec2(cos(angle),sin(angle));
      vec3 beam=vec3(radial*2.44+bend*.46,bend.y*1.67);
      float streak=field(beam);
      float film=field(2.18*beam+vec3(.41*bend,streak));
      float shine=smoothstep(.39,.81,.53*streak+.33*film+.14*ribbon);
      vec3 dyeColor=mix(vec3(.33,.008,.057),vec3(.62,.025,.022),dye);
      c=dyeColor*(.64+.82*shine)+vec3(.94,.43,.24)*(.21*shine*shine+.13*wave);
      // Catch light along the moving liquid. Crests and the fine
      // reflections ride the same station through a wrapping beat.
      float ridge=field(vec3(radial*4.8+bend*.75,bend.x*1.58)+.35*film);
      float streaks=smoothstep(.48,.81,.61*ridge+.39*film);
      vec3 gleam=mix(vec3(1.,.56,.59),vec3(1.,.72,.52),dye);
      c+=gleam*current*(.075*shine+.21*streaks*shine+.68*pow(streaks,5.));
      float loose=smoothstep(.09,.38,abs(st.x-.53));
      float blend=deep*(1.-.5*loose)+.38*loose*eddy;
      alpha=plume*aperture*blend*(.43+.31*current)*(.25+.37*shine+.37*streaks);
    }
    if(roomKey>0.){
      // Unwind the valve sample's spin and travel. The angular and
      // longitudinal coordinates meet again at each complete stroke.
      float course=6.283185*travel;
      vec2 run=vec2(cos(course),sin(course));
      float a=st.y*6.283185-.89*st.x+.12*run.y;
      vec2 width=vec2(cos(a),sin(a));
      // Two circular coordinates travel with the valve sample.
      // Avoid a long stripe at a turning point in either coordinate.
      vec3 sheet=vec3((4.18+1.83*width.x)*run,1.83*width.y);
      float base=field(sheet);
      float turnLight=field(2.76*sheet+vec3(width,run.y)+.84*base);
      float gleam=smoothstep(.48,.78,.36*base+.64*turnLight);
      float lit=abs(dot(normalize(eye),normalize(N)));
      if(tracerKeys.x!=keyId){
        vec3 deep=mix(vec3(.24,.005,.046),vec3(.4,.011,.021),dye);
        vec3 pale=mix(vec3(.68,.16,.18),vec3(1.,.36,.18),dye);
        c=deep*(.68+.66*base)+pale*(.14*turnLight+.55*gleam*gleam+.24*wave);
        // Let the current break up towards its edge so the leaflet
        // border remains visible through the moving blood.
        alpha=plume*aperture*(.073+.52*lit)*(.3+.38*gleam+.11*base);
      }else{
        // In the ventricle the eye can be inside the stream. Keep a
        // clear margin along its edge and break up the far sheet of
        // liquid. Only the moving highlights carry the tracer colour.
        float wet=smoothstep(.31,.76,.57*base+.43*turnLight);
        float strand=field(sheet*vec3(4.,4.,1.43)+turnLight*.57);
        float thread=smoothstep(.53,.82,.25*base+.45*turnLight+.30*strand);
        vec3 plasma=mix(vec3(.31,.022,.048),vec3(.62,.086,.053),dye);
        vec3 highlight=tracerTint*(.64+.56*wet)+vec3(.54,.35,.23)*thread;
        c=mix(plasma,highlight,.19+.63*wet+.17*thread);
        alpha=plume*aperture*(.12+.84*lit)*(.07+.45*wet+.48*thread);
      }
      alpha*=smoothstep(1.8,11.,eye.z)*(.86+.41*gleam);
    }
     // Keep a selected chamber connected through its open valve.
     float connected=max(emphasis(keyId),max(emphasis(linked.x),emphasis(linked.y)));
     alpha*=connected*(.58+.37*abs(dot(normalize(eye),normalize(N))));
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
    update(cycle: HeartCycle, phase: number, room?: Chamber) {
      for (const { mesh, k } of streams) {
        if (room && across[k][0] !== room && across[k][1] !== room) {
          mesh.visible = false;
          continue;
        }
        const state = valveFlow(cycle, k, phase);
        mesh.visible = !!state && state.aperture > 0 && state.flux > 0;
        if (!state) continue;
        const u = mesh.material.uniforms;
        u.elapsed.value = state.travel;
        u.aperture.value = state.aperture;
        u.gradient.value = state.gradient;
        u.current.value = state.light;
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
