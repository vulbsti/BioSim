import type { Site, Study } from "./depth";
const sites: Site[] = [
  {
    id: "adh",
    name: "ADH",
    color: "#ffd164",
    trace: "adh",
    note: "Vasopressin, also called ADH, reaches the underside of this cell from blood. The gold peptide fits into the V2 receptor. It stays outside the cell.",
  },
  {
    id: "receptor",
    name: "V2 receptor",
    color: "#3ce6b7",
    trace: "adh",
    note: "The green receptor spans the blood-facing membrane. As vasopressin binds below, the receptor activates a G protein above it, inside the cell.",
  },
  {
    id: "relay",
    name: "Relay",
    color: "#ff8f60",
    note: "The orange ribbon shows part of the G protein. Its signal raises cyclic AMP, a messenger that activates protein kinase A. The warm glow summarizes this relay.",
  },
  {
    id: "vesicle",
    name: "Vesicle",
    color: "#95cbfc",
    note: "A small membrane sac stores AQP2 channels inside the cell. As the sac fuses with the surface, its membrane and channels become part of the duct lining.",
  },
  {
    id: "carrier",
    name: "AQP2",
    color: "#85dfff",
    note: "Blue clusters contain water pores. Watch them spread apart as the vesicle flattens. The osmotic gradient can now draw water through the new openings.",
  },
  {
    id: "membrane",
    name: "Cell surfaces",
    color: "#d789a0",
    note: "The upper surface faces urine in the duct. The pink surface below faces tissue beside the blood supply. The separation is compressed to fit both in one view.",
  },
  {
    id: "water",
    name: "Water",
    color: "#abeaff",
    note: "The channel admits water from the duct under the assumed gradient. Other water channels on the blood-facing side let it leave the cell. The replay ends after entry.",
  },
];

export function vasopressinStudy(parent: string, target: string, off: boolean): Study {
  const site = sites.find((s) => s.id === target && !(off && s.id === "water"));
  return {
    kind: "v2",
    sites: off ? sites.filter((s) => s.id !== "water") : sites,
    target: site?.id ?? "",
    title: site?.name ?? "How ADH adds channels",
    parent: parent || "collecting",
    back: "Back to duct",
    blocked: off,
    scope: "One response · illustrative timing",
    metrics: ["adh", "urine"],
    note:
      site?.note ??
      (off
        ? "The gold molecule passes without binding. The sac stays inside. Compare the same moment with binding restored to see the extra channels reach the surface."
        : "At the bottom, ADH binds on the blood side of the cell. At the top, a sac delivers blue channels to the side facing urine. Water can now enter through them."),
    replay: {
      name: "Channel delivery",
      span: 13.5,
      start: 0.57,
      label: (t) =>
        off
          ? "No binding"
          : t < 0.19
            ? "ADH binds"
            : t < 0.32
              ? "Signal inside"
              : t < 0.52
                ? "Docking"
                : t < 0.81
                  ? "Membranes join"
                  : "Water enters",
    },
    reading: (f) =>
      (f.adh < 0.5 ? "ADH is low now. This shows one possible delivery. " : "One representative delivery. ") +
      "The binding comparison affects this cell replay only.",
  };
}
