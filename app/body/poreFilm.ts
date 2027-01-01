import * as T from "three";
import { beadProfile } from "./skinSurface";
import type { Section } from "./cells";
import type { glandState } from "./sweat";
import { cos, sin, pi, smooth, sheet } from "./tissue";

type Patch = ReturnType<typeof glandState>;

// A slow example of wetting and retreat. Model inputs cover the whole
// skin. The enlarged footprint and duration are illustration choices.
export const wettingSeconds = 7.5;

// While the previous bead drains, the next example starts in the coil.
// The two controls look at the same cycle from different starting points.
// These intervals describe a slow illustration, not a measured transit.
export const ductArrival = 0.32;
export const poreArrival = 0.53;
const draining = 1 - poreArrival;
export function glandTravel(t: number) {
  return t < draining ? t + poreArrival : t - draining;
}
export function wettingAtTravel(u: number) {
  // Preserve the end stop until playback wraps to a new pass.
  return u >= poreArrival ? Math.min(u - poreArrival, draining - 1e-7) : u + draining;
}
export function glandLabel(u: number) {
  return u < ductArrival
    ? "In coil"
    : u < poreArrival
      ? "Up duct"
      : u < poreArrival + 0.15
        ? "At pore"
        : "On skin";
}
export function wetting(t: number, { production, runoff }: Patch) {
  const emerge = smooth(0, 0.21, t) * (1 - smooth(0.25, 0.64, t));
  const wash = smooth(0.095, 0.54, t) * (1 - smooth(0.55, 1, t));
  const overflow = smooth(0.36, 0.69, t) * (1 - smooth(0.71, 1, t));
  const previous = 0.07 + 0.53 * runoff;
  const wet = previous + (1 - previous) * wash;
  const radius = Math.sqrt(production) * (2.55 + (6.8 + 4.25 * runoff) * wet);
  const neck = production * (0.23 + 2.44 * emerge + 0.94 * wet);
  const film = production * wet * (1.1 + 0.92 * runoff);
  const length =
    smooth(0, 0.2, runoff) * (10 + 44 * runoff) * (0.79 * runoff + (1 - 0.79 * runoff) * overflow);
  return { radius, neck, film, length, wet };
}
export function wettingLabel(t: number) {
  return t < 0.15 ? "At pore" : t < 0.47 ? "Spreading" : t < 0.7 ? "Draining" : "Receding";
}

