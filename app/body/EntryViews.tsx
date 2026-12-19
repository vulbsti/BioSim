import { ChevronRight } from "lucide-react";
import { destinations, type Destination } from "./activities";
import { previewId, usePreviews, Placeholder } from "./gallery";
import type { Case, Trial } from "./model";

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
  meal: [inside("cutaway", "Stomach"), inside("villus", "Gut lining")],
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
export function entryViews(id: Case, watch: boolean, trial: Trial = null) {
  if (watch) return signals[id];
  if (typeof trial === "string" && Object.hasOwn(comparisons, trial))
    return comparisons[trial as keyof typeof comparisons];
  return pairs[id];
}
export function EntryViews({
  id,
  watch,
  trial,
  enter,
}: {
  id: Case;
  watch: boolean;
  trial: Trial;
  enter: (d: Destination) => void;
}) {
  const pics = usePreviews(true, false);
  return (
    <div className="entryViews" role="group" aria-label="Look inside">
      <div>Look inside</div>
      {entryViews(id, watch, trial).map(({ key, label, place }) => (
        <button
          type="button"
          key={key}
          onClick={() => enter(place)}
          title={place.title + " · Open at the current time"}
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
