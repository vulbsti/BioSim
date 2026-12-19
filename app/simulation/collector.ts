// An illustrative filling and ejection cycle under an adverse gradient.
// Geometry and material transport share the same volume integral. Positions
// are in drawing units. A stroke is the displacement for one prescribed
// squeeze. Valve timing and the loss fraction are explicit assumptions.
export const inletX = -8.35,
  outletX = 8.35,
  radius = 3.25;
function rise(x: number, start: number, end: number) {
  const u = Math.min(1, Math.max(0, (x - start) / (end - start)));
  return u * u * (3 - 2 * u);
}
export function collectorAt(t: number, leak = false) {
  const filled = rise(t, 0.078, 0.308);
  const expelled = rise(t, 0.463, 0.829);
  const returning = leak ? expelled / 3 : 0;
  const forward = expelled - returning;
  const openIn = rise(t, 0.012, 0.078) - rise(t, 0.308, 0.399);
  const openOut = rise(t, 0.402, 0.463) - rise(t, 0.829, 0.912);
  const inlet = leak ? Math.max(0.32, openIn) : openIn;
  const stored = filled - expelled;
  return {
    filled,
    forward,
    returning,
    stored,
    leak,
    expelled,
    inlet,
    outlet: openOut,
    // At either end the wall is quiet. In the middle the circumference
    // changes as smooth muscle contracts and relaxes.
    contraction: 1 - stored,
    inletDirection: t > 0.078 && t < 0.308 ? 1 : leak && t > 0.463 && t < 0.829 ? -1 : 0,
    outletDirection: t > 0.463 && t < 0.829 ? 1 : 0,
    t,
  };
}
export type Stroke = ReturnType<typeof collectorAt>;
function pocket(x: number, tip: number) {
  const d = (x - tip + 1.03) / 3.23;
  return Math.abs(d) > 1 ? 0 : (1 - d * d) ** 3;
}
const base = (x: number) => 1 + 0.49 * (pocket(x, inletX) + pocket(x, outletX));
const reduction = (x: number) =>
  0.54 * rise(x, inletX + 0.78, inletX + 4.02) * (1 - rise(x, outletX - 5.86, outletX - 3.63));
export function bore(x: number, s: Stroke) {
  return radius * Math.sqrt(base(x) - s.contraction * reduction(x));
}
// Integrate the cross-section, scaled by pi*r². Precompute once, since
// it is affine in contraction. The interval covers both valve pockets.
const lo = -22,
  hi = 22,
  count = 1100,
  dx = (hi - lo) / count;
const extended = new Float64Array(count + 1),
  swept = new Float64Array(count + 1);
for (let i = 1; i <= count; i++) {
  const x = lo + (i - 0.5) * dx;
  extended[i] = extended[i - 1] + base(x) * dx;
  swept[i] = swept[i - 1] + reduction(x) * dx;
}
export const displacement = swept[count];
function volume(i: number, c: number) {
  return extended[i] - c * swept[i];
}
export function upstream(x: number, contraction: number) {
  const j = Math.max(0, Math.min(count, (x - lo) / dx)),
    i = Math.min(count - 1, Math.floor(j));
  return volume(i, contraction) * (1 - j + i) + volume(i + 1, contraction) * (j - i);
}
// Label the lymph by the cumulative volume to its left at the start of a
// stroke. Added volume comes through the left valve, reflux subtracts it.
// This plug-flow approximation tracks the axial motion only.
export function lymphPosition(label: number, s: Stroke) {
  const goal = label + displacement * (s.filled - s.returning);
  if (goal <= 0) return lo + goal;
  if (goal >= volume(count, s.contraction)) return hi + goal - volume(count, s.contraction);
  let a = 0,
    b = count;
  while (b - a > 1) {
    const j = (a + b) >>> 1;
    if (volume(j, s.contraction) < goal) a = j;
    else b = j;
  }
  const v = volume(a, s.contraction);
  return lo + dx * (a + (goal - v) / (volume(b, s.contraction) - v));
}
export const upstreamCell = upstream(inletX, 0) - displacement * 0.846;
export const downstreamCell = upstream(outletX, 1) - displacement * 0.31;
