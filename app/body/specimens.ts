import type { BodyMeshes } from "./anatomy";
import type { StudyKind } from "./depth";
import type { InteriorScene } from "./tissue";

export type SpecimenFactory = (meshes?: BodyMeshes, side?: "left" | "right") => InteriorScene;

// Lazy-load each interior scene on first visit so initial page load only
// downloads and parses the whole-body viewer and active studies.
const loaders: Record<StudyKind, () => Promise<SpecimenFactory>> = {
  amylase: () => import("./amylase").then((m) => () => m.amylaseScene()),
  "pan-amylase": () => import("./amylase").then((m) => () => m.amylaseScene(true)),
  brush: () => import("./brush").then((m) => m.brushScene),
  "air-entry": () => import("./nasalBreath").then((m) => m.nasalBreath),
  bronchiole: () => import("./bronchiole").then((m) => m.bronchioleScene),
  alveoli: () => import("./alveoli").then((m) => m.alveolarScene),
  pituitary: () => import("./pituitary").then((m) => m.pituitaryScene),
  balance: () => import("./headTurnScene").then((m) => m.balanceScene),
  otolith: () => import("./otolith").then((m) => m.otolithScene),
  canals: () => import("./canals").then((m) => m.canalScene),
  ampulla: () => import("./vestibularCell").then((m) => m.vestibularScene),
  chromaffin: () => import("./chromaffin").then((m) => m.chromaffinCell),
  rhythm: () => import("./pacemaker").then((m) => m.pacemakerScene),
  aorta: () => import("./aorta").then((m) => m.aorticArch),
  "coronary-bed": () => import("./coronaryDelivery").then((m) => m.coronaryDelivery),
  "coronary-slice": () => import("./coronarySection").then((m) => m.coronarySection),
  "head-supply": () => import("./headSupply").then((m) => m.headSupply),
  "lung-loop": () => import("./pulmonaryCircuit").then((m) => m.lungCircuit),
  "vein-mouths": () => import("./leftAtrium").then((m) => () => m.fromAtrium()),
  "caval-mouths": () => import("./leftAtrium").then((m) => () => m.fromAtrium(true)),
  "lung-outlet": () => import("./pulmonaryOutlet").then((m) => m.pulmonaryOutlet),
  "caval-return": () => import("./cavalReturn").then((m) => m.cavalReturn),
  chambers: () => import("./chamberSection").then((m) => m.cardiacSection),
  adrenal: () => import("./adrenal").then((m) => (meshes, side) => m.adrenalScene(meshes, side === "right")),
  thyroid: () => import("./thyroid").then((m) => m.thyroidScene),
  collector: () => import("./collector").then((m) => m.collectorScene),
  drainage: () => import("./lymphReturn").then((m) => m.lymphReturnScene),
  node: () => import("./lymphNode").then((m) => m.lymphNodeScene),
  thymus: () => import("./thymus").then((m) => (meshes, side) => m.thymusScene(meshes, side === "left")),
  night: () => import("./circadian").then((m) => m.circadianScene),
  pineal: () => import("./pineal").then((m) => m.pinealScene),
  parathyroid: () => import("./parathyroid").then((m) => m.parathyroidScene),
  "thyroid-axis": () => import("./thyroidAxis").then((m) => m.thyroidAxis),
  follicle: () => import("./follicle").then((m) => m.follicleScene),
  thyrocyte: () => import("./thyrocyte").then((m) => m.thyrocyteScene),
  splenic: () => import("./spleen").then((m) => m.spleenScene),
  slit: () => import("./filtration").then((m) => m.filtrationScene),
  clearance: () => import("./macrophage").then((m) => m.macrophageScene),
  "iron-export": () => import("./ferroportin").then((m) => m.ferroportinScene),
  marrow: () => import("./sternum").then((m) => m.sternumScene),
  island: () => import("./erythroblasts").then((m) => m.islandScene),
  heme: () => import("./heme").then((m) => m.hemeScene),
  uptake: () => import("./uptake").then((m) => m.uptakeScene),
  hair: () => import("./organOfCorti").then((m) => m.organOfCorti),
  ear: () => import("./ear").then((m) => () => m.earScene(false)),
  cochlea: () => import("./ear").then((m) => () => m.earScene(true)),
  focus: () => import("./optics").then((m) => m.opticalScene),
  tears: () => import("./tears").then((m) => m.tearScene),
  eyes: () => import("./eyes").then((m) => m.eyeScene),
  optic: () => import("./optic").then((m) => m.opticScene),
  spinal: () => import("./spinal").then((m) => m.spinalScene),
  stride: () => import("./walkingAnatomy").then((m) => m.walkingScene),
  duplex: () => import("./venousValve").then((m) => m.duplexScene),
  "calf-section": () => import("./calfSection").then((m) => m.sinusSection),
  tap: () => import("./knee").then((m) => m.legScene),
  elbow: () => import("./elbow").then((m) => m.elbowScene),
  knee: () => import("./knee").then((m) => m.legScene),
  joint: () => import("./knee").then((m) => m.legScene),
  "colon-wall": () => import("./colonExchange").then((m) => m.colonExchangeScene),
  flora: () => import("./mucus").then((m) => m.floraScene),
  colon: () => import("./colon").then((m) => m.colonScene),
  "colon-path": () => import("./largeIntestine").then((m) => m.largeIntestine),
  bend: () => import("./bend").then((m) => m.bendScene),
  "juice-path": () => import("./pancreaticJourney").then((m) => m.juicePathScene),
  biliary: () => import("./biliary").then((m) => m.biliaryScene),
  mixing: () => import("./duodenum").then((m) => m.mixingScene),
  principal: () => import("./principal").then((m) => m.principalScene),
  pept1: () => import("./pept1").then((m) => m.pept1Scene),
  "trypsin-start": () => import("./trypsinActivation").then((m) => m.activationScene),
  proteolysis: () => import("./trypsin").then((m) => m.proteaseScene),
  pepsin: () => import("./pepsin").then((m) => m.pepsinScene),
  "lipase-cut": () => import("./lipase").then((m) => m.lipaseScene),
  "lymph-valve": () => import("./lymphValve").then((m) => m.lymphValveScene),
  lymph: () => import("./lymph").then((m) => (meshes) => m.lymphScene(meshes)),
  adipose: () => import("./adipose").then((m) => m.adiposeScene),
  capacity: () => import("./bloodCapacity").then((m) => m.capacityScene),
  hemoglobin: () => import("./hemoglobin").then((m) => m.hemoglobinScene),
  "air-sac": () => import("./gasExchange").then((m) => m.exchangeScene),
  fibres: () => import("./fibres").then((m) => m.fibreScene),
  mitochondrion: () => import("./mitochondrion").then((m) => m.mitochondrion),
  synthase: () => import("./atp").then((m) => m.atpScene),
  crista: () => import("./crista").then((m) => m.cristaScene),
  sarcomere: () => import("./sarcomere").then((m) => m.sarcomereScene),
  cutaway: () => import("./gastric").then((m) => m.stomachScene),
  swallow: () => import("./swallowScene").then((m) => m.swallowScene),
  reflux: () => import("./junction").then((m) => m.junctionScene),
  chew: () => import("./chewing").then((m) => m.chewingScene),
  flavor: () => import("./flavor").then((m) => m.flavorScene),
  "smell-cells": () => import("./olfaction").then((m) => m.smellCells),
  "smell-bulb": () => import("./olfactoryBulb").then((m) => m.olfactoryBulb),
  "smell-relay": () => import("./olfactoryRelay").then((m) => m.olfactoryRelay),
  "smell-contact": () => import("./smellContact").then((m) => m.smellContact),
  "taste-bud": () => import("./tasteBud").then((m) => m.tasteBud),
  "taste-path": () => import("./tasteRoute").then((m) => m.tasteRoute),
  antrum: () => import("./antrum").then((m) => m.gastricVista),
  "acid-gate": () => import("./gastricPump").then((m) => m.gastricPumpScene),
  "filter-wall": () => import("./filterWall").then((m) => m.filterScene),
  "brain-barrier": () => import("./brainBarrier").then((m) => m.brainBarrierScene),
  "gastric-fluid": () => import("./juiceLife").then((m) => m.juiceScene),
  barrier: () => import("./mucusBarrier").then((m) => m.barrierScene),
  parietal: () => import("./parietal").then((m) => m.parietalScene),
  gland: () => import("./gland").then((m) => m.glandScene),
  passage: () => import("./intestine").then((m) => () => m.intestineScene(false)),
  tunnel: () => import("./intestine").then((m) => () => m.intestineScene(true)),
  villus: () => import("./villus").then((m) => m.villusScene),
  islet: () => import("./islet").then((m) => m.isletScene),
  "beta-release": () => import("./betaRelease").then((m) => m.betaReleaseScene),
  ribosome: () => import("./ribosome").then((m) => m.ribosomeScene),
  "muscle-amino": () => import("./muscleAmino").then((m) => m.muscleAminoScene),
  "branch-tip": () => import("./branchTip").then((m) => m.branchTipScene),
  reserve: () => import("./storage").then((m) => () => m.storageScene(true)),
  acinus: () => import("./acinus").then((m) => m.acinusScene),
  "pancreas-cut": () => import("./pancreasSection").then((m) => m.pancreasSection),
  "liver-cut": () => import("./liverSection").then((m) => m.liverSection),
  "sinusoid-wall": () => import("./crossSinusoid").then((m) => m.sinusoidScene),
  "insulin-capture": () => import("./insulinCapture").then((m) => m.captureScene),
  sinusoids: () => import("./liverLobule").then((m) => m.liverLobule),
  lobule: () => import("./storage").then((m) => () => m.storageScene(false)),
  kidney: () => import("./renal").then((m) => () => m.kidneyScene(true)),
  axon: () => import("./axon").then((m) => m.axonScene),
  nerves: () => import("./nerveScene").then((m) => m.nerveScene),
  touch: () => import("./touch").then((m) => m.touchScene),
  fingertip: () => import("./fingertip").then((m) => m.fingertipScene),
  ureter: () => import("./ureter").then((m) => m.ureterScene),
  v2: () => import("./v2").then((m) => m.vasopressinScene),
  pore: () => import("./aquaporin").then((m) => m.aquaporinScene),
  collecting: () => import("./collecting").then((m) => m.collectingScene),
  distal: () => import("./distal").then((m) => m.distalScene),
  remodel: () => import("./remodel").then((m) => m.remodelScene),
  glomerulus: () => import("./glomerulus").then((m) => m.glomerulusScene),
  proximal: () => import("./proximalTubule").then((m) => m.proximalScene),
  nephron: () => import("./nephron").then((m) => m.nephronScene),
  voiding: () => import("./voiding").then((m) => m.voidingScene),
  ovarian: () => import("./ovarian").then((m) => m.ovarianScene),
  pelvis: () => import("./pelvis").then((m) => m.pelvisScene),
  reservoir: () => import("./bladder").then((m) => () => m.bladderScene()),
  sweat: () => import("./skin").then((m) => m.sweatScene),
  "sweat-duct": () => import("./sweatDuct").then((m) => m.sweatDuct),
  "sweat-coil": () => import("./sweatCoil").then((m) => m.sweatCoil),
  "heat-path": () => import("./thermalPath").then((m) => m.thermalPath),
};

