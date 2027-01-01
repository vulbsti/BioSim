import { underMealStudy } from "./underMealStudy";
import { pleuralStudy, pleuralFilmStudy } from "./pleuralStudy";
import { bronchialStudy } from "./bronchialRoutes";
import { nasalStudy, type NasalStop } from "./nasalStudy";
import { tearStudy } from "./tearStudy";
import { foldNumber } from "./gastricFolds";
import { pitNumber, cutPit, trackedPit, wallSources } from "./gastricPits";
import { foodLoad } from "./recipe";
import { biteId, pieceId, receiving, fillingInlet } from "./receiving";
import { outletStudy } from "./pulmonaryOutletStudy";
import { lungStudy, inletStudy } from "./pulmonaryStudy";
import { headSupplyStudy } from "./headSupplyStudy";
import { drainageAddress, drainageOrigin, renalTrip } from "./renalDrain";
import { address, unpackStudy } from "./studyAddress";
export { address } from "./studyAddress";
import { sectionView } from "./coronaryLink";
import { heartBandStudy } from "./heartBandStudy";
import { myocyteStudy } from "./myocyteStudy";
import { coronaryStudy, deliveryStudy } from "./coronaryStudy";
import { aorticStudy } from "./aorticStudy";
import { cavalStudy, insideCavae } from "./cavalStudy";
import { withCrossing, type Crossing, type CrossingPart } from "./absorptionStudy";
import { chamberStudy } from "./chamberSection";
import { heldRide } from "./heartVisit";
import { gravityStudy } from "./otolithStudy";
import { asMotion, type MotionCue } from "../simulation/inertia";
import { voidStudy } from "./voidingStudy";
import { outletMode, type OutletMode } from "../simulation/voiding";
import { ovarianStudy } from "./ovarianStudy";
import { pelvisStudy } from "./pelvisStudy";
import { muscleAminoStudy } from "./muscleAminoStudy";
import { exchangeStudy } from "./exchangeStudy";
import { ribosomeStudy } from "./ribosomeStudy";
import { grooveStudy, bsepStudy } from "./grooveStudy";
import { foamStudy } from "./foamStudy";
import { liverStorageStudy, storageStudy } from "./storageStudy";
import { glycogenStudy } from "./glycogenStudy";
import { betaStudy } from "./betaReleaseStudy";
import { acinusStudy } from "./acinusStudy";
import { pancreasStudy } from "./pancreasStudy";
import { lobularStudy, lobuleCargo } from "./lobuleStudy";
import { hepaticStudy } from "./hepaticStudy";
import { glomerulusStudy } from "./glomerulusStudy";
import { proximalStudy } from "./proximalStudy";
import { filterStudy } from "./filterStudy";
import { brainBarrierStudy } from "./brainBarrierStudy";
import { juiceStudy, mucinAddress } from "./juiceStudy";
import { barrierStudy } from "./barrierStudy";
import { gastricPumpStudy } from "./gastricPumpStudy";
import { chiefStudy } from "./chiefStudy";
import { parietalStudy } from "./parietalStudy";
import { duplexStudy } from "./duplexStudy";
import { collectorStudy } from "./collectorStudy";
import { drainageStudy } from "./returnStudy";
import { nodeStudy } from "./nodeStudy";
import { thymusStudy } from "./thymusStudy";
import { eveningStudy, pinealStudy } from "./eveningStudy";
import { remodelStudy } from "./remodelStudy";
import { distalStudy } from "./distalStudy";
import { calciumStudy } from "./calciumStudy";
import { axisStudy } from "./thyroidAxisStudy";
import { thyrocyteStudy } from "./thyrocyteStudy";
import { follicleStudy } from "./follicleStudy";
import { thyroidStudy } from "./thyroidStudy";
import { rhythmStudy } from "./rhythm";
import { sensorStudy } from "./vestibularStudy";
import { canalStudy } from "./canalStudy";
import { balanceStudy } from "./balanceStudy";
import { readTurn, turnMode, type Turn } from "../simulation/headTurn";
import { chromaffinStudy } from "./chromaffinStudy";
import { bendStudy } from "./bendStudy";
import { principalStudy } from "./principalStudy";
import { peptideStudy } from "./pept1Study";
import { activationStudy } from "./trypsinActivationStudy";
import { proteinCuts } from "./peptides";
import { refluxStudy } from "./refluxStudy";
import { brushStudy, heldBrush, exitStudy, type heldFold } from "./brushStudy";
import { starchStudy } from "./starchStudy";
import { contactStudy } from "./smellContactStudy";
import { relayStudy } from "./olfactoryRelayStudy";
import { bulbStudy } from "./olfactoryBulbStudy";
import { smellStudy } from "./olfactionStudy";
import { tasteRouteStudy } from "./tasteRouteStudy";
import { tasteStudy } from "./tasteStudy";
import { flavorStudy } from "./flavorStudy";
import { chewStudy } from "./chewStudy";
import { sampleOf, type SalivaSample } from "../simulation/parotid";
import { salivaStudy } from "./salivaStudy";
import { hemeStudy } from "./hemeStudy";
import { islandStudy } from "./islandStudy";
import { marrowStudy } from "./marrowStudy";
import { exportStudy } from "./exportStudy";
import { clearanceStudy } from "./clearanceStudy";
import { slitStudy } from "./slitStudy";
import { vasopressinStudy } from "./adhStudy";
import { poreStudy } from "./poreStudy";
import { adhGranuleStudy } from "./adhGranule";
import { pituitaryStudy } from "./vasopressin";
import { fingerStudy } from "./fingerStudy";
import { axonStudy } from "./axonStudy";
import { nerveStudy } from "./nerveStudy";
import { touchStudy } from "./touchStudy";
import { ureterStudy } from "./ureterStudy";
import { adrenalStudy } from "./adrenalStudy";
import { splenicStudy } from "./splenicStudy";
import { airwayStudy, ductStudy, ciliaSetting } from "./airwayStudy";
import { bloodMapCargo, crossingStudy, type LiverPass } from "./sinusoidCargo";
import { sinusoidStudy } from "./sinusoidStudy";
import { arrivalStudy } from "./insulinArrivalStudy";
import { effectStudy, pairedOutcome, resumePair, type ResponsePair } from "./signalEffect";
import { returnStudy } from "./insulinReturnStudy";
import { depotStudy } from "./insulinDepotStudy";
import { captureStudy } from "./insulinCaptureStudy";
import { uptakeStudy } from "./uptakeStudy";
import { earStudy, hairStudy, cochlearStudy } from "./earStudy";
import { coneSignalStudy } from "./coneSignalStudy";
import { focusStudy, fundusStudy, coneStudy } from "./focusStudy";
import { visualStudy } from "./visualStudy";
import { reflexStudy } from "./reflexStudy";
import { walkingStudy, calfStudy } from "./walkingStudy";
import { elbowStudy, turnStudy } from "./elbowStudy";
import { kneeStudy, padStudy } from "./movement";
import { gobletStudy, colonWallStudy, colonStudy, floraStudy, colonPathStudy } from "./colonStudy";
import { mixingStudy } from "./mixingStudy";
import { juicePathStudy, bilePathStudy } from "./pancreaticJourneyStudy";
import { pouchStudy } from "./gallbladderStudy";
import { biliaryStudy } from "./biliaryStudy";
import { fatStudy } from "./lipids";
import { portalParent } from "./insulinRoute";
import { wallStudy, heartWallId, discReturn } from "./wallStudy";
import { insulinParent, iliacStudy, iliacAddress, type IliacView } from "./iliacStudy";
import { circuitStudy, rideStudy } from "./circuitStudy";
import { mealLungStudy } from "./mealLung";
import { gasCellStudy } from "./carbonCellStudy";
import { carbonStudy } from "./carbonStudy";
import { heldCircuit } from "./circuitStops";
import { capacityStudy } from "./capacityStudy";
import { carrierId } from "./fibreExchange";
import { cellId, spaceId, spaces } from "./oxygenCarrier";
import { hemoglobinStudy, type BloodSample } from "./bloodStudy";
import { display, rateLabel, type Metric, type Frame, type Case } from "./model";
import {
  bladderStudy,
  kidneyStudy,
  nephronStudy,
  collectingStudy,
  waterTravelStudy,
  loopReturnStudy,
  bodyWaterStudy,
} from "./water";
import { swallowStudy } from "./swallow";
import { pepsinStudy } from "./pepsinStudy";
import { lipaseStudy } from "./lipaseStudy";
import { lymphValveStudy } from "./lymphValveStudy";
import { glandStudy, portionNumber } from "./glandStudy";
import { heatStudy } from "./heatControl";
import { sweatDuctStudy } from "./sweatDuctStudy";
import { coilStudy } from "./sweatCoilStudy";
import { sweatStudy } from "./sweat";
import { bandStudy, fromKnee } from "./contraction";
import { foldStudy, energyStudy, cellPower, musclePower } from "./energy";
import { metabolicStudy } from "./metabolism";
import type { Region } from "./organs";

export type StudyKind =
  | "pituitary"
  | "adh-release"
  | "rhythm"
  | "aorta"
  | "myocyte"
  | "heart-band"
  | "coronary-bed"
  | "coronary-slice"
  | "head-supply"
  | "lung-loop"
  | "vein-mouths"
  | "caval-mouths"
  | "lung-outlet"
  | "caval-return"
  | "chambers"
  | "balance"
  | "otolith"
  | "canals"
  | "ampulla"
  | "chromaffin"
  | "adrenal"
  | "thyroid"
  | "follicle"
  | "thyrocyte"
  | "thyroid-axis"
  | "collector"
  | "duplex"
  | "drainage"
  | "node"
  | "thymus"
  | "night"
  | "pineal"
  | "parathyroid"
  | "distal"
  | "remodel"
  | "splenic"
  | "slit"
  | "clearance"
  | "iron-export"
  | "marrow"
  | "island"
  | "heme"
  | "uptake"
  | "ear"
  | "hair"
  | "cochlea"
  | "cochlear-duct"
  | "focus"
  | "fundus"
  | "cones"
  | "cone-signal"
  | "tears"
  | "eyes"
  | "optic"
  | "tap"
  | "spinal"
  | "stride"
  | "calf-section"
  | "elbow"
  | "knee"
  | "joint"
  | "menisci"
  | "colon"
  | "colon-path"
  | "colon-wall"
  | "flora"
  | "principal"
  | "pept1"
  | "trypsin-start"
  | "proteolysis"
  | "mixing"
  | "juice-path"
  | "bile-route"
  | "bile-pouch"
  | "biliary"
  | "adipose"
  | "lymph"
  | "vessel-wall"
  | "iliac"
  | "gas-cell"
  | "oxygen-loop"
  | "blood-ride"
  | "meal-lung"
  | "capacity"
  | "hemoglobin"
  | "alveoli"
  | "air-entry"
  | "pleura"
  | "pleural-film"
  | "bronchiole"
  | "air-sac"
  | "fibres"
  | "mitochondrion"
  | "synthase"
  | "crista"
  | "sarcomere"
  | "reflux"
  | "swallow"
  | "amylase"
  | "brush"
  | "glut2"
  | "pan-amylase"
  | "smell-cells"
  | "smell-contact"
  | "smell-relay"
  | "smell-bulb"
  | "taste-path"
  | "taste-bud"
  | "flavor"
  | "chew"
  | "salivary"
  | "cutaway"
  | "bend"
  | "glomerulus"
  | "proximal"
  | "filter-wall"
  | "brain-barrier"
  | "gastric-fluid"
  | "antrum"
  | "acid-gate"
  | "barrier"
  | "chief-cell"
  | "parietal"
  | "gland"
  | "pepsin"
  | "lipase-cut"
  | "lymph-valve"
  | "passage"
  | "tunnel"
  | "villus"
  | "islet"
  | "amino-exchange"
  | "ribosome"
  | "muscle-amino"
  | "bsep"
  | "canaliculus"
  | "foam-cell"
  | "store-glucose"
  | "branch-tip"
  | "beta-release"
  | "sinusoid-wall"
  | "insulin-feedback"
  | "insulin-stores"
  | "insulin-effect"
  | "insulin-return"
  | "insulin-depot"
  | "insulin-capture"
  | "insulin-arrival"
  | "sinusoids"
  | "acinus"
  | "pancreas-cut"
  | "liver-cut"
  | "lobule"
  | "reserve"
  | "fingertip"
  | "axon"
  | "nerves"
  | "touch"
  | "ureter"
  | "kidney"
  | "body-water"
  | "loop-return"
  | "nephron"
  | "water-crossing"
  | "collecting"
  | "v2"
  | "pore"
  | "voiding"
  | "ovarian"
  | "pelvis"
  | "reservoir"
  | "sweat-duct"
  | "sweat-coil"
  | "heat-path"
  | "sweat";
