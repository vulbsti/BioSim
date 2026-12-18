import type { Study, Site } from "./depth";
import type { Turn } from "../simulation/headTurn";
import type { Moment } from "./replaySteps";
import { canalStudy } from "./canalStudy";

const sites: Site[] = [
  {
    id: "cupula",
    name: "Cupula",
    color: "#ffc976",
    note: "This translucent gel sits over a ridge of cells. As the fluid pushes it to one side, it carries the tips of their bundles with it.",
  },
  {
    id: "bundle",
    name: "Bundle",
    color: "#ffbb6f",
    note: "These shafts are called stereocilia. Watch them tilt together about narrow bases. Thin links run from the tips of shorter shafts to the sides of taller ones.",
  },
  {
    id: "tall",
    name: "Tall hair",
    color: "#4bdbc7",
    note: "The single long kinocilium marks the direction that increases the signal. In both close-ups it points toward the utricle on your right.",
  },
  {
    id: "gate",
    name: "Gates",
    color: "#89ffe6",
    note: "Tilting toward the tall hair pulls on the links and opens more channels near their lower ends. Potassium from the surrounding fluid enters the sensory cell.",
  },
  {
    id: "cell",
    name: "Hair cell",
    color: "#dd8a66",
    note: "A type II hair cell changes its voltage as channels open or close. Its base can then admit more or less calcium, controlling the release of a chemical message.",
  },
  {
    id: "ribbon",
    name: "Release",
    color: "#ffce96",
    note: "A ribbon holds small packets near the base of the cell. Calcium entry helps them fuse and release glutamate into the short gap above the nerve ending.",
  },
  {
    id: "nerve",
    name: "Nerve",
    color: "#67dbc3",
    note: "This sensory fibre carries impulses to the brainstem. Each trace spans one turn. The closer the peaks, the more often that side sends a signal.",
  },
  {
    id: "ridge",
    name: "Ridge",
    note: "Sensory cells sit among supporting cells on a ridge called the crista. The tall hair on every cell points to the same side within this ridge.",
  },
];
export function sensorStudy(parent: string, target: string, turn: Turn, left: boolean): Study {
  const selected = sites.find((s) => s.id === target);
  const { replay } = canalStudy("", "", turn, left);
  return {
    kind: "ampulla",
    sites,
    parent,
    turn,
    earLeft: left,
    target: selected?.id ?? "",
    replay,
    title: selected?.name ?? "From movement to a nerve signal",
    note:
      selected?.note ??
      "The gold gel tilts the bundles. Watch how often the nerve below sends a signal. Tap either trace to see the partner ear at the same instant.",
    scope: (left ? "Left" : "Right") + " sensory ridge",
    back: "Back to canals",
    metrics: ["brainFlow"],
    reading: () =>
      "Both specimens face the same way, with the utricle to the right. The traces show relative activity across one turn. Pulse spacing, tilt and molecular detail are illustrative.",
  };
}
export function sensorSteps(turn: Turn, left: boolean): Moment[] {
  const up = turn.left === left;
  return [
    {
      start: 0,
      at: 0.05,
      name: "A resting signal",
      what: "Some channels are open at rest. The two nerves keep sending impulses even before the head starts moving.",
    },
    {
      start: 0.1,
      at: 0.2,
      name: up ? "Toward the tall hair" : "Away from the tall hair",
      what: up
        ? "The cupula tilts the bundle toward the blue hair. Thin links tighten and more gates open."
        : "The cupula tilts the bundle away from the blue hair. The links slacken and more gates close.",
    },
    {
      start: 0.24,
      at: 0.28,
      name: up ? "More release" : "Less release",
      what: up
        ? "More current enters the cell. Calcium channels near its base open and more transmitter reaches the nerve ending."
        : "Less current enters the cell. Less calcium enters at the base and less transmitter reaches the nerve ending.",
    },
    {
      start: 0.31,
      at: 0.35,
      name: "Compare signals",
      what: "The traces show the whole turn. Tap the other trace to switch ears. Compare the spacing of the peaks at the orange line.",
    },
    {
      start: 0.46,
      at: 0.51,
      name: "Back toward rest",
      what: "The head slows. The bundle straightens and the nerve signals on the two sides become more alike.",
    },
    {
      start: 0.6,
      at: 0.72,
      name: "Head held still",
      what: "The head has stopped in a new position. The bundles are upright and the two ears again signal at the same rate.",
    },
  ];
}
