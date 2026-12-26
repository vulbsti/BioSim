import type { Site, Study } from "./depth";

const sites: Site[] = [
  {
    id: "returning",
    name: "Coarse piece",
    color: "#f7b056",
    note: "Watch the brown crust turn and expose its soft centre. The squeeze sends the larger piece back for another pass.",
  },
  {
    id: "flake",
    name: "Pale flake",
    color: "#ffe296",
    note: "This pale flake travels in the outflow. Choose Ride flake to follow it past the ring and the openings of the bile and pancreatic ducts.",
  },
  {
    id: "suspension",
    name: "Small flakes",
    color: "#ffe5b7",
    note: "Fine pieces turn in the liquid. Some can leave with the liquid while the ring is open. Others stay behind.",
  },
  {
    id: "wall",
    name: "Wave",
    color: "#ee8471",
    note: "The wall squeezes towards the ring. Some of the contents move back through the contracting region, mixing with material further up the stomach.",
  },
  {
    id: "gate",
    name: "Outlet",
    color: "#ef9c88",
    note: "The pylorus opens briefly. At a given moment the outflow here is shared with the first bend of the intestine.",
  },
  {
    id: "meal",
    name: "Surface",
    color: "#cda464",
    note: "Look up at the underside of the pool. The meal is drawn partly clear so you can see the wall, the return flow and the outlet together.",
  },
];
export function underMealStudy(cut: Study, parent: string, target: string, followCrust = false): Study {
  const site = sites.find((s) => s.id === target);
  return {
    ...cut,
    kind: "antrum",
    submerged: true,
    followCrust,
    sites,
    parent: ["cutaway", "antrum"].includes(parent.split("~")[0]) ? parent : "antrum~cutaway",
    target: site?.id ?? "",
    targetGroup: undefined,
    title: site?.name ?? (followCrust ? "With the crust" : "Below the meal"),
    back:
      parent.split("~")[0] === "cutaway" && !parent.endsWith("~inside") ? "Back to cutaway" : "Back above",
    opening: "Move below the meal surface",
    note:
      followCrust && (!site || site.id === "returning")
        ? "The brown piece will roll back. Choose Ride flake to follow the torn edge through the outlet, or resume the wave to stay with the crust."
        : (site?.note ??
          "Play one wave and watch the brown piece roll back. Move towards Above to see the same folds from the surface."),
    scope:
      "Illustrated mixing in a straightened stomach. The food pieces represent many fragments. The readings cover the whole stomach.",
  };
}
