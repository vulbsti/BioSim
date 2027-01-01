import { heldBrush } from "./brushStudy";
import { address, unpackStudy } from "./studyAddress";
import { circuitAt, circuitSource } from "./circuitStudy";
import { heldCircuit } from "./circuitStops";
import { sourceCarrier } from "./fibreExchange";
import type { Region } from "./organs";
import type { Case, Metric } from "./model";
import type outline from "./locations.json";
import type { Portion } from "./balance";
import { crossingPart, uptakeKinds, type Crossing } from "./absorptionStudy";
export const intervalMetric = (k: Metric) =>
  k === "removedInsulin" ||
  k === "splitting" ||
  k === "fatChange" ||
  k === "proteinGain" ||
  k === "clearance" ||
  k === "muscleCarbon" ||
  k === "carbonMade" ||
  k === "emptying" ||
  k.endsWith("Outflow") ||
  k.endsWith("Uptake") ||
  k === "absorption";
export type Location = keyof typeof outline;
export type Stop = {
  region: Region | null;
  view: string;
  name: string;
  measure: string;
  metric?: Metric;
  area?: Location;
  // Named additions preserve the numbers in older bookmarks.
  key?: string;
};
export type Path = {
  label: string;
  title: string;
  hint: string;
  stops: Stop[];
};

