import { branches } from "./bronchialRoutes";
import { pulmonaryBranch } from "./pulmonaryBranches";
import { address } from "./studyAddress";

// Bronchial tree first, followed by the named arterial walls in
// that bronchopulmonary segment. The atlas has no separately named
// right medial basal segmental artery. Do not assign the nearest wall.
// Veins can run between segments and are deliberately not paired.
const pairs = [
  [2454, 2967, 2978],
  [2453, 2974, 2975],
  [2458, 2968, 2970],
  [2449, 2982, 2983],
  [2451, 2986, 2987],
  [2459, 2991, 2994, 2997],
  [2452, 3001, 3002],
  [2455, 3004],
  [2457, 3008, 3009, 3013],
  [2444, 2915],
  [2447, 2911],
  [2443, 2902],
  [2476, 2898],
  [2441, 2896],
  [2448, 2888],
  [2442, 2884],
  [2535, 2883],
  [2445, 2882],
  [2446, 2881],
];

export function companion(artery: string) {
  const id = pulmonaryBranch(artery)?.id;
  if (!id) return;
  const set = pairs.find(([, ...parts]) => parts.some((n) => "FJ" + n === id));
  return set && branches.find((b) => b.id === "FJ" + set[0]);
}

export function supplyTo(bronchus: string) {
  const row = pairs.find(([first]) => "FJ" + first === bronchus);
  return row ? "FJ" + row[1] : "";
}
export function fromBronchus(parent: string) {
  const [root, id] = parent.split("~");
  return root === "activity" && !!supplyTo(id);
}
export function seePair(view: string, id: string) {
  return address("lung-loop", view, supplyTo(id)) + "~pair";
}
export function pairSample(air: boolean) {
  return air ? "airway" : "pair";
}

// The beat is slowed to four seconds. Advance the lung by the same
// fraction of physiological time, preserving breaths per heartbeat.
export function breathDuringBeat(dt: number, breaths: number, heartRate: number) {
  return ((dt / 4) * breaths) / Math.max(heartRate, 1);
}
