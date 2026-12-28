import type { HeartCycle } from "../simulation/heart";
import { atPhase, transport } from "../simulation/heart";
import { across } from "../pulse/valveTiming";
import { rideClock, rideRoom, type RideSite } from "./ventricularPassage";
import { chamberIn, valveIn, localHeartReading } from "./chamberSection";

// Only one local clock. The curve is a view of the same loop and quantity
// as the number beside it. It is independent of the minutes in the footer.
export const usesHeartbeat = (k?: string | null) =>
  k === "chambers" ||
  k === "aorta" ||
  k === "myocyte" ||
  k === "heart-band" ||
  k === "coronary-bed" ||
  k === "coronary-slice" ||
  k === "caval-return" ||
  k === "head-supply" ||
  k === "lung-loop" ||
  k === "vein-mouths" ||
  k === "caval-mouths" ||
  k === "lung-outlet";

export function rideReading(c: HeartCycle, t: number, site: RideSite) {
  if (site === "la" || site === "ra" || site === "lv" || site === "rv") {
    const { stage, amount } = localHeartReading(c, t, site);
    return { label: "Blood held", stage, amount };
  }
  if (site === "aorta" || site === "pulmonaryArtery") {
    const trace = c.pressure[site];
    const slope = atPhase(trace, t + 0.005) - atPhase(trace, t - 0.005);
    return {
      label: "Pressure",
      stage: Math.abs(slope) < 0.015 ? "Steady" : slope > 0 ? "Rising" : "Falling",
      amount: Math.round(atPhase(trace, t)) + " mmHg",
    };
  }
  const at = Math.min(c.samples - 1, Math.floor(t * c.samples));
  return {
    label: "Valve flow",
    stage: c.open[site][at] ? "Open" : "Closed",
    amount: Math.round(transport(c, site, t).flux) + " mL/s",
  };
}

export function beatTrace(c: HeartCycle, mode: string, target: string) {
  const ride = rideRoom(mode);
  const crossing = ride ? valveIn(target) : undefined;
  const vessel =
    ride && (target === "pulmonaryArtery" || target === "aorta")
      ? target
      : mode === "lung-loop" || mode === "lung-outlet"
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
  if (crossing) {
    const passed = c.passed[crossing],
      rate = (c.samples * c.point.heartRate) / 60;
    samples = passed.slice(0, -1).map((v, i) => (passed[i + 1] - v) * rate);
  }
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
  // A valve rate belongs to the solver interval. Keep the number and
  // the marker on that interval, even while stretching the ride in time.
  const at = (phase: number) =>
    crossing
      ? transport(c, crossing, phase).flux
      : valve
        ? samples[Math.min(c.samples - 1, Math.floor(phase * c.samples))]
        : atPhase(samples, phase);
  // Return to the starting value at the right edge, as the solver does.
  let line = "";
  for (let i = 0; i <= samples.length; i++) {
    line +=
      (i ? "L" : "M") +
      ((i * 240) / samples.length).toFixed(2) +
      " " +
      y(clock ? at(clock.phase(i / samples.length)) : samples[i % samples.length]).toFixed(2);
  }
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
    if (rideRoom(mode)) holder.dataset.site = key;
    else delete holder.dataset.site;
    holder.querySelector(".beatLine")!.setAttribute("d", trace.line);
    holder.querySelector(".beatWash")!.setAttribute("d", trace.line + "V30H0Z");
    holder
      .querySelector(".beatZero")!
      .setAttribute("d", trace.zero === null ? "" : "M0 " + trace.zero + "H240");
    const ms = Math.round(60000 / c.point.heartRate);
    holder.title = rideRoom(mode)
      ? (valveIn(key)
          ? "Flow through this valve"
          : key === "aorta" || key === "pulmonaryArtery"
            ? "Pressure in this artery"
            : "Blood held in this chamber") + " over one passage. Rapid flow is slowed for inspection."
      : "One " + ms + " ms heartbeat, replayed over four seconds. Drag to pause and inspect.";
  }
  const ride = rideRoom(mode);
  holder.style.setProperty("--beatX", (ride ? rideClock(c, ride).at(phase).x : phase) * 100 + "%");
  holder.style.setProperty("--beatY", (last.trace.height(phase) * 100) / 30 + "%");
}
