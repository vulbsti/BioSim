import type { Site, Study } from "./depth";
import { smooth } from "./tissue";

// The camera tracks the response. Both binding conditions visit the
// same regions at the same time so a held comparison stays in place.
export function signalFrame(t: number) {
  const approach = smooth(0.03, 0.17, t);
  const relay = smooth(0.181, 0.335, t);
  const vesicle = smooth(0.32, 0.553, t);
  const surface = smooth(0.56, 0.85, t);
  return {
    x: -21 + 2 * approach + 16 * relay + 15 * vesicle,
    y: -51.8 + 2.8 * approach + 18 * relay + 15 * vesicle + 15 * surface,
    zoom: 2.13 + 0.4 * approach - 1.39 * relay + 0.39 * vesicle + 0.282 * surface,
  };
}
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
  const fromEnding = parent.startsWith("adh-release~");
  const site = sites.find((s) => s.id === target && !(off && s.id === "water"));
  return {
    kind: "v2",
    sites: off ? sites.filter((s) => s.id !== "water") : sites,
    target: site?.id ?? "",
    title: site?.name ?? (fromEnding ? "At the kidney" : "How ADH adds channels"),
    parent: parent || "collecting",
    back: fromEnding ? "Back to nerve ending" : "Back to duct",
    blocked: off,
    scope: "One response · illustrative timing",
    metrics: ["adh", "urine"],
    note:
      site?.note ??
      (off
        ? "The gold molecule passes without binding. The sac stays inside. Compare the same moment with binding restored to see the extra channels reach the surface."
        : fromEnding
          ? "After circulation, ADH reaches the blood side of a kidney duct cell. It stays at the green receptor. Follow the response up to the blue water channels."
          : "At the bottom, ADH binds on the blood side of the cell. At the top, a sac delivers blue channels to the side facing urine. Water can now enter through them."),
    replay: {
      name: "Channel delivery",
      span: 13.5,
      start: fromEnding ? 0.065 : 0.57,
      label: (t) =>
        off
          ? "No binding"
          : t < 0.2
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
