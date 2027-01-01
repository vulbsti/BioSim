import { unpackStudy } from "./studyAddress";
import { display, type Frame } from "./model";
import type { Study, Site } from "./depth";
import { chosenSkin } from "./skinSite";
import { loopNumber, usualLoop } from "./dermalLoops";
import { sat } from "./tissue";
export function glandState(f: Frame) {
  return {
    // A relative indication of material left along the drying rim.
    // The runoff fraction takes its dissolved sodium away with it.
    residue: sat((f.saltSweat * f.efficiency) / 145),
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
    note: "Follow the ringed red cell up a loop in the dermis, just beneath the outer skin. It turns and returns to a draining vessel. The skin tint and pace reflect blood flow to the entire skin. Neither shows a local temperature.",
  },
  {
    id: "drop",
    trace: "sweat",
    name: "Sweat",
    color: "#79cffe",
    note: "Sweat wells up at the pore and spreads across the skin. Water that runs off leaves without the cooling effect of evaporation. The enlarged film shows an example wetting cycle.",
  },
  {
    id: "salt",
    trace: "saltSweat",
    name: "Salt",
    color: "#fff0c9",
    note: "Water evaporates and leaves salt behind. Runoff carries dissolved salt away. Both count as sodium lost from the body. Magnify the pore and scrub time to see the drying rim build up.",
  },
  {
    id: "mist",
    trace: "cooling",
    name: "Vapor",
    color: "#98f6f0",
    note: "The faint shimmer marks invisible water vapor. Evaporation draws heat from the skin. Compare cooling while the air temperature stays fixed.",
  },
];
export function upstreamSweat(scene: Study | null) {
  const from = scene?.kind === "body-water" ? unpackStudy(scene.parent) : null;
  const parent = from?.name === "sweat" ? from.parent : scene?.kind === "sweat" ? scene.parent : "";
  const duct = parent.startsWith("sweat-duct~") ? parent : undefined;
  const source = duct ? unpackStudy(duct).parent : scene?.kind === "sweat-duct" ? scene.parent : "";
  return { duct, coil: source.startsWith("sweat-coil~") ? source : undefined };
}
export function sweatStudy(parent: string, target: string, sample?: string): Study {
  const skinLoop = target === "vessel" ? (loopNumber(sample) ?? usualLoop) : undefined;
  const site = parts.find((s) => s.id === target);
  const patch = chosenSkin(parent);
  const skinBead = patch?.bead;
  const skinFate =
    skinBead === undefined && (sample === "drying" || sample === "sliding") ? sample : undefined;
  const dries = skinFate === "drying";
  return {
    kind: "sweat",
    skinLoop,
    skinBead,
    skinFate,
    skinSource: patch?.source,
    sites: parts,
    parent,
    target: site?.id ?? "",
    title:
      site?.name ??
      (skinFate
        ? dries
          ? "A bead evaporates"
          : "A bead runs off"
        : skinBead !== undefined
          ? "At the sweat pore"
          : "Sweat gland"),
    scope: "Whole skin and body",
    back:
      parent === "body"
        ? "Back to body"
        : parent.startsWith("sweat-duct")
          ? "Back to duct"
          : parent.startsWith("heat-path")
            ? "Back to signal"
            : "Back to skin",
    opening: "Open the skin",
    note:
      (skinFate && target === "drop"
        ? dries
          ? "Watch the rim retreat. Water escapes into the air while the salt stays on the skin."
          : "The bead stretches as it slides down, carrying water and dissolved salt away."
        : undefined) ??
      site?.note ??
      (skinFate
        ? dries
          ? "Water leaves as invisible vapor, taking heat with it. Watch the bead shrink and the enlarged salt crystals appear along its edge."
          : "Watch the bead pull away from the pore. The liquid carries dissolved salt off the patch. That water leaves without evaporating here."
        : undefined) ??
      (skinBead !== undefined
        ? "Follow the bead at this example pore. Scrub back to its first appearance, or open Full gland to trace the fluid from the coil. The cooling rate covers all the skin."
        : parent.startsWith("sweat-duct")
          ? "Sweat beads at the pore. This view returns to whole-skin rates. The forearm patch does not set these values."
          : "Follow the blue highlight from the coil up the duct. A new bead spreads at the pore as earlier sweat drains. The shimmer marks invisible vapor. At the pore, One bead starts with the more common outcome for this setting. Try both at the same instant."),
    metrics:
      target === "salt"
        ? ["saltSweat", "saltUrine", "sodiumLoss", "cooling"]
        : ["sweat", "cooling", "skinFlow", "temp"],
    reading: (f) =>
      skinLoop !== undefined
        ? "Skin flow " +
          display(f, "skinFlow") +
          " L/min. The loop and red cells are enlarged. The replay illustrates direction, not measured cell speed."
        : target === "salt"
          ? "The whole skin loses " +
            display(f, "saltSweat") +
            " mg of sodium in sweat. The enlarged crystals illustrate drying. This example assumes 25 mmol of sodium per liter of sweat."
          : (skinFate ? "One possible ending. Across the body, " : "") +
            Math.round(f.efficiency * 100) +
            "% evaporation assumed. " +
            display(f, "cooling") +
            " W of cooling. " +
            display(f, "runoff") +
            " mL of sweat has run off since the start.",
  };
}
