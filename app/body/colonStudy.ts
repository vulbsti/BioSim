import type { Study, Site } from "./depth";
import type { ColonState } from "../simulation/colon";
const sites: Site[] = [
  {
    id: "pouch",
    name: "Pouches",
    color: "#d97169",
    note: "Muscle contractions mix the contents in short pockets called haustra. Occasional larger movements propel them along the colon.",
  },
  {
    id: "lining",
    name: "Lining",
    color: "#f2aaa2",
    note: "The lining has tiny pits called crypts. It absorbs salts and water. Its mucus layer helps the contents slide along.",
  },
  {
    id: "water",
    name: "Fluid",
    color: "#94deec",
    note: "Water follows absorbed salts across the lining. Watch the liquid level fall. A shorter stay leaves more fluid in the material that reaches the rectum.",
  },
  {
    id: "fibre",
    name: "Fibre",
    color: "#edbb51",
    note: "Some fibre passes through the small intestine undigested. Microbes in the colon break down this fermentable part. Watch the gold strands shorten.",
  },
  {
    id: "gas",
    name: "Gas",
    color: "#faf1b9",
    note: "As microbes ferment fibre, they release gases and make short-chain fatty acids. Bubbles suggest activity. Their volume and composition are unknown.",
  },
];
export function colonStudy(parent: string, target: string): Study {
  const s = sites.find((s) => s.id === target);
  return {
    kind: "colon",
    parent: parent || "large",
    target: s?.id ?? "",
    sites,
    back: parent.startsWith("passage") || parent.startsWith("tunnel") ? "Small intestine" : "Intestine",
    opening: "Open the colon",
    title: s?.name ?? "After the small intestine",
    note:
      s?.note ??
      "Follow a sample through the colon. The gold fibres get shorter and the liquid recedes. Compare how much water leaves the sample during a short or long stay.",
    scope: "Tagged sample",
    metrics: ["gut"],
    reading: () => "",
  };
}
export function atSample(d: Study, f: ColonState) {
  d.colon = f;
  if (d.kind === "flora") {
    if (["fibre", "fuel", ""].includes(d.target)) {
      if (!f.withFibre)
        d.note =
          "These microbes are still here. With no tagged fibre to break down, you won’t see products from this sample. Try adding fibre.";
      else if (!f.fibre)
        d.note = f.filled
          ? "The sample has passed. To see microbes turn fibre into fuel, rewind to hour 6."
          : "The sample has not arrived. Jump to hour 6.";
    }
    return;
  }
  if (f.passed > 0.9999) {
    const rectum = {
      id: "pouch",
      name: "Rectum",
      color: "#d97169",
      note: "The wider rectal ampulla holds the remainder. The pouches of the colon have given way to a smoother wall.",
    };
    d.sites = [rectum, ...d.sites.slice(1)];
    if (d.target === "pouch") {
      d.title = rectum.name;
      d.note = rectum.note;
    } else if (!d.target) {
      d.title = "What reached the rectum?";
      d.note =
        "The sample holds " +
        f.retained.toFixed(1) +
        " mL of fluid" +
        (f.withFibre ? " and " + f.residue.toFixed(2) + " g of fibre" : "") +
        ". Compare the same sample after " +
        (f.fast ? "more" : "less") +
        " time for absorption.";
    }
  }
  if (!f.filled) d.note = "The sample has yet to arrive. Move to hour 6 to see it enter the colon.";
  else if (!f.withFibre && ["fibre", "gas", ""].includes(d.target))
    d.note =
      "There is no added fibre in this trial. Water can still leave the sample. Add fibre to see fermentation.";
  else if (!f.breakdown && d.target === "gas")
    d.note =
      "The sample has left the colon. The model stops tracking fermentation here. Rewind to 6 hours for gas bubbles.";
}
const patch: Site[] = [
  {
    id: "flora",
    name: "Microbes",
    color: "#3cdaca",
    note: "These enlarged neighbours live on the lumen side of the mucus barrier. Some can use parts of the meal that our own enzymes cannot break down.",
  },
  {
    id: "fibre",
    name: "Fibre",
    color: "#ecaf4e",
    note: "Gold strands represent fermentable fibre. Microbes use the fragments. Watch the bundle shrink over hours, then remove the fibre.",
  },
  {
    id: "fuel",
    name: "Butyrate",
    color: "#ffe59c",
    note: "Butyrate is one of the short-chain fatty acids microbes make. Follow the short gold chains across the mucus. Lining cells can use them for energy.",
  },
  {
    id: "mucus",
    name: "Mucus",
    color: "#96dcd8",
    note: "Dense inner mucus separates the lining from most microbes. Small dissolved molecules can pass through. The outer mucus is looser.",
  },
  {
    id: "goblet",
    name: "Goblet cells",
    color: "#b4ead4",
    note: "Goblet cells release mucins. These molecules take up water and form a protective gel. Look for pale sacs releasing their contents.",
  },
  {
    id: "crypt",
    name: "Crypts",
    color: "#d58278",
    note: "These openings lead into glands that extend down into the tissue. The colonic surface has no finger-like villi.",
  },
  {
    id: "cells",
    name: "Lining",
    color: "#c0766c",
    note: "Colonocytes absorb salts, water and microbial products. The glow shows where the illustrated butyrate enters these cells.",
  },
];
export function floraStudy(parent: string, target: string): Study {
  const site = patch.find((s) => s.id === target);
  return {
    kind: "flora",
    parent: parent || "colon",
    target: site?.id ?? "",
    sites: patch,
    back: "Colon",
    title: site?.name ?? "How fibre feeds the lining",
    note:
      site?.note ??
      "Look for microbes around the gold strands. Short chains of butyrate cross the pale mucus layer to reach the cells below. Switch fibre off to see which activity depends on it.",
    scope: "Colon · magnified",
    metrics: ["gut"],
    reading: () => "",
  };
}