// A transparent cap and ribbon use the same surface height as the
// epidermis. Reflections delineate shallow transparent parts against it.
function glint() {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: { alpha: { value: 1 }, arrival: { value: 0 }, bead: { value: 0 } },
    vertexShader: `
      varying vec3 N, V;
      varying float rim, coverage;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        V=-p.xyz;N=normalMatrix*normal;
        rim=color.r;coverage=color.g;
        gl_Position=projectionMatrix*p;
      }`,
    vertexColors: true,
    fragmentShader: `
      varying vec3 N,V;varying float rim, coverage;
      uniform float alpha, arrival,bead;
      void main(){
        vec3 v=normalize(V);
        vec3 n=normalize(N);
        if(dot(n,v)<0.) n=-n;
        vec3 ray=reflect(-v,n);
        float edge=pow(1.-max(dot(n,v),0.),3.);
        float key=pow(max(0.,dot(ray,normalize(vec3(-.32,.6,.7)))),58.);
        float fill=pow(max(0.,dot(ray,normalize(vec3(.41,.15,.89)))),126.);
        float glimmer=pow(max(0.,1.-abs(ray.y-.71+.13*ray.x)),58.)*.32;
        float window = pow(max(0.,dot(ray,normalize(vec3(-.38,.46,.82)))),6.);
        // Transparent in the middle. The curved outer lip catches a strip
        // of sky while the thin layer below still shows the dry furrows.
        float foot=smoothstep(.8,.98,rim);
        float lip=exp(-pow(abs(rim-.79)*12.,2.));
        float bar=exp(-pow(abs(ray.y-.45-.19*ray.x)*14.,2.))*smoothstep(-.49,.51,-ray.x+.37*ray.z);
        float lamp=pow(max(0.,dot(ray,normalize(vec3(.28,.82,-.48)))),24.);
        float gleam=key+fill+.55*lamp+bar*.98+glimmer;
        float caustic=lip*(.24+.76*smoothstep(-.14,.63,-ray.y+.23*ray.x));
        vec3 sky=mix(vec3(.003,.026,.040),vec3(.14,.62,.76),smoothstep(.12,.73,ray.y));
        vec3 col=mix(vec3(.12,.039,.03),sky,.22+.56*edge+.20*window);
        col=mix(col,vec3(.03,.018,.02),foot*.78);
        col+=vec3(.64,.95,1.)*(.4*edge+1.64*gleam)+vec3(1.,.69,.42)*caustic*.76;
        col+=vec3(.024,.54,.72)*arrival*exp(-rim*rim*6.);
        float a=min(.98,.21+.42*edge+1.21*gleam+.33*foot+.16*window+.55*caustic);
        if(bead>.5){
        // A darker contact band, a narrow caustic and broad skylight
        // reveal the moving meniscus without tinting the entire bead.
        float contact=smoothstep(.73,.96,rim);
        float arc=pow(max(0.,dot(ray,normalize(vec3(.21,-.38,.90)))),4.);
        float focus=pow(max(0.,1.-abs(rim-.64)),13.)*arc;
        float luminous=pow(max(0.,dot(ray,normalize(vec3(-.26,.57,.78)))),142.);
        float band=exp(-pow(abs(ray.y-.48-.11*ray.x)*11.,2.))*.36*smoothstep(-.05,.44,-ray.x+.45*ray.z);
        vec3 reflected=mix(vec3(.009,.028,.04),vec3(.34,.62,.81),smoothstep(.26,.64,ray.y));
        vec3 body=mix(vec3(.32,.11,.046),vec3(.073,.096,.12),.48+.45*n.y);
        col=mix(body,reflected,.19+.7*edge+.08*window);
        col=mix(col,vec3(.047,.029,.026),contact*.78);
        col+=vec3(1.,.63,.34)*1.17*focus+vec3(.84,.96,1.)*(1.65*(key+fill)+.46*glimmer+1.7*luminous+band+.29*edge);
        a=min(.99,.36+.36*edge+1.1*(key+fill)+.42*glimmer+band+.31*contact+.48*focus+.33*window);
      }
      gl_FragColor=vec4(col,alpha*a*coverage);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return material;
}
type Surface = (x: number, z: number) => number;
export function liquidSurface(scene: Section, x0: number, z0: number, height: Surface) {
  const cap = sheet(112, 32),
    trail = sheet(96, 20);
  const wet = glint();
  for (const shape of [cap, trail]) {
    const mesh = scene.add("drop", new T.Mesh(shape.g, wet));
    mesh.renderOrder = 2;
    mesh.onBeforeRender = () => {
      wet.uniforms.alpha.value = wet.opacity;
    };
  }
  // Coordinates follow the gentle slope. The front edge of the cut is
  // z=6 when fully open. Leave room for the stream on the exposed patch.
  return (t: number, state: Patch, bead?: { vapor: boolean; present: boolean }) => {
    // The entered pore follows a single enlarged sample. Untracked views keep
    // the overlapping wetting cycles of the whole patch.
    wet.uniforms.bead.value = bead ? 1 : 0;
    if (bead) {
      const { span, downhill, stretch } = beadProfile(t, bead.vapor);
      const size = bead.present ? span : 0;
      const r = (3.04 * size) / Math.sqrt(stretch);
      const travel = bead.present ? downhill * 16.3 : 0;
      const slope = (u: number) => z0 - 1.24 * smooth(0, 6, u) + 0.35 * sin(0.61 * u);
      const cx = x0 + travel,
        cz = slope(travel);
      const top = height(cx, cz) + 0.6;
      wet.uniforms.arrival.value = 0;
      for (let i = 0; i <= cap.rows; i++) {
        const a = (2 * pi * i) / cap.rows;
        const along = cos(a),
          across = sin(a);
        const contour = 1 + 0.017 * sin(4 * a + t * 2 * pi) + 0.008 * cos(7 * a);
        for (let j = 0; j <= cap.columns; j++) {
          const u = j / cap.columns,
            k = i * (cap.columns + 1) + j;
          const d = sin(0.5 * pi * u);
          const x = cx + along * d * 3.51 * size * stretch * contour;
          const depth = r * d * across * (1 + 0.29 * along * (stretch - 1)) * contour;
          const z = cz + (depth > 0 ? (5.94 - cz) * Math.tanh(depth / (5.94 - cz)) : depth);
          const base = height(x, z);
          const lift = cos(0.5 * pi * u);
          // Seat the cap in the actual furrows, keeping the crown smooth.
          const y =
            base - 0.073 + lift * ((3.39 * size) / Math.sqrt(stretch) + 0.91 * (top - base) * lift * size);
          cap.points.setXYZ(k, x, y, z);
          cap.color.setXY(k, u, 1);
        }
      }
      cap.finish();
      for (let i = 0; i <= trail.rows; i++) {
        const u = i / trail.rows,
          head = smooth(0, 0.2, u) * (1 - smooth(0.92, 1, u));
        const l = u * travel,
          x = x0 + l;
        const width = (0.4 + 0.46 * u + 0.11 * sin(l * 2.13)) * Math.sqrt(head);
        for (let j = 0; j <= trail.columns; j++) {
          const v = (2 * j) / trail.columns - 1,
            k = i * (trail.columns + 1) + j;
          const z = slope(l) + v * width;
          const y =
            height(x, z) -
            0.05 +
            smooth(0, 2, travel) * head * (0.36 + 0.09 * cos(l)) * Math.sqrt(1 - v * v) * smooth(1, 0.89, t);
          trail.points.setXYZ(k, x, y, z);
          trail.color.setXY(k, Math.abs(v), 1);
        }
      }
      trail.finish();
      return { radius: r, neck: 2.88 * size, film: 0.23 * size, length: travel };
    }
    const { radius, neck, film, length } = wetting(t, state);
    wet.uniforms.arrival.value =
      Math.sqrt(state.production) * (1 - smooth(0.01, 0.28, t)) * smooth(0, 0.05, t);
    // Blend the outgoing ribbon into the same wet front. Its first
    // rows overlap the lip as the film moves.
    const outlet = x0 + radius * 1.03;
    const runoffZ = (x: number) => z0 - 1.15 + 0.97 * sin(0.37 * x) + 0.26 * cos(0.91 * x);
    const flowing = smooth(1, 6, length);
    const stream = (0.31 + state.runoff * 1.47) * flowing;
    for (let i = 0; i <= cap.rows; i++) {
      const a = (2 * pi * i) / cap.rows;
      const ux = cos(a),
        uz = sin(a);
      const contour =
        0.992 +
        0.068 * cos(3 * a + 0.43) +
        0.052 * sin(5 * a - 1.8) +
        0.027 * sin(11 * a + 2 * pi * t) +
        0.019 * cos(17 * a);
      const span = radius * contour;
      const dx = ux * span * (1.03 + 0.24 * ux);
      const dz = uz > 0 ? 2.76 * Math.tanh((uz * span) / 2.76) : uz * span * 0.99;
      for (let j = 0; j <= cap.columns; j++) {
        const u = j / cap.columns,
          k = i * (cap.columns + 1) + j;
        const x = x0 + u * dx,
          z = z0 + u * dz;
        const d = (x - x0) ** 2 + (z - z0) ** 2;
        const ground = height(x, z);
        const plane = 24 - 0.129 * x + 1.15 * cos(x * 0.14 + z * 0.1);
        // A fresh crown relaxes into a thin film. Follow the coarse
        // slope on top and meet the actual furrows at the contact line.
        const lip = Math.sqrt(1 - u * u);
        const wave = 0.085 * sin(0.73 * x - 2 * pi * t + 0.42 * z) * sin(0.94 * z + 0.14 * x);
        const lift = film * (0.94 + wave) + neck * Math.exp(-d * 0.093);
        const y =
          ground -
          0.062 +
          lip * (0.19 * state.production + lift + 0.93 * Math.max(-lift * 0.51, plane - ground));
        cap.points.setXYZ(k, x, y, z);
        const blend =
          smooth(outlet - 0.18, outlet + radius * 0.21, x) *
          (1 - smooth(stream * 0.77, stream * 1.81 + 0.01, Math.abs(z - runoffZ(x)))) *
          flowing;
        cap.color.setXY(k, u, 1 - blend);
      }
    }
    cap.finish();
    for (let i = 0; i <= trail.rows; i++) {
      const u = i / trail.rows,
        x = outlet + u * length;
      const bend = runoffZ(x);
      const fade = smooth(0, radius * 0.19 + 0.001, u * length);
      const ends = 1 - smooth(0.89, 1, u);
      const head = 1.06 * Math.exp(-((u - 0.87) ** 2) / 0.007);
      const width = stream * (0.86 + 0.15 * cos(x * 0.57) + head + 0.52 * (1 - fade)) * Math.sqrt(ends);
      for (let j = 0; j <= trail.columns; j++) {
        const v = (2 * j) / trail.columns - 1,
          k = i * (trail.columns + 1) + j;
        const z = Math.min(5.91, bend + width * v);
        const y = height(x, z) - 0.074 + flowing * ends * (0.24 + 0.41 * width) * Math.sqrt(1 - v * v);
        trail.points.setXYZ(k, x, y, z);
        trail.color.setXY(k, Math.abs(v), fade * flowing);
      }
    }
    trail.finish();
    return { radius, neck, film, length };
  };
}
