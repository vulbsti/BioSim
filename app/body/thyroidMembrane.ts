import * as T from "three";
import { sheet, tissue, noise, pi, cos, sin, smooth, v3 } from "./tissue";
import { scatter, spot, smallBall, disc, cell, type Section } from "./cells";
import { site } from "./thyroglobulin";

// A section through the front half of the folding surface. The pocket
// and the rest of the membrane share their last ring before separation.
export const top = 4.92;
export const entry = -0.35;
const ring = (cx: number, y: number, r: number) =>
  new T.TorusGeometry(r, 0.04, 8, 60, pi).rotateX(-pi * 0.5).translate(cx, y, 0);
function arc(d: Section, tag: string, n: number) {
  const profile = sheet(n, 40);
  d.add(
    tag,
    new T.Mesh(profile.g, tissue(tag === "enzymes" ? 0xa876aa : 0xd8805d, "edge", 0.32, 6.23, 0.012)),
  );
  const rims = [1, -1].map(() =>
    scatter(d, tag, smallBall(), spot(tag === "enzymes" ? 0xe690bc : 0xffbb7b, 0.3), n + 1),
  );
  const row = (i: number, x: number, y: number, r: number) => {
    for (let j = 0; j <= profile.columns; j++) {
      const th = (j * pi) / profile.columns,
        k = i * (1 + profile.columns) + j;
      profile.points.setXYZ(k, x + r * cos(th), y, -r * sin(th));
      const shade = 0.69 + 0.31 * (1 - sin(th)) + 0.18 * noise(i * 30 + j);
      profile.color.setXYZ(k, shade, shade * 0.84, shade * 0.83);
    }
    for (const [j, s] of [1, -1].entries()) rims[j].put(x + s * r, y, 0.025, 0.067, 0.067, 0.062);
  };
  const end = () => {
    profile.finish();
    for (const side of rims) side.end();
  };
  return { row, end };
}

export function apicalPocket(d: Section) {
  const pocket = arc(d, "wall", 60),
    lip = arc(d, "wall", 28);
  const facing = d.add("wall", new T.Mesh(ring(entry, top, 2.19), spot(0xfda66c, 0.06)));
  const micro = scatter(d, "wall", smallBall(), tissue(0xf69a4e, "fluid", 0.33, 2, 0.021), 500);
  for (let j = 0; j < 4; j++)
    for (let i = -58; i <= 58; i++) {
      const x = i * 0.27 + noise(i + j * 13) * 0.11,
        z = -j * 0.48;
      if ((x - entry) ** 2 + z * z < 2.47 ** 2) continue;
      const h = 0.35 + 0.38 * noise(i + 5 * j);
      micro.put(x, top + h - 0.06, z, 0.118, h, 0.143, -0.12 + 0.24 * noise(j * 7 + i));
    }
  micro.end();
  return (c: T.Vector3, r: number, sealed: boolean) => {
    const theta = sealed ? pi : Math.acos(T.MathUtils.clamp((c.y - top) / r, -1, 1));
    const neck = sealed ? 0 : r * sin(theta);
    for (let i = 0; i <= 60; i++) {
      const a = (i * theta) / 60;
      pocket.row(i, c.x, c.y - r * cos(a), r * sin(a));
    }
    pocket.end();
    for (let i = 0; i <= 28; i++) {
      const u = i / 28;
      lip.row(i, entry, top + 0.038 * sin(u * pi), neck + (2.23 - neck) * u);
    }
    lip.end();
    facing.position.y = 0.03 * cos(theta);
  };
}

export function lysosome(d: Section) {
  const purple = spot(0xca7bec, 0.23);
  const grain = scatter(d, "enzymes", new T.IcosahedronGeometry(1, 1), purple, 86);
  const organelle = arc(d, "enzymes", 36);
  return (t: number, c: T.Vector3, r: number) => {
    const load = smooth(0.214, 0.371, t),
      merge = smooth(0.335, 0.408, t);
    const x = 4.63 + (c.x + 1.48 - 4.63) * load,
      y = 1.62 + (c.y + 0.38 - 1.62) * load;
    const rad = 0.982 * (1 - merge);
    for (let i = 0; i <= 36; i++) {
      const u = (pi * i) / 36;
      organelle.row(i, x, y - rad * cos(u), rad * sin(u));
    }
    organelle.end();
    for (let i = 0; i < 79; i++) {
      const a = i * 32.1 + 1.8 * t,
        b = 0.74 * Math.sqrt(i / 79);
      const m = smooth(0.302 + noise(i) * 0.062, 0.417 + noise(i) * 0.044, t);
      const q = 0.65 + 0.11 * sin(19 * t + i);
      const px = x + b * cos(a),
        py = y + b * sin(a);
      const u = c.x + r * q * sin(i * 7.21 + t * 4),
        v = c.y + r * q * cos(i * 7.21 + t * 4);
      const s = (0.053 + 0.049 * noise(i)) * (1 - m * 0.27);
      grain.put(
        px + (u - px) * m,
        py + (v - py) * m,
        -0.21 + 0.39 * noise(i + 0.3),
        s * 1.29,
        s * 0.78,
        s,
        a,
      );
    }
    grain.end();
  };
}

