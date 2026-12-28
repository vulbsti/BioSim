import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { address, unpackStudy } from "./studyAddress";
import { display } from "./model";

// A visitor can trace a pyramid from the section or the enlarged duct.
// In the latter case retain the separate phase and cut of the duct.
export function drainageAddress(parent: string, target = "") {
  return address("kidney", parent, target) + (target ? "~drain" : "~~drain");
}
export function drainageOrigin(parent: string) {
  const here = unpackStudy(parent),
    duct = here.name === "nephron";
  const section = duct ? unpackStudy(here.parent) : here;
  const origin = section.name === "kidney" ? section.parent : "";
  const side = origin.match(/^surface~(?:kidney|renalA|renalV|ureter)-(right|left)(?:~activity)?$/)?.[1];
  const right = side === "right";
  const number = section.name === "kidney" ? Number(section.target.match(/^pyramid-([1-9]|10|11)$/)?.[1]) : 0;
  const example = !(number > 0 && number <= (right ? 10 : 11));
  const pyramid = example ? 2 : number;
  const held = duct ? here.sample?.match(/^exit-(\d{1,4})-(\d{1,3})$/) : null;
  return {
    right,
    located: !!side,
    pyramid,
    example,
    duct,
    resume: held
      ? { at: Math.min(1000, Number(held[1])) / 1000, cut: Math.min(100, Number(held[2])) }
      : undefined,
  };
}
export const drainageSteps: Moment[] = [
  {
    start: 0,
    at: 0.105,
    name: "Pyramid tip",
    what: "Fine stripes converge toward a papilla. Watch the gold wash reach its tip.",
  },
  {
    start: 0.17,
    at: 0.26,
    name: "Small cup",
    what: "A minor calyx cups the tip. This is the receiving wall around the enlarged duct.",
  },
  {
    start: 0.35,
    at: 0.444,
    name: "Large cup",
    what: "The small cup drains into a larger one. Other branches also empty here.",
  },
  {
    start: 0.54,
    at: 0.648,
    name: "Renal pelvis",
    what: "The renal pelvis is the broad funnel where urine from the larger cups collects.",
  },
  {
    start: 0.76,
    at: 0.883,
    name: "Ureter",
    what: "The outlet narrows into a tube. Open Follow urine to see how its muscle moves a pocket forward.",
  },
];
const ids = ["tip", "minor", "major", "pelvis", "ureter"];
const names = ["Tip", "Small cup", "Large cup", "Pelvis", "Ureter"];
const sites: Site[] = drainageSteps.map((s, i) => ({
  id: ids[i],
  name: names[i],
  note: s.what,
  trace: "urine",
}));
export function renalTrip(parent: string, target: string): Study {
  const trip = drainageOrigin(parent),
    { right, example, pyramid } = trip;
  const site = sites.find((s) => s.id === target),
    shared = !right && (pyramid === 3 || pyramid === 4);
  const where = (right ? "Right" : "Left") + " pyramid " + pyramid;
  return {
    kind: "kidney",
    kidneySide: right ? "right" : "left",
    renalTrip: trip,
    parent,
    target: site?.id ?? "",
    title: site?.name ?? (example ? "Example · " : "") + where,
    scope: where + (example ? " · example" : " · reference section"),
    back: trip.duct ? "Back to tip" : "Back to section",
    opening: "Open kidney section",
    sites,
    note:
      (site?.note ??
        "The gold band follows the connected collecting wall. Choose a part to see its place on this path.") +
      (shared ? " In this reference two tips share the small cup." : "") +
      (example ? " The example uses pyramid 2." : ""),
    metrics: ["urine", "gfr", "reclaimed", "adh"],
    reading: (f) =>
      display(f, "urine") +
      " mL/min from both kidneys. The band shows direction. A flow rate for this branch is unknown.",
    replay: {
      name: "Urine through the cups",
      span: 11,
      start: 0.26,
      label: (u) => drainageSteps.filter((s) => s.start <= u).at(-1)!.name,
    },
  };
}
