import { ChevronRight, ScanEye } from "lucide-react";
import type { Region } from "./organs";
import { sceneKey } from "./activityAreas";
import { destinations, available, localTitle, type Destination } from "./activities";
import { previewId, localPicture, usePreviews, Placeholder, stopPicture } from "./gallery";
import type { Case, Trial, Frame, Metric } from "./model";
import { atLining } from "./paths";
import { inTransit, type Crossing } from "./absorptionStudy";
import type { Portion } from "./balance";

// These are ways into the body on screen. Use only the anatomical address,
// never the example's dose, clock, inputs, viewing angle or local phase.
function inside(key: string, label: string) {
  const place = destinations.find((d) => previewId(d) === key)!;
  return { key, label, place };
}
const breathing = inside("air-sac", "Air sac");
const saving = [inside("pituitary-pituitary", "ADH release"), inside("kidneys-collecting", "Water return")];
const pairs = {
  run: [breathing, inside("muscle-fibres", "Muscle fibres")],
  meal: [inside("stomach-cavity", "Inside stomach"), inside("villus", "Gut lining")],
  drink: [inside("kidneys-nephron", "Kidney tubule"), inside("bladder-reservoir", "Bladder")],
  heat: [inside("sweat", "Sweat gland"), inside("skin-sweat-duct", "Sweat duct")],
};
const signals = {
  run: [breathing, inside("muscle-mitochondrion", "O₂ in muscle")],
  meal: [inside("islet", "Insulin release"), inside("muscle-reserve", "Sugar storage")],
  drink: saving,
  heat: saving,
};
const blood = [inside("vessels-capacity", "O₂ capacity"), inside("lungs-hemoglobin", "Red cell")];
const coronary = [inside("heart-chambers", "Chambers"), inside("heart-aorta", "Aorta")];
const comparisons = {
  ldl: coronary,
  scan: coronary,
  sensitivity: signals.meal,
  walk: signals.meal,
  ferritin: blood,
  hemoglobin: blood,
  acidity: [inside("stomach-gland", "Acid release"), inside("stomach-barrier", "Mucus layer")],
  protease: [inside("gut-proteolysis", "Protein"), pairs.meal[1]],
  lipase: [inside("pancreas-mixing", "Fat droplet"), pairs.meal[1]],
  adrenaline: [inside("adrenals-adrenal", "Adrenal gland"), inside("adrenals-chromaffin", "Release site")],
} satisfies Partial<Record<Extract<Trial, string>, (typeof breathing)[]>>;
export function entryViews(
  id: Case,
  watch: boolean,
  trial: Trial = null,
  frame?: Frame,
  nutrient: Portion = "Carbs",
  reading?: Metric,
) {
  if (watch) return signals[id];
  if (id === "meal") {
    if (reading === "fatCirculating" || reading === "fatStored")
      return [inside("gut-lymph", "From lymph"), inside("gut-adipose", "Fat cells")];
    if (reading === "proteinStored")
      return [inside("muscle-muscle-amino", "Into muscle"), inside("muscle-ribosome", "Build protein")];
    if (reading === "mealStored")
      return [inside("liver-lobule", "Liver stores"), inside("muscle-reserve", "Muscle stores")];
    if (reading === "mealUsed")
      return [
        inside("brain-brain-barrier", "Sugar into brain"),
        inside("muscle-mitochondrion", "Muscle energy"),
      ];
    if (reading === "fatUsed")
      return [inside("gut-adipose", "Fat delivery"), inside("muscle-mitochondrion", "Muscle energy")];
  }
  if (typeof trial === "string" && Object.hasOwn(comparisons, trial))
    return comparisons[trial as keyof typeof comparisons];
  if (id === "meal" && frame) {
    const k: Crossing = nutrient === "Fat" ? "fat" : nutrient === "Protein" ? "amino" : "glucose";
    if (inTransit(frame, k)) {
      const stop = atLining(k);
      const place: Destination = { ...pairs.meal[1].place, view: stop.view, title: stop.name };
      return [pairs.meal[0], { key: stopPicture(id, stop), label: stop.name, place }];
    }
  }
  if (id === "meal" && frame && frame.stomach <= 0.05)
    return [inside("cutaway", "Stomach wall"), pairs.meal[1]];
  return pairs[id];
}
type Choice = ReturnType<typeof inside>;
type Doors = readonly (readonly [string, string])[];

