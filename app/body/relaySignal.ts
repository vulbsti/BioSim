import { bulbAt } from "./bulbSignal";

function fade(a: number, b: number, t: number) {
  const q = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return q * q * (3 - 2 * q);
}
// Slow down the interval between arrival at the bulb and activity in
// the tract. Colors indicate a response to this bite above background.
export function relayAt(t: number, pinched = false) {
  const bulb = bulbAt(0.36 + 0.34 * t, pinched);
  const input = bulb.source.pinched ? -1 : fade(0, 0.37, t) * 1.37 - 0.14;
  const release = bulb.relay * fade(0.25, 0.38, t) * (1 - fade(0.48, 0.6, t));
  const receiving = bulb.source.pinched ? -1 : fade(0.446, 0.72, t) * 1.51 - 0.22;
  const soma = bulb.relay * fade(0.58, 0.69, t) * (1 - fade(0.77, 0.89, t));
  const axon = bulb.source.pinched ? -1 : fade(0.67, 1, t) * 1.37 - 0.125;
  return { bulb, input, release, receiving, soma, axon };
}
