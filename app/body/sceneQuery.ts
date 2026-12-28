// Search the actual index first. For plain-language questions, separate
// the subject from conversational words. Keep unknown qualifiers so a
// more specific question cannot silently become an unrelated broad one.
const framing = new Set(
  "a an the how why what whats am is are where do does did can could would my me i im we you our your to in into of on with from for when while as after it this these see show watch tell please find locate located happens happen happening gets get goes go work works inside through there body".split(
    " ",
  ),
);
const language: Record<string, string> = {
  eating: "food",
  eat: "food",
  meal: "food",
  sweating: "sweat",
  sweats: "sweat",
  perspiration: "sweat",
  running: "run",
  exercising: "run",
  exercise: "run",
  beating: "beat",
  beats: "beat",
  pumping: "pump",
  breathing: "breath",
  breathe: "breath",
  lungs: "lung",
  muscles: "muscle",
  kidneys: "kidney",
  fats: "fat",
  absorption: "absorb",
  absorbs: "absorb",
  absorbed: "absorb",
  absorbing: "absorb",
  filters: "filter",
  filtering: "filter",
  filtered: "filter",
  makes: "make",
  made: "make",
  making: "make",
  uses: "use",
  using: "use",
  used: "use",
  stored: "store",
  stores: "store",
  storage: "store",
  digesting: "digest",
  digestion: "digest",
  digested: "digest",
  digests: "digest",
  drinking: "drink",
  drank: "drink",
  sweaty: "sweat",
  fiber: "fibre",
  glucose: "sugar",
  pee: "urine",
  peeing: "urine",
  belly: "stomach",
  tummy: "stomach",
  oesophagus: "esophagus",
};
// A few broad questions have several distinct places to look. The keys
// point to existing activities, so normal availability rules still apply.
const examples: Record<string, string[]> = {};
function guide(terms: string, scenes: string) {
  const keys = scenes.split(" ");
  for (const phrase of terms.split("|")) examples[phrase.split(" ").sort().join(" ")] = keys;
}
guide("food|digest food|break down food", "chew swallow cavity bend villus");
guide(
  "stomach|stomach food|digest stomach food|stomach digest|break down stomach food",
  "cavity filling gland bend",
);
guide(
  "acid stomach|acid make|acid make stomach|stomach acid release",
  "acid-release parietal gland mucus-pulse",
);
guide("absorb food|absorb nutrients|absorb sugar|food intestine", "villus villus-glucose passage fat-uptake");
guide("fat absorb|digest fat|fat", "fat-uptake lipase-cut lymph adipose");
guide("insulin|insulin sugar|blood sugar", "islet cell-signal uptake insulin-capture");
guide("muscle sugar|muscle use sugar|muscle absorb sugar", "glucose-crossing uptake muscle-sugar");
guide("store sugar|sugar", "villus-glucose lobule reserve muscle-sugar");
guide("heart|beat heart|heartbeat|heart pump|heart pump blood", "heart-activity rhythm chambers cell-lv");
guide("lung|breath|lung breath", "pleura bronchi air-sac lung-loop");
guide("oxygen|oxygen blood|oxygen lung", "air-sac hemoglobin oxygen-loop delivery");
guide("sweat|hot|cool down|sweat make", "heat-path sweat-coil sweat-duct sweat");
guide("run|walk|walking", "stride oxygen-loop heart-activity delivery");
guide("water|water drink|drink", "water-crossing kidney-loop collecting reservoir crossing");
guide("water absorb|intestine water|colon water|absorb water colon", "crossing colon-wall colon-path");
guide("kidney|kidney filter|blood filter|blood filter kidney", "nephron glomerulus filter-wall proximal");
guide("urine|make urine|urine kidney", "nephron collecting ureter reservoir");
guide("blood make|red blood cells make|red cells make", "island marrow heme");
guide("fibre|gut microbes|gut bacteria", "fibre-fuel flora ride");
export function sceneQuery(value: string) {
  const raw = value.trim().toLowerCase();
  const words = raw
    .replace(/[’']/g, "")
    .replaceAll("₂", "2")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const locating =
    !words.includes("inside") &&
    /^(?:where (?:is|are) |where['’]s |locate |find (?:my|the) |show me (?:my|the) )/.test(raw);
  const terms = words.filter((w) => !framing.has(w));
  const asking = words.length !== terms.length || raw.endsWith("?");
  const key = [...new Set(terms.map((w) => (Object.hasOwn(language, w) ? language[w] : w)))].sort().join(" ");
  const suggested = Object.hasOwn(examples, key) ? examples[key] : [];
  return { raw, locating, asking, terms: terms.join(" "), suggested };
}