// These are contexts for a whole organ. A selection within it has
// its own actions (e.g. the masseter, a skin site or a named bronchus).
const local = {
  pineal: [
    ["night", "Night signal"],
    ["pineal", "Pineal gland"],
  ],
  pituitary: [
    ["pituitary", "ADH release"],
    ["thyroid-axis", "TSH signal"],
  ],
  thyroid: [
    ["follicle", "Follicle"],
    ["thyrocyte", "Iodide uptake"],
  ],
  parathyroids: [
    ["parathyroid", "Calcium sensor"],
    ["distal", "Kidney tubule"],
  ],
  thymus: [["thymus", "T cell selection"]],
  gallbladder: [
    ["biliary", "Bile ducts"],
    ["mixing", "Fat droplet"],
  ],
  spleen: [
    ["splenic", "Red pulp"],
    ["slit", "Red cell slit"],
  ],
  adrenals: [
    ["adrenal", "Gland layers"],
    ["chromaffin", "Release site"],
  ],
  face: [
    ["air-entry", "Air passage"],
    ["tears", "Tear drainage"],
  ],
  brain: [
    ["brain-barrier", "Blood barrier"],
    ["touch", "Touch signal"],
  ],
  lungs: [
    ["air-entry", "Air passage"],
    ["air-sac", "Air sac wall"],
  ],
  heart: [
    ["chambers", "Mitral valve"],
    ["aorta", "Aortic root"],
  ],
  liver: [
    ["liver-cut", "Liver vessels"],
    ["sinusoids", "Blood channels"],
  ],
  stomach: [
    ["cutaway", "Open wall"],
    ["gland", "Acid release"],
  ],
  pancreas: [
    ["pancreas-cut", "Ducts"],
    ["islet", "Insulin release"],
  ],
  gut: [
    ["tunnel", "Between folds"],
    ["villus", "Villus"],
  ],
  kidneys: [
    ["nephron", "Kidney tubule"],
    ["glomerulus", "Blood filter"],
  ],
  bladder: [
    ["reservoir", "Open bladder"],
    ["voiding", "Outlet"],
  ],
  muscle: [
    ["fibres", "Muscle fibres"],
    ["sarcomere", "Shortening"],
  ],
  skin: [
    ["sweat", "Sweat gland"],
    ["touch", "Fingertip"],
  ],
  vessels: [
    ["vessels-activity", "Blood split"],
    ["node", "Lymph node"],
  ],
  bones: [
    ["joint", "Knee joint"],
    ["marrow", "Bone marrow"],
  ],
} as const satisfies Record<Region, Doors>;

