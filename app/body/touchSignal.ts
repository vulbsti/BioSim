// One illustrative dorsal column route for fine touch. Phase is a
// deliberately stretched sequence, not a nerve conduction measurement.
export type Hand = "left" | "right";
export const across = (side: Hand): Hand => (side === "left" ? "right" : "left");
export const wristAt = 0.185;
export const brainAt = 0.895;
export function touchSignal(phase: number, hand: Hand, blocked: boolean) {
  const stopped = blocked && phase >= wristAt;
  const at = stopped ? wristAt : phase;
  return {
    at,
    stopped,
    hand,
    medulla: at >= 0.586,
    crossed: at >= 0.64,
    thalamus: at >= 0.757,
    cortex: at >= brainAt ? across(hand) : undefined,
  };
}
export const touchZones = [
  "touch-body",
  "touch-hand",
  "touch-wrist",
  "touch-neck",
  "touch-cross",
  "touch-brain",
] as const;
export function cameraSite(zone: string, hand: Hand) {
  const sign = hand === "left" ? 1 : -1;
  switch (zone) {
    case "touch-hand":
      return { x: sign * 280, y: 814, z: 40, size: 199, view: [0.31 * sign, 0.05, 1] };
    case "touch-wrist":
      return { x: sign * 261, y: 868, z: 31, size: 112, view: [0.18 * sign, -0.09, 1] };
    case "touch-neck":
      return { x: sign * 54, y: 1438, z: -22, size: 157, view: [0.09 * sign, 0.13, 1] };
    case "touch-cross":
      return { x: -0.75, y: 1574, z: -32, size: 89, view: [0.065, -0.08, 1] };
    case "touch-brain":
      return { x: -0.75, y: 1624, z: -24, size: 216, view: [-0.35 * sign, 0.16, 1] };
    default:
      return { x: -0.75, y: 1199, z: -15, size: 1186, view: [0.065, 0.03, 1] };
  }
}
