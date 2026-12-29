import type { Frame } from "./model";
import type { Site, Study } from "./depth";
import { amount } from "./mealUse";

export function showsExchange(f: Pick<Frame, "muscleAminoBlood" | "muscleAmino">) {
  return f.muscleAminoBlood > 0 && f.muscleAmino > 0;
}

export const exchangeSteps = [
  {
    start: 0,
    at: 0.06,
    name: "Outside",
    what: "Gold is a possible arrival from the meal. Blue is already inside the fibre.",
  },
  {
    start: 0.115,
    at: 0.205,
    name: "Gold binds",
    what: "The green carrier opens to the fluid outside. Phenylalanine fits into its pocket.",
  },
  { start: 0.236, at: 0.29, name: "Enclosed", what: "Both entrances close around the gold amino acid." },
  {
    start: 0.335,
    at: 0.45,
    name: "Gold enters",
    what: "The pocket opens into the cell. Phenylalanine joins the supply inside the muscle.",
  },
  {
    start: 0.506,
    at: 0.612,
    name: "Blue binds",
    what: "A second amino acid from inside the cell binds to the same pocket. Here it is histidine.",
  },
  {
    start: 0.655,
    at: 0.72,
    name: "Return",
    what: "The pocket closes around histidine and begins to face out again.",
  },
  {
    start: 0.79,
    at: 0.94,
    name: "Blue leaves",
    what: "Histidine leaves the fibre. This carrier swaps one amino acid for another.",
  },
];

export const exchangeLabel = (t: number) => exchangeSteps.filter((s) => t >= s.start).at(-1)!.name;
const sites: Site[] = [
  {
    id: "incoming",
    name: "Phenylalanine",
    color: "#ffc34e",
    note: "One example of an amino acid from food. Follow the gold six-sided ring from the fluid around the cell to the inside.",
  },
  {
    id: "outgoing",
    name: "Histidine",
    color: "#71d8ff",
    note: "This blue amino acid starts inside the muscle cell. It rides the same carrier in the opposite direction.",
  },
  {
    id: "carrier",
    name: "LAT1",
    color: "#7adbb9",
    note: "One binding pocket faces out, closes and opens inwards. A different amino acid can take the return trip. Only the transporting part of this two-part protein is shown.",
  },
  {
    id: "membrane",
    name: "Membrane",
    color: "#edb2a2",
    note: "This double layer separates fluid around the muscle cell above from its interior below. The carrier sits across both layers.",
  },
];

export function exchangeStudy(parent: string, target: string, active = true): Study {
  const available = active ? sites : sites.filter((s) => s.id === "membrane" || s.id === "carrier");
  const site = available.find((s) => s.id === target);
  return {
    kind: "amino-exchange",
    parent: parent || "muscle-amino",
    back: parent === "blood-trip" ? "Back to blood map" : "Back to fibre",
    sites: available,
    target: site?.id ?? "",
    title: site?.name ?? (active ? "One in, one out" : "Waiting for the meal"),
    note:
      site?.note ??
      (!active
        ? "No amino acids from the meal here yet. Move the meal clock forward to see an example of exchange."
        : "Watch gold enter the muscle cell and blue leave it. One carrier changes the mix inside. Other transporters help the total supply grow."),
    opening: "Cut into the carrier",
    scope: "Amino acids · whole muscle",
    metrics: ["muscleAminoBlood", "muscleAmino", "proteinStored"],
    reading: (f) =>
      (showsExchange(f)
        ? amount(f.muscleAmino / 1000) + " free from the meal. "
        : "No meal exchange to show at this minute. ") +
      "Illustrative pair. The model tracks amino acids together.",
    replay: active ? { name: "One exchange", span: 10.8, start: 0.06, label: exchangeLabel } : undefined,
  };
}
