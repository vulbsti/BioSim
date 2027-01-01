import type { Site, Study } from "./depth";
import type { Frame } from "./model";
import type { Moment } from "./replaySteps";
import { mg } from "./hepaticFuel";

export type LiverPass = { kind: "glucose" | "amino"; direction: -1 | 0 | 1 };

// Only these two channels can return to the whole-body blood replay.
export function bloodMapCargo(parent: string): LiverPass["kind"] | undefined {
  if (parent === "blood-trip~glucose") return "glucose";
  if (parent === "blood-trip~amino") return "amino";
}

export function cargoAt(kind: LiverPass["kind"], f: Frame): LiverPass {
  const net = f.liverFuel?.exchange ?? 0;
  if (kind === "amino") return { kind, direction: f.proteinHepatic >= 0.05 ? 1 : 0 };
  return { kind, direction: net > 1e-7 ? 1 : net < -1e-7 ? -1 : 0 };
}

export function exchangeCaption(f: Frame, inside = false, lining = false) {
  const d = cargoAt("glucose", f).direction;
  if (!d)
    return f.liverFuel
      ? "No net glucose transfer in this interval. The red cell stays in the channel."
      : "Move the meal clock forward to compare uptake and release.";
  if (inside)
    return (
      (d === 1
        ? "Amber gathers at openings as glucose leaves the blood. "
        : "Violet spreads from openings as glucose enters the blood. ") +
      (lining
        ? "Choose Through a pore to follow one glucose molecule."
        : "Select the lining to look through a pore.")
    );
  const net = f.liverFuel!.net;
  return (
    (d === 1
      ? "The amber wave goes from blood into liver cells. "
      : "The violet wave carries glucose back to blood. ") +
    (Math.abs(net) < 1e-7
      ? "Glycogen stores hold steady."
      : net > 0
        ? "The liver builds more glycogen than it breaks down."
        : d === 1
          ? "The liver is still breaking down more glycogen than it builds."
          : "The liver draws on its glycogen stores.")
  );
}

// The replay holds one red cell at the same place while the meal
// clock changes. Compare with the clearest example of the opposite
// direction in this particular run, when that direction occurs.
export function exchangeExample(frames: Frame[], current: Frame) {
  const sign = cargoAt("glucose", current).direction;
  let best = -1,
    amount = 1e-7;
  frames.forEach((f, i) => {
    const net = f.liverFuel?.exchange ?? 0;
    const strength = sign === 0 ? Math.abs(net) : -sign * net;
    if (strength > amount) {
      amount = strength;
      best = i;
    }
  });
  return best;
}

// A local demonstration. The direction of the glucose example follows
// the signed exchange over the last interval. Amino acids are followed
// only as far as the tissue fluid, where the tracer reports an amount.
export function passageSteps({ kind, direction }: LiverPass): Moment[] {
  const amino = kind === "amino";
  const way: Moment[] = [
    {
      start: 0,
      at: 0.11,
      name: "In blood",
      what: amino
        ? "Find the peach ring. It belongs to phenylalanine, one example among the dissolved amino acids from this meal."
        : "The ring represents a glucose molecule in the fluid around the red cells.",
    },
    {
      start: 0.24,
      at: 0.31,
      name: "At the lining",
      what: "The wall of this small vessel has groups of tiny openings.",
    },
    {
      start: 0.39,
      at: 0.49,
      name: "Through a pore",
      what: "Small solutes can pass through. Red cells stay in the blood.",
    },
    {
      start: 0.58,
      at: 0.673,
      name: "In tissue fluid",
      what: "The space of Disse holds fluid between the vessel and the liver cells. Small projections reach into this space.",
    },
  ];
  if (amino)
    way.push({
      start: 0.79,
      at: 0.958,
      name: "Beside a cell",
      what: "This example stops in fluid beside a liver cell. Other amino acids remain in the blood leaving the liver.",
    });
  else
    way.push(
      {
        start: 0.76,
        at: 0.837,
        name: "Through GLUT2",
        what: "GLUT2 can carry glucose either way. The cut shows an illustrated path through a predicted shape.",
      },
      {
        start: 0.91,
        at: 0.98,
        name: "Inside a cell",
        what: "Glucose is now inside the liver cell. It can be used or stored.",
      },
    );
  if (direction >= 0) return way;
  return way
    .map((s, i) => ({ ...s, start: 1 - (way[i + 1]?.start ?? 1), at: 1 - s.at }))
    .reverse()
    .map((s, i) => ({
      ...s,
      what:
        i === 0
          ? "Over this interval liver tissue sends more glucose to blood than it receives. Follow the violet ring."
          : i === 5
            ? "Glucose released by the liver joins the blood that returns to the heart."
            : s.what,
    }));
}

