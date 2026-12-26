import type { Optics } from "./focus";

// Micrometres across the central fovea. A staggered sample, not a scan.
const rows = 23,
  columns = 27;
export const pitch = 2.7,
  stride = (pitch * Math.sqrt(3)) / 2;
const mid = Math.floor((rows * columns) / 2);
function offset(k: number) {
  const v = Math.sin(k * 118.117 + 23.214) * 19453.521;
  return v - Math.floor(v) - 0.5;
}
export const cells = Array.from({ length: rows * columns }, (_, i) => {
  const row = Math.floor(i / columns) - Math.floor(rows / 2);
  const col = (i % columns) - Math.floor(columns / 2);
  const fixed = row === 0 && (col === 0 || Math.abs(col) === 5);
  return {
    i,
    id: "cone-" + (i + 1),
    row,
    x: pitch * (col + 0.5 * Math.abs(row % 2)) + (fixed ? 0 : offset(5 * i) * 0.36),
    z: stride * row + (fixed ? 0 : offset(5 * i + 1) * 0.34),
    radius: 1.01 + 0.16 * offset(5 * i + 2),
    shift: 0.88 * offset(5 * i + 3),
    shade: 0.5 + offset(5 * i + 4),
  };
});
export const inGap = cells[mid],
  onStripe = cells[mid + 5];
export function coneAt(id: string) {
  const item = cells[Number(id.slice(5)) - 1];
  if (item?.id === id) return item;
}

// Fraction of a uniformly illuminated unit disc left of the vertical cut.
function fraction(t: number) {
  return t <= -1 ? 0 : t >= 1 ? 1 : 0.5 + (Math.asin(t) + t * Math.sqrt(1 - t * t)) / Math.PI;
}
// Two long vertical bars at constant retinal angular size. The same
// geometrical blur diameter as the ray trace, converted from mm to µm.
export const bandCentre = 5 * pitch,
  halfWidth = 2 * pitch;
function throughBars(x: number, r: number) {
  const bar = (centre: number) =>
    fraction((centre + halfWidth - x) / r) - fraction((centre - halfWidth - x) / r);
  return bar(-bandCentre) + bar(bandCentre);
}
// Integrate the blurred image over a round entrance using Chebyshev
// quadrature of the second kind. Use the larger disc in the exact integral
// so a sharp bar edge traversing one aperture is smooth, too.
const samples = Array.from({ length: 15 }, (_, i) => {
  const a = (Math.PI * (i + 1)) / 16;
  return { x: Math.cos(a), w: Math.sin(a) ** 2 / 8 };
});
export function illumination(cell: typeof inGap, optics: Pick<Optics, "blur">) {
  const blur = optics.blur * 500;
  const small = Math.min(blur, cell.radius),
    big = Math.max(blur, cell.radius);
  if (small < 1e-7) return throughBars(cell.x, big);
  let amount = 0;
  for (const s of samples) amount += s.w * throughBars(cell.x + s.x * small, big);
  return Math.max(0, Math.min(1, amount));
}

export const lightLabel = (level: number) => (level * 100).toFixed(level > 0 && level < 0.1 ? 1 : 0) + "%";
