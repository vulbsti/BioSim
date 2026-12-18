import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
const sites: Site[] = [
  {
    id: "channel",
    name: "ENaC",
    color: "#6ac9c5",
    note: "This channel lets sodium move from the duct into a principal cell. A low sodium level inside the cell helps drive this entry. Aldosterone can increase channel activity.",
  },
  {
    id: "sodium",
    name: "Sodium",
    color: "#ffb738",
    note: "Follow the three gold Na⁺ ions. Sodium crosses the channel into the cell on the left. To move it back out toward blood requires a pump on the right.",
  },
  {
    id: "pump",
    name: "Pump",
    color: "#73adfe",
    note: "The sodium–potassium pump has binding sites facing one side at a time. Each cycle moves three sodium ions toward blood and brings two potassium ions into the cell.",
  },
  {
    id: "atp",
    name: "ATP",
    color: "#adf579",
    note: "ATP supplies energy. A phosphate stays on the pump as ADP leaves. When potassium binds, the pump can let go of that phosphate and return to its first shape.",
  },
  {
    id: "potassium",
    name: "Potassium",
    color: "#ca91ff",
    note: "Two purple K⁺ ions bind on the tissue side of the pump and travel back into the cell. Separate channels can carry potassium out again.",
  },
  {
    id: "membrane",
    name: "Membranes",
    note: "These are two faces of one cell. Fluid inside the duct is to the left. Tissue fluid is on the right. The thickness of the cell is compressed to show both together.",
  },
];
export function principalStudy(parent: string, target: string, blocked: boolean): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "principal",
    parent: parent || "nephron~kidney~duct",
    sites,
    target: site?.id ?? "",
    blocked,
    title: site?.name ?? (blocked ? "Without ATP" : "Reclaiming sodium"),
    note:
      site?.note ??
      (blocked
        ? "Three gold sodium ions enter the cell. Without ATP the pump on the right cannot send them toward blood. Restore ATP at the same step to compare."
        : "In the collecting duct, the left face of this cell takes in sodium. The right face pumps it toward blood. Follow three gold ions and two purple ones."),
    scope: "Both kidneys · experiment",
    back: parent.startsWith("collecting") ? "Back to duct" : "Back to nephron",
    metrics: ["saltResponse", "kidneySodium", "urinarySodium", "aldo"],
    opening: "Cut through the pump",
    replay: {
      name: "Sodium pump cycle",
      start: 0.394,
      span: 14,
      label: (t) =>
        t < 0.225
          ? "Entry"
          : t < 0.38
            ? "Loading"
            : blocked
              ? "Stalled"
              : t < 0.471
                ? "ATP binds"
                : t < 0.634
                  ? "3 Na⁺ out"
                  : t < 0.823
                    ? "2 K⁺ bind"
                    : "2 K⁺ in",
    },
    reading: () =>
      "One illustrative cycle. The two proteins are enlarged and brought close. Withholding ATP here leaves the whole-kidney readings unchanged.",
  };
}
export function principalSteps(held: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.146,
      name: "Enter the channel",
      what: "Gold sodium enters from the fluid in the duct through ENaC on the left.",
    },
    {
      start: 0.228,
      at: 0.356,
      name: "Fill three sites",
      what: "Sodium mixes inside the cell. Three ions bind to the blue pump on the right.",
    },
    ...(held
      ? [
          {
            start: 0.38,
            at: 0.71,
            name: "No ATP available",
            what: "The pump cannot turn outward. Sodium stays on this side of the membrane. Restore ATP to see the difference.",
          },
        ]
      : [
          {
            start: 0.38,
            at: 0.422,
            name: "Use ATP",
            what: "The green ATP binds. It transfers a phosphate to the pump, which changes shape.",
          },
          {
            start: 0.463,
            at: 0.572,
            name: "Send sodium out",
            what: "Three sodium ions reach tissue fluid. Nearby blood can carry this sodium away.",
          },
          {
            start: 0.63,
            at: 0.768,
            name: "Bind potassium",
            what: "Two purple potassium ions fill sites from the tissue side. The phosphate comes off.",
          },
          {
            start: 0.822,
            at: 0.995,
            name: "Turn back inward",
            what: "Potassium enters the cell. The pump can now take up sodium again.",
          },
        ]),
  ];
}