export function crossingStudy(parent: string, target: string, state: LiverPass): Study {
  const { kind, direction } = state;
  const amino = kind === "amino",
    out = direction < 0;
  const entering = amino ? "proteinPortal" : "taggedPortal",
    leaving = amino ? "proteinHepatic" : "liverTracer",
    tissue = amino ? "proteinLiver" : "mealLiver";
  const label = amino ? "Amino acid" : "Glucose";
  const color = amino ? "#ff9474" : out ? "#d5a6ff" : "#ffe25d";
  const sites: Site[] = [
    {
      id: "red",
      name: "Red cells",
      color: "#e85559",
      note: "The red cells are too large to fit through these pores. They continue along the blood channel.",
    },
    {
      id: "pool",
      name: "In plasma",
      color: amino ? "#fe906b" : "#e0ae50",
      trace: leaving,
      note:
        "The smaller symbols mark " +
        (amino ? "amino acids" : "glucose") +
        " from this meal. Their number responds to concentration in the liver blood pool.",
    },
    {
      id: "cargo",
      name: label,
      color,
      trace: leaving,
      note: amino
        ? "The peach ring is part of phenylalanine. This enlarged example ends in the fluid outside the vessel."
        : out
          ? "The violet ring represents glucose leaving liver tissue. The net exchange includes glucose from all sources."
          : "Follow one gold ring through the lining to a carrier in a liver cell. The example follows net glucose exchange from all sources.",
    },
    {
      id: "lining",
      name: "Lining",
      color: "#dd927d",
      trace: entering,
      note: "Small openings in the lining let dissolved nutrients reach the space around liver cells.",
    },
    {
      id: "brush",
      name: "Microvilli",
      color: "#e6a85a",
      note: "These fingers of the liver cell increase the area exposed to tissue fluid.",
    },
    ...(amino
      ? []
      : [
          {
            id: "carrier",
            name: "GLUT2",
            color: "#62cfea",
            note: "This transporter lets glucose move across the cell membrane in either direction. The static surface comes from a predicted human structure. A cut reveals the ring.",
          },
        ]),
    {
      id: "cell",
      name: "Liver cell",
      trace: tissue,
      color: "#ca6741",
      note: amino
        ? "The amount in the surrounding fluid covers all liver tissue. It does not tell us which cells use these amino acids."
        : "A liver cell can use glucose, hold it as glycogen or release glucose. The net change in glycogen and net exchange with blood can differ.",
    },
  ];
  const steps = passageSteps(state);
  const site = sites.find((s) => s.id === target);
  const waiting = amino
    ? "No amino acids from this meal in liver blood yet. Advance the meal clock."
    : "Move the meal clock forward to see which way glucose moves over a measured interval.";
  return {
    kind: "sinusoid-wall",
    parent,
    back: bloodMapCargo(parent)
      ? "Back to blood map"
      : parent.split("~")[0] === "lobule"
        ? "Back to storage"
        : "Back to lobule",
    opening: "Open blood channel",
    sites,
    liverPass: state,
    title:
      site?.name ??
      (!direction
        ? "Waiting for transfer"
        : amino
          ? "From blood to tissue fluid"
          : out
            ? "Glucose leaves the liver"
            : "Glucose enters a liver cell"),
    target: site?.id ?? "",
    note: !direction
      ? waiting
      : (site?.note ??
        (amino
          ? "Follow the peach ring through a pore into the gap beside a liver cell. The readings cover all amino acids from this meal."
          : out
            ? "A violet ring travels out through GLUT2, across the gap and back into blood."
            : "A gold ring crosses a pore and the fluid gap. It enters a liver cell through the blue transporter.")),
    scope: "Whole liver · " + (amino ? "meal amino acids" : "net glucose exchange"),
    metrics: [leaving, entering, tissue],
    reading: (f) =>
      !direction
        ? waiting
        : (amino
            ? f.proteinLiver.toFixed(1) + " mg of amino acids from this meal are in the tissue fluid."
            : f.liverFuel
              ? "Net " +
                mg(Math.abs(f.liverFuel.exchange)) +
                " of glucose " +
                (out ? "left liver tissue" : "entered liver tissue") +
                " in " +
                Math.round(f.liverFuel.seconds) +
                " s, across all sources."
              : "") + " The section is enlarged. The route and timing illustrate a single crossing.",
    replay: direction
      ? {
          name: "Scrub nutrient crossing",
          span: 11,
          start: 0.49,
          label: (t) => steps.reduce((name, m) => (t >= m.start ? m.name : name), steps[0].name),
        }
      : undefined,
  };
}
