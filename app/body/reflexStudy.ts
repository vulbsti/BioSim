import type { Study, Site } from "./depth";
import { kneeStudy } from "./movement";
const nerves: Site[] = [
  {
    id: "spindle",
    name: "Spindle",
    color: "#51d9ef",
    note: "The tap briefly lengthens the quadriceps. A sensory ending wrapped around fibres in a muscle spindle detects the stretch.",
  },
  {
    id: "sensory",
    name: "Sensory",
    color: "#79d7f2",
    note: "The signal travels along a sensory axon in the femoral nerve. It reaches the spinal cord through a dorsal root.",
  },
  {
    id: "cord",
    name: "Spinal cord",
    color: "#d9c4a5",
    note: "The sensory axon connects directly to a motor neuron in the spinal grey matter. This reflex uses segments L2 to L4 and can begin before a conscious decision.",
  },
  {
    id: "motor",
    name: "Motor",
    color: "#ff9d61",
    note: "The motor neuron sends a signal through a ventral root, then out in the femoral nerve to the thigh.",
  },
  {
    id: "endplate",
    name: "End plate",
    color: "#ebc063",
    note: "A nerve terminal releases a chemical messenger at the muscle surface. The muscle becomes electrically active before the leg starts to move.",
  },
  {
    id: "fibre",
    name: "Muscle",
    color: "#dc7573",
    note: "Muscle fibres develop tension. The quadriceps pulls on the kneecap and the shin swings forward. Look at the leg just after 118 ms.",
  },
];
export function reflexStudy(inside: boolean, parent: string, target: string): Study {
  const sites: Site[] = inside
    ? nerves
    : [
        {
          id: "hammer",
          name: "Tap",
          color: "#90c9df",
          note: "A small tap on the ligament below the kneecap briefly stretches the quadriceps. The stretch sensor lies in the muscle.",
        },
        ...kneeStudy(false, false, "", "").sites.filter((s) => !["cuff"].includes(s.id)),
      ];
  const s = sites.find((s) => s.id === target);
  return {
    kind: inside ? "spinal" : "tap",
    parent: parent || "knee",
    target: s?.id ?? "",
    sites,
    title: s?.name ?? (inside ? "A short circuit through the spine" : "Why does the leg kick?"),
    back: "Back to extension",
    note:
      s?.note ??
      (inside
        ? "Follow the blue sensory signal to the spinal cord and the orange motor signal back. Watch the muscle respond. Switch the motor relay off and repeat."
        : "A brief tap stretches the front of the thigh. A signal makes a round trip to the spinal cord before the shin moves. Choose Nerve view for the return path."),
    metrics: ["muscleFlow"],
    scope: "Illustrative stretch reflex",
    reading: () => "",
  };
}
