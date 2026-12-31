import { branchKey } from "./circuitNetwork";
import type { Study, Site } from "./depth";
import type { Frame } from "./model";
import { bloodLoad } from "./micro";
import { cellId, passagePhase, progressOfCell } from "./oxygenCarrier";
import { unpackStudy } from "./studyAddress";
import type { Moment } from "./replaySteps";

// One display clock for the location, cell, exchange and text. These are
// proportions of an illustrative trip, not transit or beat durations.
export const course = [
  {
    start: 0,
    at: 0.061,
    id: "lung",
    name: "Load in the lung",
    what: "Blue pairs cross the thin wall from the air sac above. The red cell takes up oxygen and stays in blood.",
  },
  {
    start: 0.155,
    at: 0.235,
    id: "left",
    name: "Left heart",
    what: "Pulmonary veins fill the left atrium. Blood passes the mitral valve and leaves the ventricle through the aortic valve.",
  },
  {
    start: 0.295,
    at: 0.39,
    id: "artery",
    name: "Down the aorta",
    what: "The aorta divides in the pelvis. This path follows blood into the left thigh.",
  },
  {
    start: 0.46,
    at: 0.553,
    id: "muscle",
    name: "Working thigh",
    what: "Watch blue pairs leave the blood across the lower wall. The striped muscle below uses oxygen. The red cell stays in the vessel.",
  },
  {
    start: 0.626,
    at: 0.718,
    id: "vein",
    name: "Return through veins",
    what: "Blood from the thigh joins other veins and enters the right atrium from below.",
  },
  {
    start: 0.79,
    at: 0.867,
    id: "right",
    name: "Right heart",
    what: "The lens now samples blood returning from all organs. See it cross the tricuspid valve and leave through the pulmonary valve.",
  },
  {
    start: 0.93,
    at: 0.978,
    id: "pulmonary",
    name: "Back to the lung",
    what: "The pulmonary artery brings oxygen-poorer blood to the lung for another pass.",
  },
] satisfies (Moment & { id: string })[];
export function circuitAt(t: number) {
  const time = Math.max(0, Math.min(1, t));
  let index = 0;
  while (index < course.length - 1 && time >= course[index + 1].start) index++;
  const stage = course[index];
  const part = (time - stage.start) / ((course[index + 1]?.start ?? 1) - stage.start);
  return { index, id: stage.id, stage, part };
}
// The enlarged trip follows a path through successive blood samples.
// At the right heart the sample switches to the mixed venous pool,
// exactly as it does in the air-sac and pulmonary trunk views.
const capillaryEnd = 0.82;
export function lungProgress(part: number) {
  return Math.min(1, Math.max(0, part / capillaryEnd));
}

// The enlarged sac numbers its own cells. Carry the moving sample's
// progress into the lung leg of the circuit, independent of which cell
// is shown. Both views read oxygen from the same bloodLoad curve.
export function tripAtCell(cell: number, phase: number) {
  return course[1].start * capillaryEnd * progressOfCell(cell, phase);
}

