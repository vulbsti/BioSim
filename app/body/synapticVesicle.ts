import * as T from "three";
import { sin, cos, pi, sheet, tissue, smooth, noise } from "./tissue";
import { processes } from "./neurite";
import { v3 } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";
import { type ContactFrame, floorY, roofY } from "./smellRelease";

const width = 11.8,
  back = -6.2;
// A meridional section. The same surface profile reaches from the
// bottom of the vesicle to the edge of the opening in the lower cell.
function vesicle(s: Section) {
  const sac = sheet(64, 72);
  const wall = tissue(0x55c8ae, "edge", 0.42, 4, 0.027);
  const rim = scatter(s, "sac", smallBall(), tissue(0x9be2b4, "vessel", 0.35, 7, 0.021), 560);
  const mesh = s.add("sac", new T.Mesh(sac.g, wall));
  return (q: ContactFrame, open: number) => {
    const { radius, center, pore } = q;
    const neck = pore * 1.22,
      cut = Math.asin(neck / radius);
    const edge = center + radius * cos(cut);
    const from = -pi * 0.5 * (1 - open);
    for (let i = 0; i <= sac.rows; i++) {
      const neckPart = i > 52;
      const u = Math.max(0, (i - 52) / 12);
      const a = pi + (cut - pi) * Math.min(1, i / 52);
      const y = neckPart ? edge + (floorY - edge) * u : center + radius * cos(a);
      const r = neckPart ? neck * (1 - u) + pore * u - 0.09 * pore * sin(u * pi) : radius * sin(a);
      for (let j = 0; j <= sac.columns; j++) {
        const k = i * (sac.columns + 1) + j,
          b = from + ((pi - 2 * from) * j) / sac.columns;
        const x = r * cos(b),
          z = -r * sin(b);
        sac.points.setXYZ(k, x, y, z);
        const light = 0.69 + 0.27 * cos(2 * b) + 0.1 * cos(7 * a) + 0.15 * sin(1.7 * x + y);
        sac.color.setXYZ(k, light, light * 0.96, light * 0.91);
        if ((j === 0 || j === sac.columns) && (!neckPart || pore > 0.04) && i % 2 === 0) {
          rim.put(x, y, z, 0.108, 0.092, 0.11);
        }
      }
    }
    sac.finish();
    rim.end();
    mesh.geometry.computeBoundingSphere();
  };
}
function curvedLip(x: number, z: number) {
  return 0.086 * sin(x * 0.85) * sin(0.61 * z) + 0.038 * sin(z * 2) + 0.88 * smooth(6.5, 11.8, Math.abs(x));
}
function side(s: Section, h: number) {
  const id = h < 0 ? "ending" : "branch",
    y = h < 0 ? floorY : roofY;
  const face = sheet(23, 98);
  const lip = tissue(h < 0 ? 0x429e96 : 0xca7541, "edge", 0.35, 3.6, 0.052);
  const paint = tissue(h < 0 ? 0x20485c : 0xae4933, "edge", 0.43, 2.2, 0.078);
  const fat = scatter(s, id, smallBall(), tissue(h < 0 ? 0x7dcdba : 0xf6b569, "vessel", 0.32, 2, 0.018), 500);
  s.add(id, new T.Mesh(face.g, lip));
  const rear = sheet(49, 83);
  for (let i = 0; i <= rear.rows; i++) {
    for (let j = 0; j <= rear.columns; j++) {
      const x = width * ((2 * j) / rear.columns - 1),
        r = i / rear.rows;
      const y0 = y + h * curvedLip(x, back);
      const b = y0 + h * r * 7.8;
      const warp = smooth(0.03, 0.47, r) * (0.37 * sin(x * 0.92 + 0.42 * b) + 0.21 * cos(x * 0.71 - b));
      const k = i * (rear.columns + 1) + j;
      rear.points.setXYZ(k, x * (1 - 0.04 * r), b, back + warp);
      const l = 0.62 + 0.25 * cos(0.89 * x - b) + 0.1 * sin(x - 1.31 * b);
      rear.color.setXYZ(k, l, l, l + 0.041);
    }
  }
  rear.finish();
  s.add(id, new T.Mesh(rear.g, paint));
  lip.emissive.setHex(h < 0 ? 0x189c79 : 0xff9f15);
  paint.emissive.setHex(h < 0 ? 0x034f49 : 0xb4551c);
  let prev = -1;
  return (q: ContactFrame) => {
    const pore = h < 0 ? q.pore : 0;
    const strength = h < 0 ? q.trigger : q.received;
    lip.emissiveIntensity = 0.46 * strength;
    paint.emissiveIntensity = 0.37 * strength;
    if (prev === pore) return;
    prev = pore;
    for (let i = 0; i <= face.rows; i++) {
      for (let j = 0; j <= face.columns; j++) {
        const a = (pi * j) / face.columns;
        const end = Math.min(width / Math.max(0.0001, Math.abs(cos(a))), -back / Math.max(0.0001, sin(a)));
        const r = pore + (end - pore) * Math.pow(i / face.rows, 1.38);
        const k = i * (face.columns + 1) + j;
        const x = r * cos(a),
          z = -r * sin(a),
          bend = curvedLip(x, z) * smooth(pore, pore + 0.94, r);
        face.points.setXYZ(k, x, y + bend * h, z);
        const l = 0.86 + 0.048 * z + 0.1 * cos(1.37 * x - z);
        face.color.setXYZ(k, l, l, l);
      }
    }
    for (const d of [-1, 1]) {
      const m = Math.floor((width - pore) / 0.186);
      for (let j = 0; j <= m; j++) {
        const x = d * (pore + ((width - pore) * j) / m);
        for (const k of [-1, 1])
          fat.put(x, y + curvedLip(x, 0) * h + k * 0.105, 0.02, 0.117, 0.128, 0.14, 0.11 * cos(x));
      }
    }
    face.finish();
    fat.end();
  };
}
// Reserve packets inside the axon and protein-rich cytoplasm on the
// far side of the section. Vary their depth and orientation.
function tissueBed(s: Section) {
  const intact = scatter(
    s,
    "ending",
    new T.SphereGeometry(1, 32, 18),
    tissue(0x487b74, "vessel", 0.39, 3.83, 0.058),
    28,
  );
  const core = scatter(
    s,
    "ending",
    new T.SphereGeometry(1, 22, 16),
    tissue(0x386660, "vessel", 0.36, 9, 0.097),
    28,
  );
  const speck = scatter(s, "ending", smallBall(), tissue(0x98b797, "vessel", 0.3, 7, 0.042), 1500);
  for (const [n, [x, y, z, r]] of [
    [-7.91, -4.44, -2.98, 1.87],
    [-4.21, -5.12, -3.37, 1.62],
    [-1.27, -6.91, -4.2, 1.64],
    [1.48, -4.05, -4.17, 1.49],
    [4.23, -5.62, -2.74, 1.53],
    [7.46, -3.84, -2.73, 1.76],
    [9.11, -7.15, -3.71, 1.62],
    [-9.6, -7.17, -1.35, 1.43],
  ].entries()) {
    intact.put(x, y, z, r, r * 0.97, r);
    core.put(x, y, z + 0.31 * r, r * 0.81, r * 0.76, r * 0.81);
    for (let i = 0; i < 93; i++) {
      const a = i * 2.4,
        u = Math.sqrt((i + 0.33) / 93) * 0.91,
        p = 0.07 + 0.12 * noise(i + 43 * n);
      speck.put(
        x + r * u * cos(a),
        y + r * u * sin(a),
        z + r * Math.sqrt(1 - u * u),
        p,
        p * 0.83,
        p * 0.67,
        a,
      );
    }
  }
  intact.end();
  core.end();
  speck.end();
  const strata = scatter(
    s,
    "branch",
    new T.SphereGeometry(1, 13, 8),
    tissue(0x7b322f, "vessel", 0.45, 2.58, 0.052),
    1280,
  );
  for (let i = 0; i < 1260; i++) {
    const x = 22.8 * (noise(6 * i) - 0.5);
    const y = 2.8 + noise(6 * i + 1) * 5.6 + curvedLip(x, -3);
    const z = -5.1 + noise(6 * i + 2) * 2.4;
    const size = 0.051 + 0.224 * noise(6 * i + 3);
    strata.put(x, y, z, size * 1.76, size * 0.62, size * 0.68, 0.71 * cos(5 * i), 0.64 * sin(i));
  }
  strata.end();
  const network = processes(s, "branch", tissue(0x994432, "vessel", 0.46, 3.2, 0.051), 5500);
  for (let i = 0; i < 152; i++) {
    const z = -5.5 + 3.26 * noise(98 * i + 68),
      x = 19.6 * noise(i) - 11.7;
    const wave = 3.46 + 4.09 * noise(i + 3);
    const knots = Array.from({ length: 7 }, (_, k) =>
      v3(
        x + k * (0.44 + 0.36 * noise(i + 91)),
        wave + 0.44 * sin(i * 0.29 + k * 0.88) + 0.33 * sin(i * 31 + k * 0.61),
        z + 0.28 * cos(i * 5 + k * 1.17),
      ),
    );
    network.join(knots, 0.044 + 0.14 * noise(27 * i + 7), 27, 0.44);
  }
}
export function terminalSection(s: Section) {
  const lower = side(s, -1),
    upper = side(s, 1),
    sac = vesicle(s);
  tissueBed(s);
  return (q: ContactFrame, open: number) => {
    sac(q, open);
    lower(q);
    upper(q);
  };
}
