// Fictional measurements of the percentage of the original solid
// tracer still in the stomach, counting from the end of the meal.
// Neither meal water nor the opening of the pylorus is observed here.
export type SolidMarker = readonly { minute: number; percent: number }[];
export const slowMeal: SolidMarker = [
  { minute: 0, percent: 100 },
  { minute: 30, percent: 94 },
  { minute: 60, percent: 78 },
  { minute: 120, percent: 47 },
];

// Interpolate a prepared, non-increasing record without a step in flow
// at a sample. Begin with a flat tangent and limit each shared slope
// to the shallower neighbouring secant. No extrapolation after the test.
export function remainingAt(samples: SolidMarker, minute: number) {
  const j = samples.findIndex((s) => s.minute >= minute);
  if (j < 0 || minute < 0) return;
  if (j === 0) return samples[0].percent;
  const a = samples[j - 1],
    b = samples[j],
    dt = b.minute - a.minute;
  const t = (minute - a.minute) / dt;
  const slope = (i: number) =>
    (samples[i].percent - samples[i - 1].percent) / (samples[i].minute - samples[i - 1].minute);
  const speed = slope(j);
  const m0 = j === 1 ? 0 : Math.max(slope(j - 1), speed);
  const m1 = j + 1 === samples.length ? speed : Math.max(speed, slope(j + 1));
  return (
    a.percent + (b.percent - a.percent) * t * t * (3 - 2 * t) + dt * t * (1 - t) * ((1 - t) * m0 - t * m1)
  );
}

// The simulation treats solids as a single well-mixed compartment.
// The marker gives a fraction of the original meal. Transfer that loss
// as a fraction of the solids *currently* present, exactly once.
export function solidExit(samples: SolidMarker, seconds: number, step: number) {
  const before = remainingAt(samples, seconds / 60),
    after = remainingAt(samples, (seconds + step) / 60);
  if (before === undefined || after === undefined) return;
  return before > 0 ? Math.max(0, Math.min(1, 1 - after / before)) : 0;
}
