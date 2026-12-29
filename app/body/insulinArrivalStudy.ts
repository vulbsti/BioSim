import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";
export const arrivalSteps: Moment[] = [
  {
    start: 0,
    at: 0.135,
    name: "In blood",
    what: "Find the bright teal fold travelling with red blood cells. It represents one enlarged insulin molecule.",
  },
  {
    start: 0.31,
    at: 0.416,
    name: "At the lining",
    what: "Blood flows above a layer of thin cells. The teal fold reaches that layer while red cells pass by.",
  },
  {
    start: 0.48,
    at: 0.542,
    name: "Across the wall",
    what: "Insulin must cross this capillary lining. The fold passes out of sight here. The exact path inside the lining is uncertain, so the replay skips it.",
  },
  {
    start: 0.64,
    at: 0.724,
    name: "In tissue fluid",
    what: "The fold is in the space between two surfaces. The upper one belongs to the blood vessel. The lower one belongs to a muscle fibre.",
  },
  {
    start: 0.83,
    at: 0.96,
    name: "By the receptor",
    what: "The red receptor reaches out from the muscle. The next step is binding on its outside face. Insulin itself stays outside the muscle cell.",
  },
];
export const arrivalStep = (t: number) => arrivalSteps.findLast((s) => s.start <= t) ?? arrivalSteps[0];
export function arrivalStudy(parent: string, target: string): Study {
  const sites: Site[] = [
    {
      id: "insulin",
      name: "Insulin",
      trace: "insulin",
      color: "#36fbd5",
      note: "The brightest teal fold marks one example. The other teal folds in blood reflect the arterial insulin level.",
    },
    {
      id: "blood",
      name: "Blood",
      trace: "insulin",
      color: "#e24148",
      note: "The red cells remain in the vessel. Insulin is carried in the liquid between them.",
    },
    {
      id: "lining",
      name: "Vessel lining",
      color: "#e99286",
      note: "Thin endothelial cells form a barrier between blood and tissue fluid. This cut shows where insulin crosses but leaves the precise mechanism unresolved.",
    },
    {
      id: "receptor",
      name: "Receptor",
      trace: "action",
      color: "#ff9c79",
      note: "The receptor spans the muscle membrane. Its outer arms can bind insulin. Its inner ends pass the message into the cell.",
    },
    {
      id: "tissue",
      name: "Muscle fibre",
      color: "#bd665f",
      note: "The lower edge of the fluid space is the muscle cell membrane. A signal here can bring more glucose carriers to the surface.",
    },
  ];
  const part = sites.find((s) => s.id === target);
  return {
    kind: "insulin-arrival",
    sites,
    parent: parent || "reserve~inside",
    back: "Back to storage",
    target: part?.id ?? "",
    title: part?.name ?? "Insulin at muscle",
    scope: "Arterial insulin · whole body",
    metrics: ["insulin", "action"],
    note:
      part?.note ??
      "Watch one enlarged insulin molecule leave a capillary and reach the outside of a muscle fibre. Both surfaces are visible.",
    reading: (f) =>
      "Arterial blood contains " +
      display(f, "insulin") +
      "× resting insulin. The replay illustrates a route. It does not measure local tissue levels or travel time.",
    replay: { name: "Insulin arriving at muscle", span: 11, start: 0.41, label: (t) => arrivalStep(t).name },
  };
}
