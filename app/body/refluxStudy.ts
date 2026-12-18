import type { Site, Study } from "./depth";
import { esophagealInput, junctionAt } from "../simulation/reflux";
import type { Moment } from "./replaySteps";

export function refluxStudy(parent: string, target: string, water: boolean, sample?: string): Study {
  const input = esophagealInput(sample);
  const { finding, symptom, trace, reflux } = input;
  const sites: Site[] = [
    {
      id: "lining",
      name: "Lining",
      color: "#f1a497",
      note: finding
        ? "A separate fictional endoscopy reports a 9 mm break here before the replay. The pale rim and color are illustrative. Compare pH only at the same time."
        : "Long folds let this lining stretch. A gold tint marks residual juice. The appearance of the underlying lining is unknown.",
    },
    {
      id: "gate",
      name: "Sphincter",
      color: "#ca635a",
      note: "Muscle at the lower end of the esophagus usually resists backflow. Watch it relax before liquid rises and open again to let saliva pass. The diaphragm is omitted.",
    },
    {
      id: "stomach",
      name: "Stomach",
      color: "#bb5642",
      note: "The folds widen where the tube meets the stomach. The darker lining here can normally tolerate acidic contents.",
    },
    {
      id: "juice",
      name: "Juice",
      color: "#ffb049",
      note: "Gold shows stomach contents. Follow their leading edge, then look along the folds for the film left after the first wave. Color is explanatory.",
    },
    {
      id: "saliva",
      name: "Saliva",
      color: "#87d0ef",
      note: "A swallow brings saliva down the tube. Its bicarbonate helps neutralize residual acid. Look for blue after 26 seconds.",
    },
  ];
  if (trace)
    sites.push({
      id: "sensor",
      name: "pH sensor",
      color: "#5fdfce",
      note: "The tip records acidity at one point, 5 cm above the sphincter. It tells us nothing directly about muscle tone or tissue damage. Gray means there is a gap.",
    });
  const selected = sites.find((k) => k.id === target);
  return {
    kind: "reflux",
    parent: parent || "esophagus",
    target: selected?.id ?? "",
    sites,
    title:
      selected?.name ??
      (symptom ? "Heartburn alone" : reflux ? "What stays behind?" : "Hold the inlet closed"),
    note:
      selected?.note ??
      (symptom
        ? "A symptom was reported. There is no pH record or image. See the reference anatomy and an ordinary saliva swallow."
        : finding
          ? "The small break on the back wall was reported separately before this event. Change to pH only to hide it without changing the flow."
          : reflux
            ? "Watch the gold liquid rise past the sensor. When the squeeze sends it back, has the acidity gone too?"
            : "In this what-if the inlet stays closed against backflow. It still opens for a later swallow. There is no pH observation in this example."),
    reading: () =>
      reflux
        ? "Fictional pH data. The backflow, timing and clearing waves are one illustration. The reading cannot determine the shape of the wall."
        : "This is reference anatomy with no pH data. An ordinary swallow is included for comparison.",
    scope: "Lower esophagus",
    metrics: [water ? "water" : "stomach"],
    esophagus: input,
    opening: "Open lower esophagus",
    back: parent.startsWith("swallow")
      ? "Back to swallow"
      : parent.startsWith("cutaway")
        ? "Back to cutaway"
        : "Back to esophagus",
    replay: {
      name: "Reflux event",
      start: 0.35,
      span: 16,
      label: (t) => {
        const { ph, second } = junctionAt(input, t);
        return second.toFixed(1) + " s" + (trace ? " · pH " + (ph === null ? "—" : ph.toFixed(1)) : "");
      },
    },
  };
}

export function refluxSteps(d: Study): Moment[] {
  const flush: Moment = {
    start: 0.65,
    at: 0.79,
    name: "Swallow saliva",
    what: "Blue saliva moves down. A contraction follows it toward the stomach.",
  };
  if (!d.esophagus?.reflux)
    return [
      {
        start: 0,
        at: 0.35,
        name: d.esophagus?.symptom ? "Symptom only" : "No backflow",
        what: d.esophagus?.symptom
          ? "The reported symptom cannot locate a break or identify a weak sphincter."
          : "Compare the closed muscle with the pH example at this instant.",
      },
      flush,
      {
        start: 0.91,
        at: 0.96,
        name: "Relax for a swallow",
        what: "A brief opening lets the swallowed liquid enter the stomach.",
      },
    ];
  return [
    {
      start: 0,
      at: 0.06,
      name: "The barrier relaxes",
      what: "The lower muscle ring opens between swallows in this example.",
    },
    {
      start: 0.126,
      at: 0.34,
      name: "Juice rises",
      what: "The sensor tip turns amber as its reading falls. Lower pH means more acidic.",
    },
    {
      start: 0.373,
      at: 0.46,
      name: "Push liquid back",
      what: "A squeeze moves downward, carrying the main volume back to the stomach.",
    },
    {
      start: 0.563,
      at: 0.6,
      name: "A film remains",
      what: "Look at the gold on the folds. The column has gone but the sensor still reads a low pH.",
    },
    flush,
    {
      start: 0.823,
      at: 0.85,
      name: "A missing sample",
      what: "The gray tip means the recording is missing here. The illustration continues.",
    },
    {
      start: 0.9,
      at: 0.97,
      name: "Acidity recedes",
      what: "Bicarbonate in saliva helps clear remaining acid. The pH reading rises.",
    },
  ];
}
