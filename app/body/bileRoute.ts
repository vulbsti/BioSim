import * as T from "three";
import { ductEnds, taperToOpening } from "./inletGeometry";
import type { Point } from "./ducts";
import { v3, sat, smooth, tissue } from "./tissue";

// Atlas transverse centres in mm. Start at the neck (FJ3080), join
// FJ3079, then use the same reconstructed tip as the intestinal wall.
export const storedRoute: Point[] = [
  [-28.4, 1168.63, 36.5],
  [-27.74, 1168.14, 35.82],
  [-26.53, 1166.43, 33.96],
  [-25.86, 1165.38, 33.02],
  [-23.88, 1163.02, 31.44],
  [-22.28, 1160.52, 30.04],
  [-20.62, 1159, 29.71],
  [-22.54, 1154, 25.29],
  [-25.08, 1149, 21.05],
  [-26.9, 1144, 17.03],
  [-27.83, 1139, 13.45],
  [-28.17, 1134, 10.83],
  [-28.36, 1129, 9.66],
  [-28.56, 1124, 10.04],
  [-29.02, 1119, 11.27],
  [-30.33, 1114, 12.97],
  [-33.37, 1109, 14.95],
  [-37.7, 1104, 17.27],
  ...ductEnds.bile,
];
export const fromPouch = new T.CatmullRomCurve3(storedRoute.map((p) => v3(...p)));
fromPouch.arcLengthDivisions = 900;
const lengths = fromPouch.getLengths((storedRoute.length - 1) * 32);
const station = (k: number) => lengths[k * 32] / lengths.at(-1)!;
const fork = station(6),
  last = station(18);
const travel = [
  [0, 0],
  [0.218, fork],
  [0.423, station(10)],
  [0.655, station(15)],
  [0.838, last],
  [1, 1],
];
export function bileDistance(t: number) {
  const i = travel.findIndex((pair) => pair[0] > t);
  if (i === 0) return 0;
  if (i < 0) return 1;
  const [lo, a] = travel[i - 1],
    [hi, b] = travel[i];
  return a + ((b - a) * (t - lo)) / (hi - lo);
}
export function bilePosition(t: number) {
  return fromPouch.getPointAt(bileDistance(t));
}

// One moving band in the full column of fluid. Faster-looking flow
// within the band is illustrative. Only its strength uses the meal.
export function bileCurrent() {
  const steps = 362,
    sides = 28;
  const g = new T.TubeGeometry(fromPouch, steps, 1, sides, false);
  const pos = g.attributes.position;
  const terminal = taperToOpening(1.44, 0.21);
  const p = v3();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps,
      c = fromPouch.getPointAt(u);
    const width =
      u > last ? terminal(sat((u - last) / (1 - last))) : 0.68 + 0.76 * smooth(fork - 0.01, fork + 0.046, u);
    for (let j = 0; j <= sides; j++) {
      const k = i * (sides + 1) + j;
      p.fromBufferAttribute(pos, k)
        .sub(c)
        .multiplyScalar(
          width * (1 + 0.043 * Math.sin((8 * Math.PI * j) / sides - 50 * u) + 0.022 * Math.cos(67 * u)),
        )
        .add(c);
      pos.setXYZ(k, p.x, p.y, p.z);
    }
  }
  g.computeVertexNormals();
  const paint = tissue(0x959c27, "fluid", 0.186, 2.64, 0.034);
  const front = { value: 0 },
    supply = { value: 0 };
  const base = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "bile-current";
  paint.onBeforeCompile = (s, r) => {
    base(s, r);
    Object.assign(s.uniforms, { front, supply, junction: { value: fork } });
    s.fragmentShader =
      "uniform float front,supply,junction;\n" +
      s.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
   #include <emissivemap_fragment>
   float distanceFrom=(surfaceUV.x-front)*92.;
   float a=surfaceUV.y*6.283185;
   float swirl=sin(a*3.+distanceFrom*.91)+.28*cos(a*7.+distanceFrom*1.71);
   float liquid=tissueField(vec3(3.*cos(a),3.*sin(a),distanceFrom*1.15));
   float edge=distanceFrom+.42*swirl+.64*(liquid-.5);
   float frontWet=(1.-smoothstep(.05,1.55,edge))*smoothstep(-10.,-.78,edge);
   float plume=frontWet*(.45+liquid+.53*max(swirl,0.));
   float tail=(1.-smoothstep(-.005,.003,surfaceUV.x-front))*(.6+.34*swirl);
   float hepatic=smoothstep(junction-.005,junction+.047,surfaceUV.x);
   diffuseColor.rgb=mix(vec3(.054,.103,.004),diffuseColor.rgb,.312*supply+.19*hepatic);
   totalEmissiveRadiance+=vec3(.14,.137,.006)*hepatic+vec3(.25,.24,.016)*tail*supply;
   totalEmissiveRadiance+=vec3(.76,.952,.185)*plume*(.28+1.59*supply)*step(.0035,supply);
  `,
      );
  };
  return { paint, g, front, supply };
}
