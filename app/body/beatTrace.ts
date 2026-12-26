import type { HeartCycle } from "../simulation/heart";
import { atPhase } from "../simulation/heart";
import { across } from "../pulse/valveTiming";
import { rideClock, rideRoom } from "./ventricularPassage";
import { chamberIn, valveIn } from "./chamberSection";

// Only one local clock. The curve is a view of the same loop and quantity
// as the number beside it. It is independent of the minutes in the footer.
export const usesHeartbeat = (k?: string | null) =>
  k === "chambers" ||
  k === "aorta" ||
  k === "coronary-bed" ||
  k === "coronary-slice" ||
  k === "caval-return" ||
  k === "head-supply" ||
  k === "lung-loop" ||
  k === "vein-mouths" ||
  k === "caval-mouths" ||
  k === "lung-outlet";

export function beatTrace(c: HeartCycle, mode: string, target: string) {
  const vessel =
    mode === "lung-loop" || mode === "lung-outlet"
      ? "pulmonaryArtery"
      : mode === "head-supply" || mode === "aorta"
        ? "aorta"
        : null;
  const valve = mode === "chambers" ? valveIn(target) : undefined;
  const chamber = mode === "vein-mouths" ? "la" : mode === "caval-mouths" ? "ra" : chamberIn(target);
  let samples = vessel ? c.pressure[vessel] : c.volume[chamber];
  if (valve) {
    const [up, down] = across[valve];
    samples = c.pressure[up].map((v, i) => v - c.pressure[down][i]);
  }
  const ride = rideRoom(mode);
  const clock = ride && rideClock(c, ride);
  const id = ride
    ? "passage-" + ride
    : valve
      ? "difference-" + valve
      : vessel
        ? "pressure-" + vessel
        : "volume-" + chamber;
  const high = Math.max(...samples),
    low = Math.min(...samples);
  const y = (v: number) => 26 - (22 * (v - low)) / Math.max(0.1, high - low);
  // Return to the starting value at the right edge, as the solver does.
  let line = "";
  for (let i = 0; i <= samples.length; i++) {
    line +=
      (i ? "L" : "M") +
      ((i * 240) / samples.length).toFixed(2) +
      " " +
      y(clock ? atPhase(samples, clock.phase(i / samples.length)) : samples[i % samples.length]).toFixed(2);
  }
  const at = (phase: number) =>
    valve ? samples[Math.min(c.samples - 1, Math.floor(phase * c.samples))] : atPhase(samples, phase);
  return {
    id,
    at,
    line,
    zero: valve && low < 0 && high > 0 ? y(0) : null,
    height: (phase: number) => y(at(phase)),
  };
}
const lastTrace = new WeakMap<
  HTMLElement,
  { cycle: HeartCycle; mode: string; target: string; trace: ReturnType<typeof beatTrace> }
>();

export function showBeatTrace(dial: HTMLElement, c: HeartCycle, phase: number, key: string) {
  const mode = dial.dataset.ride ?? dial.dataset.beatMode!,
    holder = dial.querySelector<HTMLElement>(".beatTrace");
  if (!holder) return;
  let last = lastTrace.get(dial);
  if (!last || last.cycle !== c || last.mode !== mode || last.target !== key) {
    const trace = beatTrace(c, mode, key);
    last = { cycle: c, mode, target: key, trace };
    lastTrace.set(dial, last);
    holder.dataset.reading = trace.id;
    holder.querySelector(".beatLine")!.setAttribute("d", trace.line);
    holder.querySelector(".beatWash")!.setAttribute("d", trace.line + "V30H0Z");
    holder
      .querySelector(".beatZero")!
      .setAttribute("d", trace.zero === null ? "" : "M0 " + trace.zero + "H240");
    const ms = Math.round(60000 / c.point.heartRate);
    holder.title = rideRoom(mode)
      ? "Blood held in the ventricle from filling to ejection. Rapid flow is slowed for inspection."
      : "One " + ms + " ms heartbeat, replayed over four seconds. Drag to pause and inspect.";
  }
  const ride = rideRoom(mode);
  holder.style.setProperty("--beatX", (ride ? rideClock(c, ride).at(phase).x : phase) * 100 + "%");
  holder.style.setProperty("--beatY", (last.trace.height(phase) * 100) / 30 + "%");
}