// Preserve the original breath separately from the circuit clock, which
// keeps changing as the visitor goes on to the heart or the muscle.
export function holdSac(
  view: string,
  phase: number,
  cut: number,
  wall: boolean,
  gas: boolean,
  pair: boolean,
  inside?: Study["cellWindow"],
) {
  const lens = wall ? "wall" : pair ? "pair" : "sac";
  return (
    view +
    "~ride-" +
    Math.round(1e7 * phase) +
    "-" +
    Math.round(cut) +
    "-" +
    lens +
    (gas ? "-gas" : "") +
    (inside?.cut ? "-inside-" + Math.round(inside.cut) + "-" + inside.protein : "")
  );
}
export function heldSac(origin: string) {
  if (!origin.startsWith("air-sac~")) return;
  const hit = /^(.+)~ride-(\d{1,8})-(\d{1,3})-(wall|pair|sac)(-gas)?(?:-inside-(\d{1,3})-(\d{1,2}))?$/.exec(
    origin,
  );
  if (!hit) return;
  const view = hit[1],
    cell = cellId(unpackStudy(view).target),
    phase = +hit[2] / 1e7,
    cut = +hit[3];
  if (!cell || phase > 1 || cut > 100) return;
  const inside = hit[6] && +hit[6] <= 100 && +hit[7] <= 14 ? { cut: +hit[6], protein: +hit[7] } : undefined;
  return {
    view,
    cell,
    phase,
    cut,
    wall: hit[4] === "wall",
    pair: hit[4] === "pair",
    gas: !!hit[5],
    ...(inside ? { inside } : {}),
  };
}
// A stop inside another organ can still be saved and reopened. Resolve
// the local airway settings against the branch that started the trip.
export function circuitSource(view: string) {
  if (!view.includes("~") || !view.includes("air-sac") || !view.includes("ride-")) return;
  while (view) {
    const { name, parent } = unpackStudy(view);
    if ((name === "oxygen-loop" || name === "capacity") && parent.startsWith("air-sac~"))
      return heldSac(parent);
    view = parent;
  }
}
export function runSample(f: Frame, t: number) {
  const at = circuitAt(t);
  const lung = at.id === "lung";
  const mixed = at.id === "right" || at.id === "pulmonary" || lung;
  const before = at.id === "left" || at.id === "artery";
  const low = mixed ? f.venousContent : f.muscleOutlet;
  const u = lung ? passagePhase(1, lungProgress(at.part)) : at.id === "muscle" ? at.part : before ? 0 : 1;
  const content = lung || at.id === "muscle" ? bloodLoad(f, !lung, u).content : before ? f.content : low;
  const filled = f.content === low ? 1 : Math.max(0, Math.min(1, (content - low) / (f.content - low)));
  return { ...at, mixed, low, filled, content, tint: Math.min(1, Math.max(0, content / f.capacity)) };
}

export const circuitSites: Site[] = [
  {
    id: "lung",
    name: "Lung",
    color: "#e0958a",
    note: "At tiny vessels beside an air sac, oxygen enters blood. The pulmonary veins take that blood toward the left atrium. The upper part of the left lung is shown here.",
  },
  {
    id: "left",
    name: "Left heart",
    color: "#ff8063",
    note: "The left atrium receives blood from the lungs. The mitral valve opens into the ventricle. Its next squeeze pushes blood through the aortic valve.",
  },
  {
    id: "artery",
    name: "To thigh",
    color: "#ff9b6a",
    note: "The aorta arches over the heart and descends behind it. Follow the left iliac artery into the femoral artery of the thigh.",
  },
  {
    id: "muscle",
    name: "Muscle",
    color: "#eba860",
    note: "Working muscle extracts oxygen across capillary walls. Compare how much a litre of blood carries on arrival and departure. The small exchange bed is enlarged in the round view.",
  },
  {
    id: "vein",
    name: "Veins",
    color: "#6fc6fa",
    note: "Blood from the thigh joins the iliac veins and returns through the inferior vena cava. Other tissues also return blood here. At the right atrium the lens switches from the thigh sample to the mixed return.",
  },
  {
    id: "right",
    name: "Right heart",
    color: "#779de8",
    note: "Blood enters the right atrium and crosses the tricuspid valve. The right ventricle ejects it through the pulmonary valve.",
  },
  {
    id: "pulmonary",
    name: "To lung",
    color: "#93caef",
    note: "An artery takes blood away from the heart. Here that blood still needs oxygen. Follow it to the lung to complete the loop.",
  },
];
const bloodParts: Site[] = [
  {
    id: "cell",
    name: "Red cell",
    color: "#ff897b",
    note: "This red cell turns and bends as the passage narrows. Watch the rim fold around the thinner middle. The disc opens out again in a wider vessel.",
  },
  {
    id: "oxygen",
    name: "Oxygen",
    color: "#70daff",
    note: "Blue pairs stand for oxygen carried in a litre of blood. Watch them arrive at the lung and leave at the muscle. The binding sites are inside the cell. The large symbols on its surface keep the transfer visible.",
  },
  {
    id: "wall",
    name: "Vessel wall",
    color: "#ffb995",
    note: "At the lung, look above the cell for the thin barrier beside an air space. At the thigh, the striped tissue below is muscle. Oxygen crosses the wall while the red cell stays in blood.",
  },
  {
    id: "stream",
    name: "Other cells",
    color: "#ea8170",
    note: "Nearby red cells turn into line through the narrow reaches. Where the passage opens, blood can move many cells abreast. The number shown is illustrative.",
  },
];