// The fold-level replay and the walk through the lumen share an anatomical
// scene. Bookmark them separately, including which material is crossing.
export function atLining(k: Crossing) {
  const { name, metric } = uptakeKinds[k];
  const label = { glucose: "Sugar uptake", amino: "Amino acid", fat: "Fat uptake", water: "Water uptake" }[k];
  return {
    region: "gut",
    key: "contact",
    view: `tunnel~tunnel!passage~uptake~${k}`,
    name: label,
    measure: name + " crossing",
    metric,
  } as const satisfies Stop;
}
// The same droplet is accessible from the intestinal opening as well
// as from the ducts. The entrance determines the return trip.
function atRegion(s: Stop, focus: Region | null) {
  return (
    s.region === focus ||
    (s.view.startsWith("mixing~") && (focus === "gut" || focus === "gallbladder" || focus === "liver"))
  );
}
function mealInlet(source: ReturnType<typeof unpackStudy>) {
  return source.name === "sinusoids" && unpackStudy(source.parent).parent === "sugar-body";
}
function fromFibre(source: ReturnType<typeof unpackStudy>) {
  return (
    source.name === "reserve" ||
    (source.name === "insulin-arrival" && unpackStudy(source.parent).name === "reserve")
  );
}
function sameScene(a: string, b: string, path: Path) {
  const scene = (v: string) => {
    const [kind, , part, material] = v.split("~");
    if (path.label === "Cooling") {
      // The old second stop opened a skin overview. A new visit
      // goes straight to the supplying capillaries on this section.
      if (kind === "activity" || (kind === "sweat" && part === "vessel")) return "skin-flow";
      if (kind === "sweat" && material === "drying") return "mist";
      if (kind === "sweat" && material === "sliding") return "drop";
      if (
        kind === "sweat" &&
        (part === "mist" || part === "drop") &&
        !unpackStudy(v).parent.startsWith("sweat-duct~")
      )
        return part;
      if (kind === "sweat" && unpackStudy(v).parent.startsWith("sweat-duct~")) return "arrival";
    }
    // The nasal section, both large and small airways and the duct
    // all lead to the air-sac stop. Exploring them stays on this breath.
    if (path.label === "Oxygen" && (kind === "air-entry" || kind === "bronchiole" || kind === "alveoli"))
      return "activity";
    // The gland and the enlarged current belong to the cutaway that
    // opened them. Protein has a separate gland stop of its own.
    if (kind === "gastric-fluid" || (kind === "gland" && path.label === "Carbs")) {
      const { parent } = unpackStudy(v);
      if (parent.split("~")[0] === "cutaway") return "cutaway";
    }
    if (path.label === "Protein" && (kind === "sinusoids" || kind === "sinusoid-wall")) {
      const inlet = kind === "sinusoids" ? unpackStudy(v) : unpackStudy(unpackStudy(v).parent);
      const section = unpackStudy(inlet.parent);
      if (inlet.name === "sinusoids" && section.name === "liver-cut" && section.parent === "protein-body")
        return "liver-cut";
    }
    if (path.label === "Carbs") {
      // A close-up belongs to the tissue that opened it. Entering the
      // same membrane from the circulating blood map is a side trip.
      const source = unpackStudy(unpackStudy(v).parent);
      if (kind === "branch-tip" && (source.name === "lobule" || source.name === "reserve"))
        return source.name;
      if (kind === "sinusoid-wall") {
        if (source.name === "lobule") return "lobule";
        if (mealInlet(source)) return "sinusoids";
      }
      if (kind === "store-glucose" && source.name === "sinusoid-wall") {
        const inlet = unpackStudy(source.parent);
        if (inlet.name === "lobule" || mealInlet(inlet)) return "lobule";
      }
      if (
        (kind === "insulin-arrival" && source.name === "reserve") ||
        (kind === "uptake" && fromFibre(source)) ||
        (kind === "store-glucose" && source.name === "uptake" && fromFibre(unpackStudy(source.parent)))
      )
        return "reserve";
    }
    if (kind !== "tunnel" || !material) return kind;
    // A wet mark locates the fold in the passage. Only a transfer
    // on that villus is the next stop.
    if (
      part !== "uptake" &&
      !(/^villus-\d+$/.test(part) && Object.hasOwn(uptakeKinds, material.split("-")[0]))
    )
      return kind;
    // Inspecting the brush, pump or blood beside the marked nutrient
    // stays at this stop. Switching material is still a detour.
    const [nutrient, piece, extra] = material.split("-");
    return "uptake/" + (extra === undefined && crossingPart(piece) ? nutrient : material);
  };
  return scene(a) === scene(b);
}
const bite: Stop = {
  region: "stomach",
  area: "mouth",
  view: "chew~body",
  name: "Chew the bite",
  measure: "Mouth · before the meal",
};
const swallow: Stop = {
  region: "stomach",
  area: "swallow",
  view: "swallow~body",
  name: "Follow a swallow",
  measure: "Throat · before intake",
};
const flavor: Path = {
  label: "Flavor",
  title: "What changes when you pinch your nose?",
  hint: "Keep one bite in place. Follow sugar in saliva and aroma in air. Try pinching your nose in the second view.",
  stops: [
    bite,
    {
      region: "stomach",
      area: "mouth",
      view: "flavor~chew!body",
      name: "Compare both senses",
      measure: "Mouth and nose",
    },
    {
      region: "stomach",
      area: "mouth",
      view: "taste-bud",
      name: "Enter a taste bud",
      measure: "Sweetness · tongue",
    },
    {
      region: "stomach",
      area: "mouth",
      view: "smell-cells",
      name: "Find the smell cells",
      measure: "Aroma · upper nose",
    },
  ],
};
// Each transfer reuses the in-place vessel view. A named step keeps
// the numbered links on both sides stable as the route grows.
function drainage(metric: "taggedPortal" | "proteinPortal" | "lymphFat" | "waterUptake"): Stop {
  const fat = metric === "lymphFat",
    water = metric === "waterUptake";
  return {
    region: "vessels",
    view: "absorption-route",
    key: "drainage",
    metric,
    name: fat ? "Follow the lymph duct" : water ? "Trace gut veins" : "Follow portal blood",
    measure: fat
      ? "Meal fat in lymph"
      : water
        ? "Water crossing"
        : "Meal " + (metric === "proteinPortal" ? "amino acids" : "sugar") + " in portal blood",
    area: "small",
  };
}

