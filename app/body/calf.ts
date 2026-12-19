import { smooth, toeOff, wrap, type Pace } from "./walking";

// Phase-aligned illustration of a gastrocnemius venous sinus. Walking
// and vein measurements come from different studies. See PHYSIOLOGY_MODEL.md.
export function calfPhase(pace: Pace, t: number, active: boolean) {
  if (!active) return { title: "Standing", open: 1, outflow: 0 };
  const phase = wrap(t),
    end = toeOff(pace);
  const rise = smooth(0.31, 0.445, phase),
    release = smooth(0.45, end - 0.018, phase);
  const open = rise * (1 - release);
  const outflow = smooth(0.335, 0.44, phase) * (1 - smooth(0.49, end, phase));
  const title =
    phase < 0.31
      ? "Early support"
      : phase < 0.45
        ? "Sinus opens"
        : phase < end
          ? "Sinus flattens"
          : "Swing · flat";
  return { title, open, outflow };
}
