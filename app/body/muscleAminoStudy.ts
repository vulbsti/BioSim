import type { Study, Site } from "./depth";
import { amount } from "./mealUse";
import { display } from "./model";

const sites: Site[] = [
  {
    id: "blood",
    name: "Capillary",
    color: "#fc807c",
    trace: "muscleAminoBlood",
    note: "The blood carries dissolved amino acids around the red cells. Gold marks the share from this meal. The reading covers all muscle capillaries.",
  },
  {
    id: "free",
    name: "Amino acids",
    color: "#ffce6c",
    trace: "muscleAmino",
    note: "These amino acids have left the blood. The model counts the small space beside the fibre and the free supply inside it together.",
  },
  {
    id: "gate",
    name: "Transporter",
    color: "#7adbb9",
    note: "Amino acids need help to cross the muscle cell membrane. Watch a green transporter take one up, change shape and release it inside.",
  },
  {
    id: "membrane",
    name: "Membrane",
    color: "#e5b2a2",
    note: "This thin boundary surrounds the muscle fibre. A gap separates it from the capillary wall. Nutrients cross that gap before reaching the transporters.",
  },
  {
    id: "factory",
    name: "Ribosomes",
    color: "#71c5db",
    trace: "proteinGain",
    note: "Several ribosomes can read the same strand of messenger RNA. Inside the cell, a matching transfer RNA brings each amino acid to a ribosome. Open one to see the link form.",
  },
  {
    id: "chain",
    name: "Protein",
    color: "#fc996a",
    trace: "proteinStored",
    note: "Each ribosome adds to a chain. Gold near its exit marks new material from the meal. This amplified illustration represents storage across all muscle.",
  },
  {
    id: "bundle",
    name: "Myofibrils",
    color: "#ce8277",
    note: "These striped bundles shorten when a muscle contracts. The model does not say which muscle proteins receive the new material.",
  },
];
export function muscleAminoStudy(parent: string, target: string): Study {
  const site = sites.find((s) => s.id === target);
  return {
    kind: "muscle-amino",
    parent: parent || "protein-body",
    target: site?.id ?? "",
    sites,
    back:
      parent === "blood-trip"
        ? "Back to blood map"
        : !parent || parent === "protein-body"
          ? "Back to protein"
          : "Back to muscle",
    title: site?.name ?? "From blood to muscle",
    note:
      site?.note ??
      "Look between the red cells for gold amino acids. Green transporters bring them into a muscle fibre. A row of ribosomes builds chains below. Try minute 30, then 90.",
    scope: "Meal protein · all muscle",
    metrics: ["muscleAminoBlood", "muscleAmino", "proteinGain", "proteinStored"],
    reading: (f) =>
      !f.proteinIn
        ? "Use a mixed meal to follow its amino acids."
        : !f.time
          ? "The meal is still in the stomach. Drag time forward to see where it goes."
          : amount(f.muscleAmino / 1000) +
            " free. " +
            amount(f.proteinStored) +
            " stored so far. " +
            display(f, "proteinGain") +
            " mg/min added over the last 30 seconds. Sizes enlarged.",
  };
}