// Keep the meal source in the return address. The same lobule opened
// as general anatomy has no tagged meal flowing through its branches.
const portalSection = address("liver-cut", "sugar-body", "portal");
const portalInlet = address("sinusoids", portalSection, "portal");
const sugar: Path = {
  label: "Carbs",
  title: "Where does the sugar go?",
  hint: "Follow the meal into the blood. The liver and muscles both store a share.",
  stops: [
    bite,
    swallow,
    {
      region: "stomach",
      view: "cutaway",
      name: "Mix the meal",
      measure: "Carbs in stomach",
      metric: "stomach",
    },
    {
      region: "stomach",
      view: "antrum~cutaway",
      name: "Watch the outlet",
      measure: "Carbs leaving",
      metric: "emptying",
    },
    {
      region: "gut",
      view: "bend~antrum!cutaway",
      name: "Round the bend",
      measure: "From stomach",
      metric: "emptying",
    },
    {
      region: "gut",
      view: "tunnel~passage",
      name: "Enter the intestine",
      measure: "Carbs remaining here",
      metric: "gut",
    },
    atLining("glucose"),
    {
      region: "gut",
      view: "villus~passage",
      name: "Cross the lining",
      measure: "In blood + tissues",
      metric: "mealCirculating",
    },
    drainage("taggedPortal"),
    {
      region: "liver",
      view: portalSection,
      name: "Open the liver",
      measure: "Portal glucose",
      metric: "portal",
    },
    {
      region: "liver",
      view: portalInlet,
      name: "Enter a lobule",
      measure: "Glucose in portal blood",
      metric: "portal",
    },
    {
      region: "liver",
      view: address("lobule", portalInlet),
      name: "See liver storage",
      measure: "Stored from meal",
      metric: "mealLiver",
    },
    delivery("mealCirculating"),
    {
      region: "muscle",
      area: "thighs",
      view: "reserve~inside",
      name: "Look in muscle",
      measure: "Stored in all muscle",
      metric: "mealMuscle",
    },
  ],
};
function delivery(metric: "mealCirculating" | "proteinCirculating"): Stop {
  return {
    region: null,
    view: "",
    key: "delivery",
    name: "Beyond the liver",
    measure: "In blood and tissue",
    metric,
  };
}
const protein: Path = {
  label: "Protein",
  title: "What happens to meal protein?",
  hint: "Follow the cuts in the stomach and intestine. See how the building blocks reach muscle, where new chains form.",
  stops: [
    {
      region: "stomach",
      view: "cutaway",
      name: "Mix the meal",
      measure: "Protein in stomach",
      metric: "stomachProtein",
    },
    {
      region: "stomach",
      view: "gland~cutaway",
      name: "Release acid and enzyme",
      measure: "Pepsin activity",
      metric: "activePepsin",
    },
    {
      key: "pepsin",
      region: "stomach",
      view: "pepsin~gland!cutaway!protein",
      name: "Watch pepsin cut",
      measure: "In shorter chains",
      metric: "stomachPeptides",
    },
    {
      region: "stomach",
      view: "antrum~cutaway",
      name: "Watch the outlet",
      measure: "Protein leaving",
      metric: "proteinOutflow",
    },
    {
      region: "gut",
      view: "bend~antrum!cutaway",
      name: "Enter the intestine",
      measure: "Protein remaining here",
      metric: "gutProtein",
    },
    {
      region: "gut",
      view: "proteolysis~passage",
      name: "Cut a peptide",
      measure: "Ready for uptake",
      metric: "proteinReady",
    },
    { region: "gut", view: "pept1~proteolysis!passage", name: "Cross as a pair", measure: "One lining cell" },
    atLining("amino"),
    {
      region: "gut",
      view: "villus~passage~uptake",
      name: "Reach the blood",
      measure: "Meal amino acids in portal blood",
      metric: "proteinPortal",
    },
    drainage("proteinPortal"),
    {
      region: "liver",
      key: "liver",
      view: "liver-cut~protein-body~portal",
      name: "Enter the liver",
      measure: "Meal amino acids in liver fluid",
      metric: "proteinLiver",
    },
    delivery("proteinCirculating"),
    {
      region: "muscle",
      key: "muscle",
      view: "muscle-amino~protein-body",
      name: "Reach muscle",
      measure: "Entering protein in all muscle",
      metric: "proteinGain",
    },
    {
      region: "muscle",
      key: "ribosome",
      view: "ribosome~muscle-amino!protein-body",
      name: "Join the chain",
      measure: "Stored in all muscle",
      metric: "proteinStored",
    },
  ],
};
const fat: Path = {
  label: "Fat",
  title: "How does fat reach storage?",
  hint: "Bile helps disperse the droplets. Smaller products can enter the gut lining and take a detour through lymph.",
  stops: [
    {
      region: "stomach",
      view: "cutaway",
      name: "Mix the meal",
      measure: "Fat in stomach",
      metric: "stomachFat",
    },
    {
      region: "gut",
      view: "bend~cutaway~papilla",
      name: "Meet the ducts",
      measure: "Fat leaving stomach",
      metric: "fatOutflow",
    },
    {
      region: "gallbladder",
      view: "biliary~~reservoir",
      name: "Release bile",
      measure: "Gallbladder reserve",
      metric: "bileStore",
    },
    {
      region: "pancreas",
      view: "acinus~pancreas-cut!!tissue",
      name: "Release an enzyme",
      measure: "Lipase supply",
      metric: "lipaseSupply",
    },
    {
      region: "pancreas",
      view: "biliary~acinus!pancreas-cut%21%21tissue~juice",
      name: "Follow the duct",
      measure: "Lipase supply",
      metric: "lipaseSupply",
    },
    {
      region: "pancreas",
      view: "mixing~biliary",
      name: "Split a droplet",
      measure: "Fat split so far",
      metric: "fatSplit",
    },
    atLining("fat"),
    {
      region: "gut",
      view: "villus~passage~lymph",
      name: "Enter the lymph",
      measure: "Fat now in lymph",
      metric: "lymphFat",
    },
    drainage("lymphFat"),
    {
      region: "gut",
      view: "lymph~fat-body",
      name: "Return to veins",
      measure: "Fat leaving lymph",
      metric: "lymphOutflow",
    },
    {
      region: "gut",
      area: "skin",
      view: "adipose~lymph",
      name: "Store in fat cells",
      measure: "Stored from meal",
      metric: "fatReserve",
    },
  ],
};
const insulin: Path = {
  label: "Insulin",
  title: "How does a muscle respond?",
  hint: "Insulin is a message. Glucose is the fuel. Watch the two change at the same minute.",
  stops: [
    { region: null, view: "insulin", name: "See both organs", measure: "Blood glucose", metric: "glucose" },
    {
      region: "pancreas",
      view: "pancreas-cut~~hormone",
      name: "Find the islets",
      measure: "Blood glucose",
      metric: "glucose",
    },
    {
      region: "pancreas",
      view: "islet~pancreas-cut!!hormone",
      name: "Release insulin",
      measure: "Pancreatic release",
      metric: "release",
    },
    {
      region: "liver",
      view: "lobule",
      name: "Reach the liver",
      measure: "Insulin in portal blood",
      metric: "portalInsulin",
    },
    {
      region: "muscle",
      area: "thighs",
      view: "uptake~reserve!inside",
      name: "Recruit transporters",
      measure: "Insulin action",
      metric: "action",
    },
    {
      region: "muscle",
      area: "thighs",
      view: "reserve~inside",
      name: "Store meal sugar",
      measure: "Stored in all muscle",
      metric: "mealMuscle",
    },
  ],
};
const oxygen: Path = {
  label: "Oxygen",
  title: "How does oxygen reach muscle?",
  hint: "The lungs load oxygen into blood. Compare what arrives at the muscle with what it uses.",
  stops: [
    { region: null, view: "oxygen", name: "See both ends", measure: "Oxygen to muscle", metric: "delivery" },
    {
      region: "lungs",
      view: "activity",
      name: "Follow a breath",
      measure: "Air breathed",
      metric: "ventilation",
    },
    {
      region: "lungs",
      view: "air-sac~FJ2441",
      name: "Cross an air sac",
      measure: "Oxygen uptake",
      metric: "uptake",
    },
    {
      region: "lungs",
      view: "hemoglobin~air-sac!!cells",
      name: "Carry oxygen",
      measure: "In arterial blood",
      metric: "content",
    },
    { region: "heart", view: "activity", name: "Pump the blood", measure: "Heart output", metric: "output" },
    {
      region: "vessels",
      area: "legSupply",
      view: "delivery",
      name: "Reach a thigh",
      measure: "O₂ to all muscle",
      metric: "delivery",
    },
    {
      region: "muscle",
      area: "thighs",
      view: "fibres~FJ1433",
      name: "Enter a muscle fibre",
      measure: "Muscle oxygen use",
      metric: "muscleUse",
    },
    {
      region: "muscle",
      area: "thighs",
      view: "mitochondrion~fibres!!mitochondria",
      name: "Use oxygen",
      measure: "Inside a mitochondrion",
    },
  ],
};
const iron: Path = {
  label: "Red cells",
  title: "Where does the iron go?",
  hint: "Representative stages take different amounts of time. Follow iron from an old cell into a new one.",
  stops: [
    { region: "spleen", view: "splenic", name: "Open the spleen", measure: "Red and white pulp" },
    { region: "spleen", view: "slit~splenic!!red", name: "Squeeze through", measure: "Red cell flexibility" },
    { region: "spleen", view: "clearance~slit", name: "Clear an old cell", measure: "Inside a macrophage" },
    {
      region: "spleen",
      view: "iron-export~clearance",
      name: "Release iron",
      measure: "Transfer to a carrier",
    },
    {
      region: "bones",
      area: "sternum",
      view: "island~marrow",
      name: "Build a new cell",
      measure: "Bone marrow",
    },
    {
      region: "bones",
      area: "sternum",
      view: "heme~island!marrow",
      name: "Add iron to heme",
      measure: "Inside the young cell",
    },
    {
      region: "vessels",
      area: "legSupply",
      view: "hemoglobin",
      name: "Bind oxygen",
      measure: "Hemoglobin in blood",
      metric: "hemoglobin",
    },
  ],
};
const muscle: Path = {
  label: "Movement",
  title: "What makes a muscle pull?",
  hint: "Explore a muscle from its fuel supply down to individual sliding filaments, then move the knee.",
  stops: [
    {
      region: "vessels",
      area: "legSupply",
      view: "delivery",
      name: "Supply muscle",
      measure: "Blood to all muscle",
      metric: "muscleFlow",
    },
    {
      region: "muscle",
      area: "thighs",
      view: "fibres~FJ1433",
      name: "Open a fibre",
      measure: "O₂ use in all muscle",
      metric: "muscleUse",
    },
    {
      region: "muscle",
      area: "thighs",
      view: "crista~mitochondrion!fibres!fold",
      name: "Follow the fold",
      measure: "Inside a mitochondrion",
    },
    {
      region: "muscle",
      area: "thighs",
      view: "synthase~mitochondrion!fibres!motor",
      name: "Make ATP",
      measure: "Rotary enzyme",
    },
    {
      region: "muscle",
      area: "thighs",
      view: "sarcomere~fibres!!contractile",
      name: "Slide the filaments",
      measure: "One contraction",
    },
    {
      region: "muscle",
      area: "thighs",
      view: "knee~FJ1433",
      name: "Move the leg",
      measure: "Knee extension · local test",
    },
  ],
};
const bladder: Stop = {
  region: "bladder",
  view: "reservoir",
  name: "Fill the bladder",
  measure: "From all sources",
  metric: "bladder",
};
const drain: Stop = {
  region: "kidneys",
  view: "kidney",
  name: "Open the kidney",
  measure: "Urine from both kidneys",
  metric: "urine",
};
const drink: Path = {
  label: "Water",
  title: "Where does a drink go?",
  hint: "After absorption, water mixes throughout the body. The kidneys draw from this whole pool.",
  stops: [
    swallow,
    {
      region: "stomach",
      view: "cutaway",
      name: "Enter the stomach",
      measure: "Drink remaining",
      metric: "water",
    },
    {
      key: "outlet",
      region: "stomach",
      view: "antrum~cutaway",
      name: "Watch the outlet",
      measure: "Water leaving",
      metric: "drinkOutflow",
    },
    {
      region: "gut",
      view: "bend~antrum!cutaway",
      name: "Move into the gut",
      measure: "Drink in intestine",
      metric: "intestinalWater",
    },
    atLining("water"),
    {
      region: "gut",
      view: "villus~passage",
      name: "Cross the wall",
      measure: "Absorbed so far",
      metric: "absorbed",
    },
    drainage("waterUptake"),
    {
      key: "pool",
      region: "vessels",
      view: "body-water~absorption-route",
      name: "Mix with body water",
      measure: "Change in body water",
      metric: "waterGain",
    },
    {
      region: "kidneys",
      view: "nephron~kidney",
      name: "Filter and recover",
      measure: "Water returned",
      metric: "reclaimed",
    },
    drain,
    {
      key: "ureter",
      region: "kidneys",
      view: "ureter~kidney",
      name: "Follow the wave",
      measure: "Urine from both kidneys",
      metric: "urine",
    },
    bladder,
  ],
};
const adh: Path = {
  label: "ADH",
  title: "When do kidneys save water?",
  hint: "Compare release with the signal still circulating, then follow its effect on the urine stream.",
  stops: [
    {
      region: null,
      view: "adh",
      name: "See both organs",
      measure: "Fluid concentration",
      metric: "osmolarity",
    },
    {
      region: "pituitary",
      view: "pituitary",
      name: "Release the signal",
      measure: "Pituitary ADH release",
      metric: "adhRelease",
    },
    {
      region: "kidneys",
      view: "collecting~nephron!kidney!gate",
      name: "Open a duct",
      measure: "ADH in blood",
      metric: "adh",
    },
    {
      region: "kidneys",
      view: "v2~collecting!nephron!gate",
      name: "Add water channels",
      measure: "One cell response",
    },
    {
      region: "kidneys",
      view: "pore~collecting!nephron!gate",
      name: "Cross a water pore",
      measure: "One molecule",
    },
    drain,
    bladder,
  ],
};
const adrenaline: Path = {
  label: "Adrenaline",
  title: "Why does my pulse stay up?",
  hint: "Compare secretion with adrenaline still circulating after 20 min. Try holding release steady at the same effort.",
  stops: [
    {
      region: "adrenals",
      view: "adrenal~~nerve",
      name: "Stimulate the gland",
      measure: "Adrenaline release",
      metric: "epinephrineRelease",
    },
    {
      region: "adrenals",
      view: "adrenal~~core",
      name: "Release adrenaline",
      measure: "Adrenaline release",
      metric: "epinephrineRelease",
    },
    {
      region: "adrenals",
      view: "chromaffin~adrenal!!core",
      name: "Open a granule",
      measure: "One releasing cell",
    },
    {
      region: "adrenals",
      view: "adrenal~~vein",
      name: "Enter circulation",
      measure: "Adrenaline in arteries",
      metric: "adrenaline",
    },
    {
      region: "heart",
      view: "rhythm~activity",
      name: "Start the next beat",
      measure: "Heart rate",
      metric: "heartRate",
    },
    {
      region: "heart",
      view: "activity",
      name: "Pump the blood",
      measure: "Heart rate",
      metric: "heartRate",
    },
    {
      region: "vessels",
      view: "delivery",
      name: "Deliver blood",
      measure: "Muscle blood flow",
      metric: "muscleFlow",
    },
  ],
};
const salt: Path = {
  label: "Salt",
  title: "How do we hold on to salt?",
  hint: "Compare the sodium left by sweat with the amount that escapes in urine. Try holding the kidneys’ response to aldosterone steady.",
  stops: [
    {
      region: "skin",
      view: "sweat~~salt",
      name: "After the water dries",
      measure: "Sodium in sweat",
      metric: "saltSweat",
    },
    {
      region: "adrenals",
      view: "adrenal~~salt",
      name: "Release aldosterone",
      measure: "Hormone release",
      metric: "aldoRelease",
    },
    {
      region: "kidneys",
      view: "nephron~adrenal!!salt~duct",
      name: "Recover sodium",
      measure: "Sodium to urine",
      metric: "kidneySodium",
    },
    {
      region: "kidneys",
      view: "principal~nephron!kidney!duct",
      name: "Open one pump",
      measure: "One transport cycle",
    },
  ],
};
const sampleCoil = address("sweat-coil", "sweat");
const sampleDuct = address("sweat-duct", sampleCoil);

