import type { Detail } from "./explore";
import type { Frame } from "./model";
import { BufferAttribute, type BufferGeometry, type Vector2, type Vector4 } from "three";

// Depth of the local cutaway on the Exercise overview (atlas mm).
// This is a display allowance for the paired route, not vessel depth.
export const exerciseDepth = 125;

// The skeleton file also contains fascia, interosseous membranes
// and ligaments. Reveal whole bones only. A height cutoff can slice
// the iliotibial tract in half and obscure the thigh behind it.
export function exerciseBones(g: BufferGeometry, parts: Detail[]) {
  const index = g.index!;
  const mask = new Uint8Array(g.getAttribute("position").count);
  for (const { name, bounds, start, count } of parts) {
    const longOrPatella = / (?:humerus|radius|ulna|femur|patella|tibia|fibula)$/i.test(name);
    const hand = bounds.max.y < 940 && (bounds.min.x > 188 || bounds.max.x < -188);
    const foot = bounds.max.y < 130;
    if (!longOrPatella && !hand && !foot) continue;
    if (/membrane|ligament|tract|tendon/i.test(name)) continue;
    for (let i = start; i < start + count; i++) mask[index.getX(i)] = 1;
  }
  g.setAttribute("limbBone", new BufferAttribute(mask, 1));
}

// A front opening over the heart, lungs, abdomen and the pelvic split.
// Store its two coordinates on the resting muscle surfaces. Three interpolates
// the same UVs for a hit on the walking pose as for a pixel on the GPU.
export function exerciseWindow(g: BufferGeometry) {
  const p = g.getAttribute("position"),
    uv = new Uint8Array(p.count * 2);
  const byte = (x: number) => Math.round(255 * Math.max(0, Math.min(1, x)));
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(p.getX(i)),
      y = p.getY(i),
      z = p.getZ(i);
    const width =
      68 + 37 * Math.max(0, Math.min(1, (y - 900) / 310)) - 69 * Math.max(0, Math.min(1, (y - 1330) / 110));
    uv[2 * i] = byte(0.5 + (x - width) / 38);
    uv[2 * i + 1] = byte(0.5 + Math.max((-34 - z) / 34, (873 - y) / 58, (y - 1455) / 38));
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2, true));
}

export function exposedInExercise(uv?: Vector2) {
  return !!uv && Math.max(uv.x, uv.y) > 0.5;
}

// Same normalization in the whole body and on a selected muscle.
// The fourth channel opens a window over the liver for glycogen.
export function muscleDeposit(out: Vector4, f: Frame, carbs: boolean, inPlace = false) {
  const amount = carbs ? f.mealMuscle / 14 : f.proteinStored / 0.73;
  out.set(6, Math.min(1, Math.max(0, amount)), 0, carbs && !inPlace ? 1 : 2);
}

// Share the ellipsoid with ray selection. A nearly transparent muscle
// over the stores window should not catch a tap in the opening.
const center = [-37, 1184, 28],
  radii = [198, 152, 231];
const start = 0.76,
  end = 1.12;
export function hiddenOverLiver({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    Math.hypot((x - center[0]) / radii[0], (y - center[1]) / radii[1], (z - center[2]) / radii[2]) <
    (start + end) / 2
  );
}

