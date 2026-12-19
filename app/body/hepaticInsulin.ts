import type { BodyState } from "../simulation/types";
import { hormoneIn } from "../simulation/endocrine";

// Concentrations are relative to the resting arterial level. The tally
// below counts amounts over an interval, including recirculated insulin.
export function liverBoundary(s: BodyState) {
  return {
    ...s.hepaticInsulin,
    held: hormoneIn(s, "insulin", "liver-blood") * s.transport.compartments["liver-blood"].volume,
    time: s.time,
  };
}

export function liverInterval(s: BodyState, previous: ReturnType<typeof liverBoundary>) {
  const now = liverBoundary(s);
  const portal = now.portal - previous.portal,
    arterial = now.arterial - previous.arterial;
  const entering = portal + arterial;
  if (entering <= 0 || now.time <= previous.time) return undefined;
  const cleared = now.cleared - previous.cleared;
  return {
    seconds: now.time - previous.time,
    portal,
    arterial,
    entering,
    cleared,
    out: now.out - previous.out,
    change: now.held - previous.held,
  };
}
export function insulinAtLiver(
  s: BodyState,
  gut: number,
  artery: number,
  interval?: ReturnType<typeof liverInterval>,
) {
  const portal = hormoneIn(s, "insulin", "portal"),
    arterial = s.hormones.insulin;
  return {
    liverIn: gut + artery > 0 ? (gut * portal + artery * arterial) / (gut + artery) : 0,
    liverInsulin: hormoneIn(s, "insulin", "liver-blood"),
    removedInsulin: interval ? (100 * interval.cleared) / interval.entering : 0,
    insulinBalance: interval,
  };
}
