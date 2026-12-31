import { glucoseExit } from "./glucoseExit";
import { nasalBreath } from "./nasalBreath";
import { tearScene } from "./tears";
import { pulmonaryOutlet } from "./pulmonaryOutlet";
import { fromAtrium } from "./leftAtrium";
import { lungCircuit } from "./pulmonaryCircuit";
import { headSupply } from "./headSupply";
import { heartBand } from "./heartBand";
import { cardiomyocyte } from "./cardiomyocyte";
import { coronaryDelivery } from "./coronaryDelivery";
import { coronarySection } from "./coronarySection";
import { aorticArch } from "./aorta";
import { wallWindow } from "./wallWindow";
import { iliacScene } from "./iliac";
import { circuitCell } from "./circuitCell";
import { oxygenCircuit } from "./oxygenCircuit";
import { cavalReturn } from "./cavalReturn";
import { cardiacSection } from "./chamberSection";
import { fingertipScene } from "./fingertip";
import { axonScene } from "./axon";
import { nerveScene } from "./nerveScene";
import { touchScene } from "./touch";
import { ureterScene } from "./ureter";
import { otolithScene } from "./otolith";
import { voidingScene } from "./voiding";
import { ovarianScene } from "./ovarian";
import { pelvisScene } from "./pelvis";
import { acinusScene } from "./acinus";
import { pancreasSection } from "./pancreasSection";
import { liverLobule } from "./liverLobule";
import { liverSection } from "./liverSection";
import { collectorScene } from "./collector";
import { lymphReturnScene } from "./lymphReturn";
import { lymphNodeScene } from "./lymphNode";
import { thymusScene } from "./thymus";
import { pinealScene } from "./pineal";
import { circadianScene } from "./circadian";
import { remodelScene } from "./remodel";
import { distalScene } from "./distal";
import { parathyroidScene } from "./parathyroid";
import { thyroidAxis } from "./thyroidAxis";
import { thyrocyteScene } from "./thyrocyte";
import { follicleScene } from "./follicle";
import { thyroidScene } from "./thyroid";
import { vestibularScene } from "./vestibularCell";
import { canalScene } from "./canals";
import { balanceScene } from "./headTurnScene";
import { pacemakerScene } from "./pacemaker";
import { chromaffinCell } from "./chromaffin";
import { brushScene } from "./brush";
import { amylaseScene } from "./amylase";
import { smellContact } from "./smellContact";
import { olfactoryRelay } from "./olfactoryRelay";
import { olfactoryBulb } from "./olfactoryBulb";
import { smellCells } from "./olfaction";
import { tasteRoute } from "./tasteRoute";
import { tasteBud } from "./tasteBud";
import { flavorScene } from "./flavor";
import { chewingScene } from "./chewing";
import { salivaryScene } from "./saliva";
import { hemeScene } from "./heme";
import { islandScene } from "./erythroblasts";
import { sternumScene } from "./sternum";
import { ferroportinScene } from "./ferroportin";
import { macrophageScene } from "./macrophage";
import { filtrationScene } from "./filtration";
import { adhReleaseScene } from "./adhRelease";
import { pituitaryScene } from "./pituitary";
import { adrenalScene } from "./adrenal";
import { spleenScene } from "./spleen";
import { alveolarScene } from "./alveoli";
import { pleuralSection, wetPleura } from "./pleura";
import { bronchioleScene } from "./bronchiole";
import { sinusoidScene } from "./crossSinusoid";
import { arrivalScene } from "./insulinArrival";
import { returnScene } from "./insulinReturn";
import { depotScene } from "./insulinDepot";
import { captureScene } from "./insulinCapture";
import { uptakeScene } from "./uptake";
import { organOfCorti } from "./organOfCorti";
import { cochlearDuct } from "./cochlearDuct";
import { earScene } from "./ear";
import { coneSignalScene } from "./coneResponse";
import { coneScene } from "./cones";
import { fundusScene } from "./fundus";
import { opticalScene } from "./optics";
import { eyeScene } from "./eyes";
import { opticScene } from "./optic";
import { spinalScene } from "./spinal";
import { duplexScene } from "./venousValve";
import { sinusSection } from "./calfSection";
import { walkingScene } from "./walkingAnatomy";
import { elbowScene } from "./elbow";
import { legScene, plateauScene } from "./knee";
import { colonExchangeScene } from "./colonExchange";
import { floraScene } from "./mucus";
import { largeIntestine } from "./largeIntestine";
import { colonScene } from "./colon";
import { bendScene } from "./bend";
import { principalScene } from "./principal";
import { pept1Scene } from "./pept1";
import { pepsinScene } from "./pepsin";
import { lipaseScene } from "./lipase";
import { lymphValveScene } from "./lymphValve";
import { activationScene } from "./trypsinActivation";
import { proteaseScene } from "./trypsin";
import { mixingScene } from "./duodenum";
import { juicePathScene, bilePathScene } from "./pancreaticJourney";
import { pouchScene } from "./bilePouch";
import { biliaryScene } from "./biliary";
import { lymphScene } from "./lymph";
import { adiposeScene } from "./adipose";
import type { BodyMeshes } from "./anatomy";
import { junctionScene } from "./junction";
import { swallowScene } from "./swallowScene";
import { intestineScene } from "./intestine";
import { muscleAminoScene } from "./muscleAmino";
import { exchangeScene } from "./exchanger";
import { ribosomeScene } from "./ribosome";
import { shiftScene } from "./redCellShift";
import { bsepScene } from "./bsep";
import { grooveScene } from "./bileGroove";
import { foamScene } from "./foamCell";
import { storeSugarScene } from "./storeSugar";
import { branchTipScene } from "./branchTip";
import { betaReleaseScene } from "./betaRelease";
import { isletScene } from "./islet";
import { insulinFibre } from "./glycogenParticle";
import { storageScene } from "./storage";
import { villusScene } from "./villus";
import { gastricPumpScene } from "./gastricPump";
import { brainBarrierScene } from "./brainBarrier";
import { juiceScene } from "./juiceLife";
import { barrierScene } from "./mucusBarrier";
import { chiefScene } from "./chief";
import { parietalScene } from "./parietal";
import { glandScene } from "./gland";
import { gastricVista } from "./antrum";
import { stomachScene } from "./gastric";
import type { InteriorScene } from "./tissue";
import { capacityScene } from "./bloodCapacity";
import { hemoglobinScene } from "./hemoglobin";
import { exchangeScene as airSac } from "./gasExchange";
import { mitochondrion } from "./mitochondrion";
import { sarcomereScene } from "./sarcomere";
import { cristaScene } from "./crista";
import { atpScene } from "./atp";
import { fibreScene } from "./fibres";
import type { StudyKind } from "./depth";
import { vasopressinScene } from "./v2";
import { aquaporinScene } from "./aquaporin";
import { collectingScene } from "./collecting";
import { glomerulusScene } from "./glomerulus";
import { proximalScene } from "./proximalTubule";
import { bodyWaterScene } from "./bodyWaterScene";
import { loopReturnScene } from "./loopReturn";
import { nephronScene } from "./nephron";
import { bladderScene } from "./bladder";
import { thermalPath } from "./thermalPath";
import { sweatDuct } from "./sweatDuct";
import { sweatCoil } from "./sweatCoil";
import { sweatScene } from "./skin";
import { filterScene } from "./filterWall";
import { kidneyScene } from "./renal";

