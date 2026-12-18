// One fictional 40-second episode. Distance is measured in mm up from
// the upper margin of the illustrated lower esophageal sphincter. This
// clock is independent of the meal. It adds no intake or emptied mass.
export type AcidExample = "probe" | "finding" | "symptom" | "held";
export const duration = 40;
export const probeHeight = 50;
export const examples = ["probe", "finding", "symptom", "held"] as const;

export type AcidTrace = {
  source: "fictional";
  unit: "pH";
  heightMm: number;
  intervalS: number;
  values: readonly (number | null)[];
};
const recording: AcidTrace = {
  source: "fictional",
  unit: "pH",
  heightMm: probeHeight,
  intervalS: 2,
  // 0...40s, with a deliberately missing sample. A point on one
  // sensor cannot tell us how much liquid moved or what the wall looks like.
  values: [
    6.6,
    6.6,
    6.5,
    6.6,
    6.5,
    6.4,
    3.1,
    2.6,
    2.4,
    2.4,
    2.5,
    2.6,
    2.7,
    2.7,
    2.9,
    4.1,
    5.2,
    null,
    6.1,
    6.3,
    6.4,
  ],
};
export function atSensor(record: AcidTrace | undefined, second: number) {
  if (
    !record ||
    record.heightMm !== probeHeight ||
    record.unit !== "pH" ||
    !Number.isFinite(record.intervalS) ||
    record.intervalS <= 0 ||
    !Number.isFinite(second)
  )
    return null;
  const q = second / record.intervalS;
  const a = record.values[Math.floor(q)],
    b = record.values[Math.ceil(q)];
  if (a == null || b == null || !Number.isFinite(a) || !Number.isFinite(b)) return null;
  return a + (b - a) * (q - Math.floor(q));
}
export function esophagealInput(key: string | undefined) {
  const kind: AcidExample = examples.find((k) => k === key) ?? "probe";
  return {
    kind,
    symptom: kind === "symptom" ? "Heartburn reported" : undefined,
    trace: kind === "probe" || kind === "finding" ? recording : undefined,
    // Separate prior observation. Display only the described site. The
    // illustrated footprint, depth and colors are a reconstruction.
    finding:
      kind === "finding"
        ? {
            source: "fictional endoscopy",
            site: "distal esophagus",
            beforeEpisode: true,
            centerMm: 10,
            extentMm: 9,
          }
        : undefined,
    reflux: kind === "probe" || kind === "finding",
  };
}
export type EsophagealInput = ReturnType<typeof esophagealInput>;
function ease(a: number, b: number, x: number) {
  const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return v * v * (3 - 2 * v);
}
export function junctionAt(input: EsophagealInput, t: number) {
  const s = t * duration;
  const active = +input.reflux;
  // The flow is an explicit what-if. Neither the motion of the sphincter
  // nor the volume is deduced from symptoms or from the pH series.
  const rise = ease(5, 13, s);
  const returnWave = ease(15, 23, s);
  const rinse = ease(26, 39, s);
  const top = -41 + active * rise * (1 - returnWave) * 105;
  const squeeze = 77 - 112 * returnWave;
  const wash = 82 - 115 * rinse;
  const opening =
    active * ease(1.6, 5.5, s) * (1 - ease(22, 24.6, s)) + ease(32, 35, s) * (1 - ease(38, 40, s));
  return {
    second: s,
    top,
    squeeze,
    wash,
    opening,
    ph: atSensor(input.trace, s),
    pushed: !!active && s > 15 && s < 23.2,
    rinsing: s > 26 && s < 39.8,
    film: (height: number) =>
      active *
      ease(4, 0, Math.max(0, height - 64)) *
      ease(height - 1, height + 1, -41 + 105 * rise) *
      ease(-6, 5, wash - height),
  };
}
