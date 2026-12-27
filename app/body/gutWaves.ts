import * as T from "three";
import guide from "./bowelGuide.json";
import { pulseSpan, squeezeSeconds } from "./gastricTiming";
import { crossSection, pylorusAt } from "./inletGeometry";

// The fitted display walls, small vessel contacts and mixing share this
// route in atlas millimetres. Its length and speed do not measure transit.
type Point = [number, number, number];
export const [jejunum, ileum] = guide as Point[][];
type Station = { p: T.Vector3; distance: number };
export function gutStations() {
  const rows: Station[][] = [];
  const first = Array.from({ length: 57 }, (_, i) => {
    const r = crossSection(i / 56);
    return { p: r.p, distance: r.s - pylorusAt };
  });
  rows.push(first);
  let s = first.at(-1)!.distance;
  for (const points of [jejunum, ileum]) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    path.arcLengthDivisions = points.length * 12;
    const length = path.getLength();
    rows.push(
      path
        .getSpacedPoints(Math.ceil(length / 5))
        .map((p, i, a) => ({ p, distance: s + (i * length) / (a.length - 1) })),
    );
    s += length;
  }
  return rows;
}
// Fit once. Represent phase as a point on a circle so smoothing an
// accidental contact between loops can't draw a succession of flashes
// across a single triangle. Ambiguous positions have weaker movement.
export function bowelCoordinates(g: T.BufferGeometry) {
  const p = g.getAttribute("position"),
    region = g.getAttribute("kind"),
    n = p.count;
  const out = new Float32Array(n * 3);
  const rows = gutStations().map((group) =>
    group.map(({ p, distance: d }) => {
      const theta = (d * 2 * Math.PI) / pulseSpan;
      return {
        x: p.x,
        y: p.y,
        z: p.z,
        a: Math.cos(theta),
        b: Math.sin(theta),
        s: Math.min(1, Math.max(0, d / 113)),
      };
    }),
  );
  for (let i = 0; i < n; i++) {
    const samples = rows[region.getX(i) - 14];
    if (!samples) continue;
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    let sum = 0,
      a = 0,
      b = 0,
      s = 0;
    for (const row of samples) {
      const dy = row.y - y;
      if (Math.abs(dy) > 30) continue;
      const dx = row.x - x,
        dz = row.z - z,
        r = dx * dx + dy * dy + dz * dz;
      if (r > 900) continue;
      const w = 1 / (r + 35),
        weight = w * w * w * w;
      sum += weight;
      a += weight * row.a;
      b += weight * row.b;
      s += weight * row.s;
    }
    if (sum) {
      out[3 * i] = a / sum;
      out[3 * i + 1] = b / sum;
      out[3 * i + 2] = s / sum;
    }
  }
  return new T.BufferAttribute(out, 3);
}

export const gutVertex = `
#ifdef BOWEL
attribute vec3 bowelArc;
uniform vec4 transfer;
varying vec3 motility;
void alongGut(inout vec3 p,vec3 n){
 motility=vec3(0.);
 if(abs(transfer.x)!=2.||kind>16.5)return;
 float weight=min(1.,length(bowelArc.xy));
 float stepAt=weight>.00001?atan(bowelArc.y, bowelArc.x):0.;
 float t=6.2831853*travel/${squeezeSeconds.toFixed(2)};
 float delay=fract((t-stepAt)/6.2831853);
 float crest=smoothstep(.46,.68,delay)*(1.-smoothstep(.77,.91,delay));
 float content=sqrt(transfer.y);
 float later=bowelArc.z;
 float activeHere=weight*mix(sqrt(stomachWave.z),content,later);
 // An advancing portion near the stomach. Farther on, neighbouring
 // rings squeeze in alternation with a smaller forward component.
 float phase=t-stepAt-4.33;
 float forward=pow(.5+.5*cos(phase-.89),3.);
 float grip=pow(.5+.5*cos(2.*stepAt)*sin(2.*t+.019*p.x-.013*p.y+.01*p.z),2.);
 float ring=mix(forward,mix(grip,forward,.28),later);
 float narrow=ring*activeHere;
 p-=n*(2.34*narrow);
 motility=vec3(activeHere*mix(crest,.5*crest+.5*max(0.,1.-ring*1.53),later),narrow,later);
}
#endif
`;
