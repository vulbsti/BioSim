import * as T from "three";
import { pulseSpan, squeezeSeconds } from "./gastricTiming";
import { crossSection, pylorusAt } from "./inletGeometry";

// Guides for the *illustrated* stomach pulse and local mixing. Atlas
// millimetres, X left and Y cranial. The bends follow the ordered source
// sections before voxel smoothing joined some neighbouring coils. Neither
// the length nor the speed along this display mesh measures bowel transit.
type Point = [number, number, number];
export const jejunum: Point[] = [
  [11, 1098, 39],
  [24, 1098, 39],
  [41, 1087, 35],
  [63, 1088, 33],
  [86, 1091, 39],
  [92, 1088, 42],
  [79, 1081, 50],
  [63, 1077, 63],
  [66, 1071, 62],
  [81, 1071, 47],
  [92, 1067, 39],
  [88, 1062, 43],
  [67, 1063, 53],
  [41, 1062, 65],
  [29, 1062, 69],
  [28, 1054, 72],
  [30, 1043, 68],
  [39, 1037, 63],
  [53, 1042, 60],
  [66, 1026, 54],
  [82, 1031, 49],
  [98, 1036, 41],
  [90, 1020, 40],
  [82, 1002, 41],
  [68, 996, 54],
  [43, 1003, 64],
  [23, 1006, 70],
  [9, 1008, 73],
  [10, 1017, 73],
  [-10, 1021, 72],
  [-18, 1026, 69],
  [-3, 1034, 68],
  [-4, 1048, 68],
  [-18, 1067, 65],
  [-34, 1073, 64],
  [-28, 1059, 65],
  [-26, 1050, 65],
  [-44, 1051, 64],
  [-60, 1056, 59],
  [-68, 1073, 47],
  [-67, 1086, 36],
  [-76, 1079, 32],
  [-77, 1056, 34],
  [-67, 1032, 45],
  [-45, 1021, 58],
];
export const ileum: Point[] = [
  [-45, 1021, 58],
  [-58, 1011, 42],
  [-70, 1010, 27],
  [-62, 1002, 35],
  [-45, 1004, 53],
  [-44, 990, 58],
  [-41, 982, 59],
  [-30, 988, 62],
  [-12, 993, 65],
  [7, 987, 68],
  [31, 986, 66],
  [48, 987, 62],
  [49, 978, 60],
  [61, 975, 55],
  [79, 977, 50],
  [94, 980, 44],
  [83, 961, 45],
  [71, 942, 45],
  [62, 942, 49],
  [46, 951, 57],
  [19, 956, 62],
  [-3, 959, 65],
  [-21, 970, 60],
  [-38, 962, 53],
  [-52, 945, 43],
  [-39, 948, 49],
  [-27, 952, 52],
  [-28, 939, 50],
  [-25, 927, 50],
  [-16, 934, 48],
  [-10, 941, 46],
  [-10, 927, 47],
  [0, 936, 45],
  [13, 946, 46],
  [16, 927, 48],
  [34, 929, 50],
  [46, 924, 47],
  [29, 913, 41],
  [10, 911, 33],
  [4, 894, 32],
  [-3, 893, 34],
  [-10, 917, 32],
  [-17, 916, 34],
  [-30, 901, 33],
  [-32, 915, 33],
  [-45, 931, 31],
  [-52, 917, 34],
  [-68, 929, 32],
  [-69, 946, 33],
  [-68, 958, 29],
];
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
