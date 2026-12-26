import { coneAt, inGap, onStripe, illumination } from "../simulation/coneLight";
import type { Site, Study } from "./depth";
import { address, unpackStudy } from "./studyAddress";
import type { Moment } from "./replaySteps";

const sites: Site[] = [
  {
    id: "sensor",
    name: "Light sensor",
    color: "#f5ce76",
    note: "The gold light reaches pigment in folds at the cone’s outer end. Activated pigment starts a reaction that lowers the level of a messenger called cGMP.",
  },
  {
    id: "gates",
    name: "Ion gates",
    color: "#83ece0",
    note: "In darkness, cGMP holds channels open. Sodium and calcium enter here. When light lowers cGMP, many gates close. The inside of the cell becomes more negative.",
  },
  {
    id: "body",
    name: "Cell body",
    color: "#e39691",
    note: "The purple oval is the nucleus. The change in voltage spreads along the cell to its terminal. A cone passes on a graded change in voltage.",
  },
  {
    id: "terminal",
    name: "Release",
    color: "#f8ae78",
    note: "Calcium entry at the terminal helps packets fuse with the membrane and release glutamate. When light makes the cell more negative, less calcium enters and fewer packets fuse.",
  },
  {
    id: "bipolar",
    name: "Next cell",
    color: "#8fbedd",
    note: "A bipolar cell receives glutamate across this narrow gap. Different types of bipolar cell respond in opposite ways to a fall in glutamate. One contact is enlarged here.",
  },
];

export function coneParent(source: string, id: string) {
  const d = unpackStudy(source);
  return address(
    "cones",
    d.name === "cones" && d.parent.startsWith("fundus~") ? d.parent : "fundus~focus!eyes!retina~fovea",
    coneAt(id)?.id ?? onStripe.id,
  );
}
export function enterCone(source: string) {
  return address("cone-signal", coneParent(source, unpackStudy(source).target));
}
export function compareCone(d: Study, gap: boolean) {
  return address("cone-signal", coneParent(d.parent, gap ? inGap.id : onStripe.id), d.target);
}
export function signalCone(d: Study) {
  return coneAt(unpackStudy(d.parent).target) ?? onStripe;
}
function dark(d: Study) {
  return d.optics && illumination(signalCone(d), d.optics) < 1e-5;
}
export function coneMoments(d: Study): Moment[] {
  const shade = dark(d);
  return [
    {
      start: 0,
      at: 0.085,
      name: "Before the light",
      what: "Open channels admit positive ions. The cone regularly releases glutamate.",
    },
    {
      start: 0.15,
      at: 0.214,
      name: "Stripes appear",
      what: shade
        ? "This cone stays dark. Try Soften or On stripe."
        : "Gold shows the light that reaches this cone’s pigment.",
    },
    {
      start: 0.24,
      at: 0.313,
      name: "Check the gates",
      what: shade
        ? "The channels stay open. Their messenger is still available."
        : "Some gates close, so fewer positive ions enter. The voltage shifts.",
    },
    {
      start: 0.426,
      at: 0.58,
      name: "Check release",
      what: shade
        ? "The dark cone keeps releasing. Choose On stripe for comparison."
        : "Less calcium enters the terminal. Fewer packets release glutamate.",
    },
    {
      start: 0.72,
      at: 0.94,
      name: "Back to darkness",
      what: shade
        ? "The stripes disappear. This cone was already in shadow."
        : "The gates admit ions again. Glutamate release returns toward its dark level.",
    },
  ];
}
export function coneSignalStudy(parent: string, target: string): Study {
  const source = coneParent(parent, unpackStudy(parent).target);
  const cell = coneAt(unpackStudy(source).target)!;
  const selected = sites.find((s) => s.id === target);
  const d: Study = {
    kind: "cone-signal",
    parent: source,
    target: selected?.id ?? "",
    sites,
    back: "Back to cones",
    metrics: ["brainFlow"],
    title: selected?.name ?? "What does light change?",
    scope: "Cone " + (cell.i + 1) + " · enlarged signal",
    note:
      selected?.note ??
      "Play one flash. At gates, watch light close the channels. At release, compare On stripe with In gap. Gold packets carry a chemical message to the next cell.",
    reading: () =>
      "A slow illustration with shortened distances and enlarged gates. The lens supplies the light pattern. Timing and packet counts are illustrative.",
    replay: {
      name: "Cone light response",
      start: 0.58,
      span: 10,
      label: (t) =>
        t < 0.15
          ? "Light off"
          : t < 0.24
            ? dark(d)
              ? "In shadow"
              : "Light arrives"
            : t < 0.426
              ? dark(d)
                ? "Gates stay open"
                : "Ion entry falls"
              : t < 0.72
                ? dark(d)
                  ? "Release continues"
                  : "Less glutamate"
                : t < 0.9
                  ? "Light off"
                  : "Dark release",
    },
  };
  return d;
}