export function background(d: Section) {
  // The nucleus, folds and neighboring cells sit behind the plane of action.
  const inner = sheet(60, 110);
  for (let i = 0; i <= 60; i++)
    for (let j = 0; j <= 110; j++) {
      const x = (j / 110 - 0.5) * 44,
        y = site.y + (i / 60) * (top - site.y),
        k = i * 111 + j;
      const shade = 0.77 + 0.16 * sin(0.75 * x) * cos(y) + 0.12 * noise(i * 44 + j);
      const edge = 1 - 0.39 * smooth(5.5, 6.99, Math.abs(x)) - 0.17 * smooth(11, 17, Math.abs(x));
      inner.points.setXYZ(k, x, y, -3.04 + 0.21 * sin(1.3 * x) * sin(y));
      inner.color.setXYZ(k, edge * shade, edge * shade * 0.93, shade);
    }
  inner.finish();
  d.add("cell", new T.Mesh(inner.g, tissue(0x8e464a, "edge", 0.68, 4.1, 0.02)));
  const store = d.add(
    "tg",
    new T.Mesh(new T.BoxGeometry(46, 11, 0.52), tissue(0xa96323, "fluid", 0.43, 1.87, 0.033)),
  );
  store.position.set(0, top + 5.5, -3.27);
  const lamina = d.add(
    "cell",
    new T.Mesh(new T.BoxGeometry(44, 1.83, 0.42), tissue(0x915152, "fluid", 0.51, 5.1, 0.019)),
  );
  lamina.position.set(0, -5.89, -3.27);
  const matrix = scatter(d, "cell", smallBall(), tissue(0xb26a6c, "fluid", 0.36, 4.12, 0.014), 310);
  for (let i = 0; i < 270; i++) {
    const x = (noise(i + 0.77) - 0.5) * 37,
      y = -5.47 - 0.95 * noise(i + 6.14);
    const r = 0.014 + 0.063 * noise(i);
    if (Math.abs(x - site.x) < 1.33) continue;
    matrix.put(x, y, -1.68 + noise(3 * i), r * 2.79, r, r, sin(3 * i) * 0.16);
  }
  matrix.end();
  const chromatin = scatter(d, "cell", smallBall(), tissue(0x562439, "fluid", 0.49, 3.15, 0.009), 290);
  const vesselNuclei = scatter(d, "cell", smallBall(), tissue(0x411835, "vessel", 0.33, 6.31, 0.019), 13);
  for (const [i, x, y, r] of [
    [0, -3.22, -1.9, 2.22],
    [1, -10.64, -1.18, 2.46],
    [2, 11.4, -1.73, 2.32],
  ]) {
    const nuclear = d.add("cell", new T.Mesh(cell(14 + i), tissue(0x72304d, "edge", 0.42, 12.16, 0.046)));
    nuclear.scale.set(r * 1.044, r * 0.91, r * 0.85);
    nuclear.position.set(x, y, -0.71);
    nuclear.rotation.z = -0.18 + i * 0.82;
    for (let j = 0; j < 90; j++) {
      const a = noise(i * 116 + 4 * j + 0.71) * pi * 2,
        h = Math.sqrt(noise(j * 5 + i + 51)) * r * 0.86;
      const w = 0.052 + 0.081 * noise(i * 9 + j);
      chromatin.put(
        x + h * cos(a),
        y + 0.91 * h * sin(a),
        -0.205 - 0.51 * (h / r) ** 4,
        w * 1.46,
        w,
        w * 0.92,
        a,
      );
    }
    vesselNuclei.put(x + 0.35 * cos(i) - 0.34, y + 0.73, -0.087, 0.54, 0.45, 0.28, -0.23);
    vesselNuclei.put(x + 1.13, y - 0.53, -0.136, 0.29, 0.19, 0.15, 0.14);
  }
  chromatin.end();
  vesselNuclei.end();
  const adjacent = scatter(d, "cell", smallBall(), tissue(0x794349, "vessel", 0.42, 4, 0.04), 9);
  for (const sign of [-1, 1])
    for (let j = 0; j < 3; j++)
      adjacent.put(sign * (9.44 + 2.33 * j), 2.93 + sin(j), -1.39, 0.66, 0.48, 0.6, 0.41);
  adjacent.end();
  const seams = scatter(d, "cell", smallBall(), tissue(0xff947b, "vessel", 0.31, 2, 0.025), 70);
  const side = spot(0xad6259, 0.12);
  for (const direction of [-1, 1]) {
    const points = Array.from({ length: 30 }, (_, i) =>
      v3(
        direction * (6.88 + 0.17 * cos(i * 1.05) + 0.095 * sin(i * 2.1)),
        site.y + (i * (top - site.y)) / 29,
        -1.47,
      ),
    );
    const strip = new T.TubeGeometry(new T.CatmullRomCurve3(points), 124, 0.125, 14);
    strip.scale(1, 1, 12);
    strip.translate(0, 0, 16.17);
    d.add("cell", new T.Mesh(strip, side));
    for (const p of points) seams.put(p.x, p.y, 0.013, 0.153, 0.23, 0.144);
  }
  seams.end();
  const inclusions = scatter(d, "cell", smallBall(), tissue(0x974c4b, "fluid", 0.37, 4, 0.031), 450);
  for (let i = 0; i < 441; i++) {
    const x = (noise(i * 4) - 0.5) * 21,
      y = (noise(i * 7 + 0.21) - 0.5) * 9.65;
    const w = 0.028 + 0.133 * noise(i);
    inclusions.put(x, y, -2.27 + 0.6 * noise(i + 4), w, w * (0.5 + 0.97 * noise(i + 1.6)), w, i * 4);
  }
  inclusions.end();
  const folds = tissue(0xb3695f, "vessel", 0.46, 4.37, 0.018);
  for (let i = 0; i < 5; i++) {
    const u = new T.CatmullRomCurve3(
      Array.from({ length: 33 }, (_, j) => {
        const angle = 0.22 + j * 0.082;
        const r = 2.56 + 0.197 * i + 0.113 * sin(j * 0.67 + 0.4 * i);
        return v3(-3.29 + r * cos(angle), -1.86 + r * sin(angle), -1.98 + 0.095 * cos(j - i));
      }),
    );
    const g = new T.TubeGeometry(u, 88, 0.081, 8);
    d.add("cell", new T.Mesh(g, folds));
  }
  const base = scatter(d, "cell", smallBall(), tissue(0xd77957, "fluid", 0.42, 2.71, 0.023), 1536);
  for (const up of [false, true])
    for (let j = 0; j < 4; j++)
      for (let i = -63; i <= 63; i++) {
        const x = i * 0.307 + noise(i) * 0.023;
        if (up ? Math.abs(x - entry) < 2.23 : Math.abs(x - site.x) < 0.87) continue;
        base.put(x, (up ? top : site.y) + 0.019 * sin(x * 4), -j * 0.75, 0.215, 0.18, 0.51, 0.15 * cos(i));
        if (!up)
          base.put(x - 0.05, site.y - 0.2 + 0.013 * sin(x * 4), -j * 0.75, 0.196, 0.109, 0.49, 0.18 * cos(i));
      }
  base.end();
}

