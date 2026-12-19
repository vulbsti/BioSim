import * as T from "three";
import { type Section, scatter, smallBall, spot } from "./cells";
import { tissue, pi, sin, cos, noise, v3, sheet, smooth } from "./tissue";
import { bulbTip, surface } from "./olfactoryFibers";
import type { OdorState } from "./olfactionSignal";

// Sensory cilia spread out inside the film. Use the same centerline to
// place the receptor and end the odor path, including on rewind.
export function thread(n: number, i: number) {
  const tip = bulbTip(n);
  const a = 0.18 + i * 2.399963 + n * 1.73;
  const r = i === 0 ? 13 : 7.8 + 6.2 * noise(n * 22 + i + 0.78);
  const c: T.Vector3[] = [tip];
  for (let j = 1; j <= 7; j++) {
    const t = j / 7;
    const f = a + 0.21 * sin(3 * t + 0.69 * i + n);
    const x = tip.x + r * t * cos(f);
    const z = tip.z + r * t * sin(f);
    const h =
      surface(x, z) - 2.35 - (1.6 + 0.43 * sin(0.85 * i)) * smooth(0, 0.37, t) - 0.41 * cos(i + t * 9);
    c.push(v3(x, h, z));
  }
  return new T.CatmullRomCurve3(c);
}
const landing = [0, 4, 9].map((i, k) => thread(0, i).getPointAt(0.512 + 0.08 * k));
export function aromaPath(i: number, t: number) {
  const target = i < 3 ? landing[i] : v3(76 * (noise(i + 0.44) - 0.5), 0, 23 * noise(i + 0.178) - 12);
  const u = smooth(0.012 + 0.08 * noise(i + 0.77), 0.419 + 0.041 * i * (i < 3 ? 1 : 0.086), t);
  const drift = 1 - u;
  const x = target.x + drift * (-11 - 8 * noise(i) + 1.22 * sin(i + 8 * t));
  const z = target.z + drift * 3 * cos(i + t * 7);
  const level = i < 3 ? target.y - 0.49 : surface(target.x, target.z) - 3.72 - noise(i + 0.4) * 4;
  return v3(x, level - drift * (9.2 + 9.4 * noise(i + 0.21)), z);
}
export function threads(s: Section) {
  const featured = tissue(0x65cfb9, "fluid", 0.276, 2.51, 0.092);
  const nearby = tissue(0xd39582, "vessel", 0.39, 3.11, 0.082);
  const receptors = scatter(s, "cilia", smallBall(), tissue(0x52b3a4, "vessel", 0.343, 2, 0.074), 60);
  for (let n = -3; n <= 3; n++) {
    for (let i = 0; i < (n === 0 ? 19 : 11); i++) {
      const path = thread(n, i);
      const geo = new T.TubeGeometry(path, n === 0 ? 34 : 24, n === 0 ? 0.194 : 0.14, 7);
      const pos = geo.getAttribute("position"),
        uv = geo.getAttribute("uv");
      const v = v3();
      for (let k = 0; k < pos.count; k += 8) {
        const t = uv.getX(k),
          center = path.getPointAt(t);
        for (let j = 0; j < 8; j++) {
          v.fromBufferAttribute(pos, k + j).lerp(center, 0.57 * t * t);
          pos.setXYZ(k + j, v.x, v.y, v.z);
        }
      }
      geo.computeVertexNormals();
      s.add("cilia", new T.Mesh(geo, n === 0 ? featured : nearby));
    }
  }
  for (const p of landing) {
    for (let j = 0; j < 6; j++) {
      const theta = (pi * j) / 3;
      receptors.put(
        p.x + 0.37 * sin(theta),
        p.y - 0.283,
        p.z + 0.37 * cos(theta),
        0.137,
        0.41,
        0.152,
        0.18 * cos(theta),
      );
    }
  }
  receptors.end();
  const film = tissue(0x84c2c5, "fluid", 0.17, 1.04, 0.074);
  film.transparent = true;
  film.depthWrite = false;
  film.opacity = 0.245;
  const surfaceLayer = sheet(71, 36);
  const fluid = s.add("film", new T.Mesh(surfaceLayer.g, film));
  fluid.renderOrder = 4;
  const main = spot(0xffb840, 0.72);
  const first = scatter(s, "aroma", new T.IcosahedronGeometry(1, 1), main, 50);
  const tails = scatter(s, "aroma", smallBall(), spot(0xff8235, 0.33), 100);
  first.mesh.userData.arrival = true;
  return (q: OdorState) => {
    featured.emissive.set(0x63ffd8);
    featured.emissiveIntensity = q.binding * 0.81;
    if (!q.pinched) {
      for (let i = 0; i < 38; i++) {
        const p = aromaPath(i, q.t);
        const d = i < 3 ? 0.56 : 0.221 + 0.22 * noise(i + 0.63);
        const phi = i + 3.13 * Math.min(0.52, q.t);
        first.put(p.x, p.y, p.z, d, d * 0.908, d, phi);
        for (const side of [-1, 1]) {
          const a = phi + 2.06 * side;
          tails.put(
            p.x + d * cos(a),
            p.y + d * sin(a),
            p.z + d * 0.42 * side,
            d * 0.564,
            d * 0.558,
            d * 0.56,
          );
        }
      }
    }
    first.end();
    tails.end();
    const { rows, columns, points } = surfaceLayer;
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= columns; j++) {
        const x = 89 * (i / rows - 0.5),
          z = (30 * j) / columns - 15;
        const height =
          surface(x, z) -
          7.41 +
          0.235 * sin(z * 0.83 + x * 0.59 + 5 * q.t) +
          0.17 * sin(0.89 * x - 7.3 * q.t) +
          2.78 * smooth(0.86, 1, j / columns);
        points.setXYZ(i * (columns + 1) + j, x, height, z);
      }
    surfaceLayer.finish();
  };
}