// The caption above a study names the location and scale, independently
// of which structure has been picked in the view.
export const locationCaptions: Partial<Record<StudyKind, string>> = {
  "sweat-duct": "Forearm · enlarged duct",
  "sweat-coil": "Sweat gland · enlarged coil",
  "heat-path": "Heat loss · illustrated nerve paths",
  uptake: "Muscle membrane · illustrated cycle",
  principal: "Collecting duct · one pump",
  pept1: "Peptide · one crossing",
  "trypsin-start": "Duodenum · brush border",
  proteolysis: "Duodenum · enlarged chain",
  mixing: "Duodenum · magnified cycle",
  "juice-path": "Pancreas · main duct",
  "bile-route": "Gallbladder · to intestine",
  "bile-pouch": "Gallbladder · storage",
  biliary: "Digestive ducts · illustrated join",
  adipose: "Fat tissue · representative",
  lymph: "Illustrated duct · atlas veins",
  sarcomere: "One sarcomere · slow replay",
  crista: "Inner membrane · two proteins",
  synthase: "Human ATP synthase · 8H9S",
  mitochondrion: "Muscle cell · slow illustration",
  "vessel-wall": "Atlas wall · enlarged blood cells",
  iliac: "Pelvis · illustrated vessel lining",
  "gas-cell": "Red cell · molecular view",
  "oxygen-loop": "Lung to thigh · illustrated timing",
  "blood-ride": "Red cell · magnified passage",
  "meal-lung": "Lung · magnified sample",
  capacity: "Hemoglobin · relative amounts",
  hemoglobin: "Red cell · molecular scale",
  amylase: "Saliva · one starch chain",
  v2: "Kidney cell · compressed scale",
  "water-crossing": "Collecting duct · a water molecule",
  pore: "AQP2 · one crossing",
  brush: "Intestinal lining · one transport cycle",
  glut2: "Intestinal cell · one GLUT2 cycle",
  "pan-amylase": "Duodenum · one starch chain",
  "smell-cells": "Smell lining · enlarged sample",
  "smell-contact": "One synapse",
  "smell-relay": "One glomerulus",
  "smell-bulb": "Olfactory bulb · right side",
  "taste-path": "Taste pathway · right side",
  "taste-bud": "Taste bud · enlarged sample",
  "air-entry": "One breath · nose to lungs",
  tears: "One blink · enlarged film",
  flavor: "One bite · two senses",
  chew: "Mouth · before swallowing",
  salivary: "Parotid gland · one bite",
  reflux: "Lower esophagus · fictional",
  swallow: "Before minute zero · illustrative",
  voiding: "Bladder outlet · male reference",
  ovarian: "Ovary & uterus · illustrative cycle",
  pelvis: "Female pelvis · HRA reference",
  reservoir: "Bladder · illustrated section",
  heme: "Red cell precursor · enlarged",
  island: "Red marrow · one cell group",
  stride: "Walking · reference recordings",
  "calf-section": "Calf · illustrated section",
  marrow: "Sternum · middle section",
  "iron-export": "Macrophage · enlarged membrane",
  clearance: "Red pulp · separate example",
  slit: "Red pulp · one crossing",
  pituitary: "Brain & pituitary · enlarged fibres",
  "adh-release": "Posterior pituitary · one nerve ending",
  rhythm: "Heart · illustrated activation",
  ampulla: "Vestibular hair cell · enlarged",
  otolith: "Inner ear · sensory patch",
  canals: "Semicircular canals · mm",
  balance: "Inner ears & eyes · slow replay",
  chromaffin: "Adrenal medulla · enlarged cell",
  thyroid: "Thyroid · model over 56 days",
  follicle: "Follicle · 95 micrometres",
  "thyroid-axis": "Head and neck · 56 days",
  pineal: "Pineal · section",
  collector: "Lymph pump · one cycle",
  duplex: "Right knee · fictional ultrasound",
  drainage: "Left leg · return route",
  node: "Lymph node · one visit",
  thymus: "Thymus · one lineage",
  night: "Eye to pineal · one day",
  parathyroid: "Behind the thyroid · 60 min",
  distal: "Kidney · distal tubule",
  remodel: "Bone surface · 150 days",
  thyrocyte: "One thyroid cell · enlarged",
  adrenal: "Left adrenal · illustrated layers",
  splenic: "Spleen · illustrated section",
  kidney: "Kidney · section",
  fingertip: "Finger pad · enlarged section",
  touch: "Fine touch · illustrative route",
  nerves: "Nervous system · two references",
  axon: "Tibial nerve · enlarged sample",
  ureter: "Ureter · enlarged segment",
  "acid-gate": "Gastric pump · 5YLU + 6JXH",
  "pancreas-cut": "Pancreas · curved section",
  acinus: "Pancreas · one acinus",
  "amino-exchange": "Muscle · amino acid exchange",
  ribosome: "Muscle · one ribosome",
  "muscle-amino": "Muscle · one fibre",
  bsep: "Liver · bile salt pump",
  canaliculus: "Liver · between two cells",
  "foam-cell": "Artery wall · one cell",
  "store-glucose": "Storing glucose",
  "branch-tip": "Glycogen · one enlarged end",
  "beta-release": "Islet · one enlarged granule",
  aorta: "Aorta · one beat",
  myocyte: "One heart muscle cell",
  "heart-band": "One sarcomere in the heart",
  "coronary-bed": "Heart muscle · one beat",
  "coronary-slice": "Coronary artery · one beat",
  "head-supply": "Head and arms · one beat",
  "lung-loop": "Pulmonary circulation · one beat",
  pleura: "Pleura · one breath",
  "pleural-film": "Inside the pleural film",
  "lung-outlet": "Pulmonary trunk · one beat",
  "caval-mouths": "Inside the right atrium · one beat",
  "vein-mouths": "Inside the left atrium · one beat",
  "caval-return": "Venous return · one beat",
  "liver-cut": "Liver · atlas section",
  "sinusoid-wall": "Liver · sinusoid wall",
  "insulin-feedback": "Pancreas · meal and added insulin",
  "insulin-stores": "Fibre · meal and added insulin",
  "insulin-effect": "Meal and added insulin · fictional input",
  "insulin-return": "Two starting places · illustrated timing",
  "insulin-depot": "Under skin · illustrated absorption",
  "insulin-capture": "Liver cell · illustrated uptake",
  "insulin-arrival": "Muscle · insulin arrival",
  sinusoids: "Liver · representative lobule",
  barrier: "Gastric mucus · local challenge",
  "chief-cell": "Chief cell · enlarged section",
  parietal: "Parietal cell · enlarged section",
  pepsin: "Stomach · one molecule",
  "lipase-cut": "Duodenum · one molecule",
  "lymph-valve": "Left collarbone · example valve",
  gland: "Stomach body · representative gland",
  glomerulus: "Kidney filter · HRA model",
  proximal: "First coil · enlarged section",
  "body-water": "Body water · blood and tissue",
  "loop-return": "Kidney · water returning to blood",
  "filter-wall": "Glomerulus · enlarged vessel wall",
  "brain-barrier": "Brain · representative capillary",
  "gastric-fluid": "Stomach · enlarged illustration",
  antrum: "Stomach · inside the cavity",
  cutaway: "Stomach · Cutaway",
  tunnel: "Small intestine · representative segment",
  passage: "Small intestine · representative segment",
  bend: "Duodenum · fitted section",
};
export type Site = { id: string; name: string; note: string; color?: string; trace?: Metric };
export type Study = {
  wallReturn?: string;
  wallSample?: import("./wallSample").WallSample;
  portalSignal?: boolean;
  discReturn?: ReturnType<typeof discReturn>;
  portalReturn?: ReturnType<typeof import("./wallStudy").portalReturn>;
  branches?: import("./circuitNetwork").CircuitAtlas;
  branchFrame?: string;
  iliac?: IliacView;
  // A wall opened at the exterior's exact position keeps that camera and its neighbours.
  surfaceWall?: boolean;
  oilPair?: boolean;
  followFat?: boolean;
  transfer?: Crossing;
  mealSample?: Crossing;
  crossingPart?: CrossingPart;
  hepatocyte?: string;
  cellPair?: boolean;
  effect?: ResponsePair;
  effectSite?: string;
  effectNote?: string;
  isletNetwork?: boolean;
  isletBurst?: boolean;
  insulinInflow?: boolean;
  portalCargo?: LiverPass["kind"];
  liverPass?: LiverPass;
  lipaseSite?: number;
  ridingLobule?: boolean;
  ridingGlucose?: string;
  // A single site continues the passage shown on the blood map.
  fibreArrival?: { index: number; phase: number };
  // First illustrated release to draw in a matched secretion replay.
  // Zero shows the whole group. A positive index omits shared events.
  releaseFrom?: number;
  pairedStore?: { sharedGrams: number; oneGranule: boolean };
  storeRing?: string;
  liverSugar?: number;
  canal?: number;
  bileQuiet?: boolean;
  filterTrack?: "glucose" | "albumin";
  ductGate?: number;
  lobularCell?: import("./lobuleStudy").LobularCell;
  // Position of a held duodenal pulse while a second clock plays one crossing.
  portionPhase?: number;
  wetOrigin?: string;
  // Molecular travel and travel of the portion through the bend use different clocks.
  tipPhase?: number;
  trackingContact?: boolean;
  gastricPit?: number;
  followPit?: number;
  facingFold?: number;
  foot?: import("./plantarSignal").Foot;
  hand?: import("./touchSignal").Hand;
  kidneySide?: "left" | "right";
  renalTrip?: ReturnType<typeof drainageOrigin>;
  bladderView?: "surface" | "activity";
  bladderSeat?: import("./bladderRoom").BladderSeat;
  glandSide?: "left" | "right";
  kind: StudyKind;
  parent: string;
  target: string;
  /** An individually selectable example can share a category and a reading. */
  targetGroup?: string;
  airPair?: { id: string; air: boolean; picked?: string; cycle?: import("./breathing").Breath };
  sites: Site[];
  title: string;
  note: string;
  scope: string;
  metrics: Metric[];
  back: string;
  opening?: string;
  noGradient?: boolean;
  musclePower?: number;
  richerSide?: "cell" | "fluid";
  turn?: Turn;
  motion?: MotionCue;
  earLeft?: boolean;
  refill?: import("../simulation/remodel").Refill;
  leak?: boolean;
  skinBead?: number;
  skinLoop?: number;
  skinFate?: "drying" | "sliding";
  skinPass?: number;
  loopClose?: boolean;
  skinSource?: number;
  patch?: import("./sweatPatch").PatchId;
  duplex?: import("../simulation/duplex").ValveView;
  patrol?: import("../simulation/patrol").Patrol;
  selection?: import("../simulation/thymocyte").SelectionCase;
  evening?: import("../simulation/evening").Evening;
  calcium?: import("../simulation/mineral").CalciumMode;
  thyroid?: import("../simulation/thyroid").ThyroidCase;
  releaseDay?: number;
  cycleView?: string;
  outflow?: { mode: OutletMode; volume: number };
  held?: boolean;
  blocked?: boolean;
  glycogen?: { split: boolean; muscle: boolean };
  replay?: { name: string; start: number; span: number; label: (t: number) => string; moment?: number };
  sample?: BloodSample;
  lungCell?: number;
  tripAt?: number;
  carbonLoop?: boolean;
  gasToAir?: boolean;
  equalBlood?: Frame;
  loadedSites?: number;
  referenceReadings?: boolean;
  renalReturn?: boolean;
  pulse?: import("../simulation/heart").HeartCycle;
  coronaryExample?: boolean;
  inRoom?: import("../simulation/heart").Chamber;
  ventricularTip?: boolean;
  withHeartCell?: boolean;
  insulinBlood?: boolean;
  bloodNutrient?: "glucose" | "aminoAcids";
  followPortion?: boolean;
  atOpening?: boolean;
  atPylorus?: boolean;
  wallSeat?: number;
  wallFlow?: number;
  tunnelDistance?: number;
  waterlineEye?: { x: number; y: number; z: number };
  mixAt?: number;
  washAt?: number;
  washPosition?: number[];
  atTip?: boolean;
  tipFlow?: "blood" | "lymph";
  tipCell?: TipCell;
  branch?: import("../simulation/smallAirway").Airway;
  ductArm?: "upper" | "lower";
  through?: import("./viewLink").ViewMark["through"];
  atLining?: boolean;
  ridingDust?: number;
  filmAt?: number;
  ciliaAt?: number;
  pairedFilling?: boolean;
  lumen?: boolean;
  cheek?: boolean;
  papilla?: boolean;
  collection?: SalivaSample;
  airwayView?: NasalStop;
  bronchus?: string;
  swallowView?: string;
  wallLevel?: number;
  arrival?: number;
  beforeInlet?: boolean;
  facingInlet?: boolean;
  inletReplay?: boolean;
  submerged?: boolean;
  followCrust?: boolean;
  waterStep?: boolean;
  mucusStep?: number;
  byGel?: boolean;
  mucin?: { cell: number; at: number; pool: string };
  fuelStep?: boolean;
  cellFuel?: { source: string; at: number; cell?: ReturnType<typeof heldFold> };
  followBite?: number;
  bitePiece?: number;
  biteProtein?: number;
  archPosition?: number;
  aboveCusps?: string;
  outletView?: { side: import("./trunkView").OutletView; position: number };
  atrialView?: { side: import("./atrialView").VeinSide; position: number };
  pocket?: number;
  carrier?: number;
  cellWindow?: { cut: number; protein: number };
  muscleSeat?: number;
  followingMuscleCell?: boolean;
  release?: "offload" | "arrived" | "receiver";
  gasPassage?: boolean;
  esophagus?: import("../simulation/reflux").EsophagealInput & { wall?: boolean };
  ear?: import("../simulation/hearing").Hearing;
  earPinned?: boolean;
  optics?: import("../simulation/focus").Optics;
  light?: import("../simulation/lightResponse").LightResponse;
  reflex?: import("../simulation/stretchReflex").Reflex;
  pace?: import("./walking").Pace;
  veins?: boolean;
  calfLens?: boolean;
  elbow?: { left: boolean; zoom: boolean; bend: number; turn?: number };
  knee?: import("../simulation/knee").KneePose;
  kneeStep?: ReturnType<typeof import("./walking").kneeInStride>;
  colon?: import("../simulation/colon").ColonState;
  reading: (f: Frame, metric?: Metric) => string;
};
/** Choose an existing scoped reading. Never invent a per-site measurement. */
export function siteTrace(d: Study | null) {
  const trace = d?.sites.find((s) => s.id === (d.targetGroup ?? d.target))?.trace;
  return trace && d?.metrics.includes(trace) ? trace : undefined;
}
export function entry(focus: Region | null): [StudyKind, string] | undefined {
  if (focus === "brain") return ["eyes", "Pupils"];
  if (focus === "heart") return ["rhythm", "Pacemaker"];
  if (focus === "thymus") return ["thymus", "Track a T cell"];
  if (focus === "pineal") return ["night", "Day & night"];
  if (focus === "parathyroids") return ["parathyroid", "Calcium response"];
  if (focus === "thyroid") return ["thyroid", "Open thyroid"];
  if (focus === "pituitary") return ["pituitary", "ADH release"];
  if (focus === "adrenals") return ["adrenal", "Open gland"];
  if (focus === "spleen") return ["splenic", "Section"];
  if (focus === "vessels") return ["hemoglobin", "Hemoglobin"];
  if (focus === "skin") return ["sweat", "Gland"];
  if (focus === "bladder") return ["reservoir", "Filling"];
  if (focus === "kidneys") return ["kidney", "Section"];
  if (focus === "liver") return ["lobule", "Storage"];
  if (focus === "pancreas") return ["islet", "Islet"];
  if (focus === "gut") return ["passage", "Passage"];
  if (focus === "stomach") return ["cutaway", "Cutaway"];
  if (focus === "lungs") return ["air-sac", "Air sac"];
  if (focus === "muscle") return ["fibres", "Fibres"];
}
// Keep parent selection in the address. Picks and controls open the same view.

