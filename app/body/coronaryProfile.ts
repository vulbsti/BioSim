import type { Bend } from "./coronaryBend";
import { passage, radiusAt } from "../pulse/model";
import { coronarySupply } from "../simulation/coronary";

// What if, on this selected artery, the diameter were 60% smaller?
// Only the explicit switch changes this segment. A blood measurement
// and a finding at an unspecified site cannot assign plaque to it.
import { localLoss } from "./coronaryLink";
export { localLoss } from "./coronaryLink";
export const reach = (output: number, narrow: boolean) => coronarySupply(output, narrow ? localLoss : 0);

export function sectionProfile(b: Bend, narrow: boolean) {
  const min = narrow ? 1 - localLoss / 100 : 1;
  const left = -b.station * 9;
  const flow = passage(min, left, left + 9);
  const radius = (t: number) => radiusAt(t * 9 + left, min);
  const position = (volume: number) => (narrow ? (flow.position(volume) - left) / 9 : volume);
  return { radius, position, narrow, volume: flow.total / 9 };
}
export type Profile = ReturnType<typeof sectionProfile>;
