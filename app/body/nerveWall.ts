import * as T from "three";
import { sheet, tissue, v3, smooth, type diorama } from "./tissue";

export type NerveKit = ReturnType<typeof diorama>;
export type Centre = (x: number) => T.Vector3;
export const trunk: Centre = (x) =>
  v3(x, 0.094 * x + 0.105 * Math.sin(0.81 * x), 0.065 * Math.cos(x * 0.85) - x * 0.037);
export function offset(origin: Centre, a: number, b: number, wave = 0.018): Centre {
  return (x) => {
    const q = origin(x);
    q.y += a + wave * Math.sin(x * 2.19 + b * 12 + a * 7);
    q.z += b + wave * Math.cos(x * 1.79 + a * 9 - b * 4);
    return q;
  };
}
export const bundleCentre = offset(trunk, 0.05, 0.72, 0.013);
export const axonCentre = offset(bundleCentre, 0.065, 0.262, 0.011);

export const sleeveMaterial = (hex: number, texture: number, rough = 0.38) =>
  tissue(hex, "edge", rough, texture, 0.094 / texture);
export function path(origin: Centre, from: number, to: number, width: number, n = 52, sides = 8) {
  const points = Array.from({ length: Math.min(n, 35) }, (_, i) =>
    origin(T.MathUtils.lerp(from, to, i / (Math.min(n, 35) - 1))),
  );
  return new T.TubeGeometry(new T.CatmullRomCurve3(points), n, width, sides);
}

export function sleeve(
  kit: NerveKit,
  name: string,
  origin: Centre,
  radius: number,
  inside: number,
  start: number,
  end: number,
  mat: T.MeshStandardMaterial,
  steps: number,
  around: number,
) {
  // One continuous wall has a real inner face, both cut edges and two
  // end faces. Retain all three pieces under the pointer as it opens.
  const film = sheet(steps, 2 * around + 2);
  const rims = [sheet(2, around), sheet(2, around)];
  const myelin = name === "myelin";
  const base = new T.Color(1, 1, 1),
    rim = new T.Color(myelin ? 0xffd49f : 0xf6baa2),
    lining = new T.Color(myelin ? 0xe9bd7f : 0xd79f91);
  const surfaces = [film, ...rims].map((s) => kit.add(name, new T.Mesh(s.g, mat)));
  let previous = -1;
  function change(amount: number) {
    if (previous === amount) return;
    previous = amount;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps,
        x = T.MathUtils.lerp(start, end, u);
      const c = origin(x);
      const bevel = myelin ? 1 - 0.53 * (1 - smooth(0, 0.047, Math.min(u, 1 - u))) : 1;
      const open =
        0.0001 +
        amount *
          (myelin ? 1.296 : name === "outer" ? 1.56 : 1.448) *
          (1 + 0.048 * Math.sin(x * 1.7)) *
          (myelin ? 1 : smooth(-4.01, name === "outer" ? -1.76 : -1.47, x));
      for (let j = 0; j <= around; j++) {
        const v = j / around,
          angle = open + (Math.PI * 2 - 2 * open) * v;
        const sa = Math.sin(angle),
          co = Math.cos(angle);
        const braid =
          1 +
          0.012 * Math.sin(7 * angle + 2 * x) +
          0.007 * Math.sin(13 * angle - 3 * x) +
          0.005 * Math.cos(angle * 21 + x * 0.78);
        const r = (inside + (radius - inside) * bevel) * braid,
          ri = inside * braid;
        const tint =
          0.94 -
          0.19 * Math.max(0, -co) +
          0.08 * Math.cos(7 * angle + Math.sin(x * 2)) +
          0.053 * Math.sin(-angle * 38 + x * 5.3);
        const k = i * (film.columns + 1);
        const put = (grid: typeof film, m: number, value: number, color: T.Color, brightness: number) => {
          grid.points.setXYZ(m, x, c.y + sa * value, c.z + co * value);
          grid.color.setXYZ(m, color.r * brightness, color.g * brightness, color.b * brightness);
        };
        put(film, k + j, r, j === 0 || j === around ? rim : base, tint);
        put(film, k + 2 * around + 1 - j, ri, lining, tint * 0.79);
        if (!j) put(film, k + 2 * around + 2, r, rim, tint);
        if (!i || i === steps) {
          const edge = rims[!i ? 0 : 1];
          for (let m = 0; m < 3; m++)
            put(edge, m * (around + 1) + j, T.MathUtils.lerp(ri, r, m * 0.5), m === 1 ? rim : base, 0.88);
        }
      }
    }
    film.finish();
    rims.forEach((g) => g.finish());
  }
  change(0);
  return { change, surfaces };
}