// Share one scene constructor per mode. BodyView allocates them on first
// visit, passes the same timeline frame and disposes them with the canvas.
export const specimens: Record<
  StudyKind,
  (meshes?: BodyMeshes, side?: "left" | "right" | "upper" | "lower") => InteriorScene
> = {
  amylase: () => amylaseScene(),
  "pan-amylase": () => amylaseScene(true),
  brush: brushScene,
  glut2: glucoseExit,
  "air-entry": nasalBreath,
  bronchiole: bronchioleScene,
  pleura: pleuralSection,
  "pleural-film": wetPleura,
  alveoli: (_, side) => alveolarScene(side === "lower" ? "lower" : "upper"),
  pituitary: pituitaryScene,
  "adh-release": adhReleaseScene,
  balance: balanceScene,
  otolith: otolithScene,
  canals: canalScene,
  ampulla: vestibularScene,
  chromaffin: chromaffinCell,
  rhythm: pacemakerScene,
  aorta: aorticArch,
  myocyte: cardiomyocyte,
  "heart-band": heartBand,
  "coronary-bed": coronaryDelivery,
  "coronary-slice": coronarySection,
  "head-supply": headSupply,
  "lung-loop": lungCircuit,
  "vein-mouths": () => fromAtrium(),
  "caval-mouths": () => fromAtrium(true),
  "lung-outlet": pulmonaryOutlet,
  "vessel-wall": wallWindow,
  iliac: iliacScene,
  "oxygen-loop": oxygenCircuit,
  "blood-ride": circuitCell,
  "meal-lung": circuitCell,
  "caval-return": cavalReturn,
  chambers: cardiacSection,
  adrenal: (m, side) => adrenalScene(m, side === "right"),
  thyroid: thyroidScene,
  collector: collectorScene,
  drainage: lymphReturnScene,
  node: lymphNodeScene,
  thymus: (m, side) => thymusScene(m, side === "left"),
  night: circadianScene,
  pineal: pinealScene,
  parathyroid: parathyroidScene,
  "thyroid-axis": thyroidAxis,
  follicle: follicleScene,
  thyrocyte: thyrocyteScene,
  splenic: spleenScene,
  slit: filtrationScene,
  clearance: macrophageScene,
  "iron-export": ferroportinScene,
  marrow: sternumScene,
  island: islandScene,
  heme: hemeScene,
  uptake: uptakeScene,
  "insulin-effect": uptakeScene,
  "insulin-feedback": isletScene,
  "insulin-stores": insulinFibre,
  hair: organOfCorti,
  ear: () => earScene(false),
  cochlea: () => earScene(true),
  "cochlear-duct": cochlearDuct,
  focus: opticalScene,
  fundus: fundusScene,
  cones: coneScene,
  "cone-signal": coneSignalScene,
  tears: (meshes, side) => tearScene(meshes, side === "left" ? "left" : "right"),
  eyes: eyeScene,
  optic: opticScene,
  spinal: spinalScene,
  stride: walkingScene,
  duplex: duplexScene,
  "calf-section": sinusSection,
  tap: legScene,
  elbow: elbowScene,
  knee: legScene,
  joint: legScene,
  menisci: plateauScene,
  "colon-wall": colonExchangeScene,
  flora: floraScene,
  colon: colonScene,
  "colon-path": largeIntestine,
  bend: bendScene,
  "juice-path": juicePathScene,
  "bile-route": bilePathScene,
  "bile-pouch": pouchScene,
  biliary: biliaryScene,
  mixing: mixingScene,
  principal: principalScene,
  pept1: pept1Scene,
  "trypsin-start": activationScene,
  proteolysis: proteaseScene,
  pepsin: pepsinScene,
  "lipase-cut": lipaseScene,
  "lymph-valve": lymphValveScene,
  lymph: (m) => lymphScene(m),
  adipose: adiposeScene,
  capacity: capacityScene,
  hemoglobin: hemoglobinScene,
  "air-sac": airSac,
  fibres: fibreScene,
  mitochondrion,
  synthase: atpScene,
  crista: cristaScene,
  sarcomere: sarcomereScene,
  cutaway: stomachScene,
  swallow: swallowScene,
  reflux: junctionScene,
  chew: chewingScene,
  salivary: salivaryScene,
  flavor: flavorScene,
  "smell-cells": smellCells,
  "smell-bulb": olfactoryBulb,
  "smell-relay": olfactoryRelay,
  "smell-contact": smellContact,
  "taste-bud": tasteBud,
  "taste-path": tasteRoute,
  antrum: gastricVista,
  "acid-gate": gastricPumpScene,
  "filter-wall": filterScene,
  "brain-barrier": brainBarrierScene,
  "gastric-fluid": juiceScene,
  barrier: barrierScene,
  "chief-cell": chiefScene,
  parietal: parietalScene,
  gland: glandScene,
  passage: () => intestineScene(false),
  tunnel: () => intestineScene(true),
  villus: villusScene,
  islet: isletScene,
  "beta-release": betaReleaseScene,
  "amino-exchange": exchangeScene,
  ribosome: ribosomeScene,
  "muscle-amino": muscleAminoScene,
  canaliculus: grooveScene,
  "gas-cell": shiftScene,
  bsep: bsepScene,
  "foam-cell": foamScene,
  "store-glucose": storeSugarScene,
  "branch-tip": branchTipScene,
  reserve: () => storageScene(true),
  acinus: acinusScene,
  "pancreas-cut": pancreasSection,
  "liver-cut": liverSection,
  "sinusoid-wall": sinusoidScene,
  "insulin-return": returnScene,
  "insulin-depot": depotScene,
  "insulin-capture": captureScene,
  "insulin-arrival": arrivalScene,
  sinusoids: liverLobule,
  lobule: () => storageScene(false),
  kidney: () => kidneyScene(true),
  axon: axonScene,
  nerves: nerveScene,
  touch: touchScene,
  fingertip: fingertipScene,
  ureter: ureterScene,
  v2: vasopressinScene,
  pore: aquaporinScene,
  collecting: collectingScene,
  "water-crossing": collectingScene,
  distal: distalScene,
  remodel: remodelScene,
  glomerulus: glomerulusScene,
  proximal: proximalScene,
  "body-water": bodyWaterScene,
  "loop-return": loopReturnScene,
  nephron: nephronScene,
  voiding: voidingScene,
  ovarian: ovarianScene,
  pelvis: pelvisScene,
  reservoir: () => bladderScene(),
  sweat: sweatScene,
  "sweat-duct": sweatDuct,
  "sweat-coil": sweatCoil,
  "heat-path": thermalPath,
};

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
  "vessel-wall",
  "oxygen-loop",
  "insulin-return",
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
  "bile-route",
  "biliary",
  "pituitary",
  "stride",
  "tap",
  "elbow",
  "knee",
  "joint",
  "menisci",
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
