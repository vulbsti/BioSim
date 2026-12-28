import type { Study, Site } from "./depth";
import type { Moment } from "./replaySteps";
import { display } from "./model";

const sites: Site[] = [
  {
    id: "cells",
    name: "Acinar cells",
    note: "These wedge-shaped cells surround a shared cavity. Together they form an acinus. Each broad base houses a nucleus. The narrow tips face the cavity.",
  },
  {
    id: "rough",
    name: "Rough ER",
    color: "#c087e6",
    note: "The purple folds represent the rough endoplasmic reticulum. Ribosomes here make proteins. The cell processes and packs digestive proteins into granules before this replay begins.",
  },
  {
    id: "vesicle",
    name: "Granules",
    color: "#f1a13f",
    note: "The amber sacs near the inner tip store enzymes and inactive precursors such as trypsinogen. One enlarged granule at the left is shown cut open.",
  },
  {
    id: "pore",
    name: "Fusion pore",
    color: "#ffe0a4",
    note: "A signal can trigger fusion of a granule with the cell surface. A short-lived opening connects its contents to the cavity. Compare the same moment with the granule held shut.",
  },
  {
    id: "cargo",
    name: "Enzymes",
    color: "#ffdf56",
    trace: "lipaseSupply",
    note: "Gold follows digestive proteins from one granule. Some are ready to act, others need to be activated later in the intestine. Follow the juice to compare these routes.",
  },
  {
    id: "fluid",
    name: "Fluid",
    color: "#6cd1d1",
    note: "Fluid carries the proteins out of this cavity. Pale streaks from other cells continue even when the highlighted granule is held shut.",
  },
  {
    id: "duct",
    name: "Duct",
    color: "#eca886",
    note: "The cells lining small ducts add fluid and bicarbonate. The juice reaches larger ducts and then the intestine. Bicarbonate helps neutralize acid arriving from the stomach.",
  },
];
export function acinusStudy(parent: string, target: string, held: boolean): Study {
  const part = sites.find((s) => s.id === target);
  return {
    kind: "acinus",
    parent,
    back: parent.startsWith("juice-path")
      ? "Back to duct"
      : parent.startsWith("pancreas-cut")
        ? "Back to section"
        : "Back to pancreas",
    target: part?.id ?? "",
    sites,
    blocked: held,
    title: part?.name ?? "How enzymes get out",
    note:
      part?.note ??
      (held
        ? "One granule on the left stays sealed. The surrounding cells and duct still work. Allow fusion to see what this one packet contributes."
        : "Start with the amber sac on the left. Watch its membrane join the cell surface. Follow its golden contents through the cavity and along the duct on the right."),
    scope: "Pancreas · model inputs",
    metrics: ["lipaseSupply", "lipase"],
    reading: (f) =>
      "Supply is " +
      display(f, "lipaseSupply") +
      "× baseline. It sets background activity. Holding a single granule affects only this local replay. The pore, cargo and clock are enlarged.",
    replay: {
      name: "Acinar release",
      span: 13,
      start: 0.389,
      label: (t) =>
        t < 0.2
          ? "Stored"
          : t < 0.31
            ? "Docked"
            : held
              ? "Held shut"
              : t < 0.449
                ? "Pore opens"
                : t < 0.61
                  ? "Release"
                  : t < 0.86
                    ? "In the duct"
                    : "Leaving",
    },
  };
}
export function acinusSteps(held: boolean): Moment[] {
  return [
    {
      start: 0,
      at: 0.04,
      name: "Stored",
      what: "An enlarged granule at the left holds a packet of digestive proteins.",
    },
    {
      start: 0.2,
      at: 0.252,
      name: "Contact",
      what: "The sac approaches the cell membrane facing the shared cavity.",
    },
    {
      start: 0.31,
      at: 0.386,
      name: held ? "Held shut" : "Open pore",
      what: held
        ? "The two membranes stay separate. The contents cannot escape."
        : "The membranes join. A small pore opens to the fluid outside.",
    },
    {
      start: 0.449,
      at: 0.54,
      name: held ? "Retained" : "Empty",
      what: held
        ? "The gold packet stays in its cell. Other cells still release material."
        : "The proteins leave the granule through the pore. Watch the gold plume enter the shared fluid.",
    },
    {
      start: 0.61,
      at: 0.702,
      name: held ? "Fluid only" : "In duct",
      what: held
        ? "Duct fluid still moves. The gold plume is missing."
        : "The spent sac flattens into the membrane. Duct fluid carries the proteins toward the intestine.",
    },
    {
      start: 0.86,
      at: 0.944,
      name: "Onward",
      what: held
        ? "Allow fusion to restore the missing contribution."
        : "The juice leaves this duct. Continue to the larger ducts and the first bend of the intestine.",
    },
  ];
}
