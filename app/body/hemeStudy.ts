import type { Site, Study } from "./depth";
const roles: (Site & { at: number })[] = [
  {
    id: "carrier",
    name: "Carrier",
    color: "#8da3fd",
    at: 0.14,
    note: "Each blue transferrin carries one iron ion in this example. The empty proteins stay bound inside the acidic pocket and detach after they return to the cell surface.",
  },
  {
    id: "receptor",
    name: "Receptor",
    color: "#53cfa7",
    at: 0.25,
    note: "Two copies of transferrin receptor 1 hold the carriers against the cell surface. The membrane folds inward, taking the bound complex with it.",
  },
  {
    id: "membrane",
    name: "Pocket",
    color: "#f09a83",
    at: 0.43,
    note: "A sealed compartment called an endosome forms inside the cell. Pumps make its interior acidic. That helps free iron from the carrier. Amber marks acidification.",
  },
  {
    id: "iron",
    name: "Iron",
    color: "#fac143",
    at: 0.61,
    note: "Follow the bright gold ion. After release, an enzyme reduces Fe³⁺ to Fe²⁺. Transporters move iron across membranes. The second ion leaves by a separate path.",
  },
  {
    id: "mito",
    name: "Mitochondrion",
    color: "#d26761",
    at: 0.72,
    note: "Iron can enter this organelle. At its inner membrane an enzyme called ferrochelatase inserts the iron into an organic ring to make heme.",
  },
  {
    id: "ring",
    name: "Heme",
    color: "#ffb568",
    at: 0.8,
    note: "The pale ring is protoporphyrin IX. Once it holds iron, it is heme. Follow the ring to the globin chain above the mitochondrion.",
  },
  {
    id: "globin",
    name: "Globin",
    color: "#f38695",
    at: 1,
    note: "This ribbon is one alpha chain. Adult hemoglobin A contains two alpha and two beta chains. Each holds one heme and can carry one oxygen molecule.",
  },
];
export function hemeStudy(parent: string, target: string): Study {
  const site = roles.find((s) => s.id === target);
  return {
    kind: "heme",
    parent: parent || "island",
    target: site?.id ?? "",
    sites: roles,
    title: site?.name ?? "Iron to hemoglobin",
    note:
      site?.note ??
      "Inside a developing red cell, follow one gold ion from a blue carrier to the ring on the right. The empty carrier goes back outside.",
    scope: "Whole circulation",
    metrics: ["content", "capacity", "hemoglobin"],
    back: "Back to island",
    replay: {
      name: "Scrub heme formation",
      span: 19,
      start: 0.24,
      moment: site?.at,
      label: (t) =>
        t < 0.18
          ? "Binding"
          : t < 0.37
            ? "Internalizing"
            : t < 0.49
              ? "Acidifying"
              : t < 0.67
                ? "Transfer"
                : t < 0.84
                  ? "Heme"
                  : "Globin",
    },
    reading: () =>
      "Enlarged proteins in a cutaway. A bright outline keeps one ion visible through the protein. Iron transport and assembly steps are simplified. Continue to a sample from the current experiment.",
  };
}
