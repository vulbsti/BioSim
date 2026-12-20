import { olfactionAt } from "./olfactionSignal";

function rise(a: number, b: number, t: number) {
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
}
// Slow down the end of the same exhale. The response crosses the plate,
// arrives in a glomerulus, then leaves on a different cell's axon.
// Illustration timing only. Quiet means no extra signal from this bite.
export function bulbAt(t: number, pinched = false) {
  const source = olfactionAt(0.665 + 0.335 * Math.min(1, t / 0.52), pinched);
  const nerve = source.pinched ? -1 : source.signal;
  const relay = source.pinched ? 0 : rise(0.32, 0.49, t) * (1 - rise(0.64, 0.81, t));
  const tract = source.pinched ? -1 : 1.35 * rise(0.49, 1, t) - 0.18;
  return { source, nerve, relay, tract };
}
