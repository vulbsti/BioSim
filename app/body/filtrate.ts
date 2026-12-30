import * as T from "three";

// A teaching tint in the fluid, attached to the open tube. The repeated
// illustration does not add a bolus to the urine or set a transit rate.
export const filtrateSeconds = 13;
const join = 0.78,
  from = 0.21;
export function tintAt(t: number, duct = false) {
  if (!duct) return t * join;
  return t < from - 1e-8 ? -1 : join + ((1 - join) * (t - from)) / (1 - from);
}
export function filtratePosition(u: number) {
  const duct = u >= join;
  return { duct, t: duct ? from + ((1 - from) * (u - join)) / (1 - join) : u / join };
}
// The section and both interior views share this portion of the
// same replay. No extra transport or urine is generated.
export function insideLoop(zone?: string) {
  return zone === "loop-ride" || zone === "loop-wall";
}
export function loopView(zone?: string) {
  return zone === "henle" || insideLoop(zone);
}
export function loopPhase(u: number) {
  return (1 + u) / 4;
}
export function loopFraction(phase: number) {
  return Math.max(0, Math.min(1, 4 * phase - 1));
}
// The same marked stretch of descending limb in the unfolded loop and
// the enlarged tissue. u runs down the limb. The times are fractions
// of the local illustration, independent of the experiment clock.
export const loopSource = (u: number) => (10.15 + 1.6 * u) / 29;
export const tissueTransit = 0.078;
export const loopPickup = (u: number, distance: number) => tintAt(loopSource(u)) + tissueTransit * distance;
export function recoveryStage(phase: number) {
  if (phase < loopPickup(0.5, 0)) return "In tubule";
  if (phase < loopPickup(0.5, 0.16)) return "At wall";
  if (phase < loopPickup(0.5, 0.86)) return "In tissue";
  if (phase < loopPickup(0.5, 1) + 0.024) return "In plasma";
  return "Up vessel";
}
// Magnify the last portion without changing the phase stored in a
// shared view or the minute used to sample the two kidney rates.
export function cupPhase(u: number) {
  return 0.93 + 0.07 * u;
}
export function cupFraction(phase: number) {
  return Math.min(1, Math.max(0, (phase - 0.93) / 0.07));
}
export function filtrateStage(u: number) {
  if (u < 0.014) return "Filter outlet";
  const { duct, t } = filtratePosition(u);
  if (duct) return t > 0.9 ? "Into cup" : t > 0.87 ? "At the tip" : "Collecting duct";
  const k = t * 29;
  return k < 10 ? "First coil" : k < 13 ? "Down the loop" : k < 18 ? "Up the loop" : "Last coil";
}
// TubeGeometry uses distance along the curved lumen for its texture.
// The tissue bands instead use knots on the original spline. Publish
// the same coordinate on both sides, including around the hairpin.
export function tintOn(g: T.BufferGeometry, phaseAt: (i: number) => number) {
  const a = new T.BufferAttribute(new Float32Array(g.attributes.position.count), 1);
  for (let i = 0; i < a.count; i++) a.setX(i, phaseAt(i));
  g.setAttribute("wash", a);
}
export function tintShader(s: Parameters<T.Material["onBeforeCompile"]>[0], clock: { value: number }) {
  s.uniforms.filtratePhase = clock;
  s.vertexShader =
    "attribute float wash;varying float arrival;\n" +
    s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\narrival=wash;");
  s.fragmentShader = "varying float arrival;uniform float filtratePhase;\n" + s.fragmentShader;
}
export function tintLumen(m: T.MeshStandardMaterial, clock: { value: number }, duct: boolean) {
  const base = m.onBeforeCompile,
    key = m.customProgramCacheKey();
  m.customProgramCacheKey = () => key + "-filtrate";
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    tintShader(s, clock);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `
      #include <emissivemap_fragment>
      float behind=filtratePhase-arrival;
      float falloff=behind+.003*sin(surfaceUV.y*12.566+surfaceUV.x*23.)+.007*(medium-.45);
      float front=smoothstep(-.014,.003,falloff)*(1.-smoothstep(.008,.093,falloff));
      front*=${duct ? "smoothstep(.78,.801,arrival+.006*sin(surfaceUV.y*6.283))" : "step(.0,arrival)"}*step(.0,filtratePhase);
      float lightEdge=1.-smoothstep(.001,.014,abs(falloff-.004));
      vec3 hue=${duct ? "vec3(1.,.65,.15)" : "vec3(.22,.96,1.)"};
      diffuseColor.rgb=mix(diffuseColor.rgb,hue,front*.76);
      totalEmissiveRadiance+=front*(hue*.47+lightEdge*.61);
   `,
    );
  };
}
