import type { Region } from "./organs";
import { wordMatch } from "./wordSearch";
import { sceneQuery } from "./sceneQuery";
import { areaOf, sceneKey } from "./activityAreas";
import { addingMealSugar, type Frame, type Case } from "./model";
import type { StudyKind } from "./depth";

export const subjects = [
  "Digestion",
  "Fuel",
  "Breathing",
  "Blood",
  "Water & heat",
  "Movement",
  "Senses",
] as const;
export type Subject = (typeof subjects)[number];

const run = "case=run&dose=60&t=48";
const meal = "case=meal&dose=75&food=mixed";
const water = "case=drink&dose=600&t=120";
const examples = {
  "mucus-pulse": ["Acid over the mucus", meal + "&t=48&phase=.44&still=1"],
  "fibre-fuel": ["Fibre · 12 h", meal + "&t=120&later=720&phase=.117&still=1"],
  "renal-glucose": [
    "At a filter slit",
    water + "&phase=.47&angle=renal-glucose&pose=.043,.066,.997,0,0,0&still=1",
  ],
  bileStore: ["Mixed meal · 24 min", meal + "&t=48&cut=76&still=1"],
  "inside-bile": ["Inside the bile store", meal + "&t=48&cut=76&still=1&phase=.215"],
  bileRoute: ["Mixed meal · 24 min", meal + "&t=48&still=1&phase=.27"],
  juicePath: ["Mixed meal · 24 min", meal + "&t=48&still=1&phase=.43"],
  "bile-channel": [
    "Near the bile duct",
    meal + "&t=48&still=1&angle=portal-tract&pose=.074,-.16,.984,0,0,0&phase=.38",
  ],
  cellBile: ["Between two liver cells", meal + "&t=48&still=1&phase=.46"],
  pumpBile: ["Inside the cell membrane", meal + "&t=48&still=1&phase=.246"],
  "cheek-opening": ["One bite · sample A", meal + "&t=48&phase=.52&angle=at-papilla&still=1"],
  salivary: ["One gland · during a bite", meal + "&t=48&phase=.323&cut=100&angle=in-parotid&still=1"],
  pleura: ["Ribs and lung · one breath", run + "&still=1&phase=.42&cut=100&angle=pleural-section"],
  film: ["Inside the pleura", run + "&phase=.37&angle=along-pleura&still=1"],
  "cell-lv": ["From the left ventricle", run + "&beat=.707&still=1&angle=cell-lv&cut=93"],
  "cell-rv": ["From the right ventricle", run + "&beat=.796&still=1&angle=cell-rv&cut=93"],
  "sinusoid-current": [
    "Inside a liver vessel",
    meal + "&t=48&trace=mealCirculating&still=1&angle=inside-sinusoid&phase=.48&pose=0,0,1,0,0,0",
  ],
  "muscle-passage": [
    "Exercise · 8 min",
    "case=run&dose=60&t=48&angle=behind-wall-1&phase=.39&cut=100&pose=0,0,1,0,0,0&still=1",
  ],
  "airway-tree": ["Five lobes · one breath", run + "&cut=100&phase=.165"],
  "airway-fork": [
    "Inside a small airway",
    "case=run&dose=60&t=48&angle=bore&cut=74&phase=.34&pose=0,0,1,0,0,0&still=1",
  ],
  "air-duct": [
    "Alveolar duct · exercise",
    "case=run&dose=60&t=48&angle=down-duct&cut=100&phase=.32&ductAt=28&pose=0,0,1,0,0,0&still=1",
  ],
  "pocket-rim": [
    "At the rim · exercise",
    "case=run&dose=60&t=48&angle=at-rim-side-17&cut=100&phase=.32&pose=0,0,1,0,0,0&still=1",
  ],
  "body-water": ["Water · 24 min", "case=drink&dose=600&t=48&trace=waterGain&cut=100&live=1&back=body"],
  "loop-return": ["Water · 24 min", "case=drink&dose=600&t=48&trace=reclaimed&cut=100&phase=.335&still=1"],
  "kidney-loop": [
    "Water · 24 min",
    "case=drink&dose=600&t=48&angle=loop-ride&cut=100&phase=.296&pose=0,0,1,0,0,0&still=1",
  ],
  "bladder-floor": [
    "Water · 1 h",
    "case=drink&dose=600&t=120&angle=bladder-floor&cut=100&phase=.25&pose=0,0,1,0,0,0&still=1",
  ],
  "riding-dust": [
    "Cilia and mucus",
    "case=run&dose=60&t=48&phase=.34&angle=dust-33&cut=100&pose=0,0,1,0,0,0&still=1",
  ],
  "insulin-arrival": ["Mixed meal · 24 min", meal + "&t=48&phase=.416&still=1&full=1"],
  "glucose-crossing": [
    "Mixed meal · 1 h",
    meal + "&t=120&watch=insulin&angle=track-ring-6&phase=.88&pose=0,0,1,0,0,0&still=1&full=1",
  ],
  "cell-signal": [
    "Mixed meal · 1 h",
    "case=meal&dose=75&food=mixed&t=120&watch=insulin&angle=cell-signal&phase=.2&pose=0,0,1,0,0,0&still=1",
  ],
  "heart-section": ["Exercise · 8 min", run + "&full=1&angle=four-chambers&cut=93"],
  "chamber-tip": [
    "Left ventricle · effort",
    "case=run&dose=60&t=48&beat=.775&angle=in-lv-apex&pose=-.365,.764,-.531,0,0,0&cut=93&still=1",
  ],
  "juice-ride": [
    "From a pit · 24 min",
    meal + "&t=48&angle=along-pit-7&pose=0,0,1,0,0,0&phase=.780491&still=1&cut=95&full=1",
  ],
  "living-bend": ["Mixed meal · 24 min", meal + "&t=48&full=1"],
  "villus-glucose": [
    "At the liquid edge · 24 min",
    meal + "&t=48&angle=gut-contact-track&pose=-.108,.121,.986,0,0,0&phase=.35&still=1&full=1",
  ],
  "muscle-sugar": [
    "Insulin route · 1 h",
    meal +
      "&t=120&watch=insulin&signalFrom=945&angle=glycogen-end&phase=.414&still=1&full=1&pose=.0138989,-.1191337,.9927809,0,0,0",
  ],
  "acid-release": [
    "Mixed meal · 24 min",
    "case=meal&dose=75&food=mixed&t=48&angle=gastric-pits&pose=-.924,.296,.249,0,0,0&cut=100&phase=.071&still=1",
  ],
  voiding: ["Bladder outlet · 1 h", water],
  ovarian: ["One 28-day example", water],
  pelvis: ["Female pelvic reference", water],
  gravity: ["Tilt and acceleration", run],
  balance: ["One head turn", run],
  thyroid: ["56-day illustration", run],
  collector: ["One squeeze", run],
  drainage: ["Return to heart", run],
  node: ["One node visit", run],
  thymus: ["One T cell lineage", run],
  night: ["One fictional day", run],
  calcium: ["60-minute illustration", run],
  remodel: ["150 days · example", run],
  hair: ["500 Hz · open channels", run + "&hz=500&deg=147&siteHz=500"],
  sectionTone: ["500 Hz · one turn", run + "&hz=500&deg=147&siteHz=500&still=1"],
  ear: ["500 Hz tone", run + "&hz=500"],
  spiral: ["Low tone · 250 Hz", run + "&hz=250&deg=90"],
  fundus: ["Inside the right eye", run + "&light=0&object=near&lens=0&still=1"],
  cones: ["Two stripes · focused", run + "&light=0&object=near&lens=100&cut=0&still=1"],
  "cone-signal": ["One flash · light on", run + "&light=0&object=near&lens=100&phase=.58&still=1"],
  focus: ["Near target · 25 cm", run + "&light=0&object=near&lens=0"],
  toe: ["One touch at the big toe", run],
  axon: ["Inside the left tibial nerve", run],
  touch: ["One fingertip press", run],
  tears: ["Blink · one tear", run + "&phase=.76&cut=100&angle=tear-path&pose=.129,.0406,.9908,0,0,0&still=1"],
  eyes: ["Light pulse · 1.4 s", run + "&light=1400"],
  optic: ["Light pulse · 0.5 s", run + "&light=500"],
  entry: ["Travel · one inhale", run + "&angle=air-inside&cut=61&phase=.2&pose=0,0,1,0,0,0&still=1"],
  airway: ["Narrower by 40%", run + "&narrow=40"],
  exercise: ["Exercise · 8 min", run],
  iliac: ["Inside the pelvis · 8 min", run + "&phase=.39&still=1"],
  "artery-current": [
    "Left radial artery · 8 min",
    run + "&live=1&back=heart&beat=.32&angle=wall-current&phase=.46&full=1&still=1",
  ],
  "vein-current": [
    "Right cephalic vein · 8 min",
    run + "&live=1&back=heart&beat=.32&angle=wall-current&phase=.46&full=1&still=1",
  ],
  "red-cell-window": [
    "In the radial artery · 8 min",
    run + "&live=1&back=heart&beat=.32&angle=wall-current&phase=.46&full=1&still=1&cellCut=95",
  ],
  steady: ["Steady release · 8 min", run + "&compare=adrenaline"],
  blood: ["Lower Hb · 8 min", run + "&compare=hemoglobin"],
  artery: ["Scan · 8 min", run + "&compare=scan"],
  stream: ["What if · 60% narrower", run + "&angle=coronary-stream&pose=0,0,1,0,0,0&cut=28&beat=.64&still=1"],
  perfusion: ["What if · during effort", run + "&beat=.94&still=1"],
  coating: [
    "Endoscopy example · 24 s",
    meal + "&t=48&angle=reflux-wall&pose=-.137,.171,1,0,0,0&phase=.6&cut=23&still=1",
  ],
  arch: ["Exercise · ejection", run + "&beat=.24&still=1"],
  valve: ["From the left ventricle", run + "&beat=.706&still=1&angle=in-lv-mitral&cut=93&full=1"],
  throat: [
    "One bite · side view",
    meal + "&t=48&swallow=42&pose=.5793,.1303,.8047,0,0,0&angle=throat&cut=92&still=1",
  ],
  submerged: [
    "Mixed meal · 24 min",
    meal + "&t=48&angle=meal-current&pose=0,0,1,0,0,0&phase=.08&cut=72&still=1",
  ],
  cavity: [
    "Mixed meal · 6 min",
    meal + "&t=12&angle=gastric-cavity&pose=0,0,1,0,0,0&phase=.61&cut=95&still=1",
  ],
  filling: [
    "Before the meal clock",
    meal + "&t=0&angle=inside-filling&swallow=330&filling=165&cut=58&pose=0,0,1,0,0,0&still=1",
  ],
  portion: [
    "Inside the first bend",
    meal + "&t=48&angle=in-bend&pose=0,0,1,0,0,0&phase=.257&cut=100&still=1",
  ],
  swallow: ["One mouthful", meal + "&t=48&swallow=122"],
  early: ["Mixed meal · 24 min", meal + "&t=48"],
  flavor: [
    "One exhale",
    meal + "&t=48&cut=100&phase=.71&angle=surface&pose=.9922471,.0773953,.0972402,0,0,0&still=1",
  ],
  tasteRoute: [
    "Taste nerve",
    meal + "&t=48&phase=.476&cut=100&still=1&pose=-.912,.225,.343,0,0,0&angle=taste-path",
  ],
  olfactoryBulb: [
    "From nose to brain",
    meal + "&t=48&phase=.52&cut=100&still=1&pose=.178,.175,.969,0,0,0&angle=smell-bulb",
  ],
  glomerulusRelay: [
    "One glomerulus",
    meal + "&t=48&phase=.39&cut=100&still=1&pose=.077,.069,.995,0,0,0&angle=smell-relay",
  ],
  synapticGap: [
    "One synapse",
    meal + "&t=48&phase=.556&cut=100&still=1&pose=.071,.064,.995,0,0,0&angle=smell-contact",
  ],
  taste: [
    "One sweetness signal",
    meal + "&t=48&cut=100&phase=.61&angle=taste-bud&pose=.176,.127,.976,0,0,0&still=1",
  ],
  smell: [
    "One smell signal",
    meal + "&t=48&cut=100&phase=.75&angle=smell-cells&pose=.213,-.125,.969,0,0,0&still=1",
  ],
  exchange: [
    "Mixed meal · 24 min",
    meal + "&t=48&trace=proteinCirculating&still=1&angle=surface&pose=0,0,1,0,0,0&cut=100&phase=.205",
  ],
  toMuscle: ["Mixed meal · 90 min", meal + "&t=180&still=1&angle=surface&pose=0,0,1,0,0,0"],
  proteinLink: [
    "Protein · 90 min",
    meal + "&t=180&phase=.345&cut=100&still=1&angle=ribosome&pose=0,0,1,0,0,0",
  ],
  glycogen: [
    "Storage · 10 min",
    meal + "&t=20&phase=.414&still=1&angle=glycogen-end&pose=.0139,-.119,.993,0,0,0",
  ],
  pepsin: ["Protein · 24 min", meal + "&t=48&phase=.4&angle=pepsin-fold&pose=0,-.158,.987,0,0,0&still=1"],
  meal: ["Mixed meal · 1 h", meal + "&t=120"],
  activate: [
    "Before the food cut · 24 min",
    meal + "&t=48&phase=.37&angle=activation-site&pose=0,0,1,0,0,0&still=1",
  ],
  protease: ["Half activity · 24 min", meal + "&t=48&compare=protease"],
  barrier: ["Mucus · acid pulse", meal + "&t=48"],
  section: ["Meal · 60 min", meal + "&t=120"],
  chief: [
    "Pepsinogen · one cell",
    meal + "&t=48&angle=chief-section&pose=0,.08,.997,0,0,0&phase=.63&still=1",
  ],
  parietal: ["Secretion · one cell", meal + "&t=48"],
  acid: ["Less acid · 24 min", meal + "&t=48&compare=acidity"],
  insulin: ["Weaker response · 1 h", meal + "&t=120&compare=sensitivity"],
  fibre: ["Fibre · 6 h", meal + "&t=120&later=360"],
  transit: ["Transit · 12 h", meal + "&t=120&later=720"],
  ride: ["Inside the colon · 12 h", meal + "&t=120&later=720&angle=in-colon&cut=23&pose=0,0,1,0,0,0&still=1"],
  recover: ["Glucose · 1 h", meal + "&t=120&angle=brush-crossing&pose=0,.04495,.999,0,0,0&phase=.31&still=1"],
  colon: ["Transit · 26 h", meal + "&t=120&later=1560"],
  "pituitary-release": ["Heat · 24 min", "case=heat&dose=38&t=96&phase=.473&angle=adh-release-ride&still=1"],
  "water-uptake": ["Water · 6 min", "case=drink&dose=750&t=12&phase=.306&angle=ride-water&still=1"],
  "renal-adh": ["Heat · 24 min", "case=heat&dose=38&t=96&phase=.189&angle=adh-action&still=1"],
  dilution: ["Water · 12 min", "case=drink&dose=600&t=24"],
  drink: ["Water · 1 h", water],
  heat: ["36°C · 48 min", "case=heat&dose=36&t=192"],
  elbow: [
    "Right arm · 72°",
    "case=run&dose=60&t=48&curl=72&cut=0&still=1&angle=right-arm&pose=0,.05,1,0,0,0",
  ],
  palm: [
    "Follow the thumb",
    "case=run&dose=60&t=48&curl=72&cut=29&palm=54&still=1&angle=right-arm-turn&pose=0,.05,1,0,0,0",
  ],
  drops: [
    "Less lipase · 24 min",
    "case=meal&dose=75&food=mixed&t=48&still=1&phase=.78&angle=paired-drops&pose=0,0,1,0,0,0&compare=lipase",
  ],
  split: [
    "Two cuts · one enzyme",
    "case=meal&dose=75&food=mixed&t=48&still=1&phase=.26&angle=lipase-fold&pose=0,0,1,0,0,0",
  ],
  packet: [
    "Mixed meal · 24 min",
    "case=meal&dose=75&food=mixed&t=48&still=1&phase=.075&angle=gut-contact-track&pose=-.108,.121,.986,0,0,0",
  ],
  valveJoin: [
    "Left collarbone",
    "case=meal&dose=75&food=mixed&t=120&phase=.47&still=1&cut=100&angle=lymph-wall&pose=.045,-.05,.998,0,0,0",
  ],
  colonWall: [
    "Lining · 6 h",
    "case=meal&food=mixed&dose=75&t=120&later=360&still=1&cut=100&pose=0,0,1,0,0,0",
  ],
  crossing: [
    "Salt and water · 6 h",
    "case=meal&food=mixed&dose=75&t=120&later=360&still=1&cut=46&angle=one-crossing&pose=0,0,1,0,0,0",
  ],
  knee: ["2 kg cuff", run + "&bend=72&cuff=2"],
  tap: ["Tendon tap · 0 ms", run + "&ms=0"],
  nerve: ["Spindle · 5 ms", run + "&ms=5"],
} as const;

