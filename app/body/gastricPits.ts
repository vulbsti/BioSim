import { noise } from "./tissue";
import { foldAt } from "./gastricFolds";

// A handful of enlarged gastric pits in the body of the stomach.
// Each mouth and film is registered to a moving fold. A pale trace
// marks clear juice. The number of mouths and the pace of the trace
// are explanatory, independent of the assumed pH or protein accounting.
export const pitSites = [
  [60, 0.33, 1.15],
  [66, 0.17, 0.85],
  [76, 0.4, 0.94],
  [53, 0.16, 0.73],
  [85, 0.22, 0.79],
  [94, 0.38, 0.98],
  [71, 0.61, 0.71],
  [56, 0.58, 0.65],
  [80, 0.105, 0.62],
  [100, 0.12, 0.9],
  [49, 0.23, 0.8, -1],
  [72, 0.28, 1, -1],
  [83, 0.52, 0.8, -1],
  [63, 0.47, 0.83, -1],
] as const;

// The cut surface presents the bank seen across the meal. Both views
// straighten the wall differently. Match the illustrated openings by
// order, transverse position and release phase, not scanner coordinates.
export const cutSites = pitSites.filter((p) => p[3] !== -1);
// Locate the opening once, in the same wall coordinates that seat
// the film. A visit to a fold must never jump to a neighbouring source.
export const wallSources = cutSites.map(([z, a]) => {
  const angle = 0.49 + 3.22 * a,
    origin = 3.28 + 0.043 * (100 - z);
  return { angle, origin, fold: foldAt(origin, angle) };
});
export function cutPit(target: string) {
  const n = pitNumber(target);
  return n <= cutSites.length ? n : 0;
}

export function pitNumber(target: string) {
  const id = Number(target.slice(4));
  return id > 0 && id <= pitSites.length && Number.isInteger(id) && target === "pit-" + id ? id : 0;
}

// Offset the examples on a single clock. Selecting a pit re-labels the
// same instant. Only a deliberate seek changes the squeeze phase.
export function releaseAt(pit: number, phase: number) {
  return (phase + (pit <= 1 ? 0 : noise(342 + pit))) % 1;
}
export function contractionAt(pit: number, release: number) {
  return (release - releaseAt(pit, 0) + 1) % 1;
}

// The pool can fill the entire view, leaving every source out of sight.
// Find a dome that is swelling now or a finished trace about to replay.
// Only the explicit Watch release action uses this. Picking a pit keeps
// its identity and exact phase even where its film has already dispersed.
const holdRelease = 0.88;
export function emergingPit(phase: number, fold = 0) {
  let pit = 0,
    nearest = Infinity;
  for (let n = 1; n <= cutSites.length; n++) {
    if (fold && wallSources[n - 1].fold !== fold) continue;
    const at = releaseAt(n, phase);
    const distance = at >= holdRelease ? 1 - at : Math.abs(at - 0.055);
    if (distance < nearest) {
      nearest = distance;
      pit = n;
    }
  }
  return pit;
}

// The loose edge at the landing and its enlarged replay share the first
// part of one tear. The current may then carry the smaller piece away.
export function edgeAtRelease(cycle: number) {
  return 0.06 + 0.34 * Math.min(1, Math.max(0, (cycle - 0.65) / 0.23));
}

export function trackedPit(sample = "") {
  return sample.startsWith("along-") ? cutPit("pit-" + sample.slice(6)) : 0;
}

// Slow a single illustrative release for the close camera. Hold while
// the leading edge is still visible. Resume from the pit after the hold.
export function nextRelease(pit: number, phase: number, seconds: number) {
  const current = releaseAt(pit, phase);
  const stop = holdRelease;
  const next = (current >= stop - 1e-6 ? 0.045 : current) + seconds / 11;
  return { phase: contractionAt(pit, Math.min(stop, next)), hold: next >= stop };
}