// Enter from the structure being inspected. An alternate salt sample
// belongs to that duct. Going back from the pore must retain it even
// when the first visit in this tab was via a shared link.
export function sweatDestination(view: string, stop: Stop, saved?: string) {
  const here = unpackStudy(view);
  const parent = unpackStudy(here.parent);
  const chosen = unpackStudy(stop.view);
  if (here.name === "sweat" && stop.key === "balance") {
    return saved && unpackStudy(saved).parent === view ? saved : address("body-water", view);
  }
  if (here.name === "body-water" && parent.name === "sweat" && chosen.target === "drop") return here.parent;
  if (here.name === "sweat-coil" && stop.view === "sweat" && parent.name === "sweat") return here.parent;
  if (here.name === "sweat-duct" && stop.key === "coil" && parent.name === "sweat-coil") return here.parent;
  if (here.name === "sweat" && stop.key === "duct" && parent.name === "sweat-duct") return here.parent;
  if (
    (stop.key === "coil" && here.name === "sweat") ||
    (stop.key === "duct" && here.name === "sweat-coil") ||
    (stop.key === "pore" && here.name === "sweat-duct")
  ) {
    return saved && unpackStudy(saved).parent === view
      ? saved
      : address(stop.key === "coil" ? "sweat-coil" : stop.key === "duct" ? "sweat-duct" : "sweat", view);
  }
  if (
    here.name === "sweat" &&
    parent.name === "sweat-duct" &&
    chosen.name === "sweat" &&
    (stop.key === "pore" || chosen.target === "mist" || chosen.target === "drop")
  ) {
    return saved && unpackStudy(saved).parent === here.parent
      ? saved
      : address("sweat", here.parent) +
          (chosen.target === "mist" ? "~~drying" : chosen.target === "drop" ? "~~sliding" : "");
  }
  return saved ?? stop.view;
}

