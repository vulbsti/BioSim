import { unpackStudy } from "./studyAddress";
import { sourceCarrier } from "./fibreExchange";
import { heldFold } from "./brushStudy";
import { gutUptake, uptakeKinds } from "./absorptionStudy";
import type { Moment } from "./replaySteps";
import type { Study, Site } from "./depth";
import { display } from "./model";

const organelle: Site[] = [
  {
    id: "outer",
    name: "Outer wall",
    note: "The outer membrane separates the mitochondrion from the rest of the muscle cell. A second membrane lies just beneath it.",
  },
  {
    id: "fold",
    name: "Cristae",
    note: "These folds of the inner membrane pack the respiratory chain and ATP synthase into a small space. The fluid around the folds is the matrix.",
  },
  {
    id: "chain",
    name: "Pumps",
    color: "#bdb0ff",
    note: "Electrons from fuel pass along the respiratory chain. Three complexes use the released energy to pump protons into the space inside each fold.",
  },
  {
    id: "water",
    name: "O₂ → water",
    color: "#7edfff",
    note: "Oxygen accepts electrons at the last complex, called complex IV. One O₂ and four protons from the matrix form two water molecules with four electrons.",
  },
  {
    id: "ions",
    name: "H⁺",
    color: "#ffbb72",
    note: "The respiratory chain builds an electrical and chemical difference across the inner membrane. Amber protons flow back through ATP synthase.",
  },
  {
    id: "motor",
    name: "ATP synthase",
    color: "#84f6c1",
    note: "These motors sit along the edges of the folds. Protons returning to the matrix drive rotation. Open one motor and try removing its driving force.",
  },
  {
    id: "atp",
    name: "ATP",
    color: "#fce487",
    note: "The enzyme joins ADP and phosphate to make ATP. Transport proteins exchange ATP for ADP across the inner membrane so the cell can use the energy.",
  },
];
const machine: Site[] = [
  {
    id: "membrane",
    name: "Membrane",
    note: "The head faces the matrix above this membrane. The lower face borders the space inside a fold. The front of the membrane is cut away.",
  },
  {
    id: "inlet",
    name: "H⁺ path",
    color: "#ffb967",
    note: "One half-channel gives protons access to the ring from below. As the ring turns, a second half-channel releases protons into the matrix.",
  },
  {
    id: "rotor",
    name: "Rotor",
    color: "#63e7cf",
    note: "A ring of eight small proteins turns with the central shaft. Each subunit cycles through proton binding and release. Select Rotor to see the shaft inside the head.",
  },
  {
    id: "brace",
    name: "Stator",
    color: "#c4adff",
    note: "This side brace holds the head steady relative to the channels while the rotor turns.",
  },
  {
    id: "head",
    name: "Head",
    color: "#f29280",
    note: "Three catalytic sites take turns holding substrates, making ATP and releasing it. The head stays in place. One complete turn can release three ATP.",
  },
  {
    id: "atp",
    name: "ATP",
    color: "#ffe274",
    note: "Each site takes in ADP and inorganic phosphate. Gold groups mark ATP released to the matrix. The moving groups are enlarged symbols.",
  },
];
export function energyStudy(rotor: boolean, parent: string, target: string, flat = false): Study {
  const sites = rotor ? machine : organelle;
  const site = sites.find((s) => s.id === target);
  return {
    kind: rotor ? "synthase" : "mitochondrion",
    parent: parent || (rotor ? "mitochondrion~fibres~motor" : "fibres~~mitochondria"),
    target: site?.id ?? "",
    sites,
    title:
      site?.name ??
      (rotor ? (flat ? "What drives the rotor?" : "A molecular motor") : "Where oxygen ends up"),
    note:
      site?.note ??
      (rotor
        ? flat
          ? "The two sides are in balance. Without a driving force, this example stops making ATP. Restore the gradient and watch the ring turn."
          : "Protons enter below the membrane. The green shaft turns inside the stationary head. Look for gold ATP leaving the head, then try removing the gradient."
        : "Open the membranes. Blue oxygen ends up in water at the purple pumps. Amber protons return through the green motors, which release gold ATP."),
    opening: rotor ? undefined : "Open mitochondrion",
    noGradient: flat,
    back: rotor
      ? parent.startsWith("crista")
        ? "Back to fold"
        : "Back to mitochondrion"
      : parent.startsWith("reserve~")
        ? "Back to muscle fibre"
        : "Back to fibres",
    scope: "All skeletal muscles",
    metrics: ["muscleUse", "delivery", "extraction"],
    reading: (f) =>
      flat
        ? "Only this motor is isolated. No reverse activity is shown. The whole-body experiment is unchanged."
        : "Muscle uses " +
          display(f, "muscleUse") +
          " mL of oxygen per minute. Motion is slowed and scaled to illustrate demand. ATP production is not measured.",
  };
}
export function foldStudy(parent: string, target: string): Study {
  const sites = organelle
    .filter((s) => s.id !== "outer")
    .map((s) =>
      s.id === "chain"
        ? {
            ...s,
            name: "Complex IV",
            note: "This last respiratory complex transfers electrons to oxygen and pumps protons into the fold. The motor at right taps the combined gradient built by the chain.",
          }
        : s.id === "fold"
          ? {
              ...s,
              name: "Membrane",
              note: "The fluid inside a fold lies below this cut membrane. Above it is the matrix, where ATP is released.",
            }
          : s,
    );
  const site = sites.find((s) => s.id === target);
  return {
    ...energyStudy(false, parent, target),
    kind: "crista",
    parent: parent || "mitochondrion~fibres~fold",
    sites,
    target: site?.id ?? "",
    opening: undefined,
    back: "Back to mitochondrion",
    title: site?.name ?? "Across one fold",
    note:
      site?.note ??
      "At left, oxygen pairs split as two water molecules form. The purple pump sends protons down. At right, returning protons drive the motor that makes ATP.",
    reading: () =>
      "This section shows two proteins in a shared membrane. They tap the same proton pool. Their separation, paths and speeds are illustrative.",
  };
}