export function pumpStructure(view: string, held = false) {
  return address("bsep", view) + (held ? "~~held" : "");
}
export function chewAddress(
  d: Study,
  where: "opening" | "cheek" | "" = d.papilla ? "opening" : d.cheek ? "cheek" : "",
  target = d.target,
  mode = d.collection ?? "example",
) {
  return variant(d, mode === "example" ? where : (where || "teeth") + "-" + mode, target);
}
export function motorAddress(d: Study, flat: boolean, target = d.target) {
  const path = address(d.kind, d.parent, target);
  return flat ? path + (target ? "~flat" : "~~flat") : path;
}
export function variant(d: Study, switchTo: string, target: string) {
  const path = address(d.kind, d.parent, target);
  if (!switchTo) return path;
  return path + (target ? "~" : d.parent ? "~~" : "~~~") + switchTo;
}
// A local activity choice follows this foot. An unrelated highlighted
// branch stays selected on return. Opening a sample always inspects
// the tibial nerve carrying the simulated toe signal.
export function nerveVisit(current: Study | null, next: string) {
  if (current?.kind === "nerves" && next.startsWith("axon~")) {
    return address("axon", variant(current, current.foot + (current.blocked ? "-held" : ""), current.target));
  }
  if (current?.kind === "axon" && next.startsWith("nerves~")) return current.parent;
  return next;
}
// Within the same experiment a jump between the tongue, nose and
// flavor section keeps the breath comparison. A fresh example has
// its own address and never calls this function.
export function sameBite(current: Study | null, next: string): string {
  if (!current) return next;
  if (next.startsWith("chew") || next.startsWith("salivary~")) {
    const origin = current.kind === "salivary" ? studyFor("stomach", current.parent, "meal") : current;
    if (origin?.kind === "chew") {
      if (next.startsWith("salivary~")) return address("salivary", chewAddress(origin, "cheek", "saliva"));
      return chewAddress(origin, next.endsWith("~~opening") ? "opening" : "", "");
    }
  }
  if (current.kind === "taste-path") current = studyFor("stomach", current.parent, "meal")!;
  if (current.kind === "smell-contact") current = studyFor("stomach", current.parent, "meal")!;
  if (current.kind === "smell-relay") current = studyFor("stomach", current.parent, "meal")!;
  if (current.kind === "smell-bulb") current = studyFor("stomach", current.parent, "meal")!;
  const kind = next.split("~")[0];
  if (kind === "taste-path") {
    const dest = studyFor("stomach", next, "meal")!;
    const parent =
      current.kind === "taste-bud"
        ? variant(current, current.blocked ? "held" : "", current.target)
        : sameBite(current, dest.parent);
    return address("taste-path", parent, dest.target);
  }
  if (kind === "smell-contact") {
    const dest = studyFor("stomach", next, "meal")!;
    return variant({ ...dest, parent: sameBite(current, dest.parent) }, dest.held ? "held" : "", dest.target);
  }
  if (kind === "smell-relay") {
    const dest = studyFor("stomach", next, "meal")!;
    return address("smell-relay", sameBite(current, dest.parent), dest.target);
  }
  if (kind === "smell-bulb") {
    const previous =
      current.kind === "smell-cells"
        ? address("smell-cells", current.parent, current.target)
        : sameBite(current, "smell-cells");
    return address("smell-bulb", previous, studyFor("stomach", next, "meal")!.target);
  }
  if (kind !== "flavor" && kind !== "taste-bud" && kind !== "smell-cells") return next;
  const fromBud = current.kind === "taste-bud" || current.kind === "smell-cells";
  const root = fromBud ? studyFor("stomach", current.parent, "meal") : current;
  if (root?.kind !== "flavor") return next;
  if (kind === "flavor")
    return fromBud ? current.parent : variant(root, root.blocked ? "pinched" : "", root.target);
  const parent = variant(root, root.blocked ? "pinched" : "", kind === "taste-bud" ? "tongue" : "smell");
  const child = studyFor("stomach", next, "meal")!;
  return variant(
    { ...child, parent },
    kind === "taste-bud" && (child.blocked || (current.kind === "taste-bud" && current.blocked))
      ? "held"
      : "",
    child.target,
  );
}
export function toggleTaste(d: Study) {
  const bud = d.kind === "taste-path" ? studyFor("stomach", d.parent, "meal")! : d;
  const source = variant(bud, bud.blocked ? "" : "held", bud.target);
  return d.kind === "taste-path" ? address(d.kind, source, d.target) : source;
}
export function toggleAroma(d: Study): string {
  if (d.kind === "smell-contact")
    return variant(
      { ...d, parent: toggleAroma(studyFor("stomach", d.parent, "meal")!) },
      d.held ? "held" : "",
      d.target,
    );
  if (d.kind === "smell-relay")
    return address(d.kind, toggleAroma(studyFor("stomach", d.parent, "meal")!), d.target);
  const cell = d.kind === "smell-bulb" ? studyFor("stomach", d.parent, "meal")! : d;
  const taste = studyFor("stomach", cell.parent, "meal")!;
  const next = variant(taste, taste.blocked ? "" : "pinched", taste.target);
  const route = address("smell-cells", next, cell.target);
  return d.kind === "smell-bulb" ? address("smell-bulb", route, d.target) : route;
}
export function cellAddress(d: Study, held: boolean, target = d.target) {
  return variant(d, held ? "held" : "", target);
}
export function sodiumAddress(d: Study, off: boolean, target = d.target) {
  return variant(d, off ? "absent" : "", off && target === "salt" ? "" : target);
}
export function enzymeAddress(d: Study, off: boolean, target = d.target) {
  return variant(d, off ? "inactive" : "", target);
}
export function exportAddress(d: Study, blocked: boolean, target = d.target) {
  return variant(d, blocked ? "blocked" : "", !blocked && target === "signal" ? "" : target);
}
export function receptorAddress(d: Study, off: boolean, target = d.target) {
  return variant(d, off ? "unbound" : "", off && target === "water" ? "" : target);
}
export function turnAddress(d: Study, turn: Turn, left = d.earLeft, target = d.target) {
  const side = left === undefined ? "" : left ? "l-" : "r-";
  return variant(d, side + turnMode(turn), target);
}
export function releaseAddress(parent: string, day: number, blocked = false, target = "") {
  const path = address("thyrocyte", parent || "follicle", target);
  return path + (target ? "~" : "~~") + (blocked ? "held-" : "at-") + Math.round(day * 1000000);
}
// A pump chosen inside the cell keeps its local switch on the return trip.
export function acidGateAddress(d: Study, occupied: boolean, target = d.target) {
  return variant(
    { ...d, parent: d.parent.split("~").slice(0, 3).join("~") },
    occupied ? "locked" : "",
    target,
  );
}
export function coronaryAddress(
  d: Study,
  inside = !!d.lumen,
  narrow = !!d.coronaryExample,
  target = d.target,
): string {
  if (d.kind === "coronary-bed") {
    const section = studyFor("heart", d.parent, "run");
    if (section?.kind === "coronary-slice")
      return address("coronary-bed", coronaryAddress(section, !!section.lumen, narrow), target);
  }
  const hard = ["cap", "plaque"].includes(target);
  const buried = hard || ["muscle", "outer"].includes(target);
  return variant(
    d,
    inside ? (narrow ? "through-narrow" : "through") : narrow ? "narrow" : "",
    (hard && !narrow) || (buried && inside) ? "" : target,
  );
}
export function targetAddress(d: Study, target: string) {
  if (d.kneeStep) return variant(d, "stride", d.target === target ? "" : target);
  if (d.skinFate) return variant(d, d.skinFate, d.target === target ? "" : target);
  if (d.effect)
    return variant(
      d,
      d.kind === "insulin-effect" ? (d.effectSite ?? "") : resumePair(d.effect),
      d.target === target ? "" : target,
    );
  if (d.renalTrip) return drainageAddress(d.parent, d.target === target ? "" : target);
  if (d.liverSugar)
    return variant(d, "entered" + Math.round(d.liverSugar * 100), d.target === target ? "" : target);
  if (d.kind === "gas-cell") return variant(d, d.gasToAir ? "lung" : "", d.target === target ? "" : target);
  if (d.insulinInflow) return variant(d, "inflow", d.target === target ? "" : target);
  if (d.filterTrack) return variant(d, d.filterTrack, d.target === target ? "" : target);
  if (d.iliac) return iliacAddress(d.parent, d.iliac, d.target === target ? "" : target);
  if (d.kind === "vessel-wall" && d.lumen)
    return variant(d, "inside" + (d.wallReturn ? "-" + d.wallReturn : ""), d.target === target ? "" : target);
  if (d.kind === "sinusoids" && d.lobularCell && d.lumen) {
    const at =
      (target === "lining" || target === "red" || target === "side") && target !== d.targetGroup
        ? target
        : "inside";
    return variant(d, at, d.target);
  }
  if (d.lipaseSite) return variant(d, "site-" + d.lipaseSite, d.target === target ? "" : target);
  if (d.surfaceWall) return variant(d, "wall", d.target === target ? "" : target);
  if (d.elbow)
    return variant(
      d,
      d.elbow.turn !== undefined ? "turn" : d.elbow.zoom ? "joint" : "",
      target === d.target ? "" : target,
    );
  if (d.fuelStep) return variant(d, "product", d.target === target ? "" : target);
  if (d.mucusStep) return variant(d, "secrete", d.target === target ? "" : target);
  if (d.waterStep) return variant(d, "cross", d.target === target ? "" : target);
  if (d.followFat) return variant(d, "follow", d.target === target ? "" : target);
  if (d.isletNetwork) return variant(d, "network", d.target === target ? "" : target);
  if (d.oilPair || d.cellPair) return variant(d, "pair", d.target === target ? "" : target);
  if (d.submerged) return variant(d, d.followCrust ? "crust" : "below", d.target === target ? "" : target);
  if (d.kind === "smell-contact") return variant(d, d.held ? "held" : "", d.target === target ? "" : target);
  if (d.kind === "coronary-slice")
    return coronaryAddress(d, !!d.lumen, !!d.coronaryExample, d.target === target ? "" : target);
  if ((d.kind === "glomerulus" || d.kind === "adipose") && target === d.targetGroup)
    return address(d.kind, d.parent);
  if (d.followPit) return variant(d, "along-" + d.followPit, d.target === target ? "" : target);
  if (d.kind === "colon-path" && d.lumen && d.targetGroup === target) target = d.target;
  if ((d.kind === "cutaway" || d.kind === "colon-path") && d.lumen)
    return variant(d, d.facingInlet ? "pool" : "inside", d.target === target ? "" : target);
  if (d.bronchus) return variant(d, "to-" + d.bronchus, d.target === target ? "" : target);
  if (d.kind === "air-entry")
    return variant(d, d.airwayView === "profile" ? "" : d.airwayView!, d.target === target ? "" : target);
  if (d.kind === "chew") return chewAddress(d, undefined, d.target === target ? "" : target);
  if (
    (d.kind === "capacity" ||
      d.kind === "tunnel" ||
      d.kind === "passage" ||
      d.kind === "bend" ||
      d.kind === "bronchiole" ||
      d.kind === "alveoli" ||
      d.kind === "air-sac" ||
      d.kind === "fibres") &&
    target === d.targetGroup
  )
    target = d.target;
  if (d.kind === "bronchiole") return variant(d, ciliaSetting(d.ciliaAt), d.target === target ? "" : target);
  if (d.transfer) return variant(d, d.transfer, d.target === target ? "" : target);
  if (d.bladderView) return d.bladderView + (target && target !== d.target ? "~" + target : "");
  if (d.foot) return variant(d, d.foot + (d.blocked ? "-held" : ""), d.target === target ? "" : target);
  if (d.hand) return variant(d, d.hand + (d.blocked ? "-held" : ""), d.target === target ? "" : target);
  if (d.pace)
    return variant(
      d,
      d.veins ? "veins-" + d.pace : d.pace === 4 ? "" : String(d.pace),
      d.target === target ? "" : target,
    );
  if (d.kind === "acid-gate") return acidGateAddress(d, !!d.blocked, d.target === target ? "" : target);
  if (d.kind === "thyrocyte")
    return releaseAddress(d.parent, d.releaseDay!, !!d.blocked, d.target === target ? "" : target);
  if (d.refill) return variant(d, d.refill === "limited" ? "limited" : "", d.target === target ? "" : target);
  if (d.patch) return variant(d, d.patch === "a" ? "" : d.patch, d.target === target ? "" : target);
  if (d.duplex) return variant(d, d.duplex === "paired" ? "" : d.duplex, d.target === target ? "" : target);
  if (d.kind === "collector") return variant(d, d.leak ? "leak" : "", d.target === target ? "" : target);
  if (d.patrol) return variant(d, d.patrol === "pass" ? "pass" : "", d.target === target ? "" : target);
  if (d.selection)
    return variant(d, d.selection === "survives" ? "" : d.selection, d.target === target ? "" : target);
  if (d.evening) return variant(d, d.evening === "room" ? "room" : "", d.target === target ? "" : target);
  if (d.calcium) return variant(d, d.calcium === "fixed" ? "fixed" : "", d.target === target ? "" : target);
  if (d.thyroid) return variant(d, d.thyroid === "steady" ? "steady" : "", d.target === target ? "" : target);
  if (d.turn) return turnAddress(d, d.turn, d.earLeft, d.target === target ? "" : target);
  if (d.motion) return variant(d, d.motion === "tilt" ? "" : d.motion, d.target === target ? "" : target);
  if (d.outflow)
    return variant(d, d.outflow.mode === "open" ? "" : d.outflow.mode, d.target === target ? "" : target);
  if (d.kind === "ovarian") return variant(d, d.blocked ? "absent" : "", d.target === target ? "" : target);
  if (d.kind === "taste-bud") return variant(d, d.blocked ? "held" : "", d.target === target ? "" : target);
  if (d.kind === "tears") return variant(d, d.blocked ? "blocked" : "", d.target === target ? "" : target);
  if (d.kind === "flavor") return variant(d, d.blocked ? "pinched" : "", d.target === target ? "" : target);
  if (d.glycogen) return variant(d, d.glycogen.split ? "split" : "", d.target === target ? "" : target);
  if (
    d.kind === "bsep" ||
    d.kind === "canaliculus" ||
    d.kind === "trypsin-start" ||
    d.kind === "beta-release" ||
    d.kind === "adh-release" ||
    d.kind === "acinus" ||
    d.kind === "sweat-coil" ||
    d.kind === "ureter"
  )
    return variant(d, d.blocked ? "held" : "", d.target === target ? "" : target);
  if (d.mucin) return mucinAddress(d.mucin, d.target === target ? "" : target, !!d.blocked);
  if (d.byGel) return variant(d, d.blocked ? "gel-low" : "gel", d.target === target ? "" : target);
  if (d.kind === "barrier") return variant(d, d.blocked ? "low" : "", d.target === target ? "" : target);
  if (
    d.kind === "parietal" ||
    d.kind === "chief-cell" ||
    d.kind === "principal" ||
    d.kind === "pept1" ||
    d.kind === "chromaffin"
  )
    return variant(d, d.blocked ? "locked" : "", d.target === target ? "" : target);
  if (d.esophagus)
    return variant(
      d,
      d.esophagus.kind + (d.esophagus.wall ? "-wall" : ""),
      d.target === target ? "" : target,
    );
  if (d.kind === "v2") return receptorAddress(d, !!d.blocked, d.target === target ? "" : target);
  if (d.kind === "glut2")
    return variant(d, d.richerSide === "fluid" ? "reverse" : "", d.target === target ? "" : target);
  if (d.kind === "brush") return sodiumAddress(d, !!d.blocked, d.target === target ? "" : target);
  if (d.kind === "amylase" || d.kind === "pan-amylase")
    return enzymeAddress(d, !!d.blocked, d.target === target ? "" : target);
  if (d.kind === "iron-export") return exportAddress(d, !!d.blocked, d.target === target ? "" : target);
  if (d.kind === "slit" || d.kind === "rhythm")
    return cellAddress(d, !!d.held, d.target === target ? "" : target);
  if (d.kind === "mitochondrion" && d.targetGroup === "fold" && target === "fold") target = d.target;
  if (d.kind === "synthase" || d.kind === "pore")
    return motorAddress(d, !!d.noGradient, d.target === target ? "" : target);
  if (d.lungCell && !d.sample) return variant(d, "here", d.target === target ? "" : target);
  return sampleAddress(
    d,
    d.sample !== undefined && d.sample !== "arterial",
    d.target === target ? "" : target,
  );
}
export function sampleAddress(d: Study, returning: boolean, target = d.target) {
  const path = address(d.kind, d.parent, target);
  return returning ? path + (!target ? (d.parent ? "~" : "~~") : "") + "~return" : path;
}
export function bendCrossing(
  d: Study,
  k: Crossing,
  phase = d.portionPhase ?? 1,
  from: "open" | "edge" = "open",
) {
  const parent = d.portionPhase === undefined ? variant(d, from, d.target) : d.parent;
  const at = Math.round(Math.max(0, Math.min(1, phase)) * 1000000);
  return variant({ ...d, parent }, k + "-" + at, villusPart(d.target).key);
}
export function inspectCrossing(d: Study, part?: CrossingPart) {
  const path = d.kind === "bend" ? bendCrossing(d, d.transfer!) : variant(d, d.transfer!, d.target);
  return part ? path + "-" + part : path;
}
function liverCargo(parent: string) {
  const sample = bloodMapCargo(parent);
  if (sample) return sample;
  const origin = unpackStudy(parent);
  if (origin.name === "lobule") return "glucose";
  return origin.name === "sinusoids" ? lobuleCargo(origin.parent) : undefined;
}
export function studyFor(
  focus: Region | null,
  view: string,
  id: Case,
  mixed = false,
  volume = 0,
): Study | null {
  const { name, parent, target, sample, encoded } = unpackStudy(view);
  if (
    name === "vessel-wall" &&
    (heartWallId(parent)
      ? focus === "heart"
      : focus === "vessels" && (parent === portalParent ? id === "meal" : id === "run"))
  )
    return wallStudy(parent, target, sample);
  if (focus === "vessels" && name === "iliac") {
    if (parent === insulinParent) {
      if (id === "meal" && (sample === "to-left" || sample === "to-right"))
        return iliacStudy(parent, target, sample);
      return null;
    }
    if (id === "run") return iliacStudy(parent, target, sample);
  }
  if (focus === "vessels" && id === "run" && name === "gas-cell")
    return gasCellStudy(parent, target, sample === "lung");
  if (focus === "lungs" && id === "meal" && name === "meal-lung") return mealLungStudy(parent, target);
  if (focus === "vessels" && id === "run" && name === "blood-ride") {
    const trip = unpackStudy(parent);
    const carbon =
      trip.name === "oxygen-loop" && heldCircuit(trip.parent) ? carbonStudy(trip.parent, "") : undefined;
    return rideStudy(parent, target, carbon);
  }
  if (focus === "vessels" && id === "run" && name === "oxygen-loop")
    return heldCircuit(parent) ? carbonStudy(parent, target) : circuitStudy(parent, target);
  if (focus === "vessels" && id === "run" && name === "capacity")
    return capacityStudy(parent, target, sample === "return");
  if (focus === "muscle" && name === "calf-section" && id === "run") return calfStudy(parent, target, sample);
  if (focus === "muscle" && name === "duplex" && id === "run") return duplexStudy(parent, target, sample);
  if (focus === "muscle" && name === "stride" && id === "run") return walkingStudy(parent, target, sample);
  if (focus === "bladder" && (!name || name === "surface" || name === "activity"))
    return bladderStudy("", encoded, name === "activity" ? "activity" : "surface");
  if (focus === "bladder" && name === "voiding")
    return voidStudy(
      parent.split("~")[0] === "reservoir" ? parent : "reservoir",
      target,
      outletMode(sample),
      volume,
    );
  if (focus === "bladder" && name === "ovarian")
    return ovarianStudy(parent.split("~")[0] === "pelvis" ? parent : "pelvis", target, sample === "absent");
  if (focus === "bladder" && name === "pelvis")
    return pelvisStudy(parent.split("~")[0] === "reservoir" ? parent : "", target);
  if (focus === "muscle" && id === "meal" && name === "insulin-arrival") return arrivalStudy(parent, target);
  if (focus === "liver" && id === "meal" && name === "insulin-capture") return captureStudy(parent, target);
  if (focus === "liver" && id === "meal" && name === "store-glucose") {
    const crossing = unpackStudy(parent);
    return crossing.name === "sinusoid-wall" && liverCargo(crossing.parent) === "glucose"
      ? liverStorageStudy(parent, target, sample)
      : null;
  }
  if (focus === "liver" && id === "meal" && name === "sinusoid-wall") {
    const kind = liverCargo(parent);
    if (kind) return crossingStudy(parent, target, { kind, direction: 1 });
    return sinusoidStudy(parent, target);
  }
  if (focus === "liver" && name === "bsep") {
    const from = unpackStudy(parent),
      held = sample === "held";
    const origin = grooveStudy(from.name === "canaliculus" ? from.parent : "", from.target, held);
    return bsepStudy(variant(origin, held ? "held" : "", origin.target), target, held);
  }
  if (focus === "liver" && name === "canaliculus") return grooveStudy(parent, target, sample === "held");
  if (focus === "liver" && name === "sinusoids") return lobularStudy(parent, target, id, sample);
  if (focus === "muscle" && name === "muscle-amino" && id === "meal" && mixed)
    return muscleAminoStudy(parent, target);
  if (focus === "muscle" && name === "amino-exchange" && id === "meal" && mixed)
    return exchangeStudy(parent, target);
  if (focus === "muscle" && name === "ribosome" && id === "meal" && mixed)
    return ribosomeStudy(parent, target);
  if (focus === "muscle" && id === "meal" && name === "store-glucose") return storageStudy(parent, target);
  if ((focus === "liver" || focus === "muscle") && name === "branch-tip")
    return glycogenStudy(focus === "muscle", parent, target, sample === "split");
  if (focus === "pancreas" && name === "beta-release") return betaStudy(parent, target, sample === "held");
  if (focus === "pancreas" && name === "acinus") return acinusStudy(parent, target, sample === "held");
  if (focus === "pancreas" && name === "pancreas-cut") {
    const section = pancreasStudy(parent, target, id);
    if (sample === "wall") section.surfaceWall = true;
    return section;
  }
  if ((focus === "liver" || focus === "kidneys") && name === "caval-return")
    return cavalStudy(parent, target, focus === "kidneys");
  if (focus === "liver" && name === "liver-cut") {
    const section = hepaticStudy(parent, target, id);
    if (sample === "wall") section.surfaceWall = true;
    return section;
  }
  if ((focus === "bones" || focus === "muscle") && name === "remodel") {
    const joint = unpackStudy(parent);
    const knee = joint.name === "joint" && (joint.target === "tibia" || joint.target === "femur");
    if (!knee && focus === "muscle") return null;
    const prev = knee || ["marrow", "parathyroid"].includes(parent.split("~")[0]) ? parent : "marrow~~struts";
    return remodelStudy(prev, target, sample === "limited" ? "limited" : "full");
  }
  if (focus === "kidneys" && name === "distal") {
    const mode = sample === "fixed" ? "fixed" : "responsive";
    if (parent.split("~")[0] === "nephron") return distalStudy(parent, target, mode);
    const gland = studyFor(
      "parathyroids",
      parent.split("~")[0] === "parathyroid" ? parent : "parathyroid",
      id,
    )!;
    return distalStudy(variant(gland, mode === "fixed" ? "fixed" : "", gland.target), target, mode);
  }
  if (focus === "vessels" && name === "collector") {
    const prev = parent.split("~")[0] === "drainage" ? parent : "drainage~node!activity~leg";
    return collectorStudy(prev, target, sample === "leak");
  }
  if (focus === "vessels" && name === "drainage") {
    const mode = sample === "pass" ? "pass" : "enter";
    const node = studyFor("vessels", parent.split("~")[0] === "node" ? parent : "node~activity", id)!;
    return drainageStudy(variant(node, mode === "pass" ? "pass" : "", node.target), target, mode);
  }
  if (focus === "vessels" && name === "node") {
    const prior = parent.split("~")[0];
    return nodeStudy(
      prior === "thymus" && studyFor("thymus", parent, id)?.selection === "survives" ? parent : "activity",
      target,
      sample === "pass" ? "pass" : "enter",
    );
  }
  if (focus === "thymus" && name === "thymus")
    return thymusStudy(parent, target, sample === "miss" || sample === "strong" ? sample : "survives");
  if (focus === "pineal" && name === "pineal") {
    const mode = sample === "room" ? "room" : "dim";
    const prev = studyFor("pineal", parent.split("~")[0] === "night" ? parent : "night", id)!;
    return pinealStudy(variant(prev, mode === "room" ? "room" : "", prev.target), target, mode);
  }
  if (focus === "pineal" && name === "night")
    return eveningStudy(parent, target, sample === "room" ? "room" : "dim");
  if (focus === "parathyroids" && name === "parathyroid")
    return calciumStudy(parent, target, sample === "fixed" ? "fixed" : "responsive");
  if (focus === "thyroid" && name === "thyrocyte") {
    const prev = parent.split("~")[0] === "follicle" ? parent : "follicle";
    const d = studyFor("thyroid", prev, id)!;
    const clock = /^(at|held)-(\d{1,7})$/.exec(sample);
    const at = clock ? Math.min(1, Number(clock[2]) / 1e6) : 0.375;
    return thyrocyteStudy(prev, target, clock?.[1] === "held", at, d.thyroid!);
  }
  if (focus === "thyroid" && (name === "follicle" || name === "thyroid-axis")) {
    const gland = studyFor("thyroid", parent.split("~")[0] === "thyroid" ? parent : "thyroid", id)!;
    const mode = sample === "steady" ? "steady" : "reduced";
    return (name === "follicle" ? follicleStudy : axisStudy)(
      variant(gland, mode === "steady" ? "steady" : "", gland.target),
      target,
      mode,
    );
  }
  if (focus === "thyroid" && name === "thyroid")
    return thyroidStudy(parent, target, sample === "steady" ? "steady" : "reduced");
  if (focus === "bones" && name === "heme") return hemeStudy(parent, target);
  if (focus === "bones" && name === "island") return islandStudy(parent, target);
  if (focus === "bones" && name === "marrow") return marrowStudy(parent, target);
  if (focus === "heart" && name === "lung-outlet") return outletStudy(parent, target);
  if (focus === "heart" && name === "caval-mouths") return insideCavae(parent, target);
  if (focus === "heart" && name === "vein-mouths") return inletStudy(parent, target);
  if (focus === "heart" && name === "lung-loop") return lungStudy(parent, target, sample);
  if (focus === "heart" && name === "head-supply") return headSupplyStudy(parent, target);
  if (focus === "heart" && name === "heart-band") return heartBandStudy(parent, target);
  if (focus === "heart" && name === "myocyte")
    return myocyteStudy(
      parent,
      target,
      parent.startsWith("coronary-bed~") && studyFor("heart", parent, id)?.coronaryExample,
    );
  if (focus === "heart" && name === "coronary-bed") {
    const section = studyFor(
      "heart",
      parent.startsWith("coronary-slice~") ? parent : "coronary-slice~surface!lad",
      id,
    )!;
    return deliveryStudy(section, coronaryAddress(section), target);
  }
  if (focus === "heart" && name === "foam-cell") return foamStudy(parent, target);
  if (focus === "heart" && name === "coronary-slice") {
    const { narrow, inside } = sectionView(sample);
    return coronaryStudy(parent, target, narrow, inside);
  }
  if (focus === "heart" && name === "aorta") return aorticStudy(parent, target);
  if (name === "hemoglobin" && parent.startsWith("vessel-wall~")) {
    const held = discReturn(parent);
    if (
      !held ||
      (sample && sample !== "return") ||
      (heartWallId(held.source) ? focus !== "heart" : focus !== "vessels" || id !== "run")
    )
      return null;
    const protein = hemoglobinStudy("heart", parent, target, sample === "return");
    protein.discReturn = held;
    protein.back = "Back to red cell";
    return protein;
  }
  if (focus === "heart" && name === "hemoglobin") {
    const ride = heldRide(parent);
    if (
      !ride ||
      unpackStudy(parent).target !== ride.zone.slice(5) + "-cell" ||
      (sample && sample !== "return")
    )
      return null;
    return hemoglobinStudy(focus, parent, target, sample === "return");
  }
  if (focus === "heart" && name === "chambers") {
    const section = chamberStudy(parent, target);
    if (sample === "wall") section.surfaceWall = true;
    return section;
  }
  if (focus === "heart" && name === "rhythm")
    return { ...rhythmStudy(parent, target), held: sample === "held" };
  if (focus === "pituitary" && name === "adh-release")
    return adhGranuleStudy(parent, target, sample === "held");
  if (focus === "pituitary" && name === "pituitary") return pituitaryStudy(parent, target);
  if (focus === "spleen" && name === "iron-export") return exportStudy(parent, target, sample === "blocked");
  if (focus === "spleen" && name === "clearance") return clearanceStudy(parent, target);
  if (focus === "spleen" && name === "slit") return slitStudy(parent, target, sample === "held");
  if (focus === "brain" && name === "brain-barrier") return brainBarrierStudy(id, parent, target);
  if (focus === "brain" && name === "fingertip") return fingerStudy(parent, target);
  if (focus === "brain" && name === "axon") return axonStudy(parent, target);
  if (focus === "brain" && name === "nerves") return nerveStudy(parent, target, sample);
  if (focus === "brain" && name === "touch") return touchStudy(parent, target, sample);
  if (focus === "brain" && name === "ampulla") {
    const loop = studyFor("brain", parent.split("~")[0] === "canals" ? parent : "canals~balance", id)!;
    const side = sample?.startsWith("l-") || sample?.startsWith("r-");
    const turn = side ? readTurn(sample!.slice(2)) : loop.turn!;
    const left = side ? sample!.startsWith("l-") : loop.earLeft!;
    return sensorStudy(turnAddress(loop, turn, left), target, turn, left);
  }
  if (focus === "brain" && name === "otolith")
    return gravityStudy(
      parent.split("~")[0] === "canals" ? parent : "canals~balance",
      target,
      asMotion(sample),
    );
  if (focus === "brain" && name === "canals") {
    const head = studyFor("brain", parent.split("~")[0] === "balance" ? parent : "balance", id)!;
    const side = sample?.startsWith("l-") || sample?.startsWith("r-");
    const turn = side ? readTurn(sample!.slice(2)) : head.turn!;
    const left = side
      ? sample!.startsWith("l-")
      : head.target === "right"
        ? false
        : head.target === "left"
          ? true
          : turn.left;
    return canalStudy(turnAddress(head, turn), target, turn, left);
  }
  if (focus === "brain" && name === "balance") return balanceStudy(parent, target, sample);
  if (focus === "adrenals" && name === "chromaffin")
    return chromaffinStudy(parent, target, sample === "locked");
  if (focus === "adrenals" && name === "adrenal") return adrenalStudy(id, parent, target);
  if (focus === "spleen" && name === "splenic") return splenicStudy(parent, target);
  if (name === "sarcomere" && (focus === "muscle" || (focus === "bones" && fromKnee(parent))))
    return bandStudy(parent, target);
  if (focus === "gut" && (id === "meal" || id === "drink") && (name === "crista" || name === "synthase")) {
    const power = cellPower(name === "synthase", parent, target, sample === "flat");
    const cell = power?.cellFuel?.cell;
    if (!cell) return id === "meal" ? power : null;
    // Reuse the crossing's own meal and drink checks, including mixed meals.
    return studyFor("gut", cell.view, id, mixed)?.transfer === cell.transfer ? power : null;
  }
  if (focus === "muscle" && name === "crista") return musclePower(foldStudy(parent, target), target);
  if (focus === "muscle" && (name === "mitochondrion" || name === "synthase"))
    return musclePower(
      energyStudy(name === "synthase", parent, target, name === "synthase" && sample === "flat"),
      target,
    );
  if (
    id === "meal" &&
    ((focus === "pancreas" && name === "insulin-feedback") ||
      (focus === "muscle" && name === "insulin-stores"))
  )
    return pairedOutcome(name, parent, target, sample);
  if (focus === "muscle" && name === "insulin-effect" && id === "meal")
    return effectStudy(parent, target, sample);
  if (focus === "vessels" && name === "insulin-return" && id === "meal") return returnStudy(parent, target);
  if (focus === "skin" && name === "insulin-depot" && id === "meal") return depotStudy(parent, target);
  if (focus === "skin" && name === "sweat-duct") return sweatDuctStudy(parent, target, sample);
  if (focus === "skin" && name === "sweat-coil") return coilStudy(parent, target, sample === "held");
  if (focus === "skin" && name === "heat-path") return heatStudy(parent, target);
  if (focus === "lungs" && name === "alveoli") return ductStudy(parent, target);
  if (focus === "lungs" && name === "air-entry") {
    if (sample?.startsWith("to-")) return bronchialStudy(parent, target, sample.slice(3)) ?? null;
    return nasalStudy(parent, target, sample);
  }
  if (focus === "lungs" && name === "pleura") return pleuralStudy(parent, target);
  if (focus === "lungs" && name === "pleural-film") return pleuralFilmStudy(parent, target);
  if (focus === "lungs" && name === "bronchiole") return airwayStudy(parent, target, sample);
  if (focus === "muscle" && id === "meal" && name === "uptake") return uptakeStudy(parent, target);
  if (focus === "face" && name === "tears")
    return tearStudy(parent.startsWith("surface~face-") ? parent : "", target, sample === "blocked");
  if (focus === "brain" && name === "cochlear-duct") return cochlearStudy(parent, target);
  if (focus === "brain" && name === "hair") return hairStudy(parent, target);
  if (focus === "brain" && (name === "ear" || name === "cochlea"))
    return earStudy(name === "cochlea", parent, target);
  if (focus === "brain" && name === "fundus") return fundusStudy(parent, target);
  if (focus === "brain" && name === "cones") return coneStudy(parent, target);
  if (focus === "brain" && name === "cone-signal") return coneSignalStudy(parent, target);
  if (focus === "brain" && name === "focus") return focusStudy(parent, target);
  if (focus === "brain" && (name === "eyes" || name === "optic"))
    return visualStudy(name === "optic", parent, target);
  if ((focus === "muscle" || focus === "bones") && (name === "tap" || name === "spinal"))
    return reflexStudy(name === "spinal", parent, target);
  if ((focus === "muscle" || focus === "bones") && name === "elbow")
    return sample === "turn"
      ? turnStudy(parent, target, focus === "bones")
      : elbowStudy(parent, target, sample === "joint", focus === "bones");
  if ((focus === "muscle" || focus === "bones") && name === "menisci")
    return padStudy(parent.startsWith("joint~") ? parent : "joint~inside~meniscus", target);
  if ((focus === "muscle" || focus === "bones") && (name === "knee" || name === "joint"))
    return kneeStudy(name === "joint", focus === "bones", parent, target);
  if (
    (focus === "pancreas" || focus === "gut" || focus === "liver" || focus === "gallbladder") &&
    id === "meal" &&
    mixed &&
    (name === "juice-path" || name === "bile-route")
  )
    return name === "bile-route" ? bilePathStudy(parent, target) : juicePathStudy(parent, target);
  if ((focus === "gut" || focus === "pancreas") && id === "meal" && mixed && name === "trypsin-start")
    return activationStudy(parent, target, sample === "held");
  if ((focus === "gut" || focus === "pancreas") && id === "meal" && name === "proteolysis")
    return proteinCuts(mixed, parent, target);
  if (focus === "gut" && id === "meal" && name === "colon-wall") {
    if (sample === "secrete") return gobletStudy(parent, target);
    return colonWallStudy(parent, target, sample === "cross" && parent.startsWith("colon-wall~"));
  }
  if (focus === "gut" && id === "meal" && name === "flora")
    return floraStudy(
      parent,
      target,
      sample === "product" &&
        (parent.startsWith("flora~") ||
          (parent.startsWith("colon-path~") && /~strand-[1-9]\d{0,2}~inside$/.test(parent))),
    );
  if (focus === "gut" && id === "meal" && name === "colon-path")
    return colonPathStudy(parent, target, sample === "inside");
  if (focus === "gut" && id === "meal" && name === "colon") return colonStudy(parent, target);
  if (
    (focus === "gut" || focus === "pancreas" || focus === "liver" || focus === "gallbladder") &&
    name === "mixing"
  )
    return mixingStudy(
      mixed,
      parent,
      target,
      mixed && sample === "pair",
      mixed && id === "meal" && sample === "follow",
    );
  if (
    (focus === "gut" || focus === "pancreas" || focus === "liver" || focus === "gallbladder") &&
    (name === "biliary" || name === "bile-pouch")
  )
    return name === "bile-pouch"
      ? pouchStudy(parent, target, mixed)
      : biliaryStudy(focus, mixed, parent, target);
  if ((focus === "gut" || focus === "vessels") && name === "lymph-valve" && id === "meal" && mixed)
    return lymphValveStudy(parent, target);
  if ((focus === "gut" || focus === "vessels") && (name === "lymph" || name === "adipose"))
    return fatStudy(name, focus === "gut", mixed, parent, target, sample);
  if (
    (focus === "lungs" ||
      focus === "muscle" ||
      focus === "vessels" ||
      (focus === "bones" && parent.split("~")[0] === "heme")) &&
    name === "hemoglobin"
  )
    return hemoglobinStudy(focus, parent, target, sample === "return", sample === "here");
  if (focus === "gut" && name === "pept1" && id === "meal") {
    const saved = heldBrush(parent);
    if (saved || parent.includes("~pair-")) {
      if (!saved?.pair || !mixed) return null;
      const site = studyFor("gut", saved.view, id, mixed);
      if (site?.transfer !== "amino" || site.crossingPart !== "brush") return null;
    }
    return peptideStudy(parent, target, sample === "locked");
  }
  if (focus === "gut" && name === "glut2" && id === "meal") {
    const saved = heldBrush(parent);
    if (!saved?.exit || (sample && sample !== "reverse")) return null;
    const site = studyFor("gut", saved.view, id, mixed);
    if (site?.transfer !== "glucose" || site.crossingPart !== "base") return null;
    return exitStudy(parent, target, sample === "reverse");
  }
  if (focus === "gut" && name === "brush" && id === "meal") {
    const saved = heldBrush(parent);
    if (saved?.exit) return null;
    if (saved) {
      const site = studyFor("gut", saved.view, id, mixed);
      if (site?.transfer !== "glucose" || site.crossingPart !== "brush") return null;
    }
    return brushStudy(parent, target, sample === "absent");
  }
  if (focus === "stomach" && name === "amylase" && id === "meal")
    return starchStudy(false, parent, target, sample === "inactive");
  if ((focus === "gut" || focus === "pancreas") && name === "pan-amylase" && id === "meal")
    return starchStudy(true, parent, target, sample === "inactive");
  if (focus === "stomach" && name === "smell-contact" && id === "meal")
    return contactStudy(parent, target, sample === "held");
  if (focus === "stomach" && name === "smell-relay" && id === "meal") return relayStudy(parent, target);
  if (focus === "stomach" && name === "smell-bulb" && id === "meal") return bulbStudy(parent, target);
  if (focus === "stomach" && name === "smell-cells" && id === "meal") return smellStudy(parent, target);
  if (focus === "stomach" && name === "taste-path" && id === "meal") return tasteRouteStudy(parent, target);
  if (focus === "stomach" && name === "taste-bud" && id === "meal")
    return tasteStudy(parent, target, sample === "held");
  if (focus === "stomach" && name === "flavor" && id === "meal")
    return flavorStudy(parent, target, sample === "pinched");
  if (focus === "stomach" && name === "salivary" && id === "meal") return salivaStudy(parent, target);
  if (focus === "stomach" && name === "chew" && id === "meal") {
    const [place, rate] = (sample ?? "").split("-");
    return chewStudy(parent, target, place === "cheek", place === "opening", sampleOf(rate));
  }
  if (focus === "stomach" && name === "reflux" && (id === "meal" || id === "drink"))
    return refluxStudy(parent, target, id === "drink", sample);
  if (focus === "stomach" && name === "swallow" && (id === "meal" || id === "drink")) {
    const view = swallowStudy(id === "drink", parent, target);
    if (parent.startsWith("cutaway~") && parent.endsWith("~entry~inside")) {
      view.inletReplay = true;
      view.back = "Back to inlet";
    }
    return view;
  }
  if (focus === "stomach" && name === "acid-gate") {
    const child = studyFor("stomach", parent.split("~")[0] === "parietal" ? parent : "parietal", id, mixed)!;
    const off = sample === "locked" || !!child.blocked;
    return gastricPumpStudy(variant(child, off ? "locked" : "", child.target), target, off);
  }
  if (focus === "stomach" && name === "barrier")
    return barrierStudy(
      ["gland", "gastric-fluid"].includes(parent.split("~")[0]) ? parent : "gland~cutaway~mucus",
      target,
      sample === "low",
    );
  if (focus === "stomach" && name === "chief-cell") return chiefStudy(parent, target, sample === "locked");
  if (focus === "stomach" && name === "parietal")
    return parietalStudy(
      parent.split("~")[0] === "gland" ? parent : "gland~cutaway~parietal",
      target,
      sample === "locked",
    );
  if (focus === "stomach" && name === "pepsin" && id === "meal" && mixed) return pepsinStudy(parent, target);
  if (
    (focus === "gut" || focus === "pancreas" || focus === "liver" || focus === "gallbladder") &&
    name === "lipase-cut" &&
    id === "meal" &&
    mixed
  )
    return lipaseStudy(parent, target);
  if (focus === "stomach" && name === "gland") return glandStudy(id, mixed, parent, target);
  if (focus === "stomach" && name === "gastric-fluid") return juiceStudy(id, parent, target, sample);
  if (focus === "stomach" && name === "antrum") {
    const cut = gastricStudy(id, parent, target, mixed);
    if ((sample === "below" || sample === "crust") && id === "meal")
      return underMealStudy(cut, parent, target, sample === "crust");
    const pit = pitNumber(target);
    const biteProtein = (mixed && cut.targetGroup === "meal" && portionNumber(sample ?? "")) || undefined;
    const sites = cut.sites
      .filter((s) => s.id !== "entry")
      .map((s) =>
        s.id === "muscle"
          ? { ...s, id: "wall", name: "Wave" }
          : s.id === "meal" && id === "meal"
            ? {
                ...s,
                note: "Large pieces turn back while small fragments leave with liquid. Move toward the outlet and play one wave to see the difference.",
              }
            : s.id === "juice"
              ? {
                  ...s,
                  name: "Juice",
                  note: "Pale streaks show where juice runs down the folds. The enlarged example follows a swallowed microbe carried by the liquid.",
                }
              : s,
      );
    if (id === "meal")
      sites.push({
        id: "flake",
        name: "Pale flake",
        color: "#ffe296",
        note: "The torn edge rises with the outgoing liquid. Choose Open to catch it at the ring. Ride flake follows it into the small intestine.",
      });
    const site = sites.find((s) => s.id === target);
    return {
      ...cut,
      kind: name,
      biteProtein,
      bitePiece: (id === "meal" && biteId(cut.target) && pieceId(sample ?? "")) || undefined,
      sites: biteProtein
        ? sites.map((s) => (s.id === "meal" ? { ...s, trace: "stomachPeptides" as const } : s))
        : sites,
      metrics: biteProtein
        ? ["stomachPeptides", "intactProtein", "stomachProtein", "activePepsin"]
        : cut.metrics,
      reading: biteProtein
        ? (f) =>
            display(f, "stomachPeptides") +
            " g of the " +
            display(f, "stomachProtein") +
            " g of protein still in the stomach is in shorter chains."
        : cut.reading,
      title: pit ? "Juice · Pit " + pit : (site?.name ?? "Inside the stomach"),
      back: parent.startsWith("activity")
        ? "Back to transfer"
        : parent.startsWith("cutaway~") && parent.endsWith("~inside")
          ? "Back inside"
          : "Back to cutaway",
      parent: parent || "cutaway",
      target: pit ? target : cut.targetGroup === "meal" ? cut.target : (site?.id ?? ""),
      targetGroup: pit ? "juice" : cut.targetGroup,
      opening: undefined,
      note: pit
        ? "Follow this pit’s film from the lining down a fold. One gland shows the cells below the opening. The timing is illustrative."
        : (site?.note ??
          (id === "drink"
            ? "Follow a ripple of water in this straightened section. Move closer to see the muscular ring at the outlet."
            : id === "meal"
              ? "In this straightened section, pause at Open to see what passes through the outlet. At the pits shows juice running into the meal."
              : "Look down the folds toward the narrow outlet. Choose Meal or Water to see material arriving at the ring.")),
    };
  }
  if (focus === "gut" && name === "bend") {
    const pick = /^(water|glucose|amino|fat)-(\d{1,7})(-[a-z]+)?$/.exec(sample ?? "");
    const home = unpackStudy(parent);
    if (
      pick &&
      Number(pick[2]) <= 1000000 &&
      home.name === "bend" &&
      (home.sample === "open" || home.sample === "edge") &&
      villusPart(home.target).key === target
    ) {
      const d = bendStudy(id, mixed, parent, target, true);
      if (d.atTip) {
        const scene = withCrossing(d, id, mixed, pick[1] + (pick[3] ?? ""));
        if (scene.transfer)
          return {
            ...scene,
            portionPhase: Number(pick[2]) / 1000000,
            ...(home.sample === "edge"
              ? { back: "Back to wet edge", wetOrigin: address("bend", home.parent, target) }
              : {}),
          };
        return bendStudy(id, mixed, home.parent, home.target, true);
      }
    }
    return bendStudy(id, mixed, parent, target, sample === "open");
  }
  if (focus === "gut" && (name === "passage" || name === "tunnel" || name === "villus")) {
    const d = gutStudy(id, name, parent, target, mixed);
    if (name === "tunnel" && d.targetGroup === "villi" && sample) {
      // The close-up owns the live camera. Store the prior position
      // with the contact so a shared crossing can return to its bend.
      const readWave = (token?: string) => {
        const parts = /^wet-(0|[1-9][0-9]{0,10})(?:-(\d{1,8})-(\d{1,8})-(\d{1,8}))?$/.exec(token ?? "");
        if (!parts) return;
        const washPosition = parts[2] ? parts.slice(2).map((n) => Number(n) / 1e7 - 1) : undefined;
        if (washPosition && (washPosition[2] < 0.22 || Math.hypot(...washPosition) > 1.001)) return;
        return { washAt: Number(parts[1]) / 1000, washPosition };
      };
      const wave = readWave(sample);
      if (wave && (id === "meal" || id === "drink"))
        return {
          ...d,
          ...wave,
          note:
            d.tipFlow || d.tipCell
              ? d.note
              : "The bright patch marks contact with the liquid. Keep this villus selected to see the level change as the wall moves.",
        };
      // The parent retains the exact vessel or cell the visitor came from.
      // A different site cannot supply the return or the local film.
      const home = unpackStudy(parent);
      const contact = readWave(home.sample);
      if (
        home.name === "tunnel" &&
        (!home.sample || contact) &&
        villusPart(home.target).key === target &&
        !home.target.endsWith("-goblet")
      ) {
        const scene = withCrossing({ ...d, atTip: true, ...contact }, id, mixed, sample);
        if (scene.transfer) return scene;
        return gutStudy(id, name, home.parent, home.target, mixed);
      }
    }
    return withCrossing(d, id, mixed, sample, target);
  }
  if (
    (focus === "muscle" && name === "reserve") ||
    (focus === "liver" && name === "lobule") ||
    (focus === "pancreas" && name === "islet")
  ) {
    const site = metabolicStudy(name, id, parent, target, name === "islet" && sample === "network");
    if (name === "islet" && id === "meal" && target === "beta-5" && sample === "burst") {
      site.isletBurst = true;
      site.note =
        "Follow one example release from this cell. The sac approaches the vessel, joins the cell surface and empties. Teal insulin then crosses the lining into blood. Other release sites are hidden.";
    }
    if (site.hepatocyte && id === "meal" && sample === "pair") site.cellPair = true;
    return site;
  }
  if (focus === "bladder" && name === "ureter" && parent.endsWith("-inlet"))
    return ureterStudy(parent, target, sample === "held");
  if (focus === "kidneys" && name === "ureter") return ureterStudy(parent, target, sample === "held");
  if (focus === "kidneys" && name === "v2") return vasopressinStudy(parent, target, sample === "unbound");
  if (focus === "kidneys" && name === "principal") return principalStudy(parent, target, sample === "locked");
  if (focus === "kidneys" && name === "pore") return poreStudy(parent, target, sample === "flat");
  if (focus === "kidneys" && name === "water-crossing") return waterTravelStudy(parent, target);
  if (focus === "kidneys" && name === "collecting") return collectingStudy(parent, target);
  if (focus === "kidneys" && name === "glomerulus") return glomerulusStudy(parent, target);
  if (focus === "kidneys" && name === "proximal") return proximalStudy(parent, target);
  if (focus === "kidneys" && name === "filter-wall") return filterStudy(parent, target, sample);
  if (focus === "vessels" && (id === "drink" || id === "heat") && name === "body-water")
    return bodyWaterStudy(target, parent, id === "heat");
  if (focus === "kidneys" && name === "loop-return") return loopReturnStudy(parent, target);
  if (focus === "kidneys" && name === "nephron") return nephronStudy(parent, target);
  const option = entry(focus);
  if (!option || name !== option[0]) return null;
  if (option[0] === "sweat") return sweatStudy(parent, target, sample);
  if (option[0] === "reservoir") return bladderStudy(parent, target);
  if (option[0] === "kidney")
    return sample === "drain" && /^(nephron|kidney)(~|$)/.test(parent)
      ? renalTrip(parent, target)
      : kidneyStudy(parent, target);
  if (option[0] === "cutaway") {
    const follow = trackedPit(sample);
    const cut = gastricStudy(
      id,
      parent,
      target,
      mixed,
      sample === "inside" || sample === "pool" || follow > 0,
    );
    if (sample === "inside" && parent.startsWith("cutaway~")) {
      const from = foldNumber(unpackStudy(parent).target);
      if (from) cut.facingFold = from;
    }
    if (sample === "pool") {
      cut.facingInlet = true;
      cut.opening = "Look around the stomach";
      if (!cut.target) {
        cut.title = "Over the meal";
        if (id === "drink") cut.title = "Over the water";
        cut.note =
          "Stay by the opposite wall as the pool moves. Look up at the inlet or down at the surface. Choose Travel to move through the stomach.";
      }
    }
    if (follow) {
      cut.followPit = follow;
      cut.back = parent.startsWith("antrum~")
        ? "Back to pits"
        : parent.endsWith("~inside") || parent.endsWith("~pool")
          ? "Back inside"
          : "Back to cutaway";
      cut.opening = undefined;
      if (id === "meal") {
        const piece: Site = {
          id: "wet-piece",
          name: "Meal fragment",
          color: "#f2bf86",
          note: "The current turns this piece and pulls at the seam. Choose Follow edge to watch it tear. A protein cut happens at a much smaller scale.",
        };
        cut.sites.push(piece);
        if (target === piece.id) {
          cut.target = piece.id;
          cut.title = piece.name;
          cut.note = piece.note;
          cut.reading = (f) =>
            foodLoad(f).stomach > 0.02
              ? "The moving piece is an example. Its tear leaves the meal totals unchanged."
              : "The stomach is empty at this minute.";
        }
      }
      if (!cut.target) {
        cut.title = "Following Pit " + follow;
        cut.note =
          "Follow the pale film from the pit across the lining. Select a part to inspect it along the way.";
      }
    }
    const fold = !follow && foldNumber(target);
    if (fold) {
      const arc =
        fold === 1 || fold === 2 || fold === 12
          ? "These folds stand out along the long outer curve."
          : fold >= 6 && fold <= 8
            ? "The shorter inner curve has straighter, shallower folds."
            : fold < 6
              ? "This ridge runs down the back wall."
              : "These folds face the back wall across the cavity.";
      return {
        ...cut,
        target,
        targetGroup: "lining",
        title: "Fold " + fold,
        note:
          arc +
          (cut.lumen && wallSources.some((s) => s.fold === fold)
            ? " Pale streaks trace juice from small pits. Watch release follows one of them."
            : " It flattens as the stomach fills and rises as it empties."),
      };
    }
    const pit = cutPit(target);
    if (pit)
      return {
        ...cut,
        target,
        targetGroup: "juice",
        title: "Juice · Pit " + pit,
        note:
          follow === pit
            ? "Juice emerges from glands below the pit. The pale film traces it down the fold. Open One gland to see where it comes from."
            : follow
              ? "This pit is on the same wall. Follow juice switches the camera to this release."
              : "Glands release clear gastric juice through this enlarged opening. Open Gland to look beneath the lining or Follow juice to travel with the pale film.",
      };
    if (id !== "meal" || cut.lumen || (target !== "coarse" && target !== "flake")) return cut;
    const big = target === "coarse";
    return {
      ...cut,
      target,
      targetGroup: "gate",
      title: big ? "Coarse piece" : "Small flake",
      note: big
        ? "Watch the brown edge turn back as the outlet narrows. This piece stays in the stomach for more mixing. Choose Small flake to compare."
        : "The pale flake passes through with the liquid. Select Through to catch it at the ring. Watch sorting keeps this flake in view inside the first bend.",
    };
  }
  const kind = option[0],
    muscle = kind === "fibres";
  const sites: Site[] = [
    muscle
      ? {
          id: "tissue",
          trace: "muscleUse",
          name: "Muscle fibres",
          note: "Working fibres use oxygen to release energy from fuel. More oxygen leaves the passing blood as demand rises.",
        }
      : {
          id: "tissue",
          trace: "ventilation",
          name: "Air sac wall",
          note: "Neighboring air spaces share a thin wall. Choose At wall. A fine wet film covers the air side. The pink lining beneath it sits against the capillary’s darker lining.",
        },
    {
      id: "vessel",
      trace: muscle ? "delivery" : "uptake",
      name: "Capillary",
      note: muscle
        ? "A fine vessel carries blood alongside the fibres. Oxygen crosses its wall on the way to the muscle."
        : "The wall between two air spaces holds a dense network of tiny vessels. This section enlarges one of them. Look for red cells passing between the two surfaces.",
    },
    {
      id: "cells",
      trace: muscle ? "extraction" : "content",
      name: "Red cells",
      note: muscle
        ? "Tap one cell or choose its number. Hemoglobin releases some of its oxygen as blood passes this muscle. Watch what remains on board."
        : "Tap one passing cell or pick its number. Follow it to watch oxygen cross the wall and travel toward the left side of the heart.",
    },
    {
      id: "oxygen",
      trace: muscle ? "muscleUse" : "uptake",
      name: "O₂",
      color: "#82faff",
      note: muscle
        ? "Blue pairs mark oxygen leaving red cells, crossing the vessel wall and reaching mitochondria. Each pair represents part of a load."
        : "Blue pairs mark oxygen crossing into blood. Compare uptake with the volume of air breathed.",
    },
  ];
  if (muscle)
    sites.push(
      {
        id: "reticulum",
        name: "Calcium store",
        note: "The fine network around each bundle stores calcium. An electrical signal travels into the fibre along the narrow cross tubes. The network releases calcium, allowing the strands to pull. Choose Contraction to see how.",
      },
      {
        id: "contractile",
        name: "Myofibrils",
        trace: "muscleUse",
        note: "Inside one fibre, long strands pull on both ends as their repeating bands shorten. Each pull and release costs chemical energy from ATP.",
      },
      {
        id: "mitochondria",
        name: "Mitochondria",
        color: "#ffbe6f",
        trace: "muscleUse",
        note: "Oxygen helps these folded membranes make ATP, which powers contraction. The folds brighten with oxygen use across all skeletal muscles. A flash marks oxygen arriving.",
      },
      {
        id: "nucleus",
        name: "Nuclei",
        note: "A single skeletal muscle fibre has many nuclei. They lie just under the outer membrane and help the cell build and repair its proteins.",
      },
    );
  else
    sites.push({
      id: "carbon",
      trace: "clearance",
      name: "CO₂",
      color: "#ffca70",
      note: "Amber groups mark carbon dioxide moving from blood into the air space. Breathing out carries it away.",
    });
  const chosen = muscle ? carrierId(target) : cellId(target),
    release =
      muscle && chosen && (sample === "offload" || sample === "arrived" || sample === "receiver")
        ? sample
        : undefined,
    receiver = release === "receiver",
    carrier = !!chosen || target === "cells";
  const space = muscle ? 0 : spaceId(target);
  const site = sites.find((s) => s.id === (chosen ? "cells" : space ? "tissue" : target));
  return {
    kind,
    parent,
    target: chosen || space ? target : (site?.id ?? ""),
    release,
    targetGroup: receiver ? "mitochondria" : chosen ? "cells" : space ? "tissue" : undefined,
    sites,
    opening: muscle ? "Open muscle fibre" : "Open air sac wall",
    title: receiver
      ? "Receiving mitochondrion"
      : space
        ? "Air space " + space
        : chosen
          ? "Red cell " + chosen
          : (site?.name ?? (muscle ? "Oxygen at work" : "Inside an air sac")),
    note: receiver
      ? "Gold pairs show oxygen leaving red cell " +
        chosen +
        ". The inner folds flash where oxygen arrives. Inside, the respiratory chain uses oxygen to make water and helps power ATP production."
      : release === "arrived"
        ? "The first gold pair has reached the bright folds. The blood has already lost oxygen. Tap the glowing mitochondrion to see where it goes."
        : space
          ? spaces[space - 1].name +
            ". " +
            (!spaces[space - 1].depth
              ? "Look for oxygen entering the dark mesh beneath the lining. The open capillary runs through a neighboring wall. Choose Above the middle to see the other side."
              : "The enlarged capillary runs along one edge of this pocket. Oxygen crosses into blood and carbon dioxide comes back into the air. Choose At wall to inspect the barrier.")
          : chosen && muscle
            ? "Follow this cell as it bends. Blue pairs stay on it. Gold pairs cross the wall to a mitochondrion. The amounts describe a litre of blood across muscle, illustrated on one cell."
            : chosen
              ? "The cell folds where the vessel narrows. Blue pairs show the oxygen load. Follow the cell, then slide from Cell to Inside and tap a magnified hemoglobin protein. Each can hold four oxygen molecules."
              : (site?.note ??
                (muscle
                  ? "Watch red cells bend in the capillary. Tap one to follow its oxygen to a gold mitochondrion. Scrub O₂ crossing to slow the transfer."
                  : "Pick an air space or a passing red cell. Blue oxygen enters blood through the shared wall. Amber carbon dioxide leaves it. The open capillary is enlarged.")),
    scope: muscle
      ? "All skeletal muscles"
      : chosen
        ? "Blood entering and leaving"
        : carrier
          ? "Systemic arterial blood"
          : "Both lungs",
    metrics:
      muscle && chosen
        ? ["content", "muscleOutlet", "extraction"]
        : muscle
          ? target === "mitochondria"
            ? ["muscleUse", "muscleCarbon", "delivery"]
            : ["muscleUse", "delivery", "extraction"]
          : chosen
            ? ["venousContent", "content", "capacity"]
            : carrier
              ? ["content", "saturation", "bound", "dissolved"]
              : ["uptake", "clearance", "ventilation"],
    back: muscle
      ? parent === "oxygen-match"
        ? "Back to comparison"
        : parent === "leg"
          ? "Back to leg vessel"
          : "Back to muscles"
      : parent.startsWith("lung-outlet")
        ? "Back to the split"
        : parent.startsWith("lung-loop")
          ? "Back to circulation"
          : parent.split("~")[0] === "alveoli"
            ? "Back to duct"
            : parent.split("~")[0] === "bronchiole"
              ? "Back to airway"
              : "Back to lungs",
    reading: (f) =>
      chosen && !muscle
        ? "Blood enters with " +
          Math.round(f.venousContent) +
          " and leaves with " +
          Math.round(f.content) +
          " mL of oxygen per litre. The moving reading interpolates between them."
        : !muscle && carrier
          ? display(f, "bound") +
            " mL/L are bound to hemoglobin. A smaller amount travels dissolved in blood."
          : muscle
            ? "Each litre of blood arrives with " +
              display(f, "content") +
              " mL of oxygen and leaves with " +
              display(f, "muscleOutlet") +
              " mL. Smaller pairs carry a fraction of a load."
            : f.time === 0
              ? "Oxygen uptake starts at the resting estimate. CO₂ transfer appears after the first interval."
              : "This interval, " +
                display(f, "uptake") +
                " mL/min of oxygen entered blood and " +
                display(f, "clearance") +
                " mL/min of CO₂ entered the air sacs.",
  };
}
function gastricStudy(id: Case, parent: string, target: string, mixed: boolean, inside = false): Study {
  const water = id === "drink",
    meal = id === "meal",
    empty = !water && !meal;
  const sites: Site[] = [
    {
      id: "entry",
      name: "Inlet",
      note: inside
        ? "Look for the wavy edge where the pale esophagus meets the redder stomach. This passage stays open for the ride. It normally opens for each swallow."
        : "Muscle in the esophagus pushes each mouthful down to this inlet. Open Swallow to replay one bite or sip before the clock starts.",
    },
    {
      id: "muscle",
      name: "Wall",
      note: "A wave of muscle contraction travels toward the outlet. It mixes the contents and pushes some back as the outlet narrows. The surface vessels are illustrated.",
    },
    {
      id: "lining",
      name: "Folds",
      note: "Folds called rugae let the lining unfold as the stomach fills. In the enlarged example, amber acid meets turquoise bicarbonate in the mucus.",
    },
    {
      id: "juice",
      name: "Gastric juice",
      color: "#ffdf9a",
      note: inside
        ? "Watch release follows clear juice from a pit down the fold. The pale tint makes it visible. Open the microbe to see a swallowed passenger in the liquid."
        : "The pale tint makes clear juice visible. Watch release follows one stream. In the juice shows a separate example of a swallowed microbe.",
    },
    {
      id: "gate",
      trace: water ? "drinkOutflow" : "emptying",
      name: "Outlet",
      note: "The muscular ring at the outlet is the pylorus. The opening lets small amounts through to the duodenum, the first part of the small intestine.",
    },
    {
      id: "duodenum",
      trace: water ? "intestinalWater" : "emptying",
      name: "Duodenum",
      note: "This first stretch of small intestine receives the same material that leaves the stomach. It mixes with digestive juices here.",
    },
  ];
  if (!empty)
    sites.splice(4, 0, {
      id: "meal",
      trace: water ? "water" : "stomach",
      name: "Contents",
      color: water ? "#60def1" : "#ffaf5c",
      note: water
        ? "Liquid leaves the stomach for the intestine. Watch the water level fall as you scrub forward."
        : inside
          ? "The surface ripples with the mixing wave. Pieces float in the liquid and break down over time. Outlet view shows which pieces turn back."
          : "Watch one softened piece tear, or step inside to see which pieces turn back at the outlet.",
    });
  if (meal && mixed && inside)
    sites.splice(5, 0, {
      id: "meal-oil",
      trace: "stomachFat",
      name: "Oil drops",
      color: "#ffc659",
      note: "Some fat can collect at the surface. The drops show one possible mixture. The readings count all the fat in the stomach, including fat inside the food.",
    });
  const site = sites.find((s) => s.id === target);
  return {
    kind: "cutaway",
    lumen: inside,
    parent: inside ? parent || "cutaway" : parent,
    target: meal && biteId(target) ? target : (site?.id ?? ""),
    targetGroup: meal && biteId(target) ? "meal" : undefined,
    sites,
    title: site?.name ?? (inside ? "Through the stomach" : "Stomach"),
    note:
      site?.note ??
      (inside
        ? empty
          ? "Drag the map from the inlet toward the folded lining. No food or drink was added in this experiment."
          : "Drag the map from the inlet to the folds and down to the pool. Watch juice run down the wall. Outlet view opens a straightened section of the exit."
        : empty
          ? "No food or drink was added in this experiment. Choose Meal or Water to see contents."
          : water
            ? "Follow water through the narrowing outlet. Drag the timeline to see the pool drain."
            : "Open the wall and travel from the inlet to the folded lining. In Outlet view, watch food leave the stomach."),
    metrics: water
      ? ["water", "drinkOutflow", "intestinalWater"]
      : site?.id === "meal-oil"
        ? ["stomachFat", "fatOutflow", "gutFat", "fatUptake"]
        : mixed
          ? ["stomach", "stomachProtein", "stomachFat", "emptying"]
          : ["stomach", "emptying", "gut"],
    scope: "Stomach & intestine",
    back: inside ? "Back to cutaway" : parent.startsWith("activity") ? "Back to transfer" : "Back to stomach",
    opening: inside ? "Travel inside stomach" : "Open stomach wall",
    reading: (f) =>
      site?.id === "meal-oil"
        ? display(f, "stomachFat") +
          " g of fat remains in the stomach. " +
          (f.time === 0
            ? "Advance time to see fat pass through the outlet."
            : display(f, "fatOutflow") + " g/min entered the intestine over the last interval.")
        : mixed && meal && site?.id === "meal"
          ? display(f, "intactProtein") +
            " g of stomach protein is still in long chains. Another " +
            display(f, "stomachPeptides") +
            " g is in shorter chains. Open One gland to see how enzymes cut them."
          : empty
            ? "The motion illustrates the anatomy. This run has no simulated meal."
            : f.time === 0
              ? "The entire input is in the stomach. Advance time to measure the first transfer."
              : (water ? display(f, "drinkOutflow") + " mL" : display(f, "emptying") + " g of carbohydrate") +
                " per minute passed through the outlet over the last interval.",
  };
}
import { wallIndex, villusPart, describeVillus, type TipCell } from "./villusSite";
function gutStudy(
  id: Case,
  kind: "passage" | "tunnel" | "villus",
  parent: string,
  target: string,
  mixed: boolean,
): Study {
  const water = id === "drink",
    empty = !water && id !== "meal",
    villus = kind === "villus",
    inside = kind === "tunnel";
  const sites: Site[] = villus
    ? [
        {
          id: "epithelium",
          name: "Lining",
          note: "A sheet of cells covers this finger-like projection. Material crosses the lining to reach vessels within the villus.",
        },
        {
          id: "goblet",
          name: "Goblet cell",
          color: "#e9cd9b",
          note: "Pale pockets among the absorptive cells hold mucins. These help form the protective mucus on the surface.",
        },
        {
          id: "brush",
          name: "Brush border",
          note: "Tiny projections called microvilli increase the area of each cell that faces the contents.",
        },
        {
          id: "lymph",
          trace: "lymphFat",
          name: "Lacteal",
          color: "#8ed3b7",
          note: mixed
            ? "Lining cells assemble fat into packages called chylomicrons. These enter the pale central vessel and travel in lymph before reaching blood."
            : "This central lymph vessel carries packages of fat from lining cells. Add fat to a meal to see it fill.",
        },
      ]
    : [
        {
          id: "wall",
          name: "Muscle",
          note: "Circular muscles squeeze the passage. Neighboring segments mix the contents and waves move them forward.",
        },
        {
          id: "folds",
          name: "Folds",
          note: "Folds encircle the passage. They increase the area where material comes into contact with the lining.",
        },
        {
          id: "villi",
          name: "Villi",
          trace: water ? "waterUptake" : "absorption",
          note: "Each little projection increases the surface for absorption. Choose One villus to see the vessels inside.",
        },
      ];
  if (!empty)
    sites.push({
      id: "contents",
      trace: water ? "intestinalWater" : "gut",
      name: "Contents",
      color: water ? "#67ddea" : "#f4ae59",
      note: villus
        ? water
          ? "Blue marks water in the passage. The clear film at the brush is mucus. Follow uptake to see water leave this side and reach blood."
          : "Amber liquid carries digested food past the brush. Look for the thin film of mucus at the tips. Follow uptake to see what enters the lining."
        : water
          ? "Water arrives from the stomach. Watch the ripples reach the folds. Select Uptake to see examples of water crossing the lining."
          : "Digestive juices carry broken-down food along the folds. Brief streaks near the lining mark uptake. Select Uptake for enlarged symbols.",
    });
  sites.push(
    {
      id: "uptake",
      trace: water ? "waterUptake" : "absorption",
      name: "Uptake",
      color: water ? "#83eafd" : "#ffe073",
      note: water
        ? "Water crosses the intestinal wall and joins body water. You cannot trace a particular sip once it mixes."
        : mixed
          ? villus
            ? "Gold rings represent glucose and peach shapes represent amino acids entering blood. Pale fat packages enter the central lymph vessel."
            : "Enlarged symbols show where nutrients cross the lining. Gold rings mark glucose, peach shapes mark amino acids and cream shapes mark fat products."
          : "Gold marks sugar moving through the lining into the tiny blood vessels. This rate covers the entire intestine.",
    },
    {
      id: "blood",
      trace: water ? "waterUptake" : "absorption",
      name: "Blood",
      note: water
        ? "Absorbed water joins plasma and mixes with the rest of the body's fluid."
        : "Small vessels collect sugars and amino acids. Blood carries them through the portal vein to the liver.",
    },
  );
  const part = villusPart(target);
  const single = (inside || (kind === "passage" && target === part.key)) && wallIndex(part.key) !== undefined;
  const detail = single ? describeVillus(part, water, mixed) : undefined;
  const flow = single ? part.flow : undefined;
  const cell = single ? part.cell : undefined;
  const site = sites.find((s) => s.id === (single ? "villi" : target));
  return {
    kind,
    sites,
    targetGroup: single ? "villi" : undefined,
    tipFlow: flow,
    tipCell: cell,
    scope: "Whole intestine",
    parent: villus ? parent || "passage" : parent,
    title:
      detail?.title ?? site?.name ?? (villus ? "One villus" : inside ? "Inside the intestine" : "Intestine"),
    target: single ? target : (site?.id ?? ""),
    note: single
      ? (detail?.note ??
        (water
          ? "This villus absorbs water through its lining. Tiny blood vessels carry it away."
          : "Cells on this villus pass sugars and amino acids into blood. A lymph vessel takes up most long-chain fat."))
      : (site?.note ??
        (empty
          ? "No food or drink was added in this experiment. Choose Meal or Water to follow the contents."
          : villus
            ? "Slide the cut closed to see the lining. Open it to follow what enters the vessels. Select Brush border to look closer."
            : inside
              ? "Tap a projection on the wall to inspect it. Short streaks at the liquid surface mark uptake. Pick one or choose Uptake to see enlarged examples."
              : "Open the wall. Tap a projection above the moving liquid, or choose Villi. See what gets through its lining.")),
    back:
      villus && bloodMapCargo(parent)
        ? "Back to blood map"
        : villus && (parent === "absorption-route" || parent.startsWith("absorption-route~"))
          ? "Back to branches"
          : villus && parent.startsWith("brush")
            ? "Back to cell"
            : villus && (parent === "surface" || parent === "activity")
              ? "Back to intestine"
              : villus
                ? parent.startsWith("mixing~")
                  ? "Back to drop"
                  : parent.startsWith("bend")
                    ? "Back to bend"
                    : parent.startsWith("tunnel")
                      ? "Back inside"
                      : "Back to passage"
                : inside && parent.startsWith("passage~")
                  ? "Back to cutaway"
                  : parent.startsWith("bend")
                    ? "Back to bend"
                    : "Back to intestine",
    opening: villus ? "Open villus" : kind === "passage" ? "Open intestinal wall" : undefined,
    metrics:
      villus && site?.id === "contents"
        ? water
          ? ["intestinalWater", "drinkOutflow", "waterUptake"]
          : mixed
            ? ["gut", "gutProtein", "gutFat", "absorption"]
            : ["gut", "emptying", "absorption"]
        : (flow === "lymph" || (villus && site?.id === "lymph")) && id === "meal"
          ? ["lymphFat", "fatUptake", "fatStored"]
          : water
            ? ["drinkOutflow", "intestinalWater", "waterUptake"]
            : mixed
              ? (single && !cell) ||
                flow === "blood" ||
                villus ||
                site?.id === "uptake" ||
                site?.id === "blood"
                ? ["absorption", "proteinUptake", "fatUptake", "lymphFat"]
                : ["gut", "gutProtein", "gutFat", "fatUptake"]
              : ["emptying", "gut", "absorption"],
    reading: (f, metric) =>
      empty
        ? "There is no incoming meal in this run."
        : !f.time
          ? "The initial input is still in the stomach. Advance the timeline to see it arrive."
          : (flow === "lymph" || (villus && site?.id === "lymph")) && !mixed
            ? "No added fat. This route is quiet."
            : mixed && (metric === "gut" || metric === "absorption")
              ? display(f, "gut") +
                " g of carbohydrate remains in the intestine. " +
                rateLabel(f, "absorption") +
                " g/min is crossing into blood bound for the liver."
              : mixed && (metric === "gutProtein" || metric === "proteinUptake")
                ? display(f, "gutProtein") +
                  " g of protein remains in the intestine. Products equivalent to " +
                  rateLabel(f, "proteinUptake") +
                  " g/min are entering blood."
                : mixed && (site?.id === "uptake" || site?.id === "blood")
                  ? rateLabel(f, "absorption") +
                    " g/min of carbohydrate and " +
                    rateLabel(f, "proteinUptake") +
                    " g/min of protein products are entering blood."
                  : mixed
                    ? rateLabel(f, "fatUptake") +
                      " g of fat per minute is entering lymph. There are " +
                      display(f, "lymphFat") +
                      " g in this compartment now."
                    : (water ? display(f, "drinkOutflow") + " mL/min" : display(f, "emptying") + " g/min") +
                      " arrived from the stomach. " +
                      (water
                        ? rateLabel(f, "waterUptake") + " mL/min"
                        : rateLabel(f, "absorption") + " g/min") +
                      " crossed the intestinal wall.",
  };
}
export function receivingStudy(
  d: Study,
  id: Case,
  mixed: boolean,
  progress: number,
  target: string,
  late = false,
) {
  const g = gastricStudy(id, "", target, mixed),
    water = id === "drink";
  const { through, batch } = receiving(progress);
  const { phase, travel } = fillingInlet(through, late);
  const portion = water ? "sip" : "bite";
  d.arrival = progress;
  // Do not point a magnifier through the closed wall at the first
  // tiny fragments above the ring. Wait for the player’s “enters” cue.
  const bite = biteId(g.target);
  d.beforeInlet = bite > batch + 2 || (bite === batch + 2 && travel <= 0.083);
  d.sites = g.sites;
  const pit = cutPit(target);
  d.target = pit ? target : g.target;
  d.targetGroup = pit ? "juice" : g.targetGroup;
  d.title = pit
    ? "Juice · Pit " + pit
    : g.target
      ? g.title
      : water
        ? "From sip to drink"
        : "From bite to meal";
  const notes: Record<string, string> = {
    meal: water
      ? through >= 0.64 && through < 0.97
        ? "The stream pushes the surface down. Watch the ripple spread and the trapped air rise."
        : travel > 0.1 && through < 0.64
          ? "Water gathers into a stream below the inlet. Follow the rounded tip down to the pool."
          : "The rising waterline shows successive sips entering the same space."
      : "Each mouthful contains smaller pieces. Follow a group into the growing pool.",
    muscle: "The upper stomach relaxes to make room. Watch the wall expand while the inlet stays in place.",
    entry: phase.waiting
      ? `The ${portion} is waiting just above this ring. In this example the muscle relaxes late.`
      : phase.open < 0.03
        ? "The muscle at the foot of the esophagus holds the walls together between swallows."
        : phase.arrived
          ? "The mouthful has passed. Watch the folds draw together as the muscle tightens again."
          : phase.place < 228
            ? `The ring relaxes. A passage opens before the next ${portion} reaches the stomach.`
            : `The ${portion} slips between the folds of the relaxed ring into the stomach.`,
    juice:
      "Pale trails reveal clear gastric juice. Tap a trail to see the gland beneath its opening. Move the filling slider to trace the flow.",
    gate: "This illustration isolates filling. Start the experiment at minute zero to follow emptying through the outlet.",
    duodenum:
      "This is the start of the small intestine. Watch the first portions arrive here after minute zero.",
  };
  d.note = pit
    ? "Juice from glands flows through this pit and down the fold. Scrub filling to see it spread. Try Cutaway if a fold hides the opening."
    : g.target
      ? (notes[g.target] ?? g.note)
      : "Look along the inlet as each portion arrives. The folds spread as the stomach makes room. Scrub to the end to see the full " +
        (water ? "drink." : "meal.");
  d.opening = g.opening;
  d.scope = "Total in stomach · before minute zero";
  d.reading = () => "This replay shows filling alone. The body clock starts with the complete amount.";
}
