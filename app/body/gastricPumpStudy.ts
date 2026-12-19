import type { Site, Study } from "./depth";
import type { Moment } from "./replaySteps";
const sites: Site[] = [
  {
    id: "alpha",
    name: "Pump",
    color: "#68c6d7",
    note: "The blue alpha chain changes shape. ATP on the cell side below supplies the energy. The top opens toward the gland. The moving ion markers show direction.",
  },
  {
    id: "beta",
    name: "Partner",
    color: "#f8ab7c",
    note: "The orange beta chain helps the pump assemble and reach the gland-facing membrane. Its larger end lies outside the cell.",
  },
  {
    id: "hydrogen",
    name: "H⁺",
    color: "#ffb355",
    note: "The gold marker follows the outward release of a proton. It joins water on the gland side. Its path is illustrative. Hydrogen nuclei are too small to see in these structures.",
  },
  {
    id: "potassium",
    name: "K⁺",
    color: "#bc89ff",
    note: "Potassium from gland fluid binds inside the pump. At the end it is enclosed. A later step, outside this view, opens on the cell side and releases it.",
  },
  {
    id: "site",
    name: "Pocket",
    color: "#ef7662",
    note: "Pause at Hold. Six nearby oxygen atoms are shown in red around the purple potassium ion. Compare the green molecule that can sit across its entry route.",
  },
  {
    id: "membrane",
    name: "Membrane",
    color: "#d795a0",
    note: "The pink double layer separates cell fluid below from the gland above. The cut slider removes the front of the membrane and protein to expose the pocket.",
  },
];
export function gastricPumpStudy(parent: string, target: string, blocked: boolean): Study {
  const options = sites;
  const selected = options.find((s) => s.id === target);
  return {
    kind: "acid-gate",
    parent,
    back: "Back to cell",
    target: selected?.id ?? "",
    blocked,
    sites: options,
    title: selected?.name ?? "Inside an acid pump",
    note:
      blocked && selected?.id === "hydrogen"
        ? "A molecule now occupies the entrance. The gold marker disappears because this example stops outward release of H⁺."
        : blocked && selected?.id === "potassium"
          ? "K⁺ stays outside the pump in the gland fluid. The green molecule occupies its entry path. Clear the gate and try Hold."
          : blocked && (!selected || selected.id === "site")
            ? "A green molecule occupies the entrance from the gland. The purple potassium cannot enter. This pump cannot keep cycling. Choose Pocket view to inspect the obstruction."
            : (selected?.note ??
              "Watch gold H⁺ leave toward the gland above. Purple K⁺ comes in and the pump folds around it. At Hold, open Pocket view to see what grips the ion."),
    scope: "H⁺/K⁺ pump · gland side",
    opening: "Cut through acid pump",
    metrics: [],
    reading: () =>
      "Two structures of a pig stomach pump. The gate and potassium positions come from crystal structures. Movement and enlarged markers are illustrative. The inward half of the cycle is omitted.",
    replay: {
      name: "Acid pump exchange",
      span: 11,
      start: 0.932,
      label: (t) =>
        blocked
          ? "Entrance blocked"
          : t < 0.15
            ? "Toward gland"
            : t < 0.39
              ? "H⁺ leaves"
              : t < 0.705
                ? "K⁺ enters"
                : t < 0.86
                  ? "Gate closes"
                  : "K⁺ enclosed",
    },
  };
}
export function acidGateSteps(off: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.05,
      name: "Open",
      what: off
        ? "A bound molecule sits in the gland-facing entrance."
        : "The upper entrance faces fluid in the gland. A hydrogen ion is about to leave.",
    },
    {
      start: 0.15,
      at: 0.31,
      name: "Release",
      what: off
        ? "The occupied pump cannot sustain acid secretion."
        : "Gold marks the release of H⁺ toward gland fluid.",
    },
    {
      start: 0.39,
      at: 0.55,
      name: "Capture",
      what: off
        ? "Potassium stays in the gland fluid. The route into the pocket is occupied."
        : "Purple K⁺ approaches the same entrance from the gland.",
    },
    {
      start: 0.705,
      at: 0.78,
      name: "Close",
      what: off
        ? "The pump cannot enclose potassium in this example."
        : "The blue protein changes shape around potassium, closing the path to the gland.",
    },
    {
      start: 0.86,
      at: 0.94,
      name: "Hold",
      what: off
        ? "Clear the gate to compare the same instant with potassium held inside."
        : "One K⁺ is held. It will be released later into the cell.",
    },
  ];
}
