import type { Site, Study } from "./depth";
import { display } from "./model";
import { lungStudy } from "./pulmonaryStudy";

import { valveParts } from "../pulse/valveParts";
export const cuspNames = valveParts.pulmonary;
export function outletStudy(parent: string, target: string): Study {
  const sites: Site[] = [
    {
      id: "trunk",
      name: "Pulmonary trunk",
      note: "Turn toward the split. This short artery takes blood from the right ventricle to both lungs. Watch what keeps moving downstream after the valve closes.",
    },
    {
      id: "rv",
      name: "Ventricular outlet",
      note: "Watch the right ventricle empty as blood comes through the opening. Scrub the beat and compare how much remains inside with how fast blood passes the valve.",
    },
    ...cuspNames.map(([id, label], i) => ({
      id,
      name: label + " cusp",
      note:
        [
          "This pocket opens against the artery wall. Choose Relax and see its free edge meet the other two across the opening.",
          "As ventricular pressure rises above trunk pressure, this pocket flattens toward the wall to let blood through.",
          "When pressure falls on the ventricular side, the three cusps meet and block the way back. Blood farther along the trunk keeps moving.",
        ][i] + " The gold edge moves while the teal hinge stays attached.",
    })),
    ...lungStudy("", "").sites.filter((s) => s.id === "leftA" || s.id === "rightA"),
  ];
  const site = sites.find((s) => s.id === target);
  return {
    kind: "lung-outlet",
    sites,
    target: site?.id ?? "",
    parent: parent || "lung-loop~chambers~trunk",
    scope: "Right heart · pulmonary trunk",
    title: site?.name ?? "Inside the pulmonary trunk",
    note:
      site?.note ??
      "Follow the two streams toward the lungs, then turn to face the valve. Choose Eject and tap the wall through the opening. When the valve closes, does blood still flow toward the lungs?",
    metrics: ["venousContent", "content"],
    back: parent.startsWith("chambers") ? "Back to chambers" : "Back to lung vessels",
    reading: (f) =>
      "Blood enters with " +
      display(f, "venousContent") +
      " mL of oxygen per litre. Valve measures flow into the trunk. Lungs is the combined flow farther downstream. The reconstruction enlarges the cells and illustrates how they divide.",
  };
}