const carbonParts: Site[] = bloodParts.map((s) => {
  if (s.id === "oxygen")
    return {
      id: "carbon",
      name: "Carbon",
      color: "#ffb035",
      note: "The amber centre is carbon. Watch CO₂ enter the red cell from muscle. It leaves as bicarbonate in the liquid between cells. In the lung, follow the reverse change and see CO₂ enter the air.",
    };
  if (s.id === "wall")
    return {
      ...s,
      note: "At the thigh, carbon dioxide arrives from the striped muscle below. At the lung, it crosses into the air space above. The red cell stays in blood.",
    };
  return s;
});

export function rideStudy(parent: string, target: string, carbon?: Study): Study {
  const sites = carbon ? carbonParts : bloodParts;
  const part = sites.find((s) => s.id === target);
  const origin = parent.startsWith("oxygen-loop~") ? parent : "oxygen-loop~oxygen-map";
  return {
    ...(carbon ?? circuitStudy("oxygen-map", "")),
    parent: origin,
    kind: "blood-ride",
    sites,
    title: part?.name ?? (carbon ? "From muscle to breath" : "With a red cell"),
    note:
      part?.note ??
      (carbon
        ? "Follow the amber carbon up from muscle into blood. Watch its shape change as it enters and leaves the red cell. Open Inside red cell to see the proteins at work."
        : "Watch the disc fold against the narrow passage. Follow the oxygen pairs across the upper wall in the lung and the lower wall at the thigh. Tap the cell or the wall to inspect it."),
    target: part?.id ?? "",
    back: "Back to trip",
    reading:
      carbon?.reading ??
      (() =>
        "The enlarged cell shows oxygen per litre at this step. At the right heart the sample includes the return from other organs. Shape and timing are illustrative."),
  };
}
export function circuitStudy(parent: string, target: string): Study {
  const site = circuitSites.find((s) => s.id === target);
  const origin = heldSac(parent);
  const from =
    origin || parent.startsWith("delivery") ? parent : parent === "exercise" ? "exercise" : "oxygen-map";
  return {
    kind: "oxygen-loop",
    parent: from,
    target: site?.id ?? (branchKey(target) ? target : ""),
    sites: circuitSites,
    metrics: ["delivery", "content", "muscleUse"],
    title: site?.name ?? "Lung to thigh and back",
    scope: "Exercise · lung to thigh and back",
    back: origin
      ? "Back to air sac"
      : from === "exercise"
        ? "Back to exercise"
        : from === "oxygen-map"
          ? "Back to oxygen"
          : "Back to route",
    note:
      site?.note ??
      "Watch the blue oxygen pairs load in the lung and leave at the thigh. Tap a part to isolate it. Choose Ride cell to travel with the blood, or tap the circle to enter this organ.",
    reading: () =>
      "The circle shows oxygen per litre. At the right heart the sample includes blood from other organs. Timing and small vessels are illustrated.",
    replay: {
      name: "One oxygen circuit",
      start: 0.061,
      span: 24,
      label: (t) => {
        const { id, part, stage } = circuitAt(t);
        if (id === "left")
          return part < 0.15
            ? "Pulmonary veins"
            : part < 0.29
              ? "Left atrium"
              : part < 0.85
                ? "Left ventricle"
                : "Aortic valve";
        if (id === "right")
          return part < 0.29 ? "Right atrium" : part < 0.85 ? "Right ventricle" : "Pulmonary valve";
        if (id === "lung") return part < 0.82 ? "Gas exchange" : "Pulmonary vein";
        // The transition points follow arc length through the four atlas paths.
        if (id === "artery") return part < 0.643 ? "Aorta" : part < 0.862 ? "Iliac artery" : "Thigh arteries";
        if (id === "muscle") return "Oxygen release";
        if (id === "vein")
          return part < 0.13 ? "Deep femoral vein" : part < 0.546 ? "Iliac vein" : "Inferior vena cava";
        return stage.id === "pulmonary" ? "Pulmonary artery" : stage.name;
      },
    },
  };
}
