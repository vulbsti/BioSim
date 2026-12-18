import { display, type Frame } from "./model";
import type { Study, Site } from "./depth";
import { sat } from "./tissue";
export function glandState(f: Frame) {
  return {
    production: sat(f.sweat / 8),
    perfusion: sat((f.skinFlow - 0.29) / 0.16),
    cooling: sat(f.cooling / 210),
    runoff: sat(((1 - f.efficiency) * f.sweat) / 6),
  };
}
const parts: Site[] = [
  {
    id: "coil",
    trace: "sweat",
    name: "Gland",
    note: "The coiled bottom of this sweat gland secretes fluid. It works harder in the Heat and Exercise experiments.",
  },
  {
    id: "passage",
    trace: "sweat",
    name: "Duct",
    note: "The duct carries sweat to the pore. Its cells take back some salt. The model follows water through this passage.",
  },
  {
    id: "skin",
    trace: "temp",
    name: "Skin",
    note: "The outer layer, the epidermis, protects the tissue beneath. The duct spirals through this layer and opens at a pore.",
  },
  {
    id: "vessel",
    trace: "skinFlow",
    name: "Blood",
    note: "Tiny vessels bring warm blood close to the surface. Their visible motion follows the change in total skin blood flow.",
  },
  {
    id: "drop",
    trace: "sweat",
    name: "Sweat",
    color: "#79cffe",
    note: "Sweat emerges at the pore. Droplets that stay liquid or run off carry water away without the cooling effect of evaporation.",
  },
  {
    id: "mist",
    trace: "cooling",
    name: "Vapor",
    color: "#98f6f0",
    note: "The fine mist stands for invisible water vapor. Evaporation draws heat from the skin. Compare cooling while the air temperature stays fixed.",
  },
];
export function sweatStudy(parent: string, target: string): Study {
  const site = parts.find((s) => s.id === target);
  return {
    kind: "sweat",
    sites: parts,
    parent,
    target: site?.id ?? "",
    title: site?.name ?? "Sweat gland",
    scope: "Whole skin and body",
    back: "Back to skin",
    opening: "Open the skin",
    note:
      site?.note ??
      "Watch sweat rise through the coiled gland and bead at the pore. Compare fine vapor rising with water that runs down the surface.",
    metrics: ["sweat", "cooling", "skinFlow", "temp"],
    reading: (f) =>
      Math.round(f.efficiency * 100) +
      "% evaporation assumed. " +
      display(f, "cooling") +
      " W of cooling. " +
      display(f, "runoff") +
      " mL of sweat has run off since the start.",
  };
}
