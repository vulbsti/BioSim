// One on-axis object point. Two ideal refracting planes with uniform media
// between them. Coordinates are mm, vergences are inverse metres (dioptres).
// The two principal planes are fixed. All dimensions describe this sample.
export const corneaX = -14.1,
  pupilX = -10.3,
  lensX = -7.8,
  retinaX = 11;
export const objectNear = 0.25;
const n = 4 / 3,
  corneaPower = 43;
const transfer = (v: number, d: number) => 1 - (v * d) / (1000 * n);
function arriving(demand: number) {
  const v = corneaPower - demand;
  return v / transfer(v, lensX - corneaX);
}
const required = (1000 * n) / (retinaX - lensX);
export const farPower = required - arriving(0);
export const nearPower = required - arriving(1 / objectNear);
export function focusAt(near: boolean, percent: number, pupilDiameter: number) {
  const fraction = Math.max(0, Math.min(100, percent)) / 100;
  const demand = near ? 1 / objectNear : 0;
  const power = farPower + fraction * (nearPower - farPower);
  const focus = lensX + (1000 * n) / (arriving(demand) + power);
  const r = pupilDiameter / 2;
  const h = r / transfer(corneaPower - demand, pupilX - corneaX);
  const atLens = h * transfer(corneaPower - demand, lensX - corneaX);
  const out = (x: number) => (atLens * (focus - x)) / (focus - lensX);
  const blur = 2 * Math.abs(out(retinaX));
  // Trace through the actual aperture. Render only the segment inside the globe
  // plus the short incident part ahead of the cornea.
  function height(x: number) {
    if (x <= corneaX) return h * (1 + ((x - corneaX) * demand) / 1000);
    if (x <= lensX) return h * transfer(corneaPower - demand, x - corneaX);
    return out(x);
  }
  const gap = focus - retinaX;
  return {
    near,
    fraction,
    power,
    focus,
    pupilDiameter,
    blur,
    height,
    result: Math.abs(gap) < 0.0001 ? "On retina" : gap > 0 ? "Behind retina" : "In front",
  };
}
export type Optics = ReturnType<typeof focusAt>;