// A single muscle bed supplies the model's L/min reading. Use one
// scale across efforts, the initial body and recovery. The distribution
// within the limb is anatomical shading, never a set of local readings.
export const workingMuscle = `
#ifdef MUSCLE
uniform float legFocus;
uniform vec2 effortTone;
vec4 perfusion(vec3 p,vec3 n,vec3 v,vec3 axis,float shadow,float flow,float exposed,float selected){
  vec3 transverse=p-axis*dot(p,axis);
  float fascicle=field(.071*transverse+.0082*p);
  float grain=field(.31*transverse+.021*p+fascicle*.67);
  float fibre=field(.84*transverse+.027*p+.13*grain);
  float seam=smoothstep(.694,.836,grain+.16*(fibre-.46));
  float light=clamp(dot(n,normalize(vec3(-.48,.61,.72))),0.,1.);
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
  float shine=pow(max(0.,dot(n,normalize(vec3(-.48,.61,.72)+v))),15.);
  // A litre of additional blood changes all exposed muscles on the
  // same scale. Keep the middle of the effort range out of saturation.
  float running=effortTone.x!=0.?effortTone.y:clamp((flow-.92)/12.,0.,1.);
  float bed=.49*fascicle+.36*grain+.15*fibre;
  float supply=smoothstep(.25,.68,bed-.31+.76*running);
  float color=clamp(.63*running+.47*supply,0.,1.);
  vec3 cool=effortTone.x!=0.?vec3(.29,.436,.585):vec3(.182,.213,.302);
  vec3 warm=mix(vec3(.406,.066,.082),vec3(.976,.277,.122),smoothstep(.11,.89,color));
  if(abs(effortTone.x)>1.5)warm=mix(vec3(.38,.182,.045),vec3(1.,.717,.188),smoothstep(.11,.89,color));
  vec3 tissue=mix(cool,warm,smoothstep(-.01,.48,color));
  if(effortTone.x!=0.)tissue=mix(cool,warm,smoothstep(.05,.64,color));
  tissue=mix(tissue,vec3(.979,.687,.536),.27*seam);
  tissue*=.51+.52*fascicle+.38*grain+.16*fibre;
  tissue*=.316+.752*light+.226*rim;
  tissue*=1.-.55*shadow;
  tissue+=vec3(.988,.734,.616)*(.163*shine+.051*rim+.089*color*color*light);
  if(legFocus>0.){
    float body=dot(tissue,vec3(.54,.38,.08));
    tissue=mix(tissue*.52,vec3(.34,.51,.67)*body,.69);
  }
  return vec4(tissue,mix(.104,.81+.12*running,exposed)+selected*.27);
}
// The two store windows are examples drawn from this one compartment.
// The threshold reveals a growing fraction of gold across the same
// fibres. No regional or muscle-specific rates are assigned.
vec4 mealFibres(vec3 p,vec3 n,vec3 v,vec3 axis,float shadow,float amount,bool glycogen){
 vec3 across=p-axis*dot(p,axis);
 float bed=field(.088*across+.013*p);
 float strand=field(.282*across+.023*p+.73*bed);
 float lines=field(.695*across+.031*p+.17*strand);
 float light=clamp(dot(n,normalize(vec3(-.48,.61,.72))),0.,1.);
 float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
 float shine=pow(max(0.,dot(n,normalize(vec3(-.48,.61,.72)+v))),18.);
 vec3 tissue=mix(vec3(.39,.086,.067),vec3(.89,.343,.24),.35*bed+.65*strand);
 tissue=mix(tissue,vec3(.964,.718,.609),.37*smoothstep(.67,.83,lines+.13*(strand-.5)));
 float fieldAt=.57*bed+.29*strand+.14*lines;
 float threshold=.816-.257*sqrt(amount);
 float gold=smoothstep(threshold-.061,threshold+.029,fieldAt)*smoothstep(0.,.059,amount);
 float shade=(.396+.78*light+.22*rim)*(1.-.61*shadow);
 vec3 color=mix(tissue,vec3(1.,.637,.136)+vec3(.0,.19,.048)*lines,gold);
 color*=shade*(.56+.51*strand+.178*lines+.153*bed);
 color+=vec3(.977,.766,.615)*(.16*shine+.071*rim)+vec3(.181,.072,.01)*gold;
 // Peel back the trunk over the liver without moving either attachment.
 vec3 d=(p-vec3(${center.join(",")}))/vec3(${radii.join(",")});
 float window=smoothstep(${start},${end},length(d));
 float fade=glycogen?window:1.;
 return vec4(color,(.017+.975*fade)*(1.-.77*smoothstep(1410.,1470.,p.y)));
}
#endif`;