// One deliberately slow turn. The two proteins share a proton pool.
// The close view follows the same motor through all three sites.
const acrossFold: Moment[] = [
  {
    start: 0,
    at: 0.073,
    name: "Oxygen arrives",
    what: "On the left, the purple protein passes electrons to oxygen. Breaking down fuel supplies electrons to the chain.",
  },
  {
    start: 0.19,
    at: 0.245,
    name: "Water forms",
    what: "Watch the blue oxygen pair separate. Each blue atom leaves with two white hydrogens as water.",
  },
  {
    start: 0.36,
    at: 0.431,
    name: "Protons collect",
    what: "The chain pumps protons across the membrane. The amber protons below the fold share a common pool.",
  },
  {
    start: 0.59,
    at: 0.652,
    name: "The motor turns",
    what: "On the right, protons returning across the membrane drive the green rotor. The two proteins work at the same time.",
  },
  {
    start: 0.765,
    at: 0.844,
    name: "ATP leaves",
    what: "Gold ATP leaves the head. Open the motor to follow a turn up close or remove the force driving it.",
  },
];
const oneTurn: Moment[] = [
  {
    start: 0,
    at: 0.046,
    name: "Protons enter",
    what: "Amber protons enter the ring below the green shaft and leave on the other side of the membrane.",
  },
  {
    start: 0.145,
    at: 0.221,
    name: "The shaft turns",
    what: "The green shaft moves with the ring. Select Stator to see the side brace that keeps the head still.",
  },
  {
    start: 0.33,
    at: 0.397,
    name: "Substrates bind",
    what: "At one of three sites, a phosphate joins ADP. The turning shaft changes the shape of the sites in sequence.",
  },
  {
    start: 0.545,
    at: 0.612,
    name: "ATP forms",
    what: "Watch the groups at the head turn gold. Different sites are binding, joining and releasing at the same time.",
  },
  {
    start: 0.748,
    at: 0.83,
    name: "ATP leaves",
    what: "Gold ATP leaves the head for the fluid inside the mitochondrion. The three sites each release once per complete turn.",
  },
];
const stopped: Moment[] = [
  {
    start: 0,
    at: 0,
    name: "No driving force",
    what: "The rotor is still. No new ATP leaves the head. Restore the gradient to continue from the same angle.",
  },
];
// On a trip from muscle to a single fold and down to its motor, use
// one clock. A visitor can also begin the observation by tapping a fold.
const atOrganelle: Moment[] = [
  { ...acrossFold[0], what: "One blue oxygen pair from blood meets the purple pump." },
  { ...acrossFold[1], what: "Each blue atom leaves with two white hydrogens as water." },
  { ...acrossFold[2], what: "Amber protons collect inside the fold as the chain pumps." },
  { ...acrossFold[3], what: "Protons return through the green motors along the ridge." },
  { ...acrossFold[4], what: "The motor releases gold ATP into the surrounding matrix." },
];
export function cristaNumber(target: string) {
  return /^crista-([1-9]|1[01])$/.test(target) ? Number(target.slice(7)) : 0;
}
export function musclePower(d: Study, target: string): Study {
  const organelle = d.kind === "mitochondrion";
  const parent = unpackStudy(d.parent);
  const origin = parent.name === "crista" ? unpackStudy(parent.parent) : parent;
  const fold = cristaNumber(organelle ? target : origin.target);
  if (!fold && !sourceCarrier(d.parent)) return d;
  const picked = organelle && fold;
  const n = fold || ((organelle ? target : origin.target) === "water" ? 6 : 0);
  const steps = organelle ? atOrganelle : powerSteps(d);
  return {
    ...d,
    ...(picked ? { target, targetGroup: "fold" } : {}),
    musclePower: n,
    title: organelle && n ? "Inner fold " + n : d.title,
    note:
      organelle && n
        ? "Blue oxygen meets a purple pump here. Watch two water molecules form, then look for gold ATP leaving a green motor. Tap another fold to compare."
        : d.note,
    replay: {
      name: "Oxygen and ATP",
      start: 0.073,
      span: 13,
      label: (t) => steps.findLast((s) => s.start <= t)!.name,
    },
    reading: (f) =>
      d.noGradient
        ? d.reading(f, "muscleUse")
        : "Muscle uses " +
          display(f, "muscleUse") +
          " mL of oxygen each minute. This slow example links two processes through a shared pool of protons. It does not predict ATP yield.",
  };
}

