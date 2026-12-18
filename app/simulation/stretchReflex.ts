import { kneeAt } from "./knee";

// One tendon tap in slow motion. Afferent travel, motor travel and muscle
// activation are different events. The sample is prescribed, never inferred
// from whole-muscle oxygen consumption or a glucose reading.
export const endMs = 540;
export const startMs = -40;
export function reflexAt(ms: number, relay: boolean) {
  const time = Math.min(endMs, Math.max(startMs, ms));
  const step = (a: number, b: number) => {
    const x = Math.min(1, Math.max(0, (time - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const sensory = Math.max(0, Math.min(1, (time - 1) / 7));
  const motor = relay ? Math.max(0, Math.min(1, (time - 9) / 7)) : 0;
  const stretch = step(-0.6, 1) * (1 - step(1.5, 10));
  const muscle = relay ? step(16, 48) * (1 - step(54, 196)) : 0;
  const extension = relay ? step(118, 242) * (1 - step(242, 509)) : 0;
  const knee = kneeAt(82 - 24 * extension);
  const phase =
    time < 0
      ? "Approach"
      : time < 1.5
        ? "Stretch"
        : time < 8
          ? "To spinal cord"
          : !relay
            ? "Relay off"
            : time < 9
              ? "In spinal cord"
              : time < 16
                ? "To thigh"
                : time < 118
                  ? "Muscle active"
                  : time < 242
                    ? "Leg swings"
                    : time < 509
                      ? "Returning"
                      : "At rest";
  return {
    time,
    relay,
    knee,
    sensory,
    motor,
    muscle,
    stretch,
    phase,
    impact: step(-38, 0) * (1 - step(1, 46)),
  };
}
export type Reflex = ReturnType<typeof reflexAt>;

// Show the first 20 ms more slowly than the resulting movement. Buttons
// and shareable positions always use the event time in milliseconds.
export function toDisplay(ms: number) {
  return ms < 0 ? (ms + 40) * 25 : ms <= 20 ? 1000 + ms * 200 : 5000 + (ms - 20) * 10;
}
export function fromDisplay(value: number) {
  return value < 1000 ? value / 25 - 40 : value <= 5000 ? (value - 1000) / 200 : 20 + (value - 5000) / 10;
}
