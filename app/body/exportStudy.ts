import type { Study, Site } from "./depth";
const roles: Site[] = [
  {
    id: "gate",
    name: "Exporter",
    color: "#50c6b9",
    note: "This is ferroportin. The front is cut away to show where an iron ion can bind. A change of shape normally exposes bound iron to the outside. Here we see the outward-facing form.",
  },
  {
    id: "signal",
    name: "Hepcidin",
    color: "#f5769c",
    note: "The liver releases this small protein. It fits in the opening from the blood side and blocks export. Over time, the cell can also remove the exporter from its surface.",
  },
  {
    id: "iron",
    name: "Iron",
    color: "#ffbb35",
    note: "Trace one gold iron ion. To load onto the carrier in blood, the exported ion must first change from Fe²⁺ to Fe³⁺. Enzymes outside the cell help with this change.",
  },
  {
    id: "carrier",
    name: "Carrier",
    color: "#96aefc",
    note: "Transferrin travels in blood and has two iron-binding sites. This example begins with one site occupied. Watch the second site when you change the signal.",
  },
  {
    id: "lipids",
    name: "Membrane",
    color: "#eaaf8f",
    note: "A double layer of lipids separates the inside of the macrophage below from fluid outside it above. Iron needs a transporter to cross this barrier.",
  },
];
export function exportLabel(t: number, blocked: boolean) {
  if (t < 0.21) return "Iron inside";
  if (blocked) return t < 0.37 ? "Binding" : "Blocked";
  return t < 0.46 ? "Export" : t < 0.64 ? "Fe²⁺ → Fe³⁺" : t < 0.84 ? "Loading" : "Carried";
}
export function exportStudy(parent: string, target: string, blocked: boolean): Study {
  const sites = roles.filter((s) => blocked || s.id !== "signal");
  const site = sites.find((s) => s.id === target);
  return {
    kind: "iron-export",
    parent: parent || "clearance~~iron",
    target: site?.id ?? "",
    sites,
    blocked,
    title: site?.name ?? (blocked ? "Iron stays inside" : "Can the iron leave?"),
    note:
      site?.note ??
      (blocked
        ? "The pink hormone blocks the exporter. The large blue carrier goes by without picking up the gold iron trapped below."
        : "Trace the gold iron from the macrophage, below, to the blue carrier above. Compare the same instant with hepcidin in the opening."),
    scope: "Whole circulation",
    metrics: ["content", "heartRate", "output"],
    back: "Back to macrophage",
    replay: { name: "Scrub iron export", span: 8.3, start: 0.13, label: (t) => exportLabel(t, blocked) },
    reading: () =>
      "One exporter, two illustrative conditions. The hormone setting is independent of ferritin. The experiment’s blood counts stay the same.",
  };
}