export function powerSteps(d: Study) {
  if (d.kind === "mitochondrion") return atOrganelle;
  return d.kind === "crista" ? acrossFold : d.noGradient ? stopped : oneTurn;
}
// The large-intestine example runs hours after the meal, while a
// motor opened from a villus uses the current absorption frame.
export function onVillusClock(view: string) {
  const { name, parent } = unpackStudy(view);
  return (
    (name === "crista" || name === "synthase") &&
    !!heldFold(name === "crista" ? parent : unpackStudy(parent).parent)
  );
}

export function cellPower(rotor: boolean, parent: string, target: string, flat: boolean): Study | null {
  const source = rotor ? unpackStudy(parent).parent : parent;
  const origin = unpackStudy(source);
  const cell = heldFold(source);
  if (
    (rotor && !parent.startsWith("crista~")) ||
    (!cell && (origin.name !== "flora" || origin.sample !== "product" || origin.target !== "mitochondria"))
  )
    return null;
  const t = Number(source.split("~")[4]);
  const d = rotor ? energyStudy(true, parent, target, flat) : foldStudy(parent, target);
  const steps = powerSteps(d);
  return {
    ...d,
    cellFuel: cell
      ? { source: cell.view, at: cell.phase, cell }
      : { source, at: t >= 0.812 && t <= 1 ? t : 0.976 },
    replay: {
      name: "One turn of ATP synthase",
      start: 0.073,
      span: 13,
      label: (q) => steps.findLast((s) => s.start <= q)!.name,
    },
    scope: cell ? "Small intestine · inside one mitochondrion" : "Colon · inside one mitochondrion",
    back: rotor ? "Back to fold" : cell ? "Back to cell" : "Lining cell",
    metrics: cell ? [uptakeKinds[cell.transfer].metric] : ["gut"],
    reading: (f) =>
      cell
        ? gutUptake(f, cell.transfer) +
          " across the whole intestine. " +
          (flat
            ? "Only this motor has stopped. The absorption model stays the same."
            : "The crossing is paused. The motor illustrates one turn, independent of uptake.")
        : flat
          ? "Only this motor is isolated. Reverse activity is omitted. The meal stays at the same hour."
          : "One turn is shown slowly. The sample tracks fibre breakdown. It does not measure oxygen use or ATP production in this cell.",
  };
}
