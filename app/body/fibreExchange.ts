import { unpackStudy } from "./studyAddress";
import type { Frame } from "./model";

// The clock covers one traverse of the *window*, in slowed illustration
// time. Four successive positions repeat across a wider field of 12 cells.
// One cell drops its load over the fold near x = -0.6 at phase 0.22.
export const samples = 12;
export const perWindow = 4;
export const middleRelease = 0.435;
export function transitFraction(phase: number, i: number) {
  return ((i + perWindow * (phase - 0.22)) / samples + middleRelease + 1) % 1;
}
export function passageSeconds(flow: number) {
  return 10.7 / (0.73 + 0.394 * Math.sqrt(Math.max(0, flow)));
}
export function passageLabel(phase: number) {
  return phase < 0.22
    ? "In blood"
    : phase < 0.46
      ? "At wall"
      : phase < 0.72
        ? "Into fibre"
        : phase < 0.9
          ? "In use"
          : "Leaving";
}

// Split the actual inlet into oxygen that stays in blood and oxygen
// that crosses into muscle. The last icon in each set is fractional.
// In recovery both ends may round to four whole icons.
export function oxygenShares(f: Pick<Frame, "content" | "muscleOutlet">) {
  const inlet = Math.max(0, f.content),
    outlet = Math.max(0, Math.min(f.muscleOutlet, inlet));
  const step = Math.max(201 / 4, inlet / 5);
  const packets = (amount: number) => {
    const units = amount / step;
    return Array.from({ length: Math.ceil(units) }, (_, i) => Math.min(1, units - i));
  };
  return { bound: packets(outlet), offload: packets(inlet - outlet), step };
}

// A pair loses contact with its carrier over the first part of its
// journey to the fibre. The colour of the carrier and the readout use
// the same fraction, including the smaller final pair.
const detach = 0.35;
export function releasedOxygen(shares: ReturnType<typeof oxygenShares>, lane: number, t: number) {
  const elapsed = t - leavingAt(lane);
  let sent = 0;
  for (let j = 0; j < shares.offload.length; j++) {
    const x = Math.min(1, Math.max(0, (elapsed - j * stagger) / (transferSpan * detach)));
    sent += shares.offload[j] * shares.step * x * x * (3 - 2 * x);
  }
  return sent;
}

export function loadInMuscle(f: Pick<Frame, "content" | "muscleOutlet">, cell: number, t: number) {
  const sent = releasedOxygen(oxygenShares(f), (cell - 1) % perWindow, t);
  const here = Math.round(f.content - sent);
  return { here, given: Math.round(f.content) - here };
}

// The circuit follows a continuous blood sample. In the magnified
// vessel the illustrative pairs detach in sequence. Locate the same
// amount of oxygen on that short part of the first cell's passage.
export function atMuscleLoad(f: Pick<Frame, "content" | "muscleOutlet">, content: number, part: number) {
  const shares = oxygenShares(f);
  if (!shares.offload.length) return 0.38 + 0.29 * part;
  const end = middleRelease + stagger * (shares.offload.length - 1) + detach * transferSpan;
  if (content >= f.content) return middleRelease - 0.055 * Math.max(0, 1 - part / 0.22);
  if (content <= f.muscleOutlet + 1e-8) return end + 0.16 * Math.max(0, (part - 0.78) / 0.22);
  let low = middleRelease,
    high = end;
  for (let i = 0; i < 22; i++) {
    const mid = (low + high) * 0.5;
    if (releasedOxygen(shares, 0, mid) < f.content - content) low = mid;
    else high = mid;
  }
  return (low + high) * 0.5;
}

// Local phase normally repeats when the next four cells take their
// neighbours' places. Keep three turns while investigating one carrier.
// This changes neither the positions nor the fibre shortening at the pick.
export function carrierId(key: string) {
  const hit = /^carrier-([1-9]|1[0-2])$/.exec(key);
  return hit ? Number(hit[1]) : 0;
}
// A saved close-up on the fold or motor keeps the passage through
// the surrounding fibre. Positions are fractions of that cell's trip.
export function sourceCarrier(view: string) {
  for (let i = 0; i < 5; i++) {
    const { name, parent, target } = unpackStudy(view);
    if (name === "fibres") return carrierId(target);
    if (name !== "mitochondrion" && name !== "crista" && name !== "synthase") break;
    view = parent;
  }
  return 0;
}

export function phaseAtCell(id: number, progress: number) {
  const phase = 0.22 + ((progress - middleRelease) * samples - (id - 1)) / perWindow;
  const turns = samples / perWindow;
  return (phase + 2 * turns) % turns;
}
export function localPassage(phase: number) {
  return phase > 1 ? phase % 1 : phase;
}
export function foldX(i: number, row: number) {
  return -4.32 + i * 1.2 + 0.16 * Math.sin(6.62 * (row * 8 + i) + row) + 0.31 * Math.sin(i * 2.1 + row * 5);
}
export const destinations = [3, 5, 2, 4];
export function leavingAt(lane: number) {
  return lane === 0 ? middleRelease : foldX(destinations[lane], 0) / 10.96 + 0.5 - 0.015;
}
export const transferSpan = 0.19,
  stagger = 0.019;
// Hold the first pair just as the receiving folds light up. Later
// pairs can still be on the way after the blood reaches its exit load.
export function muscleTransfer(cell: number) {
  const start = leavingAt((cell - 1) % perWindow);
  return { start: start - 0.037, arrival: start + 1.075 * transferSpan };
}
export function advanceTransfer(cell: number, phase: number, dt: number) {
  const { start, arrival } = muscleTransfer(cell);
  const t = transitFraction(phase, cell - 1);
  const next = (t >= arrival - 1e-7 ? start : t) + dt / 17;
  return { phase: phaseAtCell(cell, Math.min(arrival, next)), end: next >= arrival };
}

// One illustrative scale across exercise, rest and recovery. Work
// is the model estimate, separate from the packet size.
export const muscleActivity = (used: number) => Math.sqrt(Math.min(1, Math.max(0, used) / 1350));
export function cargoLabel(id: number, t: number, f: Pick<Frame, "content" | "muscleOutlet">) {
  const n = oxygenShares(f).offload.length;
  const d = t - leavingAt((id - 1) % perWindow);
  return !n
    ? "Retained"
    : d < 0
      ? "Carrying"
      : d < transferSpan + stagger * (n - 1)
        ? "Releasing"
        : "Passed on";
}
export function oxygenSplit(f: Pick<Frame, "content" | "muscleOutlet">) {
  const inlet = Math.max(0, f.content),
    bound = Math.max(0, Math.min(f.muscleOutlet, inlet));
  return { stays: Math.round(bound), leaves: Math.round(inlet) - Math.round(bound) };
}

// Keep a camera seat distinct from the selected object. A wall tap
// can change what is explained while the observer stays on the same ride.
export function muscleSeat(zone?: string) {
  const key = /^behind-(?:wall|fibre)-([1-9]|1[0-2])$/.exec(zone ?? "");
  return key ? Number(key[1]) : 0;
}

export function rideProgress(seat: number, phase: number, dt: number, span: number) {
  const last = transitFraction(phase, seat - 1);
  const next = (last >= 0.97 - 1e-8 ? 0.03 : last) + (dt * perWindow) / (samples * span);
  return { phase: phaseAtCell(seat, Math.min(0.97, next)), end: next >= 0.97 };
}
