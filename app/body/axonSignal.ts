import { smooth } from "./tissue";
import type { Moment } from "./replaySteps";

// Expanded sequence in a short sample of the tibial nerve. Only one
// axon carries this touch. Space, gate counts and transit time are
// illustrative. The node and the calf control describe the same stop.
export const nodePositions = [-2, 0, 2];
export const nodeTimes = [0.172, 0.47, 0.768];
export function axonAt(t: number, stop: boolean) {
  const nodes = nodeTimes.map((at, i) => {
    const q = t - at;
    const available = !stop || i === 0;
    return {
      x: nodePositions[i],
      reached: t >= at && available,
      gate: available ? smooth(-0.018, 0.018, q) * (1 - smooth(0.055, 0.092, q)) : 0,
      fired: available ? smooth(-0.008, 0.067, q) * (1 - smooth(0.097, 0.173, q)) : 0,
      reset: available ? smooth(0.06, 0.145, q) * (1 - smooth(0.18, 0.255, q)) : 0,
    };
  });
  const lost = stop ? smooth(0.434, 0.502, t) : 0;
  const head = -2 + ((t - nodeTimes[0]) * 2) / (nodeTimes[1] - nodeTimes[0]);
  const crest = stop ? Math.min(-0.12, head) : head;
  const beyond = !stop && t >= 0.925;
  return {
    nodes,
    lost,
    crest,
    beyond,
    label:
      lost > 0.3
        ? "Pulse lost"
        : beyond
          ? "Passed on"
          : t >= 0.768
            ? "Last node"
            : t >= 0.59
              ? "Under myelin"
              : t >= 0.446
                ? "Middle node"
                : t >= 0.284
                  ? "Local current"
                  : t >= 0.152
                    ? "First node"
                    : "From the toe",
  };
}

export function axonMoments(stop: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.096,
      name: "An incoming signal",
      what: "In a bundle of fibres, follow the one carrying this touch. Choose One fibre to look under its insulation.",
    },
    {
      start: 0.152,
      at: 0.212,
      name: "First exposed node",
      what: "Sodium channels open briefly. Inward sodium current makes the inside of this spot more positive.",
    },
    {
      start: 0.284,
      at: 0.355,
      name: "Between nodes",
      what: "Insulating layers limit current leaking out. Local current brings the next exposed patch of membrane closer to firing.",
    },
    {
      start: 0.446,
      at: 0.514,
      name: stop ? "Middle node silent" : "Signal renewed",
      what: stop
        ? "In this example the middle node cannot open its channels. The arriving change fades."
        : "New channels open at the next gap. This regenerates the signal here as the previous patch recovers.",
    },
    {
      start: 0.59,
      at: 0.684,
      name: stop ? "Nothing to carry" : "Current spreads",
      what: stop
        ? "Without a new pulse, too little change reaches the next node."
        : "The channels that just fired become unavailable briefly. Local current spreads toward the next gap.",
    },
    {
      start: 0.768,
      at: 0.81,
      name: stop ? "Last node silent" : "Another pulse",
      what: stop
        ? "Compare the same instant with the middle channels restored."
        : "The third node responds in turn. The sodium that entered at the first node stayed near that first node.",
    },
    {
      start: 0.925,
      at: 0.97,
      name: stop ? "Stopped in the calf" : "On up the leg",
      what: stop
        ? "Return to Nerves. The toe still senses pressure, but the route stops in the calf."
        : "Return to Nerves to follow this example from the calf to the opposite side of the brain.",
    },
  ];
}