const scenes = new Map(destinations.map((d) => [sceneKey(d), d]));
function localChoices(region: Region, id: Case, mixed: boolean, frame: Frame, nutrient: Portion): Doors {
  if (region === "face") {
    if (id === "meal")
      return [
        ["chew", "Chewing"],
        ["swallow", "Swallow"],
      ];
    if (id === "drink")
      return [
        ["swallow", "Swallow"],
        ["air-entry", "Air passage"],
      ];
  }
  if (region === "stomach" && (id === "meal" || id === "drink")) {
    const filled = id === "meal" ? frame.stomach > 0.05 : frame.water > 0.2;
    return [
      filled ? ["cavity", id === "meal" ? "Mixing" : "Inside stomach"] : ["cutaway", "Open wall"],
      ["filling", id === "meal" ? "Bite arriving" : "Sip arriving"],
    ];
  }
  if (region === "muscle") {
    if (id === "run")
      return [
        ["fibres", "O₂ in muscle"],
        ["calf-section", "Calf pump"],
      ];
    if (id === "meal")
      return [
        ["uptake", "Sugar uptake"],
        ["reserve", "Fuel storage"],
      ];
  }
  if (region === "kidneys" && id === "meal")
    return [
      ["glomerulus", "Blood filter"],
      ["proximal", "Recover glucose"],
    ];
  if (region === "kidneys" && (id === "heat" || id === "drink"))
    return [
      ["glomerulus", "Blood filter"],
      ["collecting", "Water return"],
    ];
  if (region === "vessels" && id === "run")
    return [
      ["vessels-activity", "Blood split"],
      ["delivery", "O₂ delivery"],
    ];
  if (region === "skin" && id === "meal")
    return [
      ["insulin-depot", "Injected insulin"],
      ["touch", "Fingertip"],
    ];
  if (region === "skin" && id === "heat")
    return [
      ["sweat", "Sweat gland"],
      ["sweat-duct", "Sweat duct"],
    ];
  if (region === "pancreas" && id === "meal")
    return [
      ["islet", "Insulin release"],
      ["acinus", "Enzyme release"],
    ];
  if (region === "liver" && id === "meal")
    return [
      nutrient === "Fat" ? ["sinusoids", "Blood channels"] : ["sinusoid-current", "Ride with blood"],
      ["insulin-capture", "Insulin capture"],
    ];
  if (region === "gallbladder" && !mixed) return [["biliary", "Bile ducts"]];
  return local[region];
}
export function organEntries(
  region: Region,
  id: Case,
  mixed: boolean,
  frame: Frame,
  nutrient: Portion,
): Choice[] {
  if (region === "muscle" && id === "meal" && mixed && nutrient === "Protein")
    return [inside("muscle-ribosome", "Build protein"), inside("muscle-muscle-amino", "Into muscle")];
  return localChoices(region, id, mixed, frame, nutrient).flatMap(([name, label]) => {
    const place = scenes.get(name);
    if (!place || !available(place, id, mixed)) return [];
    if (name === "villus" && id === "meal") return [entryViews(id, false, null, frame, nutrient)[1]];
    return [{ label, place, key: localPicture(place, id) }];
  });
}

export function EntryViews({
  id,
  watch,
  trial,
  frame,
  nutrient,
  reading,
  together,
  enter,
  selected,
  mixed = false,
}: {
  together?: () => void;
  selected?: Region;
  reading?: Metric;
  mixed?: boolean;
  id: Case;
  watch: boolean;
  trial: Trial;
  frame: Frame;
  nutrient: Portion;
  enter: (d: Destination) => void;
}) {
  const cards = selected
    ? organEntries(selected, id, mixed, frame, nutrient)
    : entryViews(id, watch, trial, frame, nutrient, reading);
  const pics = usePreviews(cards.length > 0, cards.map((c) => c.key).join(" "));
  if (!cards.length) return null;
  return (
    <div className={"entryViews" + (selected ? " organEntries" : "")} role="group" aria-label="Look inside">
      {!selected && (
        <div>
          Look inside{" "}
          {together && (
            <button
              className="watchTogether"
              type="button"
              onClick={together}
              title="Watch both close-ups on the body"
            >
              <ScanEye size={14} /> Watch together
            </button>
          )}
        </div>
      )}
      {cards.map(({ key, label, place }) => (
        <button
          type="button"
          key={key}
          onClick={() => enter(place)}
          title={
            localTitle(place, id) +
            (place.preset === "filling" ? " · Replay before minute zero" : " · Open at the current time")
          }
          aria-label={"Go inside · " + label}
        >
          <span aria-hidden="true">
            {pics[key] ? <img alt="" decoding="async" src={pics[key]} /> : <Placeholder entry={place} />}
          </span>
          <strong>
            {label}
            <ChevronRight size={13} aria-hidden="true" />
          </strong>
        </button>
      ))}
    </div>
  );
}
