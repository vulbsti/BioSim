import { atPhase, type HeartCycle } from "../simulation/heart";
import { openings } from "../pulse/valveTiming";
import { transport } from "./beat";
export function lungFlowAt(c: HeartCycle, phase: number) {
  const valve = transport(c, "pulmonary", phase);
  const lungs = transport(c, "lungs", phase);
  const returnFlow = transport(c, "toLeft", phase);
  const pressure = atPhase(c.pressure.pulmonaryArtery, phase);
  return { valve, lungs, returnFlow, pressure };
}

export function pulmonaryRest(c: HeartCycle) {
  const closed = openings(
    c.open.pulmonary.map((v, i) => Number(!v && c.passed.pulmonary[i] === c.passed.pulmonary[i + 1])),
  )[0];
  return closed ? ((closed.start + closed.count / 2) % c.samples) / c.samples : null;
}
