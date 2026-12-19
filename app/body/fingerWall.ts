import * as T from "three";
import { sheet, tissue, noise, sin, cos, pi } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";
import { displacement, papillaAt, surfaceAt } from "./press";

const w = 6.78,
  back = -3.17;
const bottom = -3.07;
export const faceAt = (opening: number) => 3.17 - opening * 3.47;
const position = (x: number, y: number, z: number, base: number) => y + displacement(x, y, z, base);
const band = (x: number, z: number, t: number) => {
  const a = papillaAt(x, z);
  return t < 0 ? a + (a - bottom) * t : a + (surfaceAt(x, z) - a) * t;
};
export function fingerWall(d: Section) {
  const lower = tissue(0x9f4040, "muscle", 0.61, 3.7, 0.045);
  const dermal = tissue(0xb95c51, "muscle", 0.58, 3.4, 0.051);
  const baseLayer = tissue(0x943248, "vessel", 0.59, 4, 0.064);
  const living = tissue(0xe78871, "mucosa", 0.58, 5.4, 0.049);
  const corn = tissue(0xffbe95, "vessel", 0.54, 6, 0.038);
  const ridge = tissue(0xe78d5f, "vessel", 0.51, 5, 0.034);
  const layers = [
    [-1, -0.45, lower],
    [-0.45, -0.012, dermal],
    [-0.012, 0.024, baseLayer],
    [0.024, 0.804, living],
    [0.804, 1, corn],
  ] as const;
  const rows: { draw: (base: number, z: number) => void }[] = [];
  const point = new T.Vector3();
  function wall(
    id: string,
    a: number,
    b: number,
    m: T.Material,
    get: (u: number, v: number, z: number, p: T.Vector3) => void,
  ) {
    const mesh = sheet(a, b);
    d.add(id, new T.Mesh(mesh.g, m));
    for (let i = 0; i < mesh.points.count; i++) {
      const tint = 0.92 + 0.12 * noise(i + 0.059);
      mesh.color.setXYZ(i, tint, tint, tint);
    }
    rows.push({
      draw: (base, front) => {
        for (let i = 0, k = 0; i <= a; i++)
          for (let j = 0; j <= b; j++, k++) {
            get(i / a, j / b, front, point);
            const { x, y, z } = point;
            mesh.points.setXYZ(k, x, position(x, y, z, base), z);
          }
        mesh.finish();
      },
    });
  }
  // The sides, near face, back and ridged top use the same displaced
  // layer boundaries. Shortening the block retains its thickness.
  for (const [lo, hi, mat] of layers) {
    const id = lo < 0 ? "dermis" : "surface";
    const steps = Math.max(2, Math.ceil((hi - lo) * 14));
    for (const far of [false, true])
      wall(id, 132, steps, mat, (u, v, z, p) => {
        const x = w * (2 * u - 1),
          at = far ? back : z;
        p.set(x, band(x, at, lo + (hi - lo) * v), at);
      });
    for (const x of [-w, w])
      wall(id, 36, steps, mat, (u, v, z, p) => {
        const at = back + (z - back) * u;
        p.set(x, band(x, at, lo + (hi - lo) * v), at);
      });
  }
  wall("surface", 132, 54, ridge, (u, v, z, p) => {
    const x = w * (2 * u - 1),
      at = back + (z - back) * v;
    p.set(x, surfaceAt(x, at), at);
  });
  wall("dermis", 1, 1, lower, (u, v, z, p) => {
    p.set(w * (2 * u - 1), bottom, back + (z - back) * v);
  });
  const cells = scatter(d, "surface", smallBall(), tissue(0xeea484, "vessel", 0.56, 1, 0.015), 680);
  const nuclei = scatter(d, "surface", smallBall(), tissue(0xa73b4f, "vessel", 0.59, 1, 0.024), 680);
  const fibres = scatter(d, "dermis", smallBall(), tissue(0xc16858, "vessel", 0.62, 1.4, 0.011), 590);
  const pockets = scatter(d, "surface", smallBall(), tissue(0x9e4840, "vessel", 0.59, 1.4, 0.018), 60);
  let prev = NaN,
    old = NaN;
  return (base: number, opening: number) => {
    if (prev === base && old === opening) return;
    prev = base;
    old = opening;
    const z = faceAt(opening);
    for (const row of rows) row.draw(base, z);
    // Nucleated cells only in living layers. The pale outer stratum has
    // no visible nuclei. Cross sections are a representative cell pattern.
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 67; i++) {
        const k = j * 67 + i,
          x = ((i + 0.35 + 0.42 * (j % 2) + 0.18 * noise(k)) * w * 2) / 67 - w;
        const y = band(x, z, 0.048 + 0.082 * j + 0.019 * noise(k + 0.32));
        const h = position(x, y, z, base);
        const height = position(x, surfaceAt(x, z), z, base) - position(x, papillaAt(x, z), z, base);
        const a = 0.086 + 0.024 * noise(k + 0.72),
          b = 0.048 * height;
        const turn = 0.14 * sin(x * 3.4) - 0.08 * sin(2.5 * j);
        cells.put(x, h, z - 0.011, a, b, 0.026, turn);
        if (j < 7) nuclei.put(x + 0.04 * (noise(k) - 0.5), h, z + 0.012, a * 0.37, b * 0.54, 0.018, turn);
      }
    cells.end();
    nuclei.end();
    for (let i = 0; i < 562; i++) {
      const x = (2 * noise(i + 0.17) - 1) * (w - 0.21),
        v = 0.017 + 0.94 * noise(i + 0.28);
      const y = band(x, z, -v);
      fibres.put(
        x,
        position(x, y, z, base),
        z - 0.016,
        0.053 + 0.19 * noise(i + 0.65),
        0.035,
        0.023,
        0.35 * sin(x + 0.82 * y) + 0.51 * (noise(i + 0.724) - 0.5),
      );
    }
    fibres.end();
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 9; j++) {
        const at = back + 0.39 + j * 0.708 + 0.25 * sin(i * 1.87);
        if (at > z - 0.048) continue;
        const x = ((i - 2) * 2 * pi) / 2.587 - 0.145 * at - 0.054 * at * at;
        if (Math.abs(x) > w - 0.12) continue;
        pockets.put(x, position(x, surfaceAt(x, at), at, base), at, 0.061, 0.025, 0.076);
      }
    pockets.end();
  };
}
