import profiles from "./gallbladderProfiles.json" with { type: "json" };
const saturate = (n: number) => Math.max(0, Math.min(1, n));
// FJ2817 sections in millimetres, from the neck to the rounded end.
// Each row holds the axial distance, two centre offsets and 16 radii.
// FJ3080 turns down toward the bile duct. Look along the pouch with
// its opening at the right. See public/ATTRIBUTION.md for the local axes.
const stalk = [
  [-12, 32, -10.6, -7.25, 1.04],
  [-10, 32.41, -8.69, -5.73, 1],
  [-8, 32.19, -6, -3.87, 0.974],
  [-5, 31.57, -3.1, -2.07, 1.04],
  [-3, 31.26, -2, -1.01, 1.08],
  [-1.4, 30.77, -0.73, 0.17, 1.102],
  [-0.68, 30.48, -0.13, 0.92, 1.162],
];
const rails = [
  ...stalk.map(([h, x, y, z, r]) => [h, x, y, z, ...Array(16).fill(r)] as number[]),
  ...profiles.map(([h, y, z, ...rr]) => [h, 30 - h, y, z, ...rr]),
  [59.61, -29.61, -3.13, 1.78, ...Array(16).fill(0.018)] as number[],
];
export function blend(a: number, b: number, c: number, d: number, t: number) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

export function sacSection(h: number) {
  let i = 1;
  while (i < rails.length - 1 && h > rails[i][0]) i++;
  const a = rails[Math.max(0, i - 2)],
    b = rails[i - 1],
    c = rails[i],
    e = rails[Math.min(i + 1, rails.length - 1)];
  const t = saturate((h - b[0]) / (c[0] - b[0]));
  const q = b.map((v, j) => blend(a[j], v, c[j], e[j], t));
  return q;
}
const track = [52, 41.5, 30, 20, 11, 6.2, 3, 0.12, -3.34, -7.44, -11.84];
export function sacLevel(phase: number) {
  const t = saturate(phase) * 10;
  const n = Math.min(9, Math.floor(t));
  return blend(track[Math.max(0, n - 1)], track[n], track[n + 1], track[Math.min(10, n + 2)], t - n);
}

export const sacScale = (reserve: number) => Math.cbrt(0.18 + (0.82 * reserve) / 100);