export type Destination = {
  subject: Subject;
  title: string;
  region: Region;
  view:
    | StudyKind
    | `${StudyKind}~${string}`
    | "bronchi"
    | "inside"
    | "activity"
    | "activity~~wall"
    | "delivery"
    | "#chambers"
    | "#artery/60/cross";
  preset: keyof typeof examples;
  words: string;
  // A closer view of an existing scene. The example can set a time,
  // but entering from a running experiment should only set the view.
  viewpoint?: true;
};
// Lead with a mix of systems. Each example is a complete, shareable experiment.
// A jump within the current body only changes the site of inspection.
export const destinations: Destination[] = [
  {
    subject: "Blood",
    title: "Inside the heart’s four chambers",
    region: "heart",
    view: "chambers",
    preset: "heart-section",
    viewpoint: true,
    words:
      "heart chambers cavity atria ventricles working filling pump ejection blood flow wall section cutaway heartbeat",
  },
  {
    subject: "Blood",
    title: "Look up at the mitral valve",
    region: "heart",
    view: "chambers~~mitral",
    preset: "valve",
    words:
      "step inside chambers aortic pulmonary tricuspid bicuspid cardiac heart valves ventricle atrium atria heartbeat filling pumping pressure difference open close opening closing flaps leaflets",
  },
  {
    subject: "Blood",
    title: "Why does flow continue between beats?",
    region: "heart",
    view: "aorta~chambers",
    preset: "arch",
    words:
      "aorta arch arterial pressure pulse branch ejection recoil valve carotid subclavian brachiocephalic",
  },
  {
    subject: "Blood",
    title: "Where do the three arch branches go?",
    region: "heart",
    view: "head-supply~aorta!chambers",
    preset: "arch",
    words: "head neck arm brain carotid subclavian vertebral trunk supply cerebral arch right left",
  },
  {
    subject: "Blood",
    title: "How does blood reach both lungs?",
    region: "heart",
    view: "lung-loop~chambers",
    preset: "arch",
    words:
      "pulmonary trunk lung lungs heart right left atrium ventricle vein oxygen exchange air sac capillary",
  },
  {
    subject: "Blood",
    title: "Where does blood split toward the lungs?",
    region: "heart",
    view: "lung-outlet~lung-loop!chambers!trunk",
    preset: "arch",
    words: "pulmonary trunk arteries bifurcation right ventricle heart lungs valve cusps inside",
  },
  {
    subject: "Blood",
    title: "How does the left atrium fill?",
    region: "heart",
    view: "vein-mouths~lung-loop!chambers",
    preset: "arch",
    words: "left heart lungs pulmonary veins atrial openings inlets ostia oxygen blood chambers mitral valve",
  },
  {
    subject: "Digestion",
    title: "Look down the stomach",
    region: "stomach",
    view: "antrum",
    preset: "early",
    words: "pylorus food outlet churn mixing inside waves gastric folds",
  },
  {
    subject: "Blood",
    title: "Cross the blood–brain barrier",
    region: "brain",
    view: "brain-barrier~activity",
    preset: "blood",
    words:
      "cerebral capillary oxygen glucose GLUT1 red blood cells pericyte glia astrocyte endothelial tight junction",
  },
  {
    subject: "Digestion",
    title: "Below the meal surface",
    region: "stomach",
    view: "antrum~cutaway!cutaway!!inside~~below",
    preset: "submerged",
    words:
      "pale flake food stomach pool mixing coarse piece sorting gastric churning liquid pylorus ring return",
  },
  {
    subject: "Digestion",
    title: "Follow acid to the stomach lining",
    region: "stomach",
    view: "gastric-fluid~gastric-fluid!antrum%21cutaway%21juice~~gel",
    preset: "mucus-pulse",
    words: "bicarbonate mucus acid gastric juice layer buffering surface protection cells buffer",
    viewpoint: true,
  },
  {
    subject: "Digestion",
    title: "Microbes in gastric juice",
    region: "stomach",
    view: "gastric-fluid~antrum!cutaway!juice",
    preset: "early",
    words: "stomach gastric fluid bacteria microbes current mucus food fragment",
  },
  {
    subject: "Digestion",
    title: "Ride through the pylorus",
    region: "gut",
    view: "bend~antrum!cutaway",
    preset: "portion",
    words:
      "food ride portion from stomach outlet pylorus duodenum pancreatic bile ducts papilla small intestine passage chyme folds bend",
  },
  {
    subject: "Blood",
    title: "Release adrenaline",
    region: "adrenals",
    view: "chromaffin~adrenal!!core",
    preset: "exercise",
    words: "nerve synapse chromaffin adrenal calcium granule exocytosis acetylcholine epinephrine medulla",
  },
  {
    subject: "Blood",
    title: "Where a heartbeat starts",
    region: "heart",
    view: "rhythm~activity",
    preset: "steady",
    words:
      "pacemaker adrenaline conduction sinus atrial AV node Purkinje impulse electrical rhythm pulse exercise",
  },
  {
    subject: "Blood",
    title: "Where adrenaline starts",
    region: "adrenals",
    view: "adrenal",
    preset: "exercise",
    words: "epinephrine adrenergic stress cortisol aldosterone adrenal medulla exercise heart hormone",
  },
  {
    subject: "Blood",
    title: "How a bone surface renews",
    region: "bones",
    view: "remodel~marrow!!struts",
    preset: "remodel",
    words:
      "spongy trabeculae calcium osteoblast osteoclast matrix remodeling mineral bone loss pit resorption osteocyte",
  },
  {
    subject: "Blood",
    title: "Open the breastbone",
    region: "bones",
    view: "marrow",
    preset: "exercise",
    words: "marrow sternum iron blood formation spongy bone trabeculae plate struts",
  },
  {
    subject: "Blood",
    title: "Let iron into blood",
    region: "spleen",
    view: "iron-export",
    preset: "exercise",
    words: "hepcidin transferrin ferroportin export hormone iron carrier block",
  },
  {
    subject: "Blood",
    title: "Recycle iron in a macrophage",
    region: "spleen",
    view: "clearance",
    preset: "exercise",
    words: "hemoglobin heme filter lysosome iron reuse red cell worn blood breakdown splenic pulp",
  },
  {
    subject: "Blood",
    title: "Squeeze through the spleen",
    region: "spleen",
    view: "slit~splenic!!red",
    preset: "exercise",
    words: "slit passage red blood cell sinus hold back filter retention flexibility",
  },
  {
    subject: "Blood",
    title: "Look inside the spleen",
    region: "spleen",
    view: "splenic",
    preset: "exercise",
    words: "red white pulp immune veins splenic capsule filter red cells",
  },
  {
    subject: "Blood",
    title: "Follow blood to an organ",
    region: "vessels",
    view: "activity",
    preset: "exercise",
    words: "flow circulation arterial venous kidney lungs brain gut coronary blood return",
  },
  {
    subject: "Blood",
    title: "Watch the valves open",
    region: "heart",
    view: "#chambers",
    preset: "exercise",
    words: "pulse pumping heartbeat chambers mitral aortic tricuspid pulmonary",
  },
  {
    subject: "Water & heat",
    title: "What starts sweating?",
    region: "skin",
    view: "heat-path~body",
    preset: "heat",
    words: "sweat gland nervous system heat skin brain hypothalamus cord thermoregulation cooling warmth",
  },
  {
    subject: "Water & heat",
    title: "Watch a sweat gland secrete",
    region: "skin",
    view: "sweat-coil~sweat!!coil",
    preset: "heat",
    words:
      "sweat gland clear cells acetylcholine calcium secretion primary sweat sodium chloride sympathetic nerve skin",
  },
  {
    subject: "Water & heat",
    title: "How the duct recovers salt",
    region: "skin",
    view: "sweat-duct~sweat!!passage",
    preset: "heat",
    words: "eccrine gland sweat channel duct sodium chloride reabsorb patch salt ENaC CFTR",
  },
  {
    subject: "Water & heat",
    title: "Follow a drop of sweat",
    region: "skin",
    view: "sweat",
    preset: "heat",
    words: "heat hot duct sweat gland evaporate skin cooling temperature",
  },
  {
    subject: "Movement",
    title: "Trace a reflex to the spine",
    region: "muscle",
    view: "spinal~knee!FJ1433",
    preset: "nerve",
    words: "leg cord spinal nerves thigh kick stretch knee tap neuron spindle",
  },
  {
    subject: "Breathing",
    title: "Watch both sides of the heart",
    region: "heart",
    view: "activity",
    preset: "exercise",
    words: "pulmonary return pump flow heartbeat atrium ventricle heart aorta veins",
  },
  {
    subject: "Blood",
    title: "Compare oxygen in equal blood volumes",
    region: "vessels",
    view: "capacity~body",
    preset: "blood",
    words: "hemoglobin haemoglobin oxygen saturation carrying capacity bound protein amount",
  },
  {
    subject: "Blood",
    title: "One circuit from lung to thigh and back",
    region: "vessels",
    view: "oxygen-loop~oxygen-map",
    preset: "exercise",
    words:
      "oxygen trip circulation red blood cell pulmonary lung heart valve venous mixing femoral artery muscle exercise return",
  },
  {
    subject: "Blood",
    title: "Where the aorta splits and the veins meet",
    region: "vessels",
    view: "iliac~oxygen-loop!oxygen-map!!held-400000~~to-left",
    preset: "iliac",
    words:
      "inside abdominal artery arteries common iliac branch pelvis legs split inferior vena cava vein join red blood cells",
  },
  {
    subject: "Blood",
    title: "Follow oxygen to muscle",
    region: "vessels",
    view: "delivery",
    preset: "exercise",
    words: "arteries iliac femoral veins legs muscle oxygen use return hemoglobin",
  },
  {
    subject: "Breathing",
    title: "Travel from the nose to the lung fork",
    region: "lungs",
    view: "air-entry~air-entry!activity~~inside",
    preset: "entry",
    words:
      "airway larynx nasal passage trachea windpipe bronchi bifurcation carina throat palate epiglottis vocal folds cords breathing inhale exhale",
  },
  {
    subject: "Breathing",
    title: "Open the small airway wall",
    region: "lungs",
    view: "bronchiole~activity!FJ2458",
    preset: "airway",
    words: "bronchiole constriction breathing cilia mucus dust narrowing lungs",
  },
  {
    subject: "Breathing",
    title: "Open the duct between air sacs",
    region: "lungs",
    view: "alveoli",
    preset: "airway",
    words: "air sacs alveoli mouths passage lung air flow breathing bronchiole entrance rings",
  },
  {
    subject: "Breathing",
    title: "Cross an air sac wall",
    region: "lungs",
    view: "air-sac~FJ2441",
    preset: "exercise",
    words: "alveoli alveolus airways gas exchange oxygen carbon dioxide blood capillary red cells",
  },
  {
    subject: "Fuel",
    title: "Why TSH can rise as T4 falls",
    region: "thyroid",
    view: "thyroid",
    preset: "thyroid",
    words: "thyroid hormones thyroxine TSH pituitary negative feedback gland follicles neck metabolism",
  },
  {
    subject: "Fuel",
    title: "Calcium in the kidney",
    region: "kidneys",
    view: "distal~parathyroid",
    preset: "calcium",
    words: "kidney calcium channel TRPV5 PTH parathyroid tubule distal filtrate reabsorption calbindin urine",
  },
  {
    subject: "Blood",
    title: "Inside a lymph pump",
    region: "vessels",
    view: "collector~drainage!node%21activity!leg",
    preset: "collector",
    words: "lymphangion lymphatics drainage pump contraction valve leak lymph collector leg groin",
  },
  {
    subject: "Blood",
    title: "Where lymph meets blood",
    region: "vessels",
    view: "drainage~node!activity",
    preset: "drainage",
    words:
      "lower limb drainage lymphatic vessels lymph nodes groin inguinal veins thoracic duct left venous angle leg",
  },
  {
    subject: "Blood",
    title: "Inside a lymph node",
    region: "vessels",
    view: "node~activity",
    preset: "node",
    words:
      "lymphoid lymphatic circulation blood T cell venule high endothelium follicles patrol HEV lymphocytes immune",
  },
  {
    subject: "Blood",
    title: "Which T cells get through?",
    region: "thymus",
    view: "thymus",
    preset: "thymus",
    words: "lymphocyte immunity immune thymus T cells survival selection self medulla cortex marrow Hassall",
  },
  {
    subject: "Senses",
    title: "Inside the pineal gland",
    region: "pineal",
    view: "pineal~night!!gland",
    preset: "night",
    words: "pinealocytes pineal gland sympathetic melatonin noradrenaline blood capillary",
  },
  {
    subject: "Senses",
    title: "Evening light and melatonin",
    region: "pineal",
    view: "night",
    preset: "night",
    words:
      "melatonin light dark bright evening night retina eye sleep pineal SCN body clock circadian hormone sympathetic",
  },
  {
    subject: "Fuel",
    title: "When calcium falls",
    region: "parathyroids",
    view: "parathyroid",
    preset: "calcium",
    words:
      "parathyroid glands thyroid calcium sensing cells kidney filtered loss PTH hormone ionized mineral bone",
  },
  {
    subject: "Fuel",
    title: "Where does TSH come from?",
    region: "thyroid",
    view: "thyroid-axis~thyroid",
    preset: "thyroid",
    words: "brain hypothalamus hypothalamic pituitary axis neck portal blood feedback TRH TSH T4",
  },
  {
    subject: "Fuel",
    title: "Inside a thyroid follicle",
    region: "thyroid",
    view: "follicle~thyroid!!follicles",
    preset: "thyroid",
    words: "colloid follicular cells T4 thyroglobulin hormones capillaries neck gland release",
  },
  {
    subject: "Fuel",
    title: "Free a thyroid hormone",
    region: "thyroid",
    view: "thyrocyte~follicle~~at-375000",
    preset: "thyroid",
    words:
      "thyroxine T4 lysosome proteolysis thyroglobulin transport MCT8 thyroid follicle colloid protein enzyme secretion",
  },
  {
    subject: "Fuel",
    title: "Let sugar into a muscle",
    region: "muscle",
    view: "uptake~reserve!inside",
    preset: "insulin",
    words: "glucose uptake insulin membrane receptor GLUT4 transport vesicle lipid docking fusion",
  },
  {
    subject: "Fuel",
    title: "Through the sinusoid wall",
    region: "liver",
    view: "sinusoid-wall~sinusoids!body!blood",
    preset: "section",
    words:
      "insulin receptor pores space Disse liver cells blood capillary fenestrations sieve plate microvilli plasma hepatocyte",
  },
  {
    subject: "Fuel",
    title: "How liver cells take in insulin",
    region: "liver",
    view: "insulin-capture~sinusoids!body!tissue",
    preset: "section",
    words:
      "insulin receptor clathrin uptake capture endocytosis hepatocyte plasma membrane coat vesicle clearance",
  },
  {
    subject: "Fuel",
    title: "See insulin leave a cell",
    region: "pancreas",
    view: "islet",
    preset: "insulin",
    words: "islets beta cell release glucose hormone signal blood sugar",
  },
  {
    subject: "Fuel",
    title: "Where does injected insulin go?",
    region: "skin",
    view: "insulin-depot",
    preset: "section",
    words:
      "insulin injection subcutaneous under skin fat cells tissue fluid blood absorption depot take taking injected regular hexamer",
  },
  {
    subject: "Fuel",
    title: "Open one insulin packet",
    region: "pancreas",
    view: "beta-release~islet!!beta-5",
    preset: "insulin",
    words: "pancreatic islet beta cell calcium insulin granule fusion pore blood capillary exocytosis",
  },
  {
    subject: "Senses",
    title: "Follow a toe signal to the brain",
    region: "brain",
    view: "nerves~body",
    preset: "toe",
    words:
      "big toe foot sole plantar ankle leg calf tibial sciatic pelvis spinal cord crossing brain cortex sensation nerve nerves pressure",
  },
  {
    subject: "Senses",
    title: "Open a nerve and interrupt a signal",
    region: "brain",
    view: "axon~nerves!body!left-tibial-nerve",
    preset: "axon",
    words:
      "tibial nerve nerves axon node Ranvier myelin fibre fiber calf leg foot sensation impulse voltage gap sodium channel conduction",
  },
  {
    subject: "Senses",
    title: "Press a fingertip and hold",
    region: "brain",
    view: "fingertip~touch",
    preset: "touch",
    words:
      "finger skin pressure ridge touch dermis epidermis nerve sensory Meissner corpuscle Merkel cell hand",
  },
  {
    subject: "Senses",
    title: "Trace a touch to the opposite side",
    region: "brain",
    view: "touch",
    preset: "touch",
    words:
      "touch hand palm fingertip pressure sensory signal wrist index finger median nerve shoulder plexus crossing spinal cord medulla thalamus brain cortex postcentral gyrus",
  },
  {
    subject: "Senses",
    title: "Follow a tear into the nose",
    region: "face",
    view: "tears",
    preset: "tears",
    words:
      "tear tears eyelid lacrimal cornea film blinking blink punctum duct gland drainage eye nose watery",
  },
  {
    subject: "Senses",
    title: "Shine light into one eye",
    region: "brain",
    view: "eyes",
    preset: "eyes",
    words: "irises iris pupil pupils retina cornea vision light reflex sight socket",
  },
  {
    subject: "Senses",
    title: "Keep a target still as the head turns",
    region: "brain",
    view: "balance",
    preset: "balance",
    words: "balance head gaze vestibulo ocular reflex semicircular canals eye muscles ear direction VOR",
  },
  {
    subject: "Senses",
    title: "Feel tilt, speed and gravity",
    region: "brain",
    view: "otolith~canals!balance",
    preset: "gravity",
    words:
      "elevator sideways linear acceleration gravity motion head balance otolith organs saccule utricle ear hair cells crystals macula otoconia vestibular",
  },
  {
    subject: "Senses",
    title: "Inside the balance canals",
    region: "brain",
    view: "canals~balance",
    preset: "balance",
    words:
      "ampulla cupula sensory ridge nerve impulses hair cell semicircular ducts fluid endolymph inner ear ampulla cupula vestibule turn canal",
  },
  {
    subject: "Senses",
    title: "Follow sound through the ear",
    region: "brain",
    view: "ear",
    preset: "ear",
    words: "tone hearing ear drum eardrum incus malleus stapes middle bones pressure pitch audio sound",
  },
  {
    subject: "Senses",
    title: "Turn vibration into a nerve signal",
    region: "brain",
    view: "hair~cochlea!ear",
    preset: "hair",
    words:
      "hearing inner hair cells cochlea organ of corti glutamate nerve synapse tip links stereocilia channels",
  },
  {
    subject: "Senses",
    title: "Watch a pitch move along the spiral",
    region: "brain",
    view: "cochlea~ear",
    preset: "spiral",
    words: "ear hearing cochlea inner ear frequency high low fluid basilar membrane",
  },
  {
    subject: "Senses",
    title: "Open the cochlea in cross section",
    region: "brain",
    view: "cochlear-duct~cochlea!ear!partition",
    preset: "sectionTone",
    words:
      "hearing pitch cochlear duct inner ear organ of corti scala media basilar membrane sound nerve fibres fluid vibration stria vascularis",
  },
  {
    subject: "Senses",
    title: "Look across the retina",
    region: "brain",
    view: "fundus~focus!eyes!retina",
    preset: "fundus",
    words:
      "retinal vessels arteries veins fovea macula blind spot optic disc pupil fundus eye light vision inside",
  },
  {
    subject: "Senses",
    title: "Focus light on cone cells",
    region: "brain",
    view: "cones~fundus!focus%21eyes%21retina!fovea",
    preset: "cones",
    words: "retina fovea cone mosaic stripes sharpness lens blur defocus photoreceptors eye vision",
  },
  {
    subject: "Senses",
    title: "See a cone respond to light",
    region: "brain",
    view: "cone-signal",
    preset: "cone-signal",
    words:
      "phototransduction retina cone cells photoreceptors flash synaptic ribbon glutamate ion channels bipolar release dark",
  },
  {
    subject: "Senses",
    title: "Bring an image into focus",
    region: "brain",
    view: "focus~eyes",
    preset: "focus",
    words: "vision eye pupil retina lens light blur cornea inside cutaway accommodation",
  },
  {
    subject: "Senses",
    title: "Follow the optic nerves",
    region: "brain",
    view: "optic",
    preset: "optic",
    words: "light reflex eyes vision pupil retina chiasm midbrain signal sensory pathway",
  },
  {
    subject: "Digestion",
    title: "Split starch in saliva",
    region: "stomach",
    view: "amylase~chew!body!saliva",
    preset: "early",
    words: "salivary amylase glucose starch maltose enzyme water sugar carbohydrate",
  },
  {
    subject: "Digestion",
    title: "How glucose enters a cell",
    region: "gut",
    view: "brush~villus!passage!brush",
    preset: "meal",
    words:
      "maltase glucose sugar brush border intestinal cell salt sodium SGLT1 carbohydrate uptake microvillus transport",
  },
  {
    subject: "Digestion",
    title: "Pancreatic amylase",
    region: "gut",
    view: "pan-amylase~villus",
    preset: "meal",
    words: "duodenum pancreas carbohydrates starch maltose glucose gut brush",
  },
  {
    subject: "Digestion",
    title: "Watch pepsin cut protein",
    region: "stomach",
    view: "pepsin~gland!cutaway!protein",
    preset: "pepsin",
    words: "peptide bond ph protein stomach acid gastric pepsin enzymes molecule amino acids",
  },
  {
    subject: "Senses",
    title: "Taste with your nose pinched",
    region: "stomach",
    view: "flavor~chew!body",
    preset: "flavor",
    words:
      "chewing food mouth nose taste smell flavor flavour pressure retronasal sweet tongue aroma nasal air throat palate pinch",
  },
  {
    subject: "Senses",
    title: "Inside a taste bud",
    region: "stomach",
    view: "taste-bud",
    preset: "taste",
    words:
      "tongue taste buds tastebuds gustatory gustation sugar saliva mouth pore sweet sweetness receptor papilla atp nerve",
  },
  {
    subject: "Senses",
    title: "How does smell work?",
    region: "stomach",
    view: "smell-cells",
    preset: "smell",
    words:
      "nose smell olfaction olfactory lining sensory neurons aroma mucus cilia nasal cavity odor odour air nerve cribriform plate",
  },
  {
    subject: "Senses",
    title: "Follow taste to the brainstem",
    region: "stomach",
    view: "taste-path~taste-bud",
    preset: "tasteRoute",
    words:
      "tongue chorda tympani middle ear lingual facial nerve ATP gustatory medulla cranial VII signal sweet taste",
  },
  {
    subject: "Senses",
    title: "Open the olfactory bulb",
    region: "stomach",
    view: "smell-bulb~smell-cells",
    preset: "olfactoryBulb",
    words:
      "smell nasal roof cribriform plate nerves bundles olfactory nerve glomeruli aroma smell odor scent olfaction tract",
  },
  {
    subject: "Senses",
    title: "Where smell changes cells",
    region: "stomach",
    view: "smell-relay~smell-bulb!smell-cells",
    preset: "glomerulusRelay",
    words:
      "smell odor olfactory glomerulus glomeruli sensory fibers mitral cell brain dendrite tuft axon excite excitation signal",
  },
  {
    subject: "Senses",
    title: "Watch a smell signal cross a gap",
    region: "stomach",
    view: "smell-contact~smell-relay!smell-bulb%21smell-cells!contact",
    preset: "synapticGap",
    words:
      "smell olfactory glutamate vesicle synapse synaptic cleft receptor mitral cell calcium release ending ions transmitter",
  },
  {
    subject: "Digestion",
    title: "Chew a bite",
    region: "stomach",
    view: "chew",
    preset: "early",
    words: "food mouth tooth jaw teeth saliva glands tongue cheek bolus molars starch grind chewing",
  },
  {
    subject: "Digestion",
    title: "See what stays on the esophagus",
    region: "stomach",
    view: "reflux~cutaway!!entry~~finding-wall",
    preset: "coating",
    words:
      "acid reflux lining esophagus oesophagus heartburn pH sensor endoscopy finding folds film break saliva",
  },
  {
    subject: "Digestion",
    title: "Watch stomach juice rise and clear",
    region: "stomach",
    view: "reflux~cutaway!!entry",
    preset: "swallow",
    words: "esophagus oesophagus acid reflux sphincter pH sensor lower endoscopy lining saliva heartburn",
  },
  {
    subject: "Digestion",
    title: "Carry a peptide through the lining",
    region: "gut",
    view: "pept1~villus!passage!uptake",
    preset: "meal",
    words: "PepT1 proton amino acid dipeptide absorption protein villus transporter alanine phenylalanine",
  },
  {
    subject: "Digestion",
    title: "Activate trypsin at the lining",
    region: "gut",
    view: "trypsin-start~proteolysis!passage",
    preset: "activate",
    words:
      "enzyme pancreas trypsinogen enteropeptidase activation brush border first cut precursor zymogen duodenum digestion",
  },
  {
    subject: "Digestion",
    title: "Cut protein in the intestine",
    region: "gut",
    view: "proteolysis~passage",
    preset: "protease",
    words: "trypsin enzyme protease protein digestion pancreatic peptide amino acid lysine duodenum",
  },
  {
    subject: "Digestion",
    title: "Swallow past the vocal folds",
    region: "stomach",
    view: "swallow",
    preset: "throat",
    words:
      "swallowing food esophagus oesophagus teeth tongue saliva throat inlet mouth drink epiglottis windpipe airway larynx voice box vocal cords protection pharynx",
  },
  {
    subject: "Digestion",
    title: "Open the stomach wall",
    region: "stomach",
    view: "cutaway",
    preset: "early",
    words: "mixing food squeeze outlet cutaway pylorus esophagus",
  },
  {
    subject: "Digestion",
    title: "See food break apart inside the stomach",
    region: "stomach",
    view: "cutaway~cutaway~~inside",
    preset: "cavity",
    words:
      "gastric lining folds secretions juice contents mixing meal bites surface look inside churning stomach cavity",
  },
  {
    subject: "Digestion",
    title: "Watch the stomach fill",
    region: "stomach",
    view: "swallow~body",
    preset: "filling",
    words:
      "stomach swallow drop food filling stomach inlet water drink sipping mouthful bite arrive inside landing",
  },
  {
    subject: "Digestion",
    title: "Inside an acid pump",
    region: "stomach",
    view: "acid-gate~parietal!gland%21cutaway%21parietal!pump",
    preset: "parietal",
    words: "gastric hydrogen potassium ATPase H+ K+ membrane stomach gland molecule protein exchange",
  },
  {
    subject: "Digestion",
    title: "Why is the stomach wall protected?",
    region: "stomach",
    view: "barrier~gland!cutaway!mucus",
    preset: "barrier",
    words: "lining epithelial gel mucus bicarbonate buffer neutralization acid stomach protection surface",
  },
  {
    subject: "Digestion",
    title: "Blood and bile in one lobule",
    region: "liver",
    view: "sinusoids~liver-cut",
    preset: "section",
    words: "hepatocyte plates canaliculi portal triad sinusoid central vein blood bile ducts",
  },
  {
    subject: "Digestion",
    title: "An enzyme packet opens",
    region: "pancreas",
    view: "acinus~pancreas-cut!!tissue",
    preset: "section",
    words: "exocrine pancreatic acinar cells acinus zymogen granule fusion pore exocytosis enzymes secretion",
  },
  {
    subject: "Digestion",
    title: "Two ways out of the pancreas",
    region: "pancreas",
    view: "pancreas-cut",
    preset: "section",
    words: "hormone endocrine islet pancreatic duct accessory insulin lipase exocrine head tail duodenum",
  },
  {
    subject: "Digestion",
    title: "Through the liver",
    region: "liver",
    view: "liver-cut",
    preset: "section",
    words:
      "liver branches hepatic portal vein hepatic artery bile ducts parenchyma fuel storage glycogen dissection",
  },
  {
    subject: "Blood",
    title: "From liver to heart",
    region: "liver",
    view: "caval-return~draining!activity",
    preset: "section",
    words:
      "inferior superior vena cava hepatic vein return right atrium ventricle tricuspid heart blood flow",
  },
  {
    subject: "Digestion",
    title: "How a chief cell releases pepsinogen",
    region: "stomach",
    view: "chief-cell~gland!cutaway!chief-193",
    preset: "chief",
    words: "protein gastric gland enzyme pepsin granule fusion secretion pore digestive juice",
  },
  {
    subject: "Digestion",
    title: "Inside an acid-making cell",
    region: "stomach",
    view: "parietal~gland!cutaway!parietal",
    preset: "parietal",
    words: "parietal pump canaliculus tubulovesicle stomach gland potassium hydrogen chloride secretion",
  },
  {
    subject: "Digestion",
    title: "See acid and enzymes at work",
    region: "stomach",
    view: "gland~cutaway",
    preset: "acid",
    words: "pepsin mucus protein digestion gastric gland secretion juice ph lining",
  },
  {
    subject: "Digestion",
    title: "Open the gallbladder",
    region: "gallbladder",
    view: "bile-pouch~surface",
    preset: "bileStore",
    words:
      "gall bladder stores bile reserve contraction cck smooth muscle wall folds neck cystic duct emptying",
  },
  {
    subject: "Digestion",
    title: "Inside the gallbladder",
    region: "gallbladder",
    view: "bile-pouch~bile-pouch!surface",
    preset: "inside-bile",
    words: "gall bladder bile neck folds lining fundus lumen fluid cystic duct",
    viewpoint: true,
  },
  {
    subject: "Digestion",
    title: "Follow stored bile to food",
    region: "gallbladder",
    view: "bile-route~biliary!!bile",
    preset: "bileRoute",
    words:
      "gall bladder secretion fat gallbladder cystic duct common bile duct ampulla opening intestine duodenum",
  },
  {
    subject: "Digestion",
    title: "Follow pancreatic juice",
    region: "pancreas",
    view: "juice-path~biliary!!juice",
    preset: "juicePath",
    words: "pancreatic duct pancreas enzyme secretion lipase bile duct ampulla opening intestine duodenum",
  },
  {
    subject: "Digestion",
    title: "Trace a liver bile channel",
    region: "liver",
    view: "sinusoids~portal-glucose~canal-2~trace",
    preset: "bile-channel",
    words: "canaliculi canaliculus bile duct ductule portal triad tract hepatocytes liver lobule",
    viewpoint: true,
  },
  {
    subject: "Digestion",
    title: "Where does bile start?",
    region: "liver",
    view: "canaliculus~sinusoids!portal-glucose!canal-2!trace",
    preset: "cellBile",
    words:
      "canaliculi canaliculus bile salts liver cells secretion microvilli junction hepatocyte transporter",
  },
  {
    subject: "Digestion",
    title: "Open the bile salt pump",
    region: "liver",
    view: "bsep",
    preset: "pumpBile",
    words:
      "transporter protein membrane secretion release export BSEP ABCB11 ATP taurocholate liver cell hepatocyte",
  },
  {
    subject: "Digestion",
    title: "Follow bile and digestive juices",
    region: "pancreas",
    view: "biliary",
    preset: "meal",
    words: "pancreatic liver gallbladder bile ducts intestine secretions lipase duodenum fat",
  },
  {
    subject: "Digestion",
    title: "Break up a fat droplet",
    region: "pancreas",
    view: "mixing~biliary",
    preset: "meal",
    words: "enzyme pancreatic lipase liver duodenum intestine oil fat bile emulsion lipid",
  },
  {
    subject: "Digestion",
    title: "Watch a meal move along",
    region: "gut",
    view: "passage",
    preset: "meal",
    words: "small intestine absorption folds peristalsis cutaway water",
  },
  {
    subject: "Digestion",
    title: "Step inside the small intestine",
    region: "gut",
    view: "tunnel~passage",
    preset: "living-bend",
    words: "gut passage intestine intestinal wall lining carbohydrate food liquid",
  },
  {
    subject: "Digestion",
    title: "See nutrients cross the lining",
    region: "gut",
    view: "villus~passage",
    preset: "meal",
    words:
      "blood villi villus small intestine absorption absorb food nutrients lacteal fat protein sugar glucose uptake",
  },
  {
    subject: "Digestion",
    title: "See the whole colon in motion",
    region: "gut",
    view: "colon-path~large",
    preset: "transit",
    words:
      "colon bowel transit cecum caecum ascending transverse descending sigmoid rectum water fibre fiber stool",
  },
  {
    subject: "Digestion",
    title: "Ride inside the colon",
    region: "gut",
    view: "colon-path~colon-path!large~~inside",
    preset: "ride",
    words:
      "colon large intestine haustra folds transit stool fluid water removal contents fibre fiber microbes fermentation",
  },
  {
    subject: "Digestion",
    title: "Follow fibre to the rectum",
    region: "gut",
    view: "colon",
    preset: "colon",
    words: "colon large intestine bowel water transit stool fiber",
  },
  {
    subject: "Digestion",
    title: "From fibre to fuel",
    region: "gut",
    view: "flora~flora!colon~~product",
    preset: "fibre-fuel",
    words:
      "butyrate fermentation microbiome intestinal bacteria large intestine plant fiber mitochondria energy colonocyte microbial fuel gut",
    viewpoint: true,
  },
  {
    subject: "Digestion",
    title: "Meet the gut microbes",
    region: "gut",
    view: "flora~colon",
    preset: "fibre",
    words:
      "colon bacteria flora butyrate mucus lining fibre fiber fermentation gas microbiome large intestine",
  },
  {
    subject: "Fuel",
    title: "Follow meal protein into muscle",
    region: "muscle",
    view: "muscle-amino~protein-body",
    preset: "toMuscle",
    words: "amino acids incorporation synthesis capillary ribosomes sarcolemma transport protein storage",
  },
  {
    subject: "Fuel",
    title: "Exchange two amino acids",
    region: "muscle",
    view: "amino-exchange~muscle-amino!protein-body",
    preset: "exchange",
    words: "LAT1 carrier protein muscle fibre fiber transport membrane amino acid phenylalanine histidine",
  },
  {
    subject: "Fuel",
    title: "Add an amino acid to a protein",
    region: "muscle",
    view: "ribosome~protein-body",
    preset: "proteinLink",
    words:
      "protein synthesis translation messenger RNA mRNA codon tRNA peptide chain ribosome muscle amino acids",
  },
  {
    subject: "Fuel",
    title: "Add or release a sugar",
    region: "liver",
    view: "branch-tip~lobule!!hepatocyte-4",
    preset: "glycogen",
    words: "glucose phosphate glycogen storage synthase phosphorylase muscle branch enzyme sugar UDP",
  },
  {
    subject: "Fuel",
    title: "Store sugar in the liver",
    region: "liver",
    view: "lobule",
    preset: "insulin",
    words: "reserve portal blood glycogen glucose insulin uptake",
  },
  {
    subject: "Fuel",
    title: "Store sugar in muscle",
    region: "muscle",
    view: "reserve~inside",
    preset: "insulin",
    words: "reserve glycogen glucose insulin uptake muscle fibres",
  },
  {
    subject: "Fuel",
    title: "Follow fat through lymph",
    region: "gut",
    view: "lymph~villus!passage!lymph",
    preset: "meal",
    words: "veins thoracic duct small intestine villus lacteal chyle blood",
  },
  {
    subject: "Fuel",
    title: "See a fat cell fill",
    region: "gut",
    view: "adipose~lymph",
    preset: "meal",
    words: "adipose storage blood lymph fatty acids reserve",
  },
  {
    subject: "Breathing",
    title: "Follow air through lung branches",
    region: "lungs",
    view: "activity~~wall",
    preset: "airway-tree",
    viewpoint: true,
    words:
      "airways airway branches bronchial tree bronchi bronchus lungs lung lobe lobes breathing airflow inhale exhale chest windpipe trachea",
  },
  {
    subject: "Breathing",
    title: "Map airways beside blood vessels",
    region: "lungs",
    view: "bronchi",
    preset: "exercise",
    words: "bronchus bronchi air diaphragm lung oxygen trachea airways and pulmonary arteries veins",
  },
  {
    subject: "Breathing",
    title: "Watch muscle take up oxygen",
    region: "muscle",
    view: "fibres~FJ1433",
    preset: "exercise",
    words: "fibers fibres contraction blood exercise thigh capillary",
  },
  {
    subject: "Movement",
    title: "How muscle shortens",
    region: "muscle",
    view: "sarcomere~fibres!!contractile",
    preset: "exercise",
    words: "sarcomere muscle fibres contraction sliding actin myosin ATP titin calcium",
  },
  {
    subject: "Fuel",
    title: "Inside a mitochondrion",
    region: "muscle",
    view: "mitochondrion~fibres!!mitochondria",
    preset: "exercise",
    words: "mitochondria ATP oxygen water hydrogen cristae cellular respiration electron transport chain",
  },
  {
    subject: "Fuel",
    title: "How oxygen helps make ATP",
    region: "muscle",
    view: "crista~mitochondrion!fibres!fold",
    preset: "exercise",
    words: "complex IV electron transport cytochrome oxidase H+ protons mitochondria",
  },
  {
    subject: "Fuel",
    title: "Turn ATP synthase",
    region: "muscle",
    view: "synthase~mitochondrion!fibres!motor",
    preset: "exercise",
    words: "molecular motor ATP adp synthase proton gradient mitochondria rotor energy",
  },
  {
    subject: "Blood",
    title: "Step inside a red cell",
    region: "lungs",
    view: "hemoglobin~air-sac!!cells",
    preset: "blood",
    words: "iron oxygen haemoglobin hemoglobin heme binding molecular hb saturation",
  },
  {
    subject: "Blood",
    title: "Ride inside an artery",
    region: "heart",
    view: "vessel-wall~surface!route!FJ2242~~inside",
    preset: "artery-current",
    viewpoint: true,
    words:
      "inside blood vessel arteries arterial current stream radial wrist forearm left wall lining smooth muscle endothelium red blood cells flow lumen",
  },
  {
    subject: "Blood",
    title: "Ride back through a vein",
    region: "heart",
    view: "vessel-wall~surface!route!FJ2272~~inside",
    preset: "vein-current",
    viewpoint: true,
    words:
      "inside blood vessel veins venous current stream return cephalic arm right wall lining endothelium red blood cells flow lumen",
  },
  {
    subject: "Blood",
    title: "Open a moving red blood cell",
    region: "heart",
    view: "vessel-wall~surface!route!FJ2242~traveller~inside",
    preset: "red-cell-window",
    viewpoint: true,
    words:
      "look inside red blood cells RBC erythrocyte blood vessel radial artery oxygen carrying carries carry hemoglobin haemoglobin protein loading binding sites open shape disc biconcave",
  },
  {
    subject: "Blood",
    title: "Watch a red cell form",
    region: "bones",
    view: "island",
    preset: "exercise",
    words: "erythroblast new erythrocyte reticulocyte iron marrow nucleus macrophage hemoglobin blood",
  },
  {
    subject: "Blood",
    title: "Make heme from iron",
    region: "bones",
    view: "heme",
    preset: "exercise",
    words: "transferrin receptor uptake marrow mitochondria ferrochelatase hemoglobin ring globin endosome",
  },
  {
    subject: "Blood",
    title: "Ride through a coronary artery",
    region: "heart",
    view: "coronary-slice~surface!lad~~through-narrow",
    preset: "stream",
    words:
      "inside red cells along artery bloodstream flow heart vessel narrowing lining plaque blood LAD circumflex speed",
  },
  {
    subject: "Blood",
    title: "What reaches the heart muscle?",
    region: "heart",
    view: "coronary-bed~coronary-slice!surface%21lad!!through-narrow",
    preset: "perfusion",
    words:
      "coronary capillaries red cell heart muscle downstream supply effort exercise artery narrowing arteriole myocardium perfusion",
  },
  {
    subject: "Blood",
    title: "Look through a narrowed artery",
    region: "heart",
    view: "#artery/60/cross",
    preset: "artery",
    words: "scan coronary plaque cholesterol atherosclerosis vessel flow",
  },
  {
    subject: "Blood",
    title: "Trace arteries and veins",
    region: "vessels",
    view: "inside",
    preset: "exercise",
    words: "vascular circulation vessel network artery",
  },
  {
    subject: "Water & heat",
    title: "Follow the water signal",
    region: "pituitary",
    view: "pituitary",
    preset: "dilution",
    words:
      "brain pituitary hypothalamus neurons release ADH vasopressin circulating hormone fluid balance kidneys",
  },
  {
    subject: "Water & heat",
    title: "See ADH leave a nerve ending",
    region: "pituitary",
    view: "adh-release~pituitary!!neuron-3",
    preset: "pituitary-release",
    words:
      "posterior pituitary hormone release vasopressin ADH neuron axon calcium granule capillary blood water balance",
  },
  {
    subject: "Water & heat",
    title: "Trace water at a duct cell",
    region: "kidneys",
    view: "water-crossing~collecting!nephron%21%21gate!aqp2-20",
    preset: "water-uptake",
    words:
      "water recovery kidney renal duct channel site AQP2 storage AQP3 AQP4 aquaporin blood urine reabsorption osmosis",
  },
  {
    subject: "Water & heat",
    title: "Follow a wave of urine",
    region: "kidneys",
    view: "ureter~kidney!!ureter",
    preset: "drink",
    words: "kidneys ureter peristalsis wall squeeze pocket urine bladder water lining",
  },
  {
    subject: "Water & heat",
    title: "Watch blood cross the glomerulus",
    region: "kidneys",
    view: "glomerulus~nephron!kidney!filter",
    preset: "drink",
    words:
      "kidney filter renal corpuscle glomerular filtration vessels blood capillary podocyte tuft Bowman capsule urine red cells",
  },
  {
    subject: "Fuel",
    title: "Recover glucose in the kidney",
    region: "kidneys",
    view: "proximal~nephron!kidney!proximal",
    preset: "recover",
    words:
      "filtration reabsorption recovery nephron brush border proximal tubule first coil sugar SGLT2 sodium pump carrier GLUT2",
  },
  {
    subject: "Water & heat",
    title: "Follow glucose through the kidney filter",
    region: "kidneys",
    view: "filter-wall~nephron!kidney!filter~~glucose",
    preset: "renal-glucose",
    words: "albumin glucose sugar renal filtration pore capillary filter slit protein filtrate glomerulus",
    viewpoint: true,
  },
  {
    subject: "Water & heat",
    title: "Inside the kidney filter",
    region: "kidneys",
    view: "filter-wall~nephron!kidney!filter",
    preset: "drink",
    words:
      "renal filtration capillary glomerulus basement membrane pore fenestra slit diaphragm podocyte foot processes water filtrate",
  },
  {
    subject: "Water & heat",
    title: "Open a kidney",
    region: "kidneys",
    view: "kidney",
    preset: "drink",
    words:
      "renal urine cutaway section cortex water ureter kidney pyramid papilla medulla collecting calyx cups renal pelvis",
  },
  {
    subject: "Water & heat",
    title: "How ADH adds water channels",
    region: "kidneys",
    view: "v2~collecting!nephron!gate",
    preset: "renal-adh",
    words: "aquaporin AQP2 recruitment receptor vasopressin V2R ADH trafficking vesicle fusion surfaces",
  },
  {
    subject: "Water & heat",
    title: "Follow one water molecule",
    region: "kidneys",
    view: "pore~collecting!nephron!gate",
    preset: "dilution",
    words: "aquaporin AQP2 renal membrane osmosis water channel gradient pore protein",
  },
  {
    subject: "Water & heat",
    title: "Watch water leave a duct",
    region: "kidneys",
    view: "collecting~nephron!kidney!gate",
    preset: "dilution",
    words: "renal ADH water channels AQP2 aquaporin collecting duct principal cells urine reabsorption",
  },
  {
    subject: "Water & heat",
    title: "See how a kidney filters",
    region: "kidneys",
    view: "nephron~kidney",
    preset: "drink",
    words:
      "nephron ADH water filtration reabsorption renal glomerulus urine loop Henle ascending descending limb proximal distal tubule",
  },
  {
    subject: "Water & heat",
    title: "Compare two causes of slow flow",
    region: "bladder",
    view: "voiding~reservoir",
    preset: "voiding",
    words:
      "urinary bladder external urethral sphincter detrusor prostate male pelvis residual volume urethra urine flow emptying voiding contraction",
  },
  {
    subject: "Water & heat",
    title: "Watch the menstrual cycle",
    region: "bladder",
    view: "ovarian~pelvis",
    preset: "ovarian",
    words:
      "ovarian ovaries uterus ovulation female pelvis egg cycle follicle glands lining progesterone corpus luteum endocrine estradiol hormone LH surge period endometrium",
  },
  {
    subject: "Water & heat",
    title: "Find the uterus, tubes and ovaries",
    region: "bladder",
    view: "pelvis",
    preset: "pelvis",
    words:
      "HRA female pelvis pelvic anatomy ovarian reproductive organs menstrual vagina cervix fallopian tube fimbriae uterine arteries bladder rectum ligaments",
  },
  {
    subject: "Water & heat",
    title: "Fill and empty the bladder",
    region: "bladder",
    view: "reservoir",
    preset: "drink",
    words: "water urine collecting storage ureter urethra",
  },
  {
    subject: "Blood",
    title: "Does a vein let blood back?",
    region: "muscle",
    view: "duplex~stride!body!popliteal!veins-4",
    preset: "exercise",
    words: "reflux ultrasound Doppler popliteal valve reversal release velocity behind knee leg",
  },
  {
    subject: "Blood",
    title: "Inside a moving calf vein",
    region: "muscle",
    view: "calf-section~stride!body!!veins-4",
    preset: "exercise",
    words: "venous sinus return leg veins blood walking calf pump popliteal femoral vena cava heel rise",
  },
  {
    subject: "Movement",
    title: "Watch muscles power a step",
    region: "muscle",
    view: "stride~body",
    preset: "exercise",
    words: "walking gait shin calf leg muscle EMG stride step heel hip thigh swing",
  },
  {
    subject: "Movement",
    title: "Straighten a weighted leg",
    region: "muscle",
    view: "knee~FJ1433",
    preset: "knee",
    words: "bones thigh foot knee cuff quadriceps torque extension",
  },
  {
    subject: "Movement",
    title: "Look behind the kneecap",
    region: "bones",
    view: "joint~inside",
    preset: "knee",
    words: "knee leg joint cartilage meniscus tendon ligament patella femur",
  },
  {
    subject: "Movement",
    title: "Tap the tendon",
    region: "muscle",
    view: "tap~knee!FJ1433",
    preset: "tap",
    words: "leg knee kick reflex nerve stretch thigh hammer",
  },
  {
    subject: "Movement",
    title: "Bend the elbow",
    region: "muscle",
    view: "elbow~FJ1478",
    preset: "elbow",
    words: "biceps triceps hinge tendons arms muscles humerus forearm motion curl elbow",
  },
  {
    subject: "Movement",
    title: "Turn the palm over",
    region: "muscle",
    view: "elbow~elbow!FJ1478~~turn",
    preset: "palm",
    words: "forearm pronation rotation supination radius ulna elbow hand wrist palm thumb finger pronator",
  },
  {
    subject: "Digestion",
    title: "Compare two fat droplets",
    region: "pancreas",
    view: "mixing~biliary~~pair",
    preset: "drops",
    words: "lipid lipase pancreatic enzyme oil fat bile duodenum digestion comparison",
  },
  {
    subject: "Digestion",
    title: "See lipase split a fat molecule",
    region: "pancreas",
    view: "lipase-cut~mixing!biliary!!pair",
    preset: "split",
    words: "fat pancreatic lipase digestion enzyme duodenum triglyceride fat oil cleavage pocket",
  },
  {
    subject: "Digestion",
    title: "Follow fat through a lining cell",
    region: "gut",
    view: "tunnel~tunnel!passage~uptake~fat",
    preset: "packet",
    words: "lipid fat absorption intestinal wall micelle chylomicron lymph villus gut nutrient",
  },
  {
    subject: "Fuel",
    title: "Watch lymph join blood",
    region: "gut",
    view: "lymph-valve~lymph!fat-body!angle",
    preset: "valveJoin",
    words: "lymph duct chyle valve subclavian vein neck chylomicron fat lymphatic",
  },
  {
    subject: "Digestion",
    title: "Look into the colon glands",
    region: "gut",
    view: "colon-wall~colon!!water",
    preset: "colonWall",
    words: "colon crypts glands bowel mucus goblet cells water lining",
  },
  {
    subject: "Digestion",
    title: "See how the colon absorbs water",
    region: "gut",
    view: "colon-wall~colon-wall!colon%21%21water~~cross",
    preset: "crossing",
    words: "colon water balance absorption sodium salt epithelium lining blood large intestine",
  },
  {
    subject: "Water & heat",
    title: "Where does absorbed water go?",
    region: "vessels",
    view: "body-water~body",
    preset: "body-water",
    words:
      "after a drink water plasma capillary blood interstitial fluid tissue between inside cells intracellular body water exchange",
  },
  {
    subject: "Water & heat",
    title: "Follow water back into blood",
    region: "kidneys",
    view: "loop-return~nephron!kidney",
    preset: "loop-return",
    words:
      "loop of Henle thin descending limb water returns reabsorbed reabsorption plasma red cells ascending vasa recta kidney tubule",
  },
  {
    subject: "Water & heat",
    title: "Ride around the kidney loop",
    region: "kidneys",
    view: "nephron~kidney",
    preset: "kidney-loop",
    viewpoint: true,
    words:
      "loop of Henle nephron filtrate thin descending limb thick ascending limb water recovery salt return ride inside tubule",
  },
  {
    subject: "Water & heat",
    title: "Look inside the bladder",
    region: "bladder",
    view: "reservoir",
    preset: "bladder-floor",
    viewpoint: true,
    words:
      "ureteric jets jet ureter openings urinary tract trigone filling inlets neck outlet inside bladder floor",
  },
  {
    subject: "Breathing",
    title: "Ride a speck of dust",
    region: "lungs",
    view: "bronchiole~activity!FJ2458~dust-33",
    preset: "riding-dust",
    viewpoint: true,
    words: "dust ride mucus movement transport clearance cilia airway bronchiole trapped speck inside lung",
  },
  {
    subject: "Fuel",
    title: "Watch insulin reach a muscle",
    region: "muscle",
    view: "insulin-arrival~reserve!inside",
    preset: "insulin-arrival",
    viewpoint: true,
    words:
      "blood vessel capillary capillaries wall lining endothelium tissue fluid delivery arrive travel cross crossing receptor fibre",
  },
  {
    subject: "Fuel",
    title: "Follow glucose into muscle",
    region: "muscle",
    view: "uptake~reserve!inside~ring-6",
    preset: "glucose-crossing",
    viewpoint: true,
    words:
      "glucose sugar insulin sensitivity compare GLUT4 carrier membrane transport glycogen synthesis store storage ATP phosphate UDP hexokinase",
  },
  {
    subject: "Fuel",
    title: "Follow the insulin signal in muscle",
    region: "muscle",
    view: "uptake~reserve!inside~signal",
    preset: "cell-signal",
    viewpoint: true,
    words:
      "muscle insulin signal response relay glucose transfer sugar uptake GLUT4 membrane Akt2 TBC1D4 Rab8A",
  },
  {
    subject: "Digestion",
    title: "Watch saliva reach the bite",
    region: "stomach",
    view: "chew~body~~opening-a",
    preset: "cheek-opening",
    viewpoint: true,
    words:
      "chewing mouth food wet teeth cheek parotid duct opening papilla molar spit salivary collection flow saliva",
  },
  {
    subject: "Digestion",
    title: "Where does saliva come from?",
    region: "stomach",
    view: "salivary~chew!body!saliva",
    preset: "salivary",
    words: "parotid salivary gland mouth teeth saliva secretion water ear acinus duct release spit",
  },
  {
    subject: "Breathing",
    title: "How the ribs pull the lungs open",
    region: "lungs",
    view: "pleura~chest-wall",
    preset: "pleura",
    words: "chest wall breathing diaphragm pleura pleural pressure ribs intercostal muscle expansion inhale",
  },
  {
    subject: "Breathing",
    title: "See the lung slide against the chest",
    region: "lungs",
    view: "pleural-film~pleura!chest-wall!film",
    preset: "film",
    words:
      "pleura pleural fluid film linings lungs ribs slippery sliding breathing visceral parietal mesothelium",
  },
  {
    subject: "Blood",
    title: "Ride through the aortic valve",
    region: "heart",
    view: "chambers",
    preset: "cell-lv",
    viewpoint: true,
    words: "ride heart cell blood flow pumping left ventricle aorta circulation ejection outlet to body",
  },
  {
    subject: "Blood",
    title: "Ride through the pulmonary valve",
    region: "heart",
    view: "chambers",
    preset: "cell-rv",
    viewpoint: true,
    words:
      "ride heart cell blood flow pumping right ventricle pulmonary trunk circulation ejection outlet to lungs",
  },
  {
    subject: "Blood",
    title: "Look inside a pumping ventricle",
    region: "heart",
    view: "chambers",
    preset: "chamber-tip",
    viewpoint: true,
    words:
      "heart chamber papillary muscle apex bridges ridges filling systole stroke volume ejection left ventricle",
  },
  {
    subject: "Digestion",
    title: "Follow gastric juice over the folds",
    region: "stomach",
    view: "cutaway~cutaway!cutaway!pit-7!inside~pit-7~along-7",
    preset: "juice-ride",
    viewpoint: true,
    words: "stomach secretion acid fluid lining pit gland mucus release flow inside folds meal",
  },
  {
    subject: "Digestion",
    title: "Follow glucose through a villus",
    region: "gut",
    view: "tunnel~tunnel!!villus-5680!wet-0~villus-5680~glucose",
    preset: "villus-glucose",
    viewpoint: true,
    words:
      "wet villi intestine intestinal sugar absorption absorb food nutrients carbohydrate lining brush border cell wall blood uptake ring",
  },
  {
    subject: "Fuel",
    title: "Watch muscle store glucose",
    region: "muscle",
    view: "branch-tip~reserve!inside",
    preset: "muscle-sugar",
    viewpoint: true,
    words: "insulin route meal glucose sugar glycogen storage muscle synthase UDP chain branch",
  },
  {
    subject: "Digestion",
    title: "Watch acid leave a gastric pit",
    region: "stomach",
    view: "antrum~cutaway~pit-5",
    preset: "acid-release",
    viewpoint: true,
    words: "pit pits release acid mucus secretion wall inside gastric glands lining stomach folds",
  },
  {
    subject: "Blood",
    title: "Ride through a liver sinusoid",
    region: "liver",
    view: "sinusoids~portal-glucose~cell-0~inside",
    preset: "sinusoid-current",
    viewpoint: true,
    words:
      "inside hepatic red cell blood channel sinusoid side stream lining capillary ride lobule portal vein tributary inlet",
  },
  {
    subject: "Blood",
    title: "Ride behind a red cell",
    region: "muscle",
    view: "fibres~FJ1433~carrier-1",
    preset: "muscle-passage",
    viewpoint: true,
    words: "capillary red cell muscle oxygen wall passage blood erythrocyte transport folds",
  },
  {
    subject: "Breathing",
    title: "Choose a path at the airway fork",
    region: "lungs",
    view: "bronchiole~activity!FJ2458",
    preset: "airway-fork",
    viewpoint: true,
    words: "branch upper lower airways branches bronchial tree airway fork bronchiole inside air split",
  },
  {
    subject: "Breathing",
    title: "Travel between air pockets",
    region: "lungs",
    view: "alveoli~bronchiole!activity%21FJ2458!sacs",
    preset: "air-duct",
    viewpoint: true,
    words: "alveolar duct air pocket travel inside air sacs breath branches split",
  },
  {
    subject: "Breathing",
    title: "Find blood in an air pocket",
    region: "lungs",
    view: "alveoli~bronchiole!activity%21FJ2458!sacs~pocket-17",
    preset: "pocket-rim",
    viewpoint: true,
    words: "pocket alveoli red blood cells vessel air sac gas wall capillary pocket rim",
  },
];
export function sampleFor(d: Destination) {
  const [label, q] = examples[d.preset];
  const href =
    d.view[0] === "#"
      ? "/pulse/?" + q + d.view
      : "/body/?" + q + "&organ=" + d.region + "&view=" + encodeURIComponent(d.view);
  return { label, href };
}
// A gallery example can include an explicit what-if or endoscopy.
// A local thumbnail should not suggest that finding is already present.
export function referenceView(d: Destination) {
  // This site was wet at the example time. A local visit starts at a
  // representative fold, without importing the example's liquid level.
  if (d.preset === "villus-glucose") return "tunnel~tunnel!passage~uptake~glucose";
  if (d.preset === "cheek-opening") return "chew~body~~opening";
  if (d.preset === "stream") return "coronary-slice~surface!lad~~through";
  if (d.preset === "perfusion") return "coronary-bed~coronary-slice!surface%21lad!!through";
  if (d.preset === "coating") return "reflux~cutaway!!entry~~probe-wall";
}
export function localTitle(d: Destination, id: Case) {
  if (d.preset === "villus-glucose") return "Follow glucose through the lining";
  if (d.preset === "coating") return "Look across the esophageal lining";
  if (d.preset === "portion") return "Inside the first bend";
  if (d.preset === "cavity" && id === "drink") return "Look across the water in the stomach";
  return d.title;
}
export function activeAt(d: Destination, f: Frame) {
  if (d.preset === "villus-glucose") return f.absorption > 0;
  if (d.preset === "muscle-sugar") return addingMealSugar(f);
  return true;
}
export function available(
  d: Destination,
  id: Case,
  mixed = false,
  comparingLipase = false,
  fermenting = false,
) {
  if (d.preset === "body-water") return id === "drink";
  if (d.preset === "fibre-fuel") return id === "meal" && fermenting;
  if (["acid-release", "juice-ride", "villus-glucose", "muscle-sugar"].includes(d.preset))
    return id === "meal";
  if (d.preset === "juicePath" || d.preset === "bileRoute") return id === "meal" && mixed;
  if (d.preset === "drops") return id === "meal" && mixed && comparingLipase;
  if (["toMuscle", "exchange", "proteinLink", "activate", "split", "packet", "valveJoin"].includes(d.preset))
    return id === "meal" && mixed;
  if (d.preset === "colonWall" || d.preset === "crossing") return id === "meal";
  if (d.preset === "submerged") return id === "meal";
  if (d.preset === "pepsin") return id === "meal" && mixed;
  if (
    ["flavor", "smell", "taste", "tasteRoute", "olfactoryBulb", "glomerulusRelay", "synapticGap"].includes(
      d.preset,
    )
  )
    return id === "meal";
  if (d.preset === "iliac") return id === "run";
  if (d.view.startsWith("oxygen-loop~") || d.view.startsWith("capacity~")) return id === "run";
  if (d.view.startsWith("duplex~") || d.view.startsWith("stride~") || d.view.startsWith("calf-section"))
    return id === "run";
  if (
    d.view.startsWith("pept1") ||
    d.view.startsWith("proteolysis") ||
    d.view.startsWith("brush") ||
    d.view.startsWith("chew") ||
    d.preset === "salivary" ||
    d.view.startsWith("amylase") ||
    d.view.startsWith("pan-amylase")
  )
    return id === "meal";
  if (
    d.view.startsWith("insulin-depot") ||
    d.view.startsWith("insulin-arrival") ||
    d.view.startsWith("uptake") ||
    d.view.startsWith("sinusoid-wall") ||
    d.view.startsWith("insulin-capture")
  )
    return id === "meal";
  if (d.preset === "ride" || d.preset === "colon" || d.preset === "fibre" || d.preset === "transit")
    return id === "meal";
  if (
    d.preset === "coating" ||
    d.preset === "filling" ||
    d.preset === "cavity" ||
    d.preset === "swallow" ||
    d.preset === "throat"
  )
    return id === "meal" || id === "drink";
  // The scan is a separate input, never imported by a jump within the current body.
  return d.preset !== "artery";
}
function matches(d: Destination, query: string) {
  const area = areaOf(d);
  if (query.toLowerCase() === d.subject.toLowerCase()) return true;
  return wordMatch(query, [d.title, area?.name, area?.terms, d.words].join(" "));
}
export function findScenes(
  query: string,
  category: Subject | null,
  current?: Case,
  mixed = false,
  comparingLipase = false,
  fermenting = false,
) {
  const { raw, asking, terms, suggested } = sceneQuery(query);
  const pool = destinations.filter(
    (d) =>
      (!category || d.subject === category) &&
      (!current || available(d, current, mixed, comparingLipase, fermenting)),
  );
  if (!raw) return pool;
  const q = asking && terms ? terms : raw;
  const order = (d: Destination) => suggested.indexOf(sceneKey(d));
  const found = pool.filter((d) => matches(d, q) || (asking && order(d) >= 0));
  const score = (d: Destination) => {
    if (d.title.toLowerCase() === raw) return 100;
    if (order(d) >= 0) return 20 - order(d);
    return wordMatch(q, d.title)
      ? 3
      : wordMatch(q, areaOf(d)?.name ?? "")
        ? 2
        : d.words.toLowerCase().includes(q)
          ? 1
          : 0;
  };
  return found.sort((a, b) => score(b) - score(a));
}
