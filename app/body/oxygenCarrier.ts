import type { Frame } from "./model";
import { bloodLoad, oxygenPerPair } from "./micro";
// Each of these cells stands for a moving blood sample in one enlarged
// capillary. Its displayed transit replays once per breath.
export const cellCount = 11;
export function cellId(target: string) {
  const id = /^red-([1-9]|10|11)$/.exec(target);
  return id ? Number(id[1]) : 0;
}
const wrap = (n: number) => n - Math.floor(n);
export const cellTransit = (id: number, phase: number) => wrap((id - 1) / cellCount + phase);
export const rideId = (angle: string) =>
  angle.startsWith("aboard-") ? cellId(angle.replace(/^aboard-(?:wall|sac)-/, "red-")) : 0;
// The useful section starts after the inlet and ends before the
// illustration recycles a cell back to the start of the vessel.
const first = 0.07,
  last = 0.93;
export const phaseOfCell = (id: number, t: number) => wrap(t - (id - 1) / cellCount);
export const passagePhase = (id: number, fraction: number) =>
  phaseOfCell(id, first + fraction * (last - first));
export const progressOfCell = (id: number, phase: number) =>
  Math.max(0, Math.min(1, (cellTransit(id, phase) - first) / (last - first)));
export function nextCellPhase(id: number, phase: number, step: number) {
  const t = cellTransit(id, phase);
  const end = t >= last - 1e-7 ? first + step : t + step;
  return { phase: phaseOfCell(id, Math.min(last, end)), finished: end >= last };
}
export function showCarrier(el: HTMLElement, id: number, phase: number, f: Frame) {
  const t = cellTransit(id, phase);
  const load = bloodLoad(f, false, t);
  const content = Math.round(load.content);
  const value = el.querySelector("output")!;
  value.textContent = content + " mL/L";
  el.dataset.content = String(content);
  el.dataset.transit = String(t);
  el.style.setProperty("--load", 100 * load.tint + "%");
}
// Pair symbols magnify a difference in total O₂ per litre. Work out
// where each additional pair first appears in the existing load curve.
// Invert smoothstep on [0,1], then map into the exchange interval.
export function arrival(f: Frame, slot: number) {
  if (!f.uptake || f.venousContent === f.content) return;
  const threshold = (slot + 0.5) * oxygenPerPair;
  const part = (threshold - f.venousContent) / (f.content - f.venousContent);
  if (part <= 0 || part > 1) return;
  return 0.22 + 0.56 * (0.5 - Math.sin(Math.asin(1 - 2 * part) / 3));
}
