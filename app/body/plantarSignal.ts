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
export const legTimes = [0.033, 0.118, 0.185, 0.285, 0.64, 0.94];
export const calfBlock = 0.452;
export const legPart = (id: string) => plantarPath.indexOf(id.slice(id.indexOf("-") + 1));
export function soleSignal(phase: number, side: Foot, held: boolean) {
  const stopped = held && phase >= calfBlock;
  const at = stopped ? calfBlock : phase;
  const index = legTimes.slice(1, -1).filter((s) => at >= s).length;
  return {
    stopped,
    at,
    side,
    branch: side + "-" + plantarPath[index],
    where: stopped
      ? "Stopped in calf"
      : at >= legTimes[5]
        ? "Pelvis"
        : ["Big toe", "Forefoot", "Sole", "Tibial nerve", "Sciatic nerve"][index],
  };
}

export function soleMoments(side: Foot, held: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.076,
      name: "Touch the " + side + " big toe",
      what: "The pad compresses. An ending in the skin sends a signal along a tiny branch.",
    },
    {
      start: legTimes[1],
      at: 0.15,
      name: "Through the forefoot",
      what: "Several branches share a larger bundle. Watch which one carries this touch.",
    },
    {
      start: legTimes[2],
      at: 0.238,
      name: "Across the sole",
      what: "The fibre continues within the medial plantar nerve and turns behind the inner ankle.",
    },
    {
      start: legTimes[3],
      at: 0.36,
      name: "Along the lower leg",
      what: "The same fibre now travels within the tibial nerve, deep in the calf.",
    },
    {
      start: calfBlock,
      at: 0.554,
      name: held ? "Stopped in the calf" : "Behind the knee",
      what: held
        ? "The toe still sends the signal. The section above this interruption stays quiet."
        : "The tibial part of the nerve carries the signal up past the knee.",
    },
    {
      start: legTimes[4],
      at: 0.796,
      name: held ? "No arrival" : "Through the thigh",
      what: held
        ? "Let the signal through at this same moment and check the back of the thigh."
        : "Follow the tibial fibres of the sciatic nerve through the back of the thigh.",
    },
    {
      start: legTimes[5],
      at: 0.98,
      name: "At the pelvis",
      what: held
        ? "The interruption prevents this signal from reaching the pelvis."
        : "This trace ends by the sacral plexus. The next part of a sensory route would enter the spine.",
    },
  ];
}