export function fluid(d: Section) {
  const channel = sheet(47, 80);
  for (let i = 0; i <= 47; i++)
    for (let j = 0; j <= 80; j++) {
      const x = (j / 80 - 0.5) * 43,
        a = (pi * i) / 47,
        k = i * 81 + j;
      const r = 2.62 + 0.065 * sin(x * 1.33) + 0.053 * cos(a * 4 + x * 0.72);
      channel.points.setXYZ(k, x, -9.28 + r * cos(a), -0.69 - r * sin(a));
      const f = 0.56 + 0.39 * sin(a * 0.71) + 0.15 * noise(i * 11 + j);
      channel.color.setXYZ(k, f, f * 0.7, f * 0.85);
    }
  channel.finish();
  d.add("blood", new T.Mesh(channel.g, tissue(0xad3840, "edge", 0.37, 3.42, 0.033)));
  const lining = scatter(d, "blood", smallBall(), tissue(0xc56f60, "fluid", 0.35, 2.1, 0.009), 39);
  for (let i = -11; i <= 11; i++) {
    const x = i * 1.71;
    const y = -6.72 + 0.047 * sin(i);
    if (Math.abs(x - site.x) < 0.67) continue;
    lining.put(x, y, -0.59, 0.94, 0.13 + 0.08 * noise(i), 0.72);
    if (!(i % 5)) lining.put(x, y - 0.015, -0.3, 0.61, 0.31, 0.48, -0.073);
  }
  lining.end();
  const flow = scatter(d, "blood", disc(), tissue(0xd83336, "vessel", 0.33, 4.43, 0.006), 12);
  return (t: number) => {
    for (let j = 0; j < 7; j++) {
      const x = ((j * 5.94 + 19 * t + 40.54) % 41.58) - 20.79;
      flow.put(
        x,
        -9.22 + 0.15 * cos(j),
        -0.61,
        2.31,
        1.98,
        2.08,
        0.36 * sin(x + j),
        0.55 + 0.38 * sin(j + 2 * t),
        0.26,
      );
    }
    flow.end();
  };
}
