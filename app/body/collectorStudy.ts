import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { collectorAt } from "../simulation/collector";
const sites: Site[] = [
  {
    id: "wall",
    name: "Muscle",
    color: "#ea947b",
    note: "Smooth muscle around this collecting vessel tightens. The two valves divide the vessel into pumping chambers. This example shows one squeeze without help from leg movement.",
  },
  {
    id: "lining",
    name: "Lining",
    color: "#9acad6",
    note: "A thin layer of cells lines the chamber and folds around the two leaflets of each valve. The wider pockets behind the leaflets are called sinuses.",
  },
  {
    id: "inlet",
    name: "Inlet",
    color: "#f5d197",
    note: "The two leaflets at the left open during filling. When the pressure rises in the chamber they meet to prevent backflow. Follow the green cell at their tips.",
  },
  {
    id: "outlet",
    name: "Outlet",
    color: "#f6cb90",
    note: "The pair on the right opens as pressure in the chamber exceeds that on the far side. It closes again as the muscle relaxes.",
  },
  {
    id: "flow",
    name: "Lymph",
    color: "#7ee0ca",
    note: "Fluid returning from the tissues carries proteins and immune cells. Follow the two enlarged cells to see which way the fluid goes.",
  },
];
export function collectorStudy(parent: string, target: string, leak: boolean): Study {
  const site = sites.find((x) => x.id === target);
  return {
    kind: "collector",
    parent,
    leak,
    sites,
    target: site?.id ?? "",
    title: site?.name ?? "What pushes lymph forward?",
    scope: "Leg collector · one squeeze",
    opening: "Open collecting vessel",
    back: "Back to Route",
    metrics: [],
    note:
      site?.note ??
      "Two thin flaps meet at each valve. Watch a green cell enter from the left and a gold cell leave on the right. Compare a gap in the inlet at the same squeeze.",
    reading: () =>
      "One enlarged pumping chamber, called a lymphangion. The timing is illustrative. In the leak example we send a third of each squeeze back to make the loss visible. The split is illustrative.",
    replay: {
      name: "Lymph pump cycle",
      span: 12,
      start: 0.714,
      label(t) {
        const s = collectorAt(t, leak);
        return t < 0.078
          ? "Inlet opens"
          : s.inletDirection === 1
            ? "Filling"
            : t < 0.402
              ? leak
                ? "Inlet gap"
                : "Inlet seals"
              : t < 0.463
                ? "Outlet opens"
                : s.outletDirection
                  ? leak
                    ? "Some returns"
                    : "Forward flow"
                  : t < 0.912
                    ? "Outlet closes"
                    : leak
                      ? "⅓ sent back"
                      : "All forward";
      },
    },
  };
}
export function collectorSteps(leak: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.055,
      name: "Open inlet",
      what: "The chamber relaxes. Pressure from the incoming lymph spreads the two leaflets on the left.",
    },
    {
      start: 0.078,
      at: 0.252,
      name: "Fill",
      what: "The green cell slips past the inlet. The wall expands and the closed outlet holds the gold cell inside.",
    },
    {
      start: 0.308,
      at: 0.401,
      name: leak ? "Gap remains" : "Seal inlet",
      what: leak
        ? "The inlet tips leave a gap as pressure rises. Follow the green cell at the left."
        : "The inlet tips meet as pressure rises. The cell that just entered stays inside.",
    },
    {
      start: 0.402,
      at: 0.52,
      name: "Open outlet",
      what: "The muscle tightens. Rising pressure pushes the outlet leaflets apart.",
    },
    {
      start: 0.565,
      at: 0.744,
      name: leak ? "Backflow" : "Eject",
      what: leak
        ? "The gold cell moves forward. The green cell slips back through the inlet gap during the same squeeze."
        : "The gold cell moves through the right valve. The closed left valve holds the green cell on the chamber side.",
    },
    {
      start: 0.829,
      at: 0.951,
      name: "Afterwards",
      what: leak
        ? "Two thirds of the displaced fluid moved forward in this example. One third returned through the leak."
        : "All the fluid displaced by this squeeze went forward. Try a leaky inlet and look for the green cell.",
    },
  ];
}
