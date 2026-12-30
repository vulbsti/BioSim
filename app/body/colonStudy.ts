import type { Moment } from "./replaySteps";
import type { Study, Site } from "./depth";
import { fibreDose, smallBowelDelay, type ColonState } from "../simulation/colon";
import { uptakeSource } from "./mealRoute";
import { address, unpackStudy } from "./studyAddress";

export function ilealPassage(view: string) {
  return view.startsWith("tunnel~") && uptakeSource(view) === "ileum";
}

export function laterPassage(view: string) {
  return address("colon-path", address("colon-path", view)) + "~~inside";
}

// The later clock has whole-minute stops. Keep only pulses that have
// already left the model stomach by the held time.
export function laterMinute(seconds: number) {
  return smallBowelDelay * 60 + Math.floor(seconds / 60);
}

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
    note: "Water follows absorbed salts through the lining. Blue marks the fluid. The pulse through the cut edge shows uptake while the sample is in contact.",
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
    back: parent.startsWith("colon-path")
      ? "Whole colon"
      : parent.startsWith("passage") || parent.startsWith("tunnel")
        ? "Small intestine"
        : "Intestine",
    opening: "Open the colon",
    title: s?.name ?? "After the small intestine",
    note:
      s?.note ??
      "Blue shows water in the sample. Watch it recede as the lining absorbs water. The gold strands shorten as microbes break down fibre.",
    scope: "Tagged sample",
    metrics: ["gut"],
    reading: () => "",
  };
}
export function sampleReading(d: Study, f: ColonState) {
  if (!f.filled) return "The first of this sample arrives after hour 4.";
  if (d.kind === "flora" || d.target === "fibre" || d.targetGroup === "fibre" || d.target === "gas") {
    if (!f.withFibre) return "No added fibre in this sample. Background microbes remain.";
    return (
      f.fermented.toFixed(2) +
      " g fermented · " +
      f.fibre.toFixed(2) +
      " g in the colon" +
      (f.residue > 0 ? " · " + f.residue.toFixed(2) + " g reached the rectum" : "")
    );
  }
  return (
    f.recovered.toFixed(1) + " mL absorbed · " + (f.water + f.retained).toFixed(1) + " mL still in the sample"
  );
}
export function atSample(d: Study, f: ColonState) {
  if (d.cellFuel) return;
  d.colon = f;
  if (d.kind === "colon-path") {
    if (d.lumen) {
      const place = stretchAt(sampleStation(f));
      const name = place.name + (place.id === "cecum" || place.id === "rectum" ? "" : " colon");
      if (!d.target) d.title = "Inside the " + name.toLowerCase();
      if (!f.filled)
        d.note =
          "The first material has yet to arrive. Drag the lower clock to hour 6 to meet the sample in the colon.";
      else if (d.target === "gas")
        d.note =
          f.breakdown > 0
            ? "Microbes are using " +
              f.breakdown.toFixed(2) +
              " g of tagged fibre per hour across this sample. The bubbles illustrate activity. Gas amounts and locations are unknown."
            : !f.withFibre
              ? "No tagged fibre remains to ferment. The background microbes are still here."
              : "This sample has left the colon. Rewind to see bubbles while microbes use the fibre.";
      else if (d.targetGroup === "fibre") {
        const present = strandNumber(d.target)! < strandsPresent(f);
        d.note = !f.withFibre
          ? "The sample has no added fibre. Add fibre to compare at the same instant."
          : !present
            ? "This strand is no longer shown. Rewind or choose a different strand. The model tracks fibre across the whole sample."
            : f.breakdown > 0
              ? "This strip of plant tissue is one example. Choose At the edge to see microbes break down a torn plant wall. The whole sample holds " +
                f.fibre.toFixed(2) +
                " g of tagged fibre."
              : "This strand reached the rectum. Rewind to see microbial activity in the colon.";
      } else if (!f.withFibre && d.target === "fibre")
        d.note = "This sample has no added fibre. Choose Microbes to add it back.";
      else if (d.target === "fibre")
        d.note =
          (f.fibre + f.residue).toFixed(2) +
          " g of the original 8 g remain in this sample. Choose Microbes to see what becomes of the rest.";
      else if (d.target === "fluid")
        d.note =
          f.uptake > 0
            ? "Watch the waterline move down the folds. A green pulse marks uptake along the wet lining. Choose Water uptake to follow it through the wall."
            : "This fluid remains in the sample after transit. The uptake pulse has stopped. Rewind to hour 6 to see the lining at work.";
      else if (d.target === "sample")
        d.note =
          "The sample still holds " +
          (f.water + f.retained).toFixed(1) +
          " mL of fluid. " +
          f.recovered.toFixed(1) +
          " mL has crossed the wall since arrival.";
      else if (d.target === "lining")
        d.note =
          f.uptake > 0
            ? "The lining is taking up " +
              f.uptake.toFixed(1) +
              " mL of water per hour across the whole sample. The wet sheen shows contact with the wall."
            : "The lining has recovered " +
              f.recovered.toFixed(1) +
              " mL of water from the sample. Rewind to see water crossing earlier.";
      else if (f.passed > 0.9999)
        d.note =
          "The sample has reached the rectum. The wall is smoother here. Switch between 8 and 20 hours to compare how much fluid is left.";
      else if (!d.target)
        d.note =
          "The sample moves between folds as the wall draws out water. Look along the gold strands of fibre or choose Microbes to see what happens at the surface. The bottom clock moves you with the sample.";
      if (
        !d.target &&
        f.filled &&
        f.passed < 0.99999 &&
        f.withFibre &&
        ilealPassage(unpackStudy(d.parent).parent)
      )
        d.note =
          "The ileum empties into the cecum. This separate fluid and fibre sample follows the meal’s stomach emptying with an assumed four-hour delay. Choose a gold strand to see the microbes at work.";
      if (!d.target && f.filled && !f.withFibre)
        d.note =
          "No added fibre. The wall still draws water out of the sample. Choose Microbes to add fibre or follow the water by selecting the lining.";
      return;
    }
    if (!d.target) {
      if (!f.filled)
        d.note =
          "The end of the small intestine meets the cecum. Move ahead to see the first material arrive just after hour four.";
      else if (f.passed > 0.9999)
        d.note =
          "The rectum now holds " +
          f.retained.toFixed(1) +
          " mL from the sample. Change the time in the colon and watch how much reaches the end.";
      else
        d.note =
          "The amber sample shows approximate progress. Watch the lining recover water as the contents move. Open sample to see the material up close.";
    }
    return;
  }
  if (d.kind === "colon-wall") {
    if (d.mucusStep) return;
    if (!f.uptake && ["", "water", "salt"].includes(d.target)) {
      d.note = f.filled
        ? "The sample has passed. Its uptake cue has stopped. Blood still flows beneath the surface. Go to 6h to see the crossing."
        : "The tagged sample is still upstream. Go to 6h to watch water cross into the tissue.";
    } else if (d.waterStep && !d.target) {
      d.note =
        "Follow gold ions through a cell. Blue marks water moving between two cells into the fluid around red blood cells. This is one possible route. The total below covers the whole sample.";
    } else if (!d.target && f.uptake) {
      d.note =
        "Gold marks salt absorption. Water follows by osmosis in blue. The whole sample is losing " +
        f.uptake.toFixed(1) +
        " mL per hour. These are enlarged examples.";
    }
    return;
  }
  if (d.kind === "flora") {
    if (d.fuelStep && !f.breakdown) {
      d.fuelStep = false;
      d.sites = patch;
      if (contents.some((c) => c.id === d.target)) d.target = "";
      d.replay = undefined;
      if (!d.target) d.title = "How fibre feeds the lining";
    }
    d.reading = () => sampleReading(d, f);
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
  if (d.target === "water" && f.filled) {
    d.note =
      f.uptake > 0
        ? "The blue layer follows the fluid in this sample. Its contact with the lining pulses as water leaves at " +
          f.uptake.toFixed(1) +
          " mL per hour. The color is a guide."
        : f.retained.toFixed(1) +
          " mL of fluid reached the rectum. The model stops tracking uptake here. Try the other transit time.";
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
    note: "The torn honeycomb is an example of plant cell walls. Microbes can break down some of their fibre. Watch the piece shrink over hours, then remove the tagged fibre.",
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
export const fibreSteps: Moment[] = [
  {
    start: 0,
    at: 0.117,
    name: "At the torn edge",
    what: "Some plant fibre reaches the colon. These enlarged rings show part of one sugar chain in a plant wall.",
  },
  {
    start: 0.158,
    at: 0.205,
    name: "A smaller piece",
    what: "Microbial enzymes break the chains into smaller sugars. Watch two rings break away and enter the green microbe.",
  },
  {
    start: 0.265,
    at: 0.326,
    name: "Inside the microbe",
    what: "Look inside the green microbe. It breaks down sugar in many steps. The gold pairs mark carbon atoms. Their carriers are hidden.",
  },
  {
    start: 0.358,
    at: 0.391,
    name: "Making butyrate",
    what: "The two pairs join. After further reactions their four carbons form the backbone of butyrate. Microbes can share this work.",
  },
  {
    start: 0.43,
    at: 0.472,
    name: "Butyrate leaves",
    what: "The gold chain is a new molecule. Its four gold carbons and two orange oxygens mark butyrate, one possible product. Hydrogens are hidden.",
  },
  {
    start: 0.549,
    at: 0.686,
    name: "Through mucus",
    what: "The small molecule moves through the wet mucus. The much larger microbial cells stay on the far side in this example.",
  },
  {
    start: 0.808,
    at: 0.911,
    name: "Fuel for the lining",
    what: "Watch the section open. Butyrate passes through the brush border into a cell of the lining. This is one example of uptake.",
  },
  {
    start: 0.942,
    at: 0.976,
    name: "Inside the cell",
    what: "The folded shapes are mitochondria. They help the cell use oxygen and energy from butyrate to make ATP. Amber marks the active folds.",
  },
];
const contents: Site[] = [
  {
    id: "acetyl",
    name: "Carbon pairs",
    color: "#ffcf4a",
    note: "Each gold pair shows two carbons from an acetyl group. In one fermentation pathway two such groups join. Further reactions produce butyrate. The replay skips intermediate molecules and can stand for work shared by several microbes.",
  },
  {
    id: "mitochondria",
    name: "Mitochondria",
    color: "#ffb352",
    note: "These compartments help extract energy from butyrate. Folds in the inner membrane hold machinery that helps make ATP, a usable form of energy for the cell.",
  },
  {
    id: "nucleus",
    name: "Nucleus",
    color: "#a36a9d",
    note: "The nucleus contains the cell’s DNA. The darker spot is a nucleolus, where parts of the cell’s protein-making machinery are assembled.",
  },
];
export function floraStudy(parent: string, target: string, fuelStep = false): Study {
  const sites = fuelStep ? [...patch, ...contents] : patch;
  const site = sites.find((s) => s.id === target);
  return {
    kind: "flora",
    fuelStep,
    replay: fuelStep
      ? {
          name: "Follow fibre to fuel",
          span: 19,
          start: 0.119,
          label: (t) => fibreSteps.findLast((s) => s.start <= t)!.name,
        }
      : undefined,
    parent: parent || "colon",
    target: site?.id ?? "",
    sites,
    back: parent.startsWith("flora~")
      ? "Back to microbes"
      : parent.startsWith("colon-wall")
        ? "Water uptake"
        : parent.startsWith("colon-path~") && parent.endsWith("~inside")
          ? "Inside colon"
          : "Colon",
    title: site?.name ?? (fuelStep ? "From fibre to fuel" : "How fibre feeds the lining"),
    note:
      site?.note ??
      (fuelStep
        ? "Follow one example from a plant wall to a cell in the colon. The drawing enlarges the molecules and cells separately."
        : "Watch the microbes on a torn piece of plant tissue. Short chains of butyrate cross the pale mucus layer to reach the cells below. Switch fibre off to see which activity depends on it."),
    scope: "Colon · magnified",
    metrics: ["gut"],
    reading: () => "",
  };
}

// The later experiment supplies aggregate contact time and recovery.
// Stations and region boundaries only locate the illustration on this atlas.
export const stretches = [
  {
    id: "cecum",
    end: 0.056,
    name: "Cecum",
    note: "The end of the small intestine enters this pouch. Material that escaped digestion arrives here along with fluid. The narrow blind branch is the appendix.",
  },
  {
    id: "ascending",
    end: 0.21,
    name: "Ascending",
    note: "This stretch climbs the body’s right side. The pouches mix the contents. The lining absorbs salts and water as the material spends time here.",
  },
  {
    id: "transverse",
    end: 0.493,
    name: "Transverse",
    note: "Below the liver, the colon bends across the abdomen. Contractions mix the material and sometimes propel it farther. The sample shows average progress.",
  },
  {
    id: "descending",
    end: 0.704,
    name: "Descending",
    note: "After the bend near the spleen, the colon runs down the body’s left side. Watch the sample change as the lining recovers more water.",
  },
  {
    id: "sigmoid",
    end: 0.89,
    name: "Sigmoid",
    note: "This curved section connects the descending colon to the rectum. Material can collect here between larger propulsive movements.",
  },
  {
    id: "rectum",
    end: 1,
    name: "Rectum",
    note: "The rectum holds the material left after transit. Compare how much fluid reaches it with a shorter or longer stay in the colon.",
  },
];
export function stretchAt(station: number) {
  return stretches.find((s) => station <= s.end) ?? stretches[stretches.length - 1];
}
export function sampleStation(f: ColonState) {
  return 0.024 + 0.947 * f.progress;
}
export const strandLimit = 116;
export function strandNumber(target: string) {
  if (!/^strand-[1-9]\d{0,2}$/.test(target)) return;
  const id = Number(target.slice(7)) - 1;
  return id < strandLimit ? id : undefined;
}
export function strandsPresent(f: ColonState) {
  return Math.min(strandLimit, Math.ceil(strandLimit * Math.sqrt((f.fibre + f.residue) / fibreDose)));
}
const innerSites: Site[] = [
  { id: "lining", name: "Lining", note: "Water and salts cross this mucus-covered surface." },
  {
    id: "folds",
    name: "Folds",
    note: "Crescent-shaped folds separate the pouches. The shape of a pouch changes as the muscle in its wall contracts.",
  },
  { id: "fluid", name: "Fluid", note: "Water leaves the sample as it moves." },
  { id: "sample", name: "Contents", note: "The sample moves between pouches." },
  { id: "fibre", name: "Fibre", note: "Follow the gold plant fibres to the microbes using them." },
  { id: "gas", name: "Gas", note: "Bubbles mark fermentation of tagged fibre." },
];
export function colonPathStudy(parent: string, target: string, inside = false): Study {
  if (inside) {
    const strand = strandNumber(target);
    const site = innerSites.find((s) => s.id === (strand === undefined ? target : "fibre"));
    return {
      kind: "colon-path",
      lumen: true,
      parent: parent.startsWith("colon-path~") && !parent.endsWith("~inside") ? parent : "colon-path~large",
      target: strand !== undefined ? target : (site?.id ?? ""),
      targetGroup: strand !== undefined ? "fibre" : undefined,
      sites: innerSites,
      opening: "Travel along the sample",
      title: strand !== undefined ? "Fibre strand" : (site?.name ?? "Inside the colon"),
      back: "Whole colon",
      scope: "Fitted passage · whole sample",
      metrics: ["gut"],
      note: site?.note ?? "Ride with the sample.",
      reading: () => "",
    };
  }
  const s = stretches.find((o) => o.id === target);
  return {
    kind: "colon-path",
    parent: parent || "large",
    target: s?.id ?? "",
    sites: stretches,
    opening: "Open the large intestine",
    title: s
      ? ["ascending", "transverse", "descending", "sigmoid"].includes(s.id)
        ? s.name + " colon"
        : s.name
      : "Through the colon",
    back: ilealPassage(parent) ? "Back to ileum" : "Intestine",
    scope: "Illustrated position · whole sample",
    metrics: ["gut"],
    note:
      s?.note ??
      "Watch the sample travel from the small intestine to the rectum. Open it for a closer look at the material and microbes.",
    reading: () => "",
  };
}

const uptakeSites: Site[] = [
  {
    id: "water",
    name: "Water",
    color: "#70e6ff",
    note: "Water follows the gradient created as the lining absorbs salts. Blue shows one path between cells, into tissue fluid and then the plasma around red blood cells.",
  },
  {
    id: "salt",
    name: "Salt",
    color: "#ffca54",
    note: "The lining takes up ions, including sodium. Gold marks salt moving from the contents into the tissue. This helps draw water across.",
  },
  {
    id: "cells",
    name: "Surface cells",
    color: "#ffa286",
    note: "Absorptive cells line the surface between pits. The short brush on each cell faces the contents of the bowel.",
  },
  {
    id: "crypt",
    name: "Crypts",
    color: "#e47668",
    note: "The surface folds inward to make tubular glands called crypts. New cells grow near their closed ends and replenish the lining.",
  },
  {
    id: "goblet",
    name: "Goblet cells",
    color: "#9eddbf",
    note: "Tap a pale cup to hold one cell, or choose See release for an example. The cell releases mucins. They take up water and spread into a protective gel.",
  },
  {
    id: "mucus",
    name: "Mucus",
    color: "#80c2ca",
    note: "A wet gel coats the surface. It helps separate microbes from the cells underneath while letting small dissolved substances move through.",
  },
  {
    id: "blood",
    name: "Blood",
    color: "#ed5b60",
    note: "Capillaries surround the glands under the surface. Water reaches the tissue fluid and can enter these vessels. Red cells keep passing after this sample leaves.",
  },
  {
    id: "support",
    name: "Tissue",
    color: "#c47c6c",
    note: "Loose connective tissue fills the space between glands and surrounds the vessels. The front is cut back so you can see where the blood runs.",
  },
];
// Stable, one-based addresses in this illustrative three-gland field.
// Each cell keeps its number as the section moves through the tissue.
export const gobletCount = 220;
export function gobletNumber(target: string) {
  if (!/^cup-[1-9]\d{0,2}$/.test(target)) return;
  const n = Number(target.slice(4));
  return n <= gobletCount ? n : undefined;
}
export function colonWallStudy(parent: string, target: string, waterStep = false): Study {
  const cup = gobletNumber(target);
  const site = uptakeSites.find((s) => s.id === (cup ? "goblet" : target));
  return {
    kind: "colon-wall",
    waterStep,
    parent: parent || "colon",
    target: cup ? target : (site?.id ?? ""),
    targetGroup: cup ? "goblet" : undefined,
    sites: uptakeSites,
    back: waterStep
      ? "Glands"
      : parent.startsWith("flora")
        ? "Microbes"
        : parent.startsWith("colon-path")
          ? "Inside colon"
          : "Colon",
    opening: waterStep ? "Trace water across the lining" : "Open colon glands",
    title: cup
      ? "One goblet cell"
      : (site?.name ?? (waterStep ? "From the bowel to blood" : "Where does the water go?")),
    note: cup
      ? "The pale cup stores mucins. Watch the patch swell into gel at the open end. The purple nucleus sits at the narrow end. This release is an illustration."
      : (site?.note ?? "Look beneath the surface where the lining meets blood."),
    scope: "Illustrative colon lining",
    metrics: ["gut"],
    reading: () => "",
  };
}

export const mucinSteps: Moment[] = [
  {
    start: 0,
    at: 0.11,
    name: "In the cup",
    what: "The cell stores mucins in small, tightly packed granules. The opening faces up, toward the bowel.",
  },
  {
    start: 0.24,
    at: 0.34,
    name: "Release",
    what: "Granules near the opening release their contents. Watch the pale material emerge above the cell.",
  },
  {
    start: 0.45,
    at: 0.61,
    name: "Taking up water",
    what: "Outside the cell, the packed mucins expand as they take up water.",
  },
  {
    start: 0.74,
    at: 0.92,
    name: "Protective gel",
    what: "The expanded mucins help form a gel over the lining. Some granules are still stored in the cell.",
  },
];
const mucusSites: Site[] = [
  {
    id: "granules",
    name: "Granules",
    color: "#9be2c6",
    note: "Mucins fit inside these small packets in a compact form. Only some packets release their contents in this example.",
  },
  {
    id: "mouth",
    name: "Opening",
    color: "#ffbe91",
    note: "This is the side of the goblet cell facing the bowel. Stored material comes out here.",
  },
  {
    id: "gel",
    name: "Gel",
    color: "#6ecdc8",
    note: "The newly released mucins expand and join the wet coating over the cells. This illustration shows one small contribution to that coating.",
  },
  {
    id: "nucleus",
    name: "Nucleus",
    color: "#bb91bf",
    note: "The nucleus lies below the space filled with mucus granules. It stays in the cell during release.",
  },
  {
    id: "cells",
    name: "Lining",
    color: "#de8873",
    note: "The gel covers the tops of neighbouring cells as well as the cell that supplied it.",
  },
];
export function gobletStudy(parent: string, target: string): Study | null {
  const [name, , source, mode] = parent.split("~");
  if (name !== "colon-wall" || mode || !source) return null;
  const cup = gobletNumber(source);
  if (!cup && source !== "goblet" && source !== "mucus") return null;
  const site = mucusSites.find((s) => s.id === target);
  return {
    kind: "colon-wall",
    parent,
    back: "Glands",
    mucusStep: cup ?? 137,
    target: site?.id ?? "",
    sites: mucusSites,
    title: site?.name ?? "How mucus forms",
    note:
      site?.note ??
      (cup
        ? "Your cell is turned upright and opened along its length."
        : "One example from the central gland is turned upright.") +
        " Follow a release at a fixed meal hour. The timing and amounts are illustrative.",
    scope: "One goblet cell",
    metrics: ["gut"],
    reading: () => "Illustrative release · meal time held",
    replay: {
      name: "Follow mucus release",
      span: 10,
      start: 0.11,
      label: (t) => mucinSteps.findLast((s) => s.start <= t)!.name,
    },
  };
}
