import type { Study, Site } from "./depth";
import { boneAt, type Refill } from "../simulation/remodel";
import type { Moment } from "./replaySteps";

const sites: Site[] = [
  {
    id: "clast",
    name: "Osteoclast",
    color: "#de786b",
    note: "This large cell contains several nuclei. It seals a patch of bone beneath its folded edge. Acid dissolves mineral and enzymes break down the protein scaffold. Find it at Remove bone.",
  },
  {
    id: "pit",
    name: "Sealed space",
    color: "#ffc458",
    note: "The amber seam under the osteoclast represents local acidification. Look at the ruffled lower edge. Its outer rim holds on to bone as the surface recedes.",
  },
  {
    id: "builder",
    name: "Osteoblasts",
    color: "#7ddbd3",
    note: "A row of bone-forming cells settles into the hollow. Watch their bases rise as they build a collagen-rich layer. Some become osteocytes inside the new tissue.",
  },
  {
    id: "osteoid",
    name: "New matrix",
    color: "#efaa82",
    note: "The salmon band is osteoid, a layer of fresh protein-rich material. Behind it calcium phosphate mineral hardens the matrix, leaving pale layers of bone.",
  },
  {
    id: "sensor",
    name: "Osteocytes",
    color: "#e6a0b7",
    note: "These cells live in small spaces in the mineralized matrix. Their long branches connect through tiny channels. They can relay signals, including ones that respond to parathyroid hormone (PTH).",
  },
  {
    id: "bone",
    name: "Bone",
    color: "#f4d39c",
    note: "This is a section of a trabecula, a beam of spongy bone. The cream layers show mineralized tissue. Follow the dip in its upper edge as old bone is removed and replaced.",
  },
];
export function remodelStudy(parent: string, target: string, refill: Refill): Study {
  const knee = parent.startsWith("joint~");
  const source = parent.endsWith("~tibia") ? "Shin" : "Thigh bone";
  const choices: Site[] = knee
    ? [
        ...sites,
        {
          id: "struts",
          name: "Struts",
          color: "#d9ad81",
          note: "The pale beams and plates of spongy bone join into a framework with open spaces for marrow. One small surface in front is under repair.",
        },
        {
          id: "fat",
          name: "Fat cells",
          color: "#f6c868",
          note: "The gold clusters sit in the marrow spaces. A large lipid droplet fills most of each fat cell, pushing its nucleus to one side.",
        },
      ]
    : sites;
  const site = choices.find((s) => s.id === target);
  return {
    kind: "remodel",
    parent,
    target: site?.id ?? "",
    sites: choices,
    refill,
    opening: "Section through bone",
    metrics: [],
    title: site?.name ?? (knee ? source + " · one strut" : "How a bone surface renews"),
    scope: "One trabecula · 150 days",
    note:
      site?.note ??
      (knee
        ? "Watch the red cell hollow out a strut. Smaller cells refill it. Choose One strut for the layers. This enlarged example takes 150 days. The knee stays paused."
        : "Watch a single hollow form and fill. The large red cell removes bone. The smaller blue cells lay down new material. Switch to partial refill to see what stays missing."),
    back: knee ? "Back to knee" : parent.startsWith("parathyroid") ? "Back to glands" : "Back to marrow",
    reading: () =>
      "This separate 150-day example compares how much of one hollow is refilled. A one-hour calcium reading cannot predict this. Dashes mark the original height. Time speeds up after removal.",
    replay: {
      name: "Bone remodeling",
      span: 23,
      start: 0.205,
      label: (t) => {
        const v = boneAt(t, refill);
        return (
          "Day " +
          Math.floor(v.day) +
          " · " +
          (v.day < 2
            ? "attachment"
            : v.day < 14
              ? "removal"
              : v.day < 28
                ? "handover"
                : v.day < 128
                  ? "formation"
                  : v.day < 140
                    ? "hardening"
                    : "rest")
        );
      },
    },
  };
}
export function boneSteps(refill: Refill): Moment[] {
  const full = refill === "full";
  return [
    {
      start: 0,
      at: 0.038,
      name: "Attach and seal",
      what: "Signals from nearby cells recruit a large osteoclast. A ring of contact seals a small space between this cell and the surface.",
    },
    {
      start: 0.04,
      at: 0.206,
      name: "Remove bone",
      what: "See the amber seam beneath the folded cell edge. Acid and enzymes act here. The mineralized surface retreats under the cell.",
    },
    {
      start: 0.28,
      at: 0.35,
      name: "Leave a hollow",
      what: "The osteoclast leaves. Dashes mark the starting height above the pit. Both examples have removed exactly the same amount here.",
    },
    {
      start: 0.39,
      at: 0.57,
      name: "Build a new layer",
      what: "Small bone-forming cells gather and then lay down a soft matrix called osteoid. Follow the salmon band immediately beneath them.",
    },
    {
      start: 0.6,
      at: 0.72,
      name: "Mineral catches up",
      what: "Calcium phosphate hardens the older matrix while the cells keep making new material. Compare the two layers along the open face.",
    },
    {
      start: 0.955,
      at: 1,
      name: "What stays missing?",
      what: full
        ? "The surface has recovered its original height. Choose Partial refill. Compare the dip with the original surface at the dashes."
        : "Only 65% of this hollow has filled. A depression remains even after the new material hardens. Switch to Full refill to compare.",
    },
  ];
}
