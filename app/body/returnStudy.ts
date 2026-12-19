import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import type { Patrol } from "../simulation/patrol";
import { returnAt } from "../simulation/return";

const sites: Site[] = [
  {
    id: "leg",
    name: "Leg",
    color: "#a9d7a0",
    note: "Pale collecting vessels take fluid from the left lower limb. The illustrated medial bundle follows the great saphenous vein in the thigh.",
  },
  {
    id: "node",
    name: "Groin",
    color: "#ecbd75",
    note: "The inguinal nodes receive lymph from the leg. A T cell can enter one of these nodes from blood. Inspect the node to compare its two exits.",
  },
  {
    id: "pelvis",
    name: "Pelvis",
    color: "#8edabb",
    note: "Lymph from the groin passes through deeper nodes along the pelvic vessels. Larger trunks collect it and feed the thoracic duct.",
  },
  {
    id: "duct",
    name: "Thoracic duct",
    color: "#9af8d2",
    note: "This channel climbs through the back of the chest. Lymph from the lower body shares it with lymph carrying fat from the intestine.",
  },
  {
    id: "angle",
    name: "Neck",
    color: "#7ee2e1",
    note: "The duct curves down to meet the neck veins on the left. Lymph rejoins blood here. Blood continues through the brachiocephalic vein and superior vena cava toward the right atrium.",
  },
  {
    id: "vein",
    name: "Veins",
    color: "#72afe2",
    note: "The femoral and iliac veins carry blood up from the leg. The inferior vena cava brings it toward the right side of the heart.",
  },
];
export function drainageStudy(parent: string, target: string, patrol: Patrol): Study {
  const site = sites.find((x) => x.id === target);
  return {
    kind: "drainage",
    parent,
    sites,
    target: site?.id ?? "",
    patrol,
    metrics: [],
    title: site?.name ?? "Two routes from one node",
    scope: "Left leg · return to heart",
    back: parent.startsWith("node") ? "Back to node" : "Back to Vessels",
    note:
      site?.note ??
      (patrol === "enter"
        ? "After a visit to this node the T cell leaves in lymph. Follow the bright stretch up the chest and into a neck vein."
        : "The T cell stayed in blood. The highlighted route now follows the veins from the groin toward the heart. Lymph still flows."),
    reading: () =>
      "Atlas veins with enlarged example lymph vessels and nodes. Light marks a route segment. The steps compare locations. Transit times are unknown.",
    replay: {
      name: "Return route",
      start: 0.63,
      span: 17,
      label(t) {
        const { segment } = returnAt(t, patrol);
        return {
          node: "In the groin",
          pelvis: "In pelvic lymph",
          duct: "In the duct",
          angle: "Back in blood",
          vein: "In venous blood",
        }[segment];
      },
    },
  };
}
export function returnSteps(mode: Patrol): Moment[] {
  const vein = mode === "pass";
  return [
    {
      start: 0,
      at: 0.066,
      name: "At the node",
      what: vein
        ? "The T cell stayed in blood inside the node. It can leave directly through a vein."
        : "The T cell visited the inside of the node. It now leaves with lymph.",
    },
    {
      start: 0.146,
      at: vein ? 0.187 : 0.296,
      name: vein ? "Femoral vein" : "Pelvic nodes",
      what: vein
        ? "Venous blood moves from the groin toward the pelvic veins. The lymph vessels keep draining alongside it."
        : "The vessels from the groin lead to deeper nodes and collecting vessels along the pelvic blood supply.",
    },
    {
      start: 0.39,
      at: vein ? 0.428 : 0.429,
      name: vein ? "Iliac veins" : "Lumbar trunk",
      what: vein
        ? "The iliac veins converge toward the inferior vena cava."
        : "The lumbar lymphatic trunk feeds the lower end of the thoracic duct. An enlarged reservoir here is one common arrangement.",
    },
    {
      start: 0.491,
      at: 0.67,
      name: vein ? "Vena cava" : "Through chest",
      what: vein
        ? "The cell travels with blood in the inferior vena cava. There is no need to pass through the neck."
        : "The thoracic duct climbs behind the heart, crossing toward the body’s left.",
    },
    {
      start: 0.757,
      at: 0.818,
      name: vein ? "From below" : "At the neck",
      what: vein
        ? "The inferior vena cava approaches the heart from below. Lymph still drains at the neck."
        : "The duct arches down toward the junction of the left internal jugular and subclavian veins.",
    },
    {
      start: 0.844,
      at: 0.94,
      name: vein ? "Toward heart" : "Rejoin blood",
      what: vein
        ? "Blood from below enters the right atrium. Compare the other exit from this same node."
        : "After reaching the vein, the cell travels in blood toward the heart through the superior vena cava.",
    },
  ];
}
