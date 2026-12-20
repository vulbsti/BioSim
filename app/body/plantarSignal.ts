import type { Moment } from "./replaySteps";

export type Foot = "left" | "right";

// The first Bézier spline in each of these five atlas objects joins
// exactly at the next named boundary on both sides. The sensory
// direction is distal to proximal, i.e. against the stored curve.
export const plantarPath = [
  "proper-plantar-digital-branches-of-medial-plantar-nerve",
  "common-plantar-digital-branches-of-medial-plantar-nerve",
  "medial-plantar-nerve",
  "tibial-nerve",
  "sciatic-nerve",
];
export const legTimes = [0.023, 0.09, 0.14, 0.19, 0.386, 0.536];
export const calfBlock = 0.286;
export const ascent = {
  root: 0.536,
  cord: 0.604,
  medulla: 0.72,
  crossed: 0.776,
  relay: 0.848,
  cortex: 0.936,
};
export const legPart = (id: string) => plantarPath.indexOf(id.slice(id.indexOf("-") + 1));
export function soleSignal(phase: number, side: Foot, held: boolean) {
  const stopped = held && phase >= calfBlock;
  const at = stopped ? calfBlock : phase;
  const index = legTimes.slice(1, -1).filter((t) => at >= t).length;
  const opposite = side === "left" ? "right" : "left";
  const cortex = at >= ascent.cortex ? opposite : undefined;
  const crossed = at >= ascent.crossed,
    relay = at >= ascent.relay;
  const central = relay
    ? cortex
      ? "cortex"
      : "relay"
    : at >= ascent.medulla
      ? "crossing"
      : at >= ascent.cord
        ? "cord"
        : at >= ascent.root
          ? "cauda-equina"
          : "";
  const branch = central || side + "-" + plantarPath[index];
  const where = stopped
    ? "Stopped in calf"
    : cortex
      ? opposite + " cortex"
      : relay
        ? "Thalamus"
        : crossed
          ? "Crossed"
          : at >= ascent.medulla
            ? "Medulla"
            : at >= ascent.cord
              ? "Spinal cord"
              : at >= ascent.root
                ? "Roots"
                : ["Big toe", "Forefoot", "Sole", "Tibial nerve", "Sciatic nerve"][index];
  return { side, stopped, at, cortex, crossed, relay, branch, where };
}
export function soleMoments(side: Foot, held: boolean): Moment[] {
  const other = side === "left" ? "right" : "left";
  return [
    {
      start: 0,
      at: 0.06,
      name: "Touch the " + side + " big toe",
      what: "Pressure on the skin starts an electrical signal. Switch to Sole to find the tiny branch.",
    },
    {
      start: legTimes[1],
      at: 0.16,
      name: "Across the sole",
      what: "The fibre joins a larger bundle in the forefoot. The medial plantar nerve leads it behind the inner ankle.",
    },
    {
      start: legTimes[3],
      at: 0.232,
      name: "Into the calf",
      what: "The same fibre travels up within the tibial nerve. Stop it here to see how far the effect reaches.",
    },
    {
      start: calfBlock,
      at: 0.346,
      name: held ? "Stopped in the calf" : "Behind the knee",
      what: held
        ? "Touch still starts a signal in the toe. Nothing goes past this break."
        : "The tibial nerve carries the signal past the knee.",
    },
    {
      start: legTimes[4],
      at: 0.46,
      name: "Through the thigh",
      what: held
        ? "No signal here. Let it through at this moment to check the thigh."
        : "Follow the tibial fibres within the sciatic nerve up the back of the thigh.",
    },
    {
      start: ascent.root,
      at: 0.582,
      name: "Roots below the cord",
      what: held
        ? "These roots receive no signal from this touch."
        : "One root curves into the spinal canal and climbs toward the cord. The join in the pelvis is illustrated.",
    },
    {
      start: ascent.cord,
      at: 0.666,
      name: "Up the " + side + " side",
      what: held
        ? "This part of the cord is still quiet."
        : "The fibre climbs near the midline at the back of the cord. This inner bundle carries fine touch from the lower body.",
    },
    {
      start: ascent.medulla,
      at: 0.792,
      name: "Switch sides",
      what: held
        ? "This interruption leaves no input for the next cell in the medulla."
        : "A second cell takes over in the gracile nucleus. Its fibre crosses to the " +
          other +
          " side of the brainstem.",
    },
    {
      start: ascent.relay,
      at: 0.885,
      name: "Relay in the thalamus",
      what: held
        ? "No relay. Check the same moment with the calf interruption released."
        : "A third cell in the " +
          other +
          " thalamus passes the signal toward the folded surface of the brain.",
    },
    {
      start: ascent.cortex,
      at: 0.985,
      name: held ? "No arrival" : "The " + other + " cortex",
      what: held
        ? "The toe was touched but this route delivered no message. Let it through to compare."
        : "The " +
          side +
          " toe is represented near the midline of the " +
          other +
          " hemisphere. Compare the finger farther out on the same fold.",
    },
  ];
}