const cooling: Path = {
  label: "Cooling",
  title: "Where does heat leave?",
  hint: "Only sweat that evaporates provides this cooling. Follow what happens to the rest of the water.",
  stops: [
    { region: null, view: "", name: "Warm the body", measure: "Core temperature", metric: "temp" },
    {
      region: "skin",
      key: "signal",
      view: "heat-path~body",
      name: "Trace the signal",
      measure: "Sweat production",
      metric: "sweat",
    },
    {
      region: "skin",
      view: "sweat~~vessel~loop-9",
      name: "Supply the skin",
      measure: "Blood at skin",
      metric: "skinFlow",
    },
    {
      region: "skin",
      view: "sweat",
      name: "Open a sweat gland",
      measure: "Whole-body sweat",
      metric: "sweat",
    },
    {
      key: "coil",
      region: "skin",
      view: sampleCoil,
      name: "Enter secretory coil",
      measure: "Whole-body sweat",
      metric: "sweat",
    },
    {
      key: "duct",
      region: "skin",
      view: sampleDuct,
      name: "Follow sweat into duct",
      measure: "Fictional forearm patch",
    },
    {
      key: "pore",
      region: "skin",
      view: address("sweat", sampleDuct),
      name: "Follow to pore",
      measure: "Whole-body sweat",
      metric: "sweat",
    },
    { region: "skin", view: "sweat~~mist", name: "Evaporate", measure: "Heat removed", metric: "cooling" },
    {
      region: "skin",
      view: "sweat~~drop",
      name: "Follow runoff",
      measure: "Water dripping so far",
      metric: "runoff",
    },
    {
      key: "balance",
      region: "vessels",
      view: "body-water~body",
      name: "Trace water loss",
      measure: "Change in body water",
      metric: "waterGain",
    },
    { ...adh.stops[0], key: "response", name: "How water is saved" },
    { ...adh.stops[1], key: "release", name: "Open the pituitary" },
    { ...adh.stops[2], key: "recovery", name: "See water return" },
    drain,
  ],
};
export function pathsFor(id: Case, mixed: boolean): Path[] {
  return id === "meal"
    ? mixed
      ? [sugar, protein, fat, insulin, flavor]
      : [sugar, insulin, flavor]
    : id === "run"
      ? [oxygen, muscle, iron, adrenaline]
      : id === "drink"
        ? [drink, adh, salt]
        : [cooling, adh, salt];
}
export function pathSelection(
  id: Case,
  mixed: boolean,
  focus: Region | null,
  view: string,
  portion: Portion,
  watch: boolean,
) {
  const options = pathsFor(id, mixed);
  const preferred =
    id === "meal" ? (watch ? "Insulin" : portion) : watch ? (id === "run" ? "Oxygen" : "ADH") : "";
  const hit = (p: Path) =>
    p.stops.findIndex(
      (s) =>
        s.key !== "delivery" &&
        s.region === focus &&
        (!focus && watch ? s.view === "insulin" || s.view === "adh" || s.view === "oxygen" : s.view === view),
    );
  const matches = (p: Path) =>
    !focus ? -1 : p.stops.findIndex((s) => atRegion(s, focus) && sameScene(s.view, view, p));
  const p =
    options.find((p) => p.label === preferred && hit(p) >= 0) ??
    options.find((p) => hit(p) >= 0) ??
    options.find((p) => p.label === preferred && matches(p) >= 0) ??
    options.find((p) => matches(p) >= 0) ??
    options.find((p) => p.label === preferred) ??
    options[0];
  return { path: p, index: hit(p) >= 0 ? hit(p) : matches(p) };
}
export type PathPosition = { path: Path; index: number };
export function readPath(id: Case, mixed: boolean, name: string | null): PathPosition | undefined {
  const m = name?.match(/^([a-zA-Z -]+)\.([1-9][0-9]?|[a-z-]+)$/);
  if (!m) return;
  const path = pathsFor(id, mixed).find((p) => p.label === m[1]);
  if (!path) return;
  const index = path.stops.findIndex((_, i) => stopCode(path, i) === m[2]);
  if (index >= 0) return { path, index };
}
function stopCode(path: Path, index: number) {
  return path.stops[index].key ?? String(path.stops.slice(0, index + 1).filter((s) => !s.key).length);
}
export function pathAt({ path, index }: PathPosition) {
  return path.label + "." + stopCode(path, index);
}

