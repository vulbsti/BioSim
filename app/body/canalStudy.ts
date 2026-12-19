import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { turnAt, type Turn } from "../simulation/headTurn";

const sites: Site[] = [
  {
    id: "lateral",
    name: "Horizontal",
    color: "#4edcd1",
    note: "The bright duct holds endolymph. During a short turn that fluid lags slightly behind the wall. Watch it press on the gold partition at the wide end.",
  },
  {
    id: "anterior",
    name: "Anterior",
    color: "#dfa280",
    note: "This upright loop has a partner in the other ear, the posterior canal. Together they sense a different plane of rotation. This replay isolates the horizontal pair.",
  },
  {
    id: "posterior",
    name: "Posterior",
    color: "#dfa280",
    note: "Follow this loop to the top of its arch. It joins the anterior canal before the two return to the vestibule.",
  },
  {
    id: "common",
    name: "Shared limb",
    color: "#dfa280",
    note: "The anterior and posterior loops share this return path, called the common crus. The horizontal canal returns separately.",
  },
  {
    id: "cupula",
    name: "Cupula",
    color: "#ffdb74",
    note: "A flexible partition seals the widened end of the duct. As the gold sheet bows, it bends bundles on sensory cells along the red ridge. The fluid cannot pass through.",
  },
  {
    id: "vestibule",
    name: "Vestibule",
    note: "This space in bone holds two delicate sacs. The loops enter the larger one. Choose At the sacs to see the crystal beds on their inner surfaces.",
  },
  {
    id: "utricle",
    name: "Utricle",
    color: "#61ddca",
    note: "Five openings link the three loops to this larger sac. Its pale sensory patch sits mostly on the floor. Choose Gravity to compare a tilt with a sideways ride.",
  },
  {
    id: "saccule",
    name: "Saccule",
    color: "#ffa47a",
    note: "This smaller sac sits nearer the cochlea. Look for a patch of crystals on its upright inner wall. Choose Gravity to feel an elevator start and brake.",
  },
  {
    id: "cochlea",
    name: "Cochlea",
    note: "The coil beside the canals is for hearing. Choose Hearing at the brain to explore sound vibrations with the same ear specimen.",
  },
];
export function canalStudy(parent: string, target: string, turn: Turn, earLeft: boolean): Study {
  const site = sites.find((x) => x.id === target);
  const side = earLeft ? "Left" : "Right";
  return {
    kind: "canals",
    turn,
    earLeft,
    parent,
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "How can an ear feel a turn?",
    note:
      site?.note ??
      "Three loops sense turns in different planes. Open the walls and watch the turquoise fluid push against the gold cupula. Swap ears at the same instant.",
    back: "Back to head",
    opening: "Open canal walls",
    scope: side + " ear · local replay",
    metrics: ["brainFlow"],
    reading: () =>
      "Both ears use one OpenEar cast of the spaces in bone. The ducts, sacs and sensory patches are illustrations. Gravity opens a separate replay of a patch.",
    replay: {
      name: "Head turn",
      span: 7.8,
      start: 0.36,
      label: (t) => {
        const v = turnAt(t, turn).stimulus * (earLeft ? 1 : -1);
        return side + " · " + (Math.abs(v) < 0.01 ? "resting signal" : v > 0 ? "more signal" : "less signal");
      },
    },
  };
}
export function canalSteps(turn: Turn, earLeft: boolean): Moment[] {
  const up = earLeft === turn.left;
  return [
    {
      start: 0,
      at: 0.05,
      name: "Before the turn",
      what: "The cupula stands across the duct. Nerve fibres from both ears are already active.",
    },
    {
      start: 0.1,
      at: 0.21,
      name: "Fluid lags behind",
      what: "The wall moves with the skull. In this view you travel with it, so you see the fluid shift relative to the wall.",
    },
    {
      start: 0.24,
      at: 0.35,
      name: up ? "Bend toward the utricle" : "Bend away from the utricle",
      what: up
        ? "The gold partition bows toward the vestibule. Nerve activity rises on this side. Try the other ear here."
        : "The gold partition bows farther into the loop. Nerve activity falls on this side. Try the other ear here.",
    },
    {
      start: 0.46,
      at: 0.51,
      name: "Turn slows",
      what: "The fluid begins to catch up. The cupula springs back toward its resting shape.",
    },
    {
      start: 0.6,
      at: 0.72,
      name: "Head still again",
      what: "The head stays turned. The canal signals return to rest. Return to the head to see where the eyes are pointing.",
    },
  ];
}