const loaded = new Map<StudyKind, SpecimenFactory>();
const pending = new Map<StudyKind, Promise<SpecimenFactory>>();

export function specimenReady(kind: StudyKind) {
  return loaded.has(kind);
}

export function getSpecimen(kind: StudyKind) {
  return loaded.get(kind);
}

export function prepareSpecimen(kind: StudyKind): Promise<SpecimenFactory> {
  const cached = loaded.get(kind);
  if (cached) return Promise.resolve(cached);
  const inflight = pending.get(kind);
  if (inflight) return inflight;
  const request = loaders[kind]()
    .then((factory) => {
      loaded.set(kind, factory);
      pending.delete(kind);
      return factory;
    })
    .catch((err) => {
      pending.delete(kind);
      throw err;
    });
  pending.set(kind, request);
  return request;
}

// These studies use named meshes from the anatomical atlas. The other
// study factories build their own geometry in local coordinates, so a
// direct link to one of them can run before downloading the rest of the body.
const anatomical = new Set<StudyKind>([
  "colon-path",
  "voiding",
  "air-entry",
  "tears",
  "eyes",
  "balance",
  "optic",
  "rhythm",
  "aorta",
  "coronary-slice",
  "head-supply",
  "lung-loop",
  "caval-return",
  "chambers",
  "adrenal",
  "thyroid",
  "thyroid-axis",
  "thymus",
  "night",
  "heat-path",
  "nerves",
  "touch",
  "pineal",
  "parathyroid",
  "splenic",
  "marrow",
  "bend",
  "pancreas-cut",
  "liver-cut",
  "juice-path",
  "biliary",
  "pituitary",
  "stride",
  "tap",
  "elbow",
  "knee",
  "joint",
  "drainage",
  "lymph",
  "taste-path",
  "chew",
  "flavor",
  "swallow",
]);
export function needsAtlas(kind: StudyKind | undefined) {
  return !kind || anatomical.has(kind);
}