// Opening the next scale from inside a scene counts as reaching it.
// Keep the path parked if the visitor takes an unrelated detour.
export function onPath(mark: PathPosition | undefined, focus: Region | null, view: string, watch: boolean) {
  if (!mark) return;
  const { path, index } = mark;
  // A pocket opened from a lining cell stays with that cell. The
  // independent carrier stop keeps its own route and return address.
  if (path.label === "Protein" && view.startsWith("pept1~")) {
    const held = heldBrush(unpackStudy(view).parent);
    if (held?.pair) view = held.view;
  }
  const [kind, , , material] = view.split("~");
  if (path.label === "Oxygen") {
    if (focus === "muscle" && (kind === "crista" || kind === "synthase") && sourceCarrier(view))
      return { path, index: path.stops.findIndex((s) => s.view.startsWith("mitochondrion~")), detour: false };
    // Follow the lung sample without leaving the guide. A free trip
    // from an air sac still returns to the stop the visitor chose.
    if (focus === "vessels" && kind === "oxygen-loop" && circuitSource(view)) {
      const at = path.stops[index];
      if (at.view.startsWith("hemoglobin~") || at.region === "heart")
        return { path, index: path.stops.findIndex((s) => s.view.startsWith("hemoglobin~")), detour: false };
      if (at.view === "delivery" || at.view.startsWith("fibres~"))
        return { path, index: path.stops.findIndex((s) => s.view === "delivery"), detour: false };
    }
    if (focus === "heart" && kind === "chambers" && circuitSource(view)) {
      const held = heldCircuit(unpackStudy(view).parent);
      if (held && circuitAt(held.at).id === "left")
        return { path, index: path.stops.findIndex((s) => s.region === "heart"), detour: false };
    }
  }
  if (kind === "villus" && material && Object.hasOwn(uptakeKinds, material)) {
    const contact = path.stops.find((s) => s.key === "contact");
    if (contact && !contact.view.endsWith("~" + material)) return { ...mark, detour: true };
  }
  const sameView = (stop: Stop) =>
    atRegion(stop, focus) && (focus ? sameScene(stop.view, view, path) : !!stop.view === watch);
  if (sameView(path.stops[index])) return { ...mark, detour: false };
  // Cooling can revisit the whole body with the ADH response open.
  // Both overview URLs can have an empty view. The watch state distinguishes them.
  const exact = focus ? path.stops.findIndex((s) => s.region === focus && s.view === view) : -1;
  const hits = path.stops.filter(sameView);
  const at = exact >= 0 ? exact : hits.length === 1 ? path.stops.indexOf(hits[0]) : -1;
  return at < 0 ? { ...mark, detour: true } : { path, index: at, detour: false };
}
