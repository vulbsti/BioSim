// Search the actual index first. For plain-language questions, separate
// the subject from conversational words. Keep unknown qualifiers so a
// more specific question cannot silently become an unrelated broad one.
const framing = new Set(
  "a an the how why what whats am is are where do does did can could would my me i im we you our your to in into of on with from for when while as after it this these see show watch look want tell please find locate located happens happen happening gets get goes go work works inside through there body".split(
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
  intestines: "intestine",
  intestinal: "intestine",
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
guide(
  "intestine|small intestine|small bowel|inside bowel|inside gut",
  "tunnel villus-glucose passage villus ride",
);
guide(
  "absorb|absorb food|absorb nutrients|absorb sugar|food intestine",
  "villus villus-glucose passage fat-uptake",
);
for (const place of ["intestine", "small intestine", "gut"]) {
  guide(
    ["absorb", "absorb food", "absorb nutrients", "absorb sugar"].map((term) => place + " " + term).join("|"),
    "villus-glucose villus tunnel passage fat-uptake",
  );
}
guide("fat absorb|digest fat|fat", "fat-uptake lipase-cut lymph adipose");
guide("insulin|insulin sugar|blood sugar", "islet insulin-arrival cell-signal uptake insulin-capture");
guide(
  "insulin injection|inject insulin|injected insulin|taking insulin|take insulin|insulin under skin|insulin absorb",
  "insulin-depot",
);
guide("insulin muscle|insulin blood muscle|insulin blood", "insulin-arrival cell-signal uptake");
guide("muscle sugar|muscle use sugar|muscle absorb sugar", "glucose-crossing uptake muscle-sugar");
guide("store sugar|sugar", "villus-glucose lobule reserve muscle-sugar");
guide(
  "heart|beat heart|heartbeat|heart pump|heart pump blood",
  "heart-activity heart-section rhythm chambers cell-lv",
);
guide(
  "inside heart|inside heart beat|heart chambers|chambers|heart four chambers|four chambers|inside heart chambers|heart cutaway|heart section|blood heart|blood flow heart",
  "heart-section chambers chamber-tip cell-lv cell-rv",
);
guide("lung|breath|lung breath", "pleura airway-tree air-sac lung-loop");
guide(
  "inside lung|inside lung lobe|airway|airways|airway branch|airway branches|lung branch|lung branches|bronchial tree|bronchus|bronchi|lung lobes|lung lobe|airflow lung",
  "airway-tree airway-fork air-duct air-sac bronchi",
);
guide("oxygen|oxygen blood|oxygen lung", "air-sac hemoglobin oxygen-loop delivery");
guide("sweat|hot|cool down|sweat make", "heat-path sweat-coil sweat-duct sweat");
guide("run|walk|walking", "stride oxygen-loop heart-activity delivery");
guide("water|water drink|drink", "water-crossing kidney-loop collecting reservoir crossing");
guide("water absorb|intestine water|colon water|absorb water colon", "crossing colon-wall colon-path");
guide("kidney|kidney filter|blood filter|blood filter kidney", "nephron glomerulus filter-wall proximal");
guide("urine|make urine|urine kidney", "nephron collecting ureter reservoir");
guide("artery|arteries|blood artery|arterial blood", "artery-current iliac aorta");
guide("vein|veins|blood vein|venous blood", "vein-current iliac");
guide(
  "blood vessel|blood vessels|blood flow|blood stream|bloodstream",
  "artery-current vein-current oxygen-loop",
);
guide("red cell|red cells|hemoglobin|haemoglobin", "hemoglobin red-cell-window capacity");
guide(
  "red blood cell|red blood cells|rbc|erythrocyte|blood carry oxygen|red blood cell carry oxygen|red blood cells carry oxygen|blood oxygen transport",
  "red-cell-window hemoglobin capacity",
);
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
  // A request to go inside can have a different first stop from
  // a general question about how the organ works.
  const inside = words.includes("inside") ? ["inside", ...key.split(" ")].sort().join(" ") : "";
  const suggested = Object.hasOwn(examples, inside)
    ? examples[inside]
    : Object.hasOwn(examples, key)
      ? examples[key]
      : [];
  return { raw, locating, asking, terms: terms.join(" "), suggested, key };
}

// Some questions need a whole experiment before an isolated structure.
// Only example searches can switch the body or introduce observations.
export function questionExample(query: ReturnType<typeof sceneQuery>) {
  const words = query.terms.split(" ");
  const lipid = words.includes("ldl") || words.includes("cholesterol");
  if (lipid || words.includes("ferritin")) {
    const related = new Set(
      "ldl c cholesterol artery plaque blockage arteries narrow narrowing blocked ferritin iron hemoglobin haemoglobin higher high low lower elevated normal blood level levels result report test like look mean means tell us alone if".split(
        " ",
      ),
    );
    if (!words.every((w) => related.has(w)) || lipid === words.includes("ferritin")) return;
    if (lipid)
      return {
        kind: "blood",
        title: "Can LDL show a blockage?",
        detail: "Start with LDL alone. Add a separate scan to see the artery opening.",
        href: "/body/?case=run&dose=60&t=48&compare=ldl&still=1",
      };
    return {
      kind: "blood",
      title: "What can ferritin tell us?",
      detail: "Start with ferritin alone. Compare with a separate hemoglobin measurement.",
      href: "/body/?case=run&dose=60&t=48&compare=ferritin&still=1",
    };
  }
  if (["drink", "drink water", "water"].includes(query.key)) {
    return {
      kind: "water",
      title: "Where does a drink go?",
      detail: "Follow 600 mL from the gut. See what the kidneys and bladder do over time.",
      href: "/body/?case=drink&dose=600&t=56&live=1",
    };
  }
  if (
    ["insulin resistance", "insulin sensitivity", "insulin response", "blood insulin sugar"].includes(
      query.key,
    )
  ) {
    return {
      kind: "insulin",
      title: "More insulin, less sugar stored?",
      detail: "Compare the same meal at two levels of insulin sensitivity.",
      href: "/body/?case=meal&food=mixed&dose=75&t=120&compare=sensitivity&watch=insulin&pair=1",
    };
  }
}
