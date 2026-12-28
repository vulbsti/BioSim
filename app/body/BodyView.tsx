import { brushEntry, heldBrush } from "./brushStudy";
import { fromSmallDuct } from "./pancreaticJourneyStudy";
import { BowelRing, drawRing, inspectTurn, inTurn, ringWindow } from "./BowelRing";
import { dischargePeak } from "./gallbladderStudy";
import { LungGuide, lungGuide, branchCue, lobeWindow, followAirway, suppliedLobe } from "./LungGuide";
import { MuscleGuide, muscleGuide, muscleCue } from "./MuscleGuide";
import { enzymeSite, lipaseTarget } from "./lipids";
import { lymphValveStudy } from "./lymphValveStudy";
import { PassageTravel } from "./PassageTravel";
import { viewedAt } from "./activityAreas";
import { beneathFace, beneathView, outerFace, showFaceLayer } from "./expressionAtlas";
import { headBlink, moveLids } from "./bodyBlink";
import { faceActivity, fromFace } from "./faceActivity";
import { villusPart } from "./villusSite";
function inspectTip(key: string, part?: string) {
  const { key: base, flow, cell } = villusPart(key);
  return base + (part && (flow ?? cell) !== part ? "-" + part : "");
}
import {
  rideFromInletPhase,
  transitSeconds,
  setTransit,
  timeForWave,
  inletTime,
  inletPhase,
} from "./urinaryTransit";
import { traceOrganVessels } from "./organVessels";
import { openKidneys } from "./kidneySurface";
import { urinaryArrival } from "./urinaryArrival";
import { livingUreter } from "./ureterRide";
import { ureterSites } from "./ureterStudy";
import { renalWall, renalLinks } from "./renalConnections";
import {
  hepaticTree,
  underLiver,
  liverMode,
  liverModes,
  liverAddress,
  onTree,
  type LiverMode,
} from "./liverConnections";
import {
  opportunities,
  tipCrossings,
  gutUptake,
  firstContact,
  crossingSeconds,
  crossingParts,
  crossingPart,
  liningChoices,
  uptakeKinds,
  mealCrossing,
  inTransit,
  type Crossing,
  absorptionEye,
} from "./absorptionStudy";
import { BladderControls, InletReplay, showInletPhase, BladderBearings } from "./BladderControls";
import { bladderSeat } from "./bladderRoom";
import { releaseAt, traceSeconds } from "../simulation/duplex";
import { CapacityLabels, CapacityControl, alignSamples } from "./Capacity";
import { BloodOverview, bloodLenses } from "./BloodOverview";
import {
  SugarOverview,
  sugarLenses,
  mealSite,
  sugarPosition,
  musclePatch,
  muscleSite,
  sampleRadius,
} from "./SugarOverview";
import { ArteryOverview, coronaryWindows } from "./ArteryOverview";
import { branchPanels } from "./arteryComparison";
import { ArteryComparisonPanel } from "./ArteryComparisonPanel";
import { arteryInput } from "../simulation/prepared";
import type { PairPart, PairClock } from "./arteryComparison";
import { drawPairedMeal, pairedRing, type TissuePicker } from "./pairedMeal";
import { CompareParts, TissueComparison } from "./TissueComparison";
import { OutletKey } from "./VoidingTrace";
import { shownInCycle } from "./ovarianStudy";
import { cameraSite, touchZones, touchSignal } from "./touchSignal";
import { TouchControls, TouchLabels, alignTouch } from "./TouchControls";
import { FlavorDial } from "./FlavorDial";
import { upperBreath } from "./upperBreath";
import { prepareNose, noseReady } from "./nasalPassage";
import { AxonTools } from "./AxonTools";
import { viewAxon, nerveZoom } from "./axon";
import { NerveTools, NerveSelect } from "./NerveTools";
import { validZone, prepareNerves, frameNerves, nervesReady } from "./nerveGeometry";
import { cranialBase } from "./cranialBase";
import { brainInPlace } from "./headSupply";
import { prepareTouch, touchReady } from "./touchPath";
import { nephronSegments, ductRows, aqp2Sites, surfaceLabel, waterSite } from "./water";
import { cellX as ductCellX } from "./ductWall";
import { firing, signalState, waterNeurons } from "./vasopressin";
import { endingView } from "./adhGranule";
import { signalFrame } from "./adhStudy";
import { prepareKidneys, renalReady, renalIllustration } from "./kidneyAtlas";
import { prepareRidges, ridgesReady } from "../pulse/trabeculae";
import { prepareGlomerulus, glomerulusReady } from "./glomerulus";
import { podocytes, tuftPart } from "./glomerulusStudy";
import { preparePelvis, pelvicReady } from "./pelvis";
import { pancreaticBlock, samples as isletSamples } from "./pancreasSites";
import { brainBlock } from "./brainSurface";
import { brainSection, brainInteriorParts, deepBrainSite, brainDepth, fluidSite } from "./brainSection";
import { ventricularCast, fluidBeat, fluidOverview } from "./ventricles";
import { tissueBlock } from "./liverSurface";
import { namedBranch } from "./hepaticBranches";
import { BarrierProbe } from "./BarrierProbe";
import { tractAt } from "./lobularPaths";
import {
  LobuleSamples,
  trackLobuleSamples,
  tractNumber,
  TractLabels,
  trackTract,
  trackInsulin,
  trackLiverCell,
} from "./TractLabels";
import { CuffMeasure, trackCuff } from "./CuffMeasure";
import { PumpLabels, trackIons } from "./PumpLabels";
import { HeatProgress, heatRead, SignalSites, signalSites } from "./SweatSignal";
import { NightSites } from "./EveningTrace";
import { entryAt, outletAction } from "./inlet";
import { prepareCast, castReady, splitStops, bearings } from "./bronchialCast";
import { alternateBranch, branchTo, segmentEntry } from "./bronchialRoutes";
import { BronchialMap, BronchialRoutes, BranchStops } from "./BronchialMap";
import { atAirway, airLandmarks } from "./nasalStudy";
import { StomachLocator } from "./StomachLocator";
import { sampleReading, strandNumber, strandsPresent } from "./colonStudy";
import { ColonLocator, useWaterPlayback } from "./ColonPlayer";
import { passageEye, onPortion, withinBend, villusWindow, wallSeat } from "./insideBend";
import {
  followingAllowed,
  ductPhase,
  onWave,
  portionSeconds,
  elapsedPart,
  portionRing,
} from "./outletPortion";
import {
  PortionCycle,
  locatePortion,
  GastricCycle,
  startSplit,
  endSplit,
  advanceSplit,
  locateSqueeze,
  emptyingTarget,
  OutletWindows,
} from "./GastricCycle";
import { batches, biteId } from "./receiving";
import { biteState, biteWindow } from "./bolus";
import { bodyBend } from "./bend";
import { currentSpan, stomachSample, wetSample } from "./juiceStudy";
import { currentWindow, pairWindow } from "./juiceLife";
import { gastricState, outletWindow, squeezeSeconds } from "./gastric";
import { intestinalState, mixSpan } from "./intestine";
import { sampleLens, isolatedCoil } from "./foodProtein";
import { pitOnFold, cutShare, portionNumber, splitAt, samples as proteinSamples } from "./glandStudy";
import { glandWindow, pitWindow, releaseWindow } from "./glandJuice";
import { cutPit, cutSites, nextRelease, pitNumber, pitSites } from "./gastricPits";
import { parathyroids } from "./calciumStudy";
import { ThyroidSites } from "./ThyroidSites";
import { InspectionHistory, type Visits } from "./InspectionHistory";
import { BodyLocation } from "./BodyLocation";
import { releasingAt } from "./glycogenStudy";
import { liverCellNumber, liverCells } from "./liverSites";
import { cargoAt } from "./sinusoidCargo";
import { hepaticWindow } from "./liverPlates";
import { betaNames, betaNumber } from "./isletSites";
import { captureMoments } from "./insulinCaptureStudy";
import { betaSteps } from "./betaReleaseStudy";
import { RhythmControl, showRhythm } from "./RhythmControl";
import { pumpPhase, atEvent } from "./rhythm";
import {
  RouteToggle,
  RoutePlayer,
  signalBeat,
  signalPart,
  signalProgress,
  signalStops,
  type SignalReplay,
} from "./InsulinJourney";
import { filtrateSeconds, filtrateStage, loopFraction, loopPhase, insideLoop, loopView } from "./filtrate";
import { glandTravel, glandLabel, wettingAtTravel, wettingLabel, wettingSeconds } from "./poreFilm";
import { viewLink, type ViewMark } from "./viewLink";
import { ViewLinkButton } from "./ViewLinkButton";
import { StorageEnzyme, type SceneClock } from "./SceneReplay";
import {
  passageSeconds,
  passageLabel,
  carrierId,
  muscleSeat,
  rideProgress,
  phaseAtCell,
  localPassage,
  transitFraction,
  oxygenSplit,
  cargoLabel,
  samples as fibreSamples,
} from "./fibreExchange";
import { pullLabel, repeatSeconds } from "./contraction";
import { isHead, heads } from "../pulse/supports";
import { leafletGroup } from "../pulse/valveParts";
import { chamberSpread, inSight, heldRide, heartSeat, seatFor, viewsInHeart } from "./heartVisit";
import { rideClock, rideRoom, heartRideSeconds, traceSide } from "./ventricularPassage";
import { bandSteps, bandStop } from "./heartBandStudy";
import { bloodRoom, volumeStop } from "./ventricularBlood";
import { sectionAt, chamberIn, valveIn, insideHeart, localHeartReading, heartOrigin } from "./chamberSection";
import { CoronaryExample } from "./CoronaryExample";
import { CoronaryLabels, alignSupply } from "./CoronaryLabels";
import { connectSupply, forkView, supplySelected, type BranchMark } from "./coronarySurface";
import { coronaryMotion } from "./coronaryTiming";
import { ArchLabels, alignArch } from "./ArchLabels";
import { ChamberLabels, alignChambers, HeartCellLabel } from "./ChamberLabels";
import { inTrunk } from "./trunkView";
import { OutletLabels, trunkMarks } from "./OutletLabels";
import { atrialPeak } from "./atrialMuscle";
import { atVeins, type VeinSide } from "./atrialView";
import { VeinLabels, inletMarks } from "./VeinLabels";
import {
  companion as companionAirway,
  fromBronchus,
  supplyTo,
  seePair,
  breathDuringBeat,
  pairSample,
} from "./lungNeighbours";
import { pulmonaryBranch } from "./pulmonaryBranches";
import { PulmonaryLabels, arteryMarks, venousMarks } from "./PulmonaryLabels";
import { pulmonaryRest, lungFlowAt } from "./pulmonaryFlow";
import { HeadLabels, alignHead, BranchLabels } from "./HeadLabels";
import { archExits, toBrainArtery, fromBrainInlet } from "./headSupplyStudy";
import { alongside, enterAt } from "./insideArch";
import { rootLook, mouths as coronaryMouths } from "./coronaryPaths";
import { rootEye } from "./archPath";
import { chestArch } from "./chestArch";
import { outflowAt, recoilPhase } from "./arterialCycle";
import { ChamberControls, updateChamberControl, HeartViewpoint } from "./ChamberControls";
import { Heartbeat, HeartInPlace, readBeat, useCycle } from "./Heartbeat";
import { heartLinks } from "./heartLinks";
import { heartHit, heartNetwork, pumpLink, surfaceReading } from "./heartSurface";
import { heartReturn } from "./pump";
import { pumpKey, pumpSteps, routeBeat } from "./beat";
import { choice, pointAtBody, type PointChoice } from "./pointing";
import type { VesselGraph } from "../physical/vessel-flow";
import { Narrow, BreathStrip, BoreTravel, AirwaySection, type useSmallAirway } from "./Airway";
import { chamber, regionAt } from "../simulation/smallAirway";
import { viewForValve, arteryRoom } from "../pulse/section";
import { lungSection, lungPlane, lungView, lobeBeforeCut } from "./lungSection";
import { BreathRange, BreathControls, breathingView, updateBreath, LungsInPlace, LungVolume } from "./Breath";
import { RegionalSurface, areaOf, regionFrames, type Area } from "./RegionalSurface";
import { SurfacePicker } from "./SurfacePicker";
import {
  type activitySample,
  sectionFor,
  sectionLens,
  sectionHint,
  BranchChoices,
  lobuleFromSection,
  inAtlas,
} from "./BodySection";
import {
  activeExterior,
  exteriorId,
  branchFamily,
  exteriorMember,
  exteriorList,
  lobeView,
} from "./surfaceParts";
import { inWall, layerName, layerNumber, intercostals, ribTarget, ribView } from "./chestWall";
import { breathAt, respiratoryHits, respiratoryPose } from "./breathing";
import { muscleLayers, relaySites } from "./uptakeStudy";
import {
  deliverySeconds,
  deliveryStage,
  recruitment,
  glucoseSamples,
  finalSite,
  sampleAtSite,
  trackedGlucose,
  crossingStage,
  sampleStage,
  windowStep,
  crossingStops,
} from "./recruitment";
import { turnMode } from "../simulation/headTurn";
import { Gaze, NervePair } from "./Gaze";
import { BodySwallow } from "./SwallowPlayer";
import { bodyEsophagus, followSwallow, swallowWindows, wallPoint } from "./swallowScene";
import { swallowPart, swallowLocation } from "./swallow";
import { calfPhase } from "./calf";
import { sinusWindow } from "./calfSection";
import {
  mealWindows,
  widePhone,
  mealSamples,
  mealHeartWindow,
  insulinWindows,
  waterWindows,
  oxygenWindows,
  emptyingWindows,
  transferLayout,
} from "./mealWindows";
import {
  InsulinControls,
  SensitivityControls,
  type SensitivityChoice,
  ResponseWindows,
  WaterControls,
  HemoglobinChoice,
  TissueOxygen,
  HemoglobinTag,
  OxygenControls,
  type WatchResponse,
} from "./Insulin";
import { Pitch } from "./Sound";
import { inGap, onStripe } from "../simulation/coneLight";
import { enterCone, compareCone, signalCone } from "./coneSignalStudy";
import { TargetDistance } from "./FocusPanel";
import { walkRead, WalkControl, Signals } from "./StrideControls";
import { calfMoment, legSample, legWall, heartEnd, lungEnd, routeChamber, type LegTrace } from "./legTrace";
import {
  LegChoice,
  LegInspection,
  LegTissue,
  PumpWindow,
  showPumpWindow,
  LungWindow,
  showLungWindow,
  chestLens,
} from "./LegInspection";
import { exercisePose, stridePieces } from "./exercisePose";
import { MovementLink } from "./MovementLink";
import { pullSites, movingAttachment, musclePull, PullLabels, alignPull } from "./MusclePull";
import { HeldStride } from "./HeldStride";
import { strideProfile, wrap, walkingSignal } from "./walking";
import { inArm } from "./elbowStudy";
import { inRightLeg } from "./movement";
import { proteaseLabel, proteinMoment } from "./peptides";
import { mixingSeconds, mixingLabel, mixStep } from "./mixingStudy";
import { drawStoragePair, hitStoragePair } from "./pairedStorage";
import { drawDrops, hitDrop } from "./pairedDrops";
import { drawFilling, hitFilling, betweenPeaks } from "./pairedFilling";
import {
  releaseAddress,
  studyFor,
  variant,
  pumpStructure,
  chewAddress,
  bendCrossing,
  inspectCrossing,
  toggleTaste,
  toggleAroma,
  coronaryAddress,
  turnAddress,
  receptorAddress,
  sodiumAddress,
  enzymeAddress,
  exportAddress,
  cellAddress,
  motorAddress,
  sampleAddress,
  address,
  entry,
  targetAddress,
  type Study,
  type StudyKind,
} from "./depth";
import { ParotidChoice } from "./ParotidRecord";
import { bloodInput } from "../simulation/prepared";
import { links, showPump, muscleShare } from "./explanation";
import { SkinControls } from "./SkinControls";
import { beadAge, beadPresent, beadStage, evaporates, skinClock } from "./skinSurface";
import { atEmission, chosenSkin, pickSkin, skinName, studyBead } from "./skinSite";
import { transfers } from "./transfers";
import { absorptionField } from "./absorbed";
import { mealRoute, regionsOfBowel, sectionName, type Territory } from "./mealRoute";
import { deliveryPins } from "./mealBlood";
import { unpackStudy } from "./studyAddress";
import { FibreArrival, alignFibreSite } from "./FibreArrival";
import { throughValve } from "../pulse/valveTiming";
import { foodPassage, FoodJourney, FoodStop, useFoodJourney } from "./FoodJourney";
import { amount as mealAmount, mappedBed, mealFuel, used } from "./mealUse";
import {
  liveSections,
  LiveSections,
  type LiveSection,
  useStageLayout,
  CompareSections,
  LiveReading,
  conditionFor,
} from "./WatchTogether";
import { drinkIntake, mealLocation, type Portion, type Share } from "./balance";
import { WaterSplit, waterSteps, waterRate, capacityChoice, type WaterRate } from "./WaterSplit";
import { pocketId, pocketCell, wallSample, fleckId, filmFleck } from "./airwayStudy";
import { advanceGas, crossingAt, gasProgress, gasMoment, type Gas } from "./gasPassage";
import { span as capillarySpan, axis as capillaryHeight } from "./septum";
import {
  cellId,
  cellCount,
  cellTransit,
  spaces as airSpaces,
  spaceId,
  rideId,
  nextCellPhase,
  showCarrier,
  passagePhase,
  progressOfCell,
} from "./oxygenCarrier";
import { needsAtlas, specimens } from "./specimens";
import { releasePigment, type InteriorScene } from "./tissue";
import { legBlood, stationKey, checkpoints } from "./trails";
import { lungProgress } from "./circuitStudy";
import { circuitBeat } from "./circuitPath";
import { iliacAddress } from "./iliacStudy";
import { heldCircuit, holdCircuit, stopName, type CircuitStop } from "./circuitStops";
import { BileGuide } from "./BileGuide";
import { exchangeSeat } from "./carbonCellStudy";
import { CircuitBranches } from "./CircuitBranches";
import { branchKey, type CircuitAtlas } from "./circuitNetwork";
import { CircuitGlass, CircuitPanel, CarbonRates } from "./CircuitPanel";
import { circuitCell } from "./circuitCell";
import { bloodSample, bloodWindows } from "./bloodSample";
import { Samples } from "./Delivery";
import {
  useCallback,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  useMemo,
  useImperativeHandle,
  type ReactNode,
  type Ref,
  useSyncExternalStore,
} from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  Minus,
  Plus,
  Crosshair,
  Footprints,
  Play,
  Pause,
  Rotate3D,
  Maximize2,
  Eye,
  EyeOff,
  Minimize2,
} from "lucide-react";
import { hiddenOverLiver, muscleDeposit, exposedInExercise } from "./perfusion";
import { loadBody, paint, startBodyPrograms, type BodyMeshes } from "./anatomy";
import {
  closeUp,
  groupBranches,
  selectedPart,
  interior,
  type Lens,
  type Interior,
  region,
  type Piece,
  activityKey,
  detailsFor,
  picked,
  isLayer,
  studyLabels,
  type Detail,
} from "./explore";
import { glandTarget, glandView, isolatedGland } from "./glandSurface";
import { isLandmark, landmarks } from "./landmarks";
import { organs, regions, type Region } from "./organs";
import { additions } from "./recipe";
import { type Series, type Frame, type Case, type Metric, display, readings } from "./model";
import { FlowMap, projectFlow } from "./FlowMap";
import { flowLayer, regionsOfFlow, traceRegion, flowVolume, flowView, routeWindow } from "./flow";
import { usesHeartbeat } from "./beatTrace";
const highlights: Record<Case, Partial<Record<Region, Metric>>> = {
  run: { heart: "heartRate", muscle: "muscleFlow", lungs: "breaths" },
  meal: { stomach: "stomach", gut: "gut", liver: "mealLiver", pancreas: "insulin", muscle: "mealMuscle" },
  drink: { stomach: "water", gut: "intestinalWater", kidneys: "urine", bladder: "bladder" },
  heat: { heart: "heartRate", skin: "sweat", kidneys: "urine" },
};
export type InsideView = {
  visitCircuit: (stop: CircuitStop) => void;
  pauseRoute: () => void;
  openBlood: (ride: boolean) => void;
  keepExerciseView: () => void;
  fromPreview: () => string;
  viewpoint: () => string | undefined;
  prepare: (view: string, fromOutlet?: boolean, viewpoint?: string) => void;
};
type Props = {
  watchingHome: boolean;
  followFinding?: { key: import("./inputScenes").Condition; metric: Metric; inspect: () => void };
  maximized: boolean;
  maximize: (on: boolean) => void;
  windows: boolean;
  showWindows: (on: boolean) => void;
  changeCondition?: () => void;
  selectedSection?: LiveSection;
  inspectWindow: (s: LiveSection) => void;
  visitWindow: (
    s: LiveSection,
    sample?: { material: Crossing; position: number },
    junctionAt?: number,
  ) => void;
  enterInside: Ref<InsideView>;
  guidedPassage: boolean;
  locate: (region: Region) => void;
  otherRun: string;
  seekExperiment: (index: number) => void;
  openBloodSample: (view: string) => void;
  changeBlood: (known: boolean) => void;
  changeArtery: (key: "scan" | "ldl") => void;
  waterBalance: "kidneys" | "drink" | null;
  changeFilter: (lower: boolean) => void;
  related?: { count: number; label: string; open: () => void };
  share: { mark?: ViewMark; query: string; pause: () => void };
  bookmark: { current: (() => string) | null };
  resumeBeat?: number;
  atrialWallView: [boolean, (value: boolean) => void];
  returnOrbit?: number[];
  breathDot: { current: SVGCircleElement | null };
  constrict: (value: number) => void;
  airwayTip?: ReturnType<typeof useSmallAirway>["tip"];
  depth: Study | null;
  bodySection?: Study;
  selectionViews?: ReactNode;
  selectionInfo?: { title: string; note: string; scope?: string; protein?: number };
  activeSample?: NonNullable<ReturnType<typeof activitySample>> & {
    pick: (target: string) => void;
    enter: () => void;
  };
  onBodyLink?: { title: string; cue: string; open: () => void };
  watch?: WatchResponse;
  sound?: import("./Sound").Ear;
  lensControl?: import("./FocusPanel").Lens;
  light?: ReturnType<typeof import("./PupilPlayer").usePupils>;
  reflex?: ReturnType<typeof import("./ReflexPlayer").useReflex>;
  knee?: ReturnType<typeof import("./KneePlayer").useKnee>;
  colon?: ReturnType<typeof import("./ColonPlayer").useColon>;
  swallow?: ReturnType<typeof import("./SwallowPlayer").useSwallow>;
  startSwallow: (parent: string) => void;
  firstMouthful: () => void;
  seeDigestion: (region: "stomach" | "gut") => void;
  preview: Region | null;
  inspect: (id: Region, site?: string) => void;
  nutrient: Portion;
  routeActive: boolean;
  uptakeJump?: { returning: boolean; open: () => void };
  territory?: Territory;
  inspectRoute: (site?: Territory) => void;
  followBlood: () => void;
  skinPreview: (value: string) => void;
  musclePreview: (value: string) => void;
  pullSite: string;
  choosePull: (id: string) => void;
  onPart: (part: Detail | null) => void;
  onBranches: (branches: CircuitAtlas) => void;
  enter: () => void;
  siteAction?: { label: string; open: () => void };
  returnToBody?: () => void;
  follow: () => void;
  pulse: string;
  view: string;
  inspectCircuit: () => void;
  study: (mode: string, contactAt?: number) => void;
  experiment: number;
  visits: Visits;
  id: Case;
  frame: Frame;
  rest: Frame;
  series: Series;
  evaporation?: { limited: boolean; change: (limited: boolean) => void; pending: boolean };
  bladderAction: { disabled: boolean; title: string; trigger: () => void };
  reference: Frame;
  acid?: {
    addFood: () => void;
    time: (minute: number) => void;
    higher: boolean;
    change: (higher: boolean) => void;
    pending: boolean;
  };
  localMotion: { enabled: boolean; start: () => void };
  freeze: () => void;
  toggleMotion: () => void;
  clip?: SceneClock;
  digestion: {
    showStore: (n: number, release?: boolean) => void;
    mixed: boolean;
    half: boolean;
    action: (half: boolean) => void;
    pending: boolean;
  };
  sensitivity?: SensitivityChoice;
  signalReplay?: SignalReplay;
  returnSignal?: () => void;
  focus: Region | null;
  select: (id: Region | null) => void;
  moving: boolean;
  stage: number;
  shares: Share[];
  metric: Metric;
  trace: (m: Metric) => void;
};
const pins: [Region, number, number][] = [
  ["brain", 1, 7],
  ["lungs", -1, 17],
  ["heart", 1, 22],
  ["liver", -1, 29],
  ["stomach", 1, 32],
  ["kidneys", -1, 38],
  ["gut", 1, 42],
  ["bladder", -1, 49],
  ["muscle", 1, 61],
  ["pancreas", -1, 45],
  ["skin", 1, 63],
  ["vessels", -1, 0],
  ["face", -1, 7],
];
// Keep a fingertip of space around the two chest readings when the
// neighbouring names are visible, even on a short phone.
const runPins: Partial<Record<Region, number>> = {
  brain: 6,
  face: 6,
  lungs: 19,
  heart: 20,
  liver: 33,
  stomach: 34,
  kidneys: 43,
  gut: 45,
  bladder: 53,
  muscle: 61,
};
// A full-body view has less room between organs than a torso view.
const fuelPins: Partial<Record<Region, number>> = {
  brain: 14,
  heart: 15,
  liver: 39,
  gut: 41,
  kidneys: 64,
  muscle: 66,
};
const mealPins: Partial<Record<Region, number>> = {
  brain: 7,
  face: 7,
  lungs: 17,
  heart: 20,
  liver: 25,
  stomach: 36,
  pancreas: 42,
  gut: 54,
  kidneys: 74,
  muscle: 72,
  bladder: 87,
  vessels: 58,
};
const lymphPins: Partial<Record<Region, number>> = {
  ...mealPins,
  vessels: 16,
  lungs: 29,
  liver: 41,
  pancreas: 56,
  kidneys: 71,
  bladder: 87,
};
const placement: Partial<Record<Case, Partial<Record<Region, number>>>> = {
  meal: { liver: 17, stomach: 24, pancreas: 40, gut: 59, vessels: 65 },
  drink: { stomach: 16, vessels: 17, kidneys: 36, gut: 48, bladder: 68 },
  heat: { face: 7, heart: 22, kidneys: 37, skin: 53 },
};
const floorSample: Study = { ...studyFor("bladder", "reservoir", "drink")!, bladderSeat: "bladder-floor" };
const pulseAtVein = lymphValveStudy("", "").replay!;
function isReceiving(zone: string | undefined) {
  return zone === "filling" || zone === "inside-filling";
}
function wallPit(d?: Study | null) {
  if (d?.kind === "cutaway") return cutPit(d.target);
  return d?.kind === "antrum" ? pitNumber(d.target) : 0;
}

function extent(r: Region | null, lens: Lens) {
  if (r === "liver" && lens !== "Surface") return "portal";
  if (r === "kidneys" && lens !== "Surface") return "urinary";
  if (lens === "Inside") {
    if (r === "bladder") return "bladder";
    if (r === "stomach") return "esophagus";
    if (r === "lungs") return "chest";
  }
  return "surface";
}

function fieldProgress(input: HTMLInputElement | null, t: number, label: string) {
  if (!input) return;
  const n = String(Math.round(t * 100));
  if (input.value !== n) input.value = n;
  if (input.style.getPropertyValue("--at") !== n + "%") input.style.setProperty("--at", n + "%");
  if (input.getAttribute("aria-valuetext") !== label) {
    input.setAttribute("aria-valuetext", label);
    input.title = label;
  }
}

function showFiltrate(input: HTMLInputElement | null, phase: number, loop = false) {
  if (!input) return;
  const label = loop && Math.abs(phase - (0.78 * 13) / 29) < 0.005 ? "At the bend" : filtrateStage(phase);
  fieldProgress(input, loop ? loopFraction(phase) : phase, label);
  const caption = input.parentElement?.querySelector(".filterPlace");
  if (caption && caption.textContent !== label) caption.textContent = label;
}

const noSceneChange = () => () => {};
export function ChainShare({ long }: { long: number }) {
  return (
    <span className="chainShare">
      <span>
        Long chains <b>{long}%</b>
      </span>
      <span>
        Shorter <b>{100 - long}%</b>
      </span>
      <i aria-hidden="true">
        <i style={{ width: long + "%" }} />
      </i>
    </span>
  );
}

export function BodyView(props: Props) {
  const colonClock = props.depth?.fuelStep ? props.clip : undefined;
  const atColonocyte = useSyncExternalStore(
    colonClock?.watch ?? noSceneChange,
    () => (colonClock?.current ?? 0) > 0.812,
  );
  const mark = props.share.mark;
  const { maximized, maximize } = props;
  const sectionLayout = useStageLayout(!!props.watchingHome);
  const resumePhase = (kind: StudyKind, fallback: number) =>
    props.depth?.kind === kind ? (mark?.moment ?? fallback) : fallback;
  const returnToPart = useRef("");
  const savedClose = useRef(mark?.zone === "close");
  const [available, setAvailable] = useState<Set<Piece>>(new Set()),
    [parts, setParts] = useState<Detail[]>([]),
    [closeId, setClose] = useState(""),
    [quietRoom, hideTools] = useState(false),
    [filter, setFilter] = useState(""),
    [openings, setOpenings] = useState<
      Partial<
        Record<
          | StudyKind
          | "bend-tip"
          | "wall-villus"
          | "air-travel"
          | "branch-travel"
          | "gastric-travel"
          | "under-meal"
          | "arrival-view"
          | "colon-travel"
          | "one-crossing"
          | "esophageal-film"
          | "coronary-travel",
          number
        >
      >
    >(() =>
      props.depth && mark?.cut !== undefined
        ? {
            ...(props.depth.refill && mark.kneeCut !== undefined ? { joint: mark.kneeCut } : {}),
            ...(mark.branchAt !== undefined ? { "branch-travel": mark.branchAt } : {}),
            ...(mark.airwayAt !== undefined ? { bronchiole: mark.airwayAt } : {}),
            ...((props.depth.bronchus && props.depth.parent.startsWith("air-entry~")) ||
            mark.branchAt !== undefined
              ? { "air-travel": 100 }
              : {}),
            [props.depth.kind === "bend" &&
            props.depth.targetGroup === "villi" &&
            wallSeat(mark.zone) !== undefined
              ? "wall-villus"
              : props.depth.kind === "bend" && props.depth.atTip
                ? "bend-tip"
                : props.depth.esophagus?.wall
                  ? "esophageal-film"
                  : props.swallow?.inside || props.depth.facingInlet
                    ? "arrival-view"
                    : props.depth.kind === "coronary-slice" && props.depth.lumen
                      ? "coronary-travel"
                      : props.depth.waterStep
                        ? "one-crossing"
                        : props.depth.submerged
                          ? "under-meal"
                          : props.depth.kind === "colon-path" && props.depth.lumen
                            ? "colon-travel"
                            : props.depth.kind === "cutaway" && props.depth.lumen
                              ? "gastric-travel"
                              : props.depth.bronchus
                                ? "branch-travel"
                                : props.depth.airwayView === "inside"
                                  ? "air-travel"
                                  : props.swallow?.filling
                                    ? "cutaway"
                                    : props.depth.kind === "menisci"
                                      ? "joint"
                                      : props.depth.kind]: mark.cut,
          }
        : {},
    ),
    [fades, setFades] = useState<Partial<Record<Region, number>>>(() =>
      props.focus && mark?.fade !== undefined ? { [props.focus]: mark.fade } : {},
    );
  const [wide, showAll] = useState<Case | "duct" | "meal-route" | null>(
    mark?.zone === "meal-route"
      ? "meal-route"
      : mark?.wide
        ? props.id
        : mark?.zone === "duct-route" || (!mark && props.routeActive && props.nutrient === "Fat")
          ? "duct"
          : null,
  );
  const tractOpen =
    !props.focus &&
    !props.preview &&
    !props.depth &&
    !props.watch?.active &&
    !props.routeActive &&
    props.stage < 0 &&
    wide !== props.id &&
    (props.id === "meal" || props.id === "drink");
  const { bodySection } = props;
  const sectionKind = props.stage < 0 && !props.watch?.active ? sectionFor(props.preview) : undefined;
  const renalSection = bodySection?.kind === "kidney";
  const bladderSection = bodySection?.kind === "reservoir";
  const [bodyCut, setBodyCut] = useState(bodySection ? Math.max(1, mark?.cut ?? 100) : 100);
  const [tractCut, setTractCut] = useState(tractOpen ? (mark?.cut ?? 100) : 100);
  const openInPlace =
    !props.focus &&
    !props.depth &&
    !props.watch?.active &&
    props.stage < 0 &&
    props.preview === "stomach" &&
    (props.id === "meal" || props.id === "drink");
  const [mealCut, setMealCut] = useState(openInPlace || tractOpen ? (mark?.cut ?? 100) : 100);
  const bowelOpen =
    props.stage < 0 &&
    !props.depth &&
    (props.id === "meal" || props.id === "drink") &&
    ((props.preview === "gut" && !props.watch?.active) ||
      (props.focus === "gut" && (props.view === "activity" || props.view.endsWith("~activity"))));
  const [bowelCut, setBowelCut] = useState(bowelOpen || tractOpen ? (mark?.cut ?? 100) : 100);
  const reveal = tractOpen
    ? tractCut
    : bowelOpen
      ? bowelCut
      : openInPlace
        ? mealCut
        : props.focus
          ? (fades[props.focus] ?? 75)
          : 75;
  const openDigestiveWall = (amount: number) => {
    if (sectionKind) {
      setBodyCut(amount);
      if (amount > 0 && !bodySection) {
        const parent =
          sectionKind === "kidney" && !/^surface~(kidney|renalA|renalV|ureter)-(right|left)/.test(props.view)
            ? "surface~kidney-left"
            : props.view || "surface";
        props.study(address(sectionKind, parent));
      }
      if (!amount && bodySection) props.study(bodySection.parent);
      return;
    }
    if (bowelPanel && !bowelOpen && amount > 0) {
      const active = exteriorId(outside?.id ?? "", true);
      setBowelCut(amount);
      props.study(active);
      return;
    }
    // Selecting either organ inherits the overview cut. Subsequent edits
    // inside a single organ stay local when the visitor steps back.
    if (tractOpen) {
      // The shared slider acts on the two organs, even if the
      // collecting vessels were the most recent selection.
      if (selectedPlace && selectedPlace !== "digesting")
        props.trace(portion === "Carbs" ? "mealDigest" : portion === "Fat" ? "fatDigest" : "proteinDigest");
      if (props.id === "drink" && props.metric === "absorbed") props.trace("intestinalWater");
      setTractCut(amount);
    }
    if (tractOpen || bowelOpen) setBowelCut(amount);
    if (tractOpen || openInPlace) setMealCut(amount);
  };
  const setReveal = (n: number) => {
    if (props.focus) setFades((prev) => ({ ...prev, [props.focus!]: n }));
  };
  const portion = props.nutrient;
  const selectedPlace =
    props.id === "meal" && !props.preview && !props.focus && props.stage < 0 && !props.watch?.active
      ? mealLocation(props.metric)
      : undefined;
  const samplesHere = mealSamples(selectedPlace);
  const storageFor = (p: Portion) =>
    p === "Carbs" ? "mealStored" : p === "Protein" ? "proteinStored" : "fatStored";
  const atStores =
    selectedPlace === "glycogen" || selectedPlace === "proteinStore" || selectedPlace === "fatStore";
  const fuel = selectedPlace === "used" ? mealFuel(props.metric) : undefined;
  const routePin = mealRoute(props.id === "drink" ? "Water" : portion, props.territory);
  const markers: Partial<Record<Region, Metric>> = bloodInput(props.series.trial)
    ? { lungs: "content", heart: "carried", muscle: "delivery" }
    : props.series.trial === "filtration"
      ? { kidneys: "gfr", bladder: "bladder" }
      : portion === "Fat"
        ? { stomach: "stomachFat", gut: "gutFat" }
        : portion === "Protein"
          ? { stomach: "stomachProtein", gut: "gutProtein" }
          : highlights[props.id];
  const levels = useMemo(() => {
    const rows = [...props.series.frames, ...props.series.reference];
    const keys = new Set([...Object.values(markers), props.metric]);
    const max: Partial<Record<Metric, number>> = {};
    for (const key of keys) max[key] = Math.max(0.001, ...rows.map((f) => f[key]));
    return max;
  }, [props.series, props.id, props.metric, portion]);
  const marked = links[props.metric]?.[0];
  const organ = props.stage < 0 ? props.focus : null;
  const layer = isLayer(organ);
  const { depth, study, sensitivity } = props;
  const actualPlace = props.swallow
    ? swallowLocation(props.swallow.zone, props.swallow.phase)
    : !props.preview
      ? viewedAt(depth?.cellFuel ? "flora" : depth?.elbow?.turn !== undefined ? "palm" : depth?.kind)
      : undefined;
  const nutrients =
    depth?.kind === "villus" || depth?.kind === "tunnel" || depth?.kind === "bend"
      ? opportunities(props.frame)
      : [];
  // The bend and the enlarged villus each have their own replays.
  // The passage and its cutaway share one continuous clock.
  const mixAt = useRef(mark?.mixAt ?? depth?.washAt ?? 0);
  const mixBar = useRef<HTMLInputElement>(null);
  const tipPhase = useRef(firstContact);
  const followNutrient = (key: Crossing) => {
    if (!depth) return;
    if (depth.kind === "bend" && depth.targetGroup === "villi") {
      followContact(false);
      study(
        bendCrossing(depth, key, elapsedPart(gastricTime.current)),
        depth.atTip ? tipPhase.current : firstContact,
      );
    } else if (depth.kind === "tunnel" && depth.targetGroup === "villi" && !depth.transfer) {
      followContact(false);
      study(address("tunnel", props.view, villusPart(depth.target).key) + "~" + key, firstContact);
    } else if (depth.kind === "tunnel" || depth.kind === "bend")
      study(address("villus", props.view) + "~~" + key);
    else study(variant(depth, key, depth.kind === "villus" && depth.crossingPart ? depth.target : ""));
  };
  const tissueRoom =
    depth &&
    ["fibres", "sarcomere", "mitochondrion", "synthase", "crista", "hemoglobin", "air-sac"].includes(
      depth.kind,
    );
  const [bladderLook, lookAroundBladder] = useState(() => bladderSeat(mark?.zone));
  const [atInlets, seeInlets] = useState(mark?.zone === "inlet-view" || !!bladderLook);
  const inReservoir = atInlets && depth?.kind === "reservoir" && !depth.bladderView ? bladderLook : undefined;
  const [renalPair, frameKidneys] = useState(mark?.zone === "renal-pair");
  const [atCava, seeCava] = useState(mark?.zone === "caval-inlet");
  const returning = depth?.kind === "caval-return";
  const lungLoop = depth?.kind === "lung-loop";
  const outlet = depth?.kind === "lung-outlet";
  const [valveView, faceValve] = useState(mark?.zone === "pulmonary-root");
  const [trunkAt, travelTrunk] = useState(outlet ? (mark?.moment ?? 0.5) : 0.5);
  const systemic = depth?.kind === "caval-mouths";
  const inlets = systemic || depth?.kind === "vein-mouths";
  const [posterior, turnChest] = useState(
    mark?.zone === "lung-veins" || depth?.kind === "vein-mouths" || !!depth?.parent.startsWith("vein-mouths"),
  );
  const [pair, showPairOfVeins] = useState<VeinSide>(
    atVeins(mark?.zone) && !mark.zone.startsWith("ra-")
      ? mark.zone
      : depth?.target.startsWith("right")
        ? "la-right"
        : "la-left",
  );
  const [faceWall, seeAtrialWall] = props.atrialWallView;
  const [wallNear, approachWall] = useState(faceWall ? (mark?.moment ?? 0) : 0);
  const [inletAt, approachVein] = useState(inlets && !faceWall ? (mark?.moment ?? 0.5) : 0.5);
  const atrialWall = systemic && faceWall;
  const veinAt = atrialWall ? wallNear : inletAt;
  function faceAtrium(wall: boolean) {
    seeAtrialWall(wall);
    if (systemic && depth.target && depth.target !== "ra") study(address(depth.kind, depth.parent));
  }
  const enterRightAtrium = () => {
    if (depth?.parent.startsWith("caval-mouths")) {
      goInHeart("");
      study(depth.parent);
      return;
    }
    seeAtrialWall(false);
    approachVein(0.5);
    const site = returning && ["upper", "cava"].includes(depth.target) ? depth.target : "";
    study(address("caval-mouths", props.view, site));
  };
  const enterInlets = () => {
    const target = fromLung ? (depth!.targetGroup ?? depth!.target) : "";
    showPairOfVeins(target.startsWith("right") ? "la-right" : "la-left");
    approachVein(0.5);
    study(address("vein-mouths", props.view, target));
  };
  const fromLung = lungLoop && /^(left|right)(Upper|Lower)$/.test(depth.targetGroup ?? depth.target);
  const loopRoom = lungLoop && (depth.target === "rv" || depth.target === "la" || fromLung);
  const branchMap = depth?.kind === "head-supply";
  const arch = depth?.kind === "aorta";
  const supplying = arch && archExits.some((p) => p.id === depth.target);
  const [atOrigins, showOrigins] = useState(mark?.zone && rootLook(mark.zone) ? mark.zone : "");
  const atStem = !!atOrigins && atOrigins !== "coronary-root";
  const onCoronary = coronaryMouths.some((p) => p.id === depth?.target);
  const [atBulb, showBulb] = useState(mark?.zone === "aortic-root");
  const [archAt, travelArch] = useState<number | undefined>(
    mark?.zone === "in-aorta" ? (mark.moment ?? enterAt("")) : undefined,
  );
  const insideArch = arch && archAt !== undefined;
  function showSupply() {
    if (!arch || !depth) return;
    showBulb(false);
    travelArch(undefined);
    if (
      !atOrigins &&
      depth.target &&
      !onCoronary &&
      depth.target !== "aortic" &&
      depth.target !== "ascending"
    )
      study(address("aorta", depth.parent));
    showOrigins(atOrigins ? "" : "coronary-root");
  }
  function enterArch() {
    showOrigins("");
    showBulb(false);
    const site = depth?.target ?? "";
    if ((onCoronary || site === "lv" || valveIn(site) === "aortic") && depth)
      study(address("aorta", depth.parent));
    travelArch(atBulb ? 0 : enterAt(site));
  }
  function moveInArch(u: number) {
    if (depth?.target && depth.target !== "blood") study(address("aorta", depth.parent));
    travelArch(u);
  }
  const cardiac = usesHeartbeat(depth?.kind);
  const onBed = depth?.kind === "coronary-bed";
  const inMyocyte = depth?.kind === "myocyte";
  const inBand = depth?.kind === "heart-band";
  const myocyteSide = (inMyocyte || inBand) && depth.parent.includes("right-coronary") ? "rv" : "lv";
  function cellAt(full: boolean) {
    const c = beatCycle.current;
    if (c) setHeartTime(volumeStop(c, myocyteSide, full).phase);
  }
  const onSection = depth?.kind === "coronary-slice" || onBed;
  const [whereInHeart, goInHeart] = useState(mark?.zone ?? "");
  const beforeCord = useRef("");
  const beforeCell = useRef("");
  const heartVisit = depth?.kind === "chambers" ? heartSeat(whereInHeart) : undefined;
  const riding = heartVisit && rideRoom(heartVisit.zone);
  const canTrace = depth?.kind === "chambers" && !heartVisit && !depth.surfaceWall;
  const tracing = canTrace ? traceSide(depth.target) : undefined;
  const passageSide = riding ?? tracing;
  function traceCell() {
    if (!depth) return;
    const c = beatCycle.current;
    if (!c) return;
    if (tracing) {
      setHeartTime(beatPhase.current);
      study(variant(depth, "", tracing));
      return;
    }
    const side = chamberIn(depth.target)[0] === "r" ? "rv" : "lv";
    // The route starts at the atrium. Selecting a structure alone
    // never moves the beat or the camera.
    beatPhase.current = rideClock(c, side).phase(0);
    study(variant(depth, "", side + "-cell"));
    if (!props.moving && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) props.toggleMotion();
  }
  function rideTracedCell() {
    if (!tracing || !depth) return;
    setHeartTime(beatPhase.current);
    beforeCell.current = "section";
    goInHeart("cell-" + tracing);
    study(variant(depth, "", ""));
  }
  const sampleRoom = !riding && heartVisit && depth && bloodRoom(depth.target);
  const enterCell = sampleRoom && (sampleRoom[0] === "l" ? "lv" : "rv");
  const facing =
    heartVisit && !riding && depth
      ? isHead(depth.target)
        ? heads[depth.target].valve
        : (valveIn(depth.target) ?? heartVisit.to)
      : undefined;
  const fromCell = arch || outlet ? heldRide(depth.parent) : undefined;
  function followIntoArtery() {
    if (!riding || !depth || !heartVisit) return;
    const phase = beatPhase.current;
    setHeartTime(phase);
    const parent = variant(depth, heartVisit.zone + "-at-" + Math.round(phase * 1e6), depth.target);
    if (riding === "lv") {
      showBulb(false);
      showOrigins("");
      travelArch(0);
      study(address("aorta", parent));
    } else {
      faceValve(false);
      travelTrunk(0.5);
      study(address("lung-outlet", parent));
    }
  }
  const previousSide =
    (arch || outlet) && depth?.parent.startsWith("chambers")
      ? heartSeat(depth.parent.split("~")[3] ?? "")
      : undefined;
  function restoreChamber() {
    if (!previousSide || !depth) return;
    goInHeart(previousSide.zone);
    const back = depth.parent.split("~").slice(0, 3).join("~").replace(/~+$/, "");
    const prior = studyFor("heart", back, props.id);
    study(
      prior && leafletGroup(depth.target) === previousSide.to
        ? address("chambers", prior.parent, depth.target)
        : back,
    );
  }
  function backToOutlet() {
    if (!depth) return;
    goInHeart("");
    faceValve(true);
    const previous = studyFor("heart", depth.parent, props.id);
    study(
      previous && leafletGroup(depth.target) === "pulmonary"
        ? address("lung-outlet", previous.parent, depth.target)
        : depth.parent,
    );
  }
  function showCordEnds() {
    if (!heartVisit || !depth || !isHead(depth.target)) return;
    if (!heartVisit.fan) beforeCord.current = heartVisit.zone;
    goInHeart("cord-" + depth.target);
  }
  function turnInHeart(zone: string) {
    const next = heartSeat(zone);
    if (!next || !depth || !heartVisit || heartVisit.zone === zone) return;
    const ride = rideRoom(zone);
    if (ride) {
      const c = beatCycle.current;
      if (!c) return;
      if (!riding) beforeCell.current = heartVisit.zone;
      beatPhase.current = rideClock(c, ride).phase(0);
      goInHeart(zone);
      if (depth.target) study(variant(depth, depth.surfaceWall ? "wall" : "", ""));
      if (!props.moving && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        props.toggleMotion();
      return;
    }
    if (riding) setHeartTime(beatPhase.current);
    goInHeart(zone);
    const id = depth.target;
    if (riding && id === riding + "-cell") {
      study(variant(depth, depth.surfaceWall ? "wall" : "", next.from === riding ? riding + "-blood" : ""));
      return;
    }
    if (!id || id === next.from || bloodRoom(id) === next.from || (isHead(id) && inSight(next, id))) return;
    if (next.to ? valveIn(id) === next.to : id === "ridges" || id === "wall") return;
    study(variant(depth, depth.surfaceWall ? "wall" : "", next.to ?? ""));
  }
  function compareValve() {
    if (!depth || !heartVisit) return;
    if (enterCell) {
      turnInHeart("cell-" + enterCell);
      return;
    }
    if (riding) {
      const prior = heartSeat(beforeCell.current);
      if (prior && prior.from[0] === riding[0] && prior.from.endsWith("a")) {
        setHeartTime(beatPhase.current);
        goInHeart(prior.zone);
        study(variant(depth, depth.surfaceWall ? "wall" : "", prior.from + "-blood"));
        return;
      }
      turnInHeart(prior && prior.from === riding ? prior.zone : seatFor(riding).zone);
      return;
    }
    if (heartVisit.fan) {
      const prior = heartSeat(beforeCord.current);
      const next = prior && prior.from[0] === heartVisit.from[0] ? prior : seatFor(heartVisit.fan);
      goInHeart(next.zone);
      if (!inSight(next, depth.target)) study(variant(depth, depth.surfaceWall ? "wall" : "", ""));
      return;
    }
    if (!heartVisit.to) {
      const selected = valveIn(depth.target);
      const here = viewsInHeart.find(
        (s) => s.from === heartVisit.from && s.to && (!selected || selected === s.to),
      );
      goInHeart((here ?? seatFor(heartVisit.from)).zone);
      if (depth.target === "ridges" || depth.target === "wall")
        study(variant(depth, depth.surfaceWall ? "wall" : "", ""));
      return;
    }
    if (!facing) return;
    setHeartTime(beatPhase.current);
    if (facing === "mitral" || facing === "tricuspid") {
      const other = viewsInHeart.find((s) => s.to === facing && s.from !== heartVisit.from)!;
      goInHeart(other.zone);
      if (depth.target && valveIn(depth.target) !== facing && !isHead(depth.target))
        study(variant(depth, depth.surfaceWall ? "wall" : "", ""));
      return;
    }
    const parent = variant(depth, heartVisit.zone, depth.target);
    if (facing === "aortic") {
      showBulb(true);
      travelArch(undefined);
      showOrigins("");
      study(address("aorta", parent, leafletGroup(depth.target) === "aortic" ? depth.target : ""));
    } else {
      faceValve(true);
      travelTrunk(0.58);
      if (depth.parent.startsWith("lung-outlet")) backToOutlet();
      else
        study(address("lung-outlet", parent, leafletGroup(depth.target) === "pulmonary" ? depth.target : ""));
    }
  }
  const inAirway = depth?.airwayView === "inside";
  const alongBranch = depth?.bronchus;
  const alternate = alongBranch && depth?.target ? alternateBranch(alongBranch, depth.target) : "";
  const throughCoronary = onSection && !!depth.lumen;
  const inColon = depth?.kind === "colon-path" && !!depth.lumen;
  const submerged = !!depth?.submerged;
  const inStomach = depth?.kind === "cutaway" && !!depth.lumen;
  const receivingView = !!props.swallow?.inside || !!depth?.facingInlet;
  const atFolds = !!depth?.esophagus?.wall;
  const startingDepth = inMyocyte
    ? 88
    : depth?.kind === "vessel-wall"
      ? 82
      : depth?.kind === "bile-pouch"
        ? 76
        : (depth?.kind === "gastric-fluid" && depth.target !== "lining" && depth.target !== "blood") ||
            depth?.elbow ||
            depth?.kind === "joint" ||
            depth?.kind === "menisci" ||
            depth?.kind === "cones" ||
            depth?.kind === "bronchiole"
          ? 0
          : depth?.waterStep
            ? 11
            : submerged
              ? 72
              : atFolds
                ? 24
                : throughCoronary
                  ? 28
                  : inColon
                    ? 23
                    : receivingView
                      ? depth?.parent === "surface~esophagus~body"
                        ? 86
                        : props.swallow?.previous === "with-bite"
                          ? 78
                          : 58
                      : inStomach
                        ? 26
                        : alongBranch
                          ? 0
                          : inAirway
                            ? 3
                            : depth?.kind === "chambers"
                              ? 93
                              : depth?.kind === "hemoglobin" && depth.parent.startsWith("capacity~")
                                ? 0
                                : 100;
  const canFollowPortion = depth?.kind === "bend" && followingAllowed(entryAt(props.frame, 0));
  const [bendView, seeBend] = useState(
    mark?.zone === "papilla" ||
      mark?.zone === "pylorus" ||
      (mark?.zone !== undefined && onPortion(mark.zone) && canFollowPortion)
      ? mark.zone
      : props.view === "bend~cutaway~papilla" && !mark?.zone
        ? "papilla"
        : props.guidedPassage && canFollowPortion && !mark?.zone
          ? "in-bend"
          : "duodenum",
  );
  const bendTip = canFollowPortion && depth?.atTip && depth.targetGroup === "villi";
  const bendSeat = bendTip
    ? "bend-tip"
    : bendView === "face-ducts" && !props.digestion?.mixed
      ? "papilla"
      : onPortion(bendView) && !canFollowPortion
        ? "duodenum"
        : bendView === "bend-tip"
          ? "in-bend"
          : bendView;
  const besideLeaf = wallSeat(bendSeat) !== undefined;
  const inspectingBend =
    depth?.kind === "bend" && (depth.targetGroup === "villi" || depth.target === "villi");
  const wallVillus = depth?.kind === "bend" && besideLeaf && depth.targetGroup === "villi";
  const openingKey =
    depth?.kind === "menisci"
      ? "joint"
      : wallVillus
        ? "wall-villus"
        : depth?.waterStep
          ? "one-crossing"
          : bendTip
            ? "bend-tip"
            : atFolds
              ? "esophageal-film"
              : throughCoronary
                ? "coronary-travel"
                : submerged
                  ? "under-meal"
                  : inColon
                    ? "colon-travel"
                    : receivingView
                      ? "arrival-view"
                      : inStomach
                        ? "gastric-travel"
                        : alongBranch
                          ? "branch-travel"
                          : inAirway
                            ? "air-travel"
                            : props.swallow?.filling
                              ? "cutaway"
                              : depth?.kind;
  const opening = depth?.transfer
    ? 100
    : depth?.bladderView
      ? 0
      : openingKey
        ? (openings[openingKey] ?? (wallVillus ? 0 : startingDepth))
        : 100;
  const cut = (n: number) => {
    if (openingKey) setOpenings((prev) => ({ ...prev, [openingKey]: n }));
  };
  const waterPlayback = useWaterPlayback(
    depth?.waterStep ? props.colon : undefined,
    props.view,
    opening,
    cut,
  );
  const takeAirway = (id: string, start = 0) => {
    setOpenings((prev) => ({ ...prev, "branch-travel": start }));
    study(address("air-entry", alongBranch ? depth!.parent : props.view || "surface") + "~~to-" + id);
  };
  const travelAir = (n: number) => {
    cut(n);
    if (depth?.target) study(targetAddress(depth, depth.target));
  };
  const cellular =
    depth &&
    (["islet", "lobule", "reserve", "uptake"].includes(depth.kind) ||
      (depth.kind === "sinusoids" && depth.parent === "body" && props.id === "meal"));
  const view = depth?.parent ?? props.view,
    deeper =
      organ === "heart" && supplySelected(view) && view !== "surface~coronary"
        ? (["coronary-slice", "Open branch"] as const)
        : entry(organ);
  const breathing = props.stage === 0 || (organ === "lungs" && !depth && view.split("~")[0] === "activity");
  const carrying = props.stage === 3 || (organ === "vessels" && !depth && view.split("~")[0] === "delivery");
  const pumping = props.stage === 2 || (organ === "heart" && !depth && view.split("~")[0] === "activity");
  const conduction = depth?.kind === "rhythm";
  const [sensorView, seeSensor] = useState(
    mark?.zone === "bundle-tip" || mark?.zone === "nerve-ending" ? mark.zone : "sensor-cell",
  );
  const [parathyroid, lookGland] = useState(
    parathyroids.some(([id]) => id === mark?.zone) ? mark!.zone : "neck-back",
  );
  const [pumpView, viewPump] = useState(
    ["pump-inlet", "pump-outlet"].includes(mark?.zone ?? "") ? mark!.zone : "lymph-pump",
  );
  const [routeView, viewRoute] = useState(
    ["leg-map", "groin", "neck-duct"].includes(mark?.zone ?? "") ? mark!.zone : "return-map",
  );
  const [nodeView, viewNode] = useState(
    ["node-wall", "node-tissue", "node-exit"].includes(mark?.zone ?? "") ? mark!.zone : "node-section",
  );
  const [closeThymus, followCell] = useState(mark?.zone === "t-lobule");
  const [closePineal, seeBed] = useState(mark?.zone === "pineal-bed");
  const [nightAngle, seeNight] = useState(mark?.zone === "clock-head" ? "clock-head" : "clock-path");
  const [axisAngle, seeAxis] = useState(
    mark?.zone === "tsh-cell" || mark?.zone === "portal-bed" ? mark.zone : "head-neck",
  );
  const [releaseView, showRelease] = useState(
    ["uptake-pocket", "t4-carrier"].includes(mark?.zone ?? "") ? mark!.zone : "full-cell",
  );
  const [nearThyrocyte, seeThyrocyte] = useState(mark?.zone === "cell-edge");
  const [thyroidView, seeThyroid] = useState(
    ["thyroid-back", "thyroid-left", "thyroid-right", "thyroid-follicles"].includes(mark?.zone ?? "")
      ? mark!.zone
      : "thyroid-front",
  );
  const [canalZoom, setCanalZoom] = useState(
    mark?.zone === "cupula" || mark?.zone === "two-sacs" ? mark.zone : "labyrinth",
  );
  const atMacula = !!depth && ["utricle", "saccule", "vestibule"].includes(depth.target);
  const canalButton = canalZoom === "labyrinth" ? (atMacula ? "At the sacs" : "At the sensor") : "All canals";
  const [frontEyes, showFrontEyes] = useState(mark?.zone === "eye-motion");
  const [signalFocus, seeSignal] = useState(
    mark?.zone === "sa-node" || mark?.zone === "his-bundle" ? mark.zone : "conduction",
  );
  const signalBar = useRef<HTMLDivElement>(null);
  const heartWindow = props.preview === "heart" && !props.watch?.active;
  const pumpWindow = heartWindow && view.split("~")[0] === "activity";
  const heartSurface = organ === "heart" && !depth && !pumping;
  const sectionBar = useRef<HTMLDivElement>(null);
  const beatPhase = useRef(props.resumeBeat ?? 0.72);
  const signalArrived = useRef(false);
  const pumpBar = useRef<HTMLDivElement>(null);
  function setHeartTime(phase: number) {
    beatPhase.current = phase;
    live.current.moving = false;
    props.freeze();
  }
  function inspectValve(fill: boolean) {
    const c = beatCycle.current;
    if (!c || !cardiac || !depth) return;
    if (passageSide) {
      setHeartTime(rideClock(c, passageSide).phase(fill ? 0.14 : 0.8));
      return;
    }
    const part = sectionAt(c, heartVisit?.from ?? chamberIn(depth.target), fill);
    if (part) {
      setHeartTime(part.phase);
      if (!heartVisit && !arch) cut(part.opening);
    }
  }
  const turn = useRef(() => {});
  const lungWindow = props.preview === "lungs" && !props.watch?.active;
  const [chest, frameChest] = useState(
    mark?.zone === "chest" ||
      (depth?.kind === "pleura" && ribTarget(depth.parent) !== undefined) ||
      (depth?.kind === "pleural-film" && depth.parent.startsWith("pleura~chest-wall")),
  );
  useEffect(() => {
    if (
      props.focus !== "lungs" &&
      props.preview !== "lungs" &&
      props.focus !== "heart" &&
      props.preview !== "heart"
    )
      frameChest(false);
  }, [props.focus, props.preview]);
  const wallPart = lungWindow ? ribTarget(view) : undefined;
  const wallMuscle = layerNumber(wallPart) > 0;
  const ribs = useMemo(
    () =>
      wallPart === undefined
        ? []
        : wallMuscle
          ? parts
              .filter((p) => p.key === "muscle" && layerNumber(p.id))
              .map((p) => ({ ...p, name: layerName(p.id)! }))
          : parts.filter(inWall),
    [parts, wallPart === undefined, wallMuscle],
  );
  const airwayWindow = lungWindow && view.split("~")[0] === "activity";
  const localArea =
    openInPlace && props.swallow
      ? "passage"
      : !props.watch?.active && props.stage < 0 && props.preview
        ? areaOf(props.preview)
        : undefined;
  const [framed, setFrame] = useState<Area | undefined>(() =>
    localArea === "passage" && mark?.zone === "body-landing"
      ? "landing"
      : localArea && mark?.zone === "body-" + localArea
        ? localArea
        : undefined,
  );
  const survey =
    localArea === "passage" && framed === "landing"
      ? "landing"
      : localArea && framed === localArea
        ? localArea
        : undefined;
  const faceAction = organ === "face" ? faceActivity(view, props.id) : undefined;
  const surfaceRegion = lungWindow || heartWindow || localArea ? props.preview : organ;
  useEffect(() => {
    if (framed === "landing" && localArea === "passage") return;
    if (framed && !depth && (localArea ?? areaOf(props.focus)) !== framed) setFrame(undefined);
  }, [framed, localArea, props.focus, depth]);
  const airTarget = breathing || airwayWindow ? (view.split("~")[1] ?? "") : "";
  const active = organ ? activityKey(organ, props.id) : null;
  const keys = (Object.keys(interior) as Interior[]).filter(
    (k) =>
      interior[k][0] === organ &&
      (available.has(k) || organ === "skin" || (!available.size && organ === "stomach")),
  );
  const storeTrace = props.visits.here.wholeMetric;
  const mealResponse = props.id === "meal" && props.series.trial === "sensitivity" && portion === "Carbs";
  const storedInMuscle =
    props.id === "meal" &&
    !props.watch?.active &&
    (storeTrace === "mealStored" || storeTrace === "proteinStored");
  const inspectingMuscle =
    props.preview === "muscle" &&
    (props.id === "run" || storedInMuscle || mealResponse) &&
    !props.watch?.active;
  const options = useMemo(
    () =>
      layer || inspectingMuscle
        ? parts.filter((p) => region(p.key) === (inspectingMuscle ? "muscle" : organ))
        : surfaceRegion === "lungs" || breathing
          ? groupBranches(parts.filter((p) => p.key === "bronchi"))
          : [],
    [parts, layer, organ, surfaceRegion, breathing, inspectingMuscle],
  );
  const tracingBlood = organ === "vessels" && !depth && view.split("~")[0] === "activity";
  const bed = traceRegion(view);
  const nearRoute = tracingBlood && bed !== "all" && view.split("~")[3] === "near";
  const onActivity =
    (props.preview === "gut" && bowelOpen) ||
    (!!active && !depth && activeExterior(organ) && (view === "activity" || view.endsWith("~activity")));
  const brainPanel =
    organ === "brain" &&
    !depth &&
    !onActivity &&
    (!view || view === "surface" || view.startsWith("surface~"));
  const [brainAt, slideBrain] = useState(brainPanel ? (mark?.cut ?? brainDepth(view)) : 0);
  const brainWave = useRef<HTMLInputElement>(null);
  const directionLabel = useRef<HTMLOutputElement>(null);
  const [normalPulse, showNormalPulse] = useState(!!mark?.normalCSF);
  const [spaces, seeSpaces] = useState(mark?.zone === "ventricles" || !!mark?.csf);
  const cast = brainPanel && spaces && (!view || view === "surface" || fluidSite(view));
  const fluidPhase = useRef(brainPanel ? (mark?.moment ?? 0.26) : 0.26);
  const renalPanel =
    organ === "kidneys" &&
    !depth &&
    !onActivity &&
    (!view || view === "surface" || view.startsWith("surface~"));
  const [kidneyAt, slideKidney] = useState(
    renalPanel ? (mark?.cut ?? (view.startsWith("surface~ureter-") ? 74 : 0)) : 0,
  );
  const renalWave = useRef<HTMLInputElement>(null);
  const alone = (isLandmark(organ) || organ === "face") && isolatedGland(view);
  const beneath = organ === "face" && beneathFace(view);
  const tubeOnBody = props.id === "drink" && props.preview === "kidneys" && !!localArea;
  const surfaces = useMemo(() => {
    const list = exteriorList(parts, surfaceRegion, onActivity, props.id === "meal", renalPanel, tubeOnBody);
    if (surfaceRegion === "brain" && !brainPanel) return list.filter((p) => !deepBrainSite(p.id));
    if (beneath) return list.filter((p) => !outerFace(p.id)).map((p) => ({ ...p, id: beneathView(p.id) }));
    return alone ? list.map((p) => ({ ...p, id: glandView(p.id, true) })) : list;
  }, [parts, surfaceRegion, onActivity, props.id, alone, beneath, renalPanel, brainPanel, tubeOnBody]);
  const surfaceChoice = renalSection ? "surface~kidney-" + bodySection.kidneySide : view;
  const outside = useMemo(() => {
    const part = !depth ? surfaces.find((entry) => entry.id === surfaceChoice) : undefined;
    return part?.key === "heart" ? heartNetwork(part, surfaces) : part;
  }, [surfaces, surfaceChoice, depth]);
  const tree = useMemo(
    () => (surfaceRegion === "lungs" ? branchFamily(options, airTarget || view) : undefined),
    [options, surfaceRegion, airTarget, view],
  );
  const movingPart = movingAttachment(view, props.pullSite);
  const elbowEntry = organ === "muscle" || organ === "bones" ? inArm(movingPart) : undefined;
  const selection =
    outside ??
    tree ??
    selectedPart(options, breathing || airwayWindow ? airTarget : tracingBlood ? view.split("~")[2] : view);
  function dissectBrain(n: number) {
    slideBrain(n);
    if (!n && selection && deepBrainSite(selection.id)) study("");
  }
  function dissectKidneys(n: number) {
    slideKidney(n);
    if (!n && selection?.key === "ureters")
      study("surface~kidney-" + (selection.id.endsWith("left") ? "left" : "right"));
  }
  const lobe = lobeView(selection);
  const branchId =
    surfaceRegion === "lungs"
      ? (outside?.site?.action?.[1] ?? (selection?.key === "bronchi" ? selection.id : ""))
      : "";
  const isolated: Interior | null =
    airTarget === "diaphragm"
      ? "diaphragm"
      : selection?.key === "bronchi" || airwayWindow
        ? "bronchi"
        : (keys.find((k) => k === view) ?? null);
  const returningRide =
    depth?.kind === "reservoir" && depth.parent.startsWith("surface~ureter-") ? depth.parent : "";
  const [rideTube, followTube] = useState(mark?.zone === "urine-ride" ? props.view : returningRide);
  const ridePhase = useRef(mark?.zone === "urine-ride" ? (mark.moment ?? 0.18) : returningRide ? 1 : 0.18);
  const rideBar = useRef<HTMLInputElement>(null);
  const [tubeSite, chooseTube] = useState(mark?.tubeSite ?? "");
  const [tubeCut, setTubeCut] = useState(mark?.zone === "urine-ride" ? (mark.cut ?? 0) : 0);
  const bodyWave = useRef<HTMLInputElement>(null);
  const bodyTube =
    tubeOnBody && selection?.key === "ureters" && props.frame.urine > 0
      ? selection.id.includes("-right")
        ? "right"
        : "left"
      : undefined;
  function seekUrine(at: number) {
    if (!bodyTube) return;
    live.current.moving = false;
    props.freeze();
    const phase = inletPhase(timeForWave(at, bodyTube));
    bladderPhase.current = phase;
    inflowSeek.current = phase;
  }
  const inBladder = bladderSection || depth?.kind === "reservoir";
  const bladderPhase = useRef(inBladder ? (mark?.moment ?? inletPhase(0)) : (mark?.jetAt ?? inletPhase(0)));
  const pairJet = useRef<HTMLInputElement>(null);
  const inletBar = useRef<HTMLInputElement>(null);
  const inflowSeek = useRef<number | null>(null);
  const onTube = selection?.key === "ureters" && onActivity && selection.id === rideTube;
  function openTube(cut: number) {
    if (!cut && tubeSite !== "muscle") chooseTube("");
    setTubeCut(cut);
  }
  function inspectTube(id: string) {
    if (id && id !== "muscle" && tubeCut < 20) setTubeCut(100);
    chooseTube(id);
  }
  const tubeDetail = useMemo(() => {
    const site = onTube && selection && ureterSites.find((s) => s.id === tubeSite);
    if (!site || !selection) return;
    const detail: Detail = {
      ...selection,
      name: site.name,
      site: {
        name: site.name,
        text: site.note,
        scope: "Both kidneys",
        action: ["Enlarge", address("ureter", selection.id, site.id)],
      },
    };
    return detail;
  }, [selection, tubeSite, onTube]);
  function seeArrival() {
    if (!onTube) return;
    live.current.moving = false;
    props.freeze();
    const side = selection.id.includes("-right") ? "right" : "left";
    inflowSeek.current = side === "right" ? 0.25 : 0.75;
    setOpenings((s) => ({ ...s, reservoir: 100 }));
    lookAroundBladder(undefined);
    seeInlets(true);
    study(address("reservoir", selection.id, side + "-inlet"));
  }
  useEffect(() => {
    if (!depth && rideTube && props.view !== rideTube) {
      followTube("");
      chooseTube("");
    }
  }, [props.view, depth, rideTube]);
  // A muscle keeps its part ID across Enter and Back. Close-up belongs
  // to the isolated layer and must never override the body camera.
  // Activity adds a suffix to a surface ID. The selected piece of
  // intestine, including its optional close-up, has not moved.
  const sameLoop =
    props.focus === "gut" &&
    selection?.key === "gut" &&
    closeId.replace(/~activity$/, "") === selection.id.replace(/~activity$/, "");
  const close =
    !inspectingMuscle && !!selection && (savedClose.current || closeId === selection.id || sameLoop);
  const partPicker = layer || isolated === "bronchi";
  const actionCue = !props.pullSite && !close ? muscleCue(selection) : undefined;
  const familyCue =
    lungWindow && !depth && !close && branchId.startsWith("tree-") ? branchCue(branchId) : undefined;
  const regionCue = !depth && !close && (airwayWindow || breathing) ? branchCue(branchId) : undefined;
  const spaceOverview = useMemo(
    () => (cast && !selection ? fluidOverview(surfaces, view) : null),
    [cast, selection, surfaces, view],
  );
  const displayedPart =
    tubeDetail ??
    spaceOverview ??
    (wallPart === undefined ? selection : (ribs.find((s) => s.id === wallPart) ?? null));
  useEffect(() => props.onPart(displayedPart), [props.onPart, displayedPart]);
  const inside =
    !breathing && !outside && !!(selection || isolated || (view === "inside" && (layer || keys.length > 0)));
  const muscleParts = organ === "muscle" && !depth && inside;
  const emptying =
    organ === "stomach" &&
    !depth &&
    view.split("~")[0] === "activity" &&
    (props.id === "meal" || props.id === "drink");
  const skinDetail = organ === "skin" && !depth ? chosenSkin(view) : undefined;
  const tracedSkin = props.preview === "skin" && !depth ? chosenSkin(view) : skinDetail;
  const inBodyDrop = props.preview === "skin" ? tracedSkin?.source : undefined;
  const onSkin = !!skinDetail?.anchor || tracedSkin?.source !== undefined;
  const skinAt = useRef(onSkin ? (mark?.moment ?? 0) : 0);
  const dropStage = useRef<HTMLSpanElement>(null);
  // A keyboard alternative to catching a plume in the air. This sample
  // on the outer right hand switches fate between the two heat settings.
  const handSite = 35;
  const handDrop = useRef("");
  const beadBar = useRef<HTMLInputElement>(null);
  const beadMarker = useRef<HTMLSpanElement>(null);
  const lens: Lens =
    depth?.bladderView === "activity" ||
    emptying ||
    carrying ||
    pumping ||
    breathing ||
    (tracingBlood && !selection) ||
    !organ ||
    onActivity ||
    ((view === "activity" || skinDetail?.activity) && active)
      ? "Activity"
      : inside
        ? "Inside"
        : "Surface";
  // Surface and Cutaway use opposite sides of the same moving sheet.
  // Activity and Connections retain the registered, in-body atlas.
  const kidneyLinks = organ === "kidneys" && !depth && !close && selection ? renalLinks(selection.id) : [];
  const showSurface = !!organ && !depth && (lens === "Surface" || onActivity) && surfaces.length > 0;
  // Enter the working view at the first drag. Both lenses have the same
  // registered coils and retain the chosen bowel section and camera.
  const bowelPanel =
    props.focus === "gut" &&
    props.stage < 0 &&
    !depth &&
    (lens === "Surface" || bowelOpen) &&
    (props.id === "meal" || props.id === "drink");
  const smallBowel = bowelPanel && !selection?.id.includes("~large");
  const wallAmount = sectionKind ? (bodySection ? bodyCut : 0) : bowelPanel && !bowelOpen ? 0 : reveal;
  const bowelWave = useRef<HTMLInputElement>(null);
  const ringCard = useRef<HTMLDivElement>(null);
  const [ringId, pinRing] = useState<number | undefined>(mark?.ring);
  const coil = smallBowel && bowelOpen ? selection?.id.split("~")[1] : "";
  const ringSection = coil === "jejunum" || coil === "ileum" ? coil : "";
  const ring = inTurn(ringSection, ringId);
  const exampleRing = ringSection === "jejunum" ? 200 : ringSection === "ileum" ? 1250 : undefined;
  useEffect(() => {
    if (
      !props.depth &&
      ringId &&
      (!props.focus || props.focus !== "gut" || !inTurn(props.view.split("~")[1], ringId))
    )
      pinRing(undefined);
  }, [props.depth, props.focus, props.view, ringId]);
  const stomachSurface = organ === "stomach" && !depth && lens === "Surface";
  // Keep the input mounted across the very first opening as well as
  // subsequent picks. A range drag may go out to the wall and back.
  const lungWall = !!(organ === "lungs" && breathing && view.split("~")[2] === "wall");
  const lungPanel = lungWall || (organ === "lungs" && !depth && !close && lens === "Surface");
  const [lungAt, slideLung] = useState(lungWall ? Math.max(1, mark?.cut ?? 100) : 100);
  function dissectLungs(amount: number) {
    if (amount === 0) {
      if (lungWall) study(lobeBeforeCut(view));
      return;
    }
    slideLung(amount);
    if (!lungWall) study(lungView(view));
  }
  const openOnSurface = !!depth?.surfaceWall && !heartVisit;
  const wallKind =
    openOnSurface || (!depth && !close && lens === "Surface")
      ? organ === "heart"
        ? "chambers"
        : organ === "liver" || organ === "pancreas"
          ? sectionFor(organ)
          : undefined
      : undefined;
  type HeartAngle = { position: T.Vector3; target: T.Vector3 };
  const [heartAngle, setHeartAngle] = useState<HeartAngle>();
  const faceSection = useRef((_back?: HeartAngle) => {});
  useEffect(() => setHeartAngle(undefined), [organ, props.experiment]);
  const framePulmonary = useRef(() => {});
  function moveWall(n: number) {
    if (!wallKind) return;
    if (!n) {
      if (depth?.surfaceWall) study(depth.parent);
      return;
    }
    setOpenings((prev) => ({ ...prev, [wallKind]: n }));
    if (!depth) {
      if (wallKind === "chambers") goInHeart("");
      study(address(wallKind, props.view || "surface") + "~~wall");
    }
  }
  const gastricPanel =
    !!depth?.gastricPit ||
    emptying ||
    stomachSurface ||
    depth?.kind === "cutaway" ||
    depth?.kind === "antrum" ||
    depth?.kind === "bend";
  const gastricBar = useRef<HTMLDivElement>(null);
  const underFlake = submerged && followingAllowed(entryAt(props.frame, 0));
  const gastricTime = useRef(
    depth?.portionPhase !== undefined
      ? depth.portionPhase * portionSeconds
      : (gastricPanel || tractOpen || openInPlace || bowelOpen || bowelPanel) && mark?.moment !== undefined
        ? mark.moment * (onPortion(mark.zone) && canFollowPortion ? portionSeconds : squeezeSeconds)
        : (mark?.waveAt ?? 0) * squeezeSeconds,
  );
  const slowSplit = useRef(false);
  // A new visit can start a ride. Re-entry restores the exact spot
  // without sending the visitor down the passage again.
  const gastricLaunch = useRef(false);
  const offerDescent =
    maximized && depth?.kind === "cutaway" && !inStomach && !depth.target && depth.arrival === undefined;
  const firstDescent = offerDescent && openings["gastric-travel"] === undefined;
  function visitInlet(ride = false) {
    gastricLaunch.current = ride;
    if (ride) setOpenings((prev) => ({ ...prev, "gastric-travel": 0 }));
    study(
      depth
        ? variant({ ...depth, parent: props.view }, "inside", depth.target)
        : "cutaway~cutaway!surface~~inside",
    );
  }
  const canSplit =
    (submerged || (depth?.kind === "cutaway" && !depth.target && depth.arrival === undefined)) &&
    props.id === "meal" &&
    followingAllowed(entryAt(props.frame, 0)) &&
    gastricState(props.frame).fill >= 0.52;
  useEffect(() => {
    if (!depth?.followCrust || !canSplit) slowSplit.current = false;
  }, [depth?.followCrust, canSplit]);
  function watchSplit() {
    if (!depth || !canSplit) return;
    const base = depth.submerged ? depth : { ...depth, kind: "antrum" as const, parent: props.view };
    slowSplit.current = true;
    gastricTime.current = startSplit;
    setOpenings((o) => ({ ...o, "under-meal": 72 }));
    study(variant(base, "crust", ""));
    props.localMotion.start();
  }
  const pairWave = useRef<HTMLInputElement>(null),
    pairAcross = useRef<HTMLInputElement>(null);
  const across = useRef(mark?.across ?? 0.34);
  const atJunction = useRef(mark?.junctionAt ?? pulseAtVein.start),
    junctionBar = useRef<HTMLInputElement>(null);
  const enterWall = (target: string, n = 0) => {
    setOpenings((prev) => ({ ...prev, cutaway: n }));
    study(address("cutaway", props.view, target));
  };
  const menu = useMemo(() => {
    if (!inside) return null;
    const query = filter.trim().toLowerCase();
    const matches = options.filter(
      (p) => p === selection || (p.name + " " + p.id).toLowerCase().includes(query),
    );
    return (
      <>
        <option value="">
          {query ? matches.length + " matches" : "Choose a part (" + options.length + ")"}
        </option>
        {tree && <option value={tree.id}>{tree.name}</option>}
        {matches.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.name} · {entry.id}
          </option>
        ))}
      </>
    );
  }, [options, inside, filter, selection, tree]);
  const zoomAt = props.swallow?.zone ?? "route";
  const biteReturn = useRef("follow");
  const lookAt = (zone: string) => {
    if (zone === "with-bite" && zoomAt !== "with-bite") biteReturn.current = zoomAt;
    if (
      depth?.kind === "swallow" &&
      depth.target &&
      (zoomAt === "filling" || !swallowPart(zone, depth.target))
    )
      study(address("swallow", depth.parent));
    props.swallow?.lookAt(zone);
  };
  const [routeCut, setRouteCut] = useState(
    depth?.kind === "swallow" && !props.swallow?.filling && !props.swallow?.wall
      ? (mark?.cut ?? 86)
      : (props.swallow?.routeCut ?? 86),
  );
  const [wallCut, setWallCut] = useState(props.swallow?.wall ? (mark?.cut ?? 97) : 97);
  const swallowCut = props.swallow?.wall ? wallCut : routeCut;
  const setSwallowCut = props.swallow?.wall ? setWallCut : setRouteCut;
  const swallowing = depth?.kind === "swallow";
  const replayReady = props.swallow?.setReady;
  const [neck, setNeck] = useState(mark?.zone === "junction");
  const [fromVein, lookUpDuct] = useState(mark?.zone === "from-vein");
  const [mouthView, seeLymphMouth] = useState(mark?.zone === "lymph-mouth");
  const arteryExample =
    props.watch && !props.focus && props.id === "run" && arteryInput(props.series.trial)
      ? props.series.trial
      : null;
  const branch = !props.watch?.active && wide !== props.id ? arteryExample : null;
  const arteries = useRef<ReturnType<typeof branchPanels> | null>(null);
  const bloodOverview = useRef<ReturnType<typeof bloodLenses> | null>(null);
  const [bloodPart, selectBloodPart] = useState("");
  const sugarOverview = useRef<ReturnType<typeof sugarLenses> | null>(null);
  const [sugarPick, selectSugar] = useState({ part: "", site: "" });
  const sugarAt = useRef(1);
  const replayEntry = useRef(false);
  const branchOverview = useRef<ReturnType<typeof coronaryWindows> | null>(null);
  const [overviewPart, selectOverviewPart] = useState<PairPart | null>(null);
  const [atBed, setAtBed] = useState(mark?.zone === "muscle-pair" || mark?.zone === "cell-pair");
  const [lumenStation, setLumenStation] = useState<number | undefined>(
    mark?.zone === "lumen-pair" ? Math.round(100 * (mark.moment ?? 0.18)) : undefined,
  );
  const lumenAt = branch === "scan" && !atBed ? lumenStation : undefined;
  const [trackingCells, setTrackingCells] = useState(mark?.zone === "cell-pair");
  const timingCells = useRef<PairClock>({
    value: mark?.zone === "cell-pair" ? (mark.moment ?? 1) : 0,
    playing: false,
  });
  const cellClock = branch === "scan" && atBed && trackingCells ? timingCells.current : undefined;
  useEffect(() => {
    if (!atBed || branch !== "scan") {
      timingCells.current.playing = false;
      setTrackingCells(false);
    }
  }, [atBed, branch]);
  const [layerPick, chooseLayer] = useState<PairPart | null>(() =>
    depth?.kind === "foam-cell" && depth.parent.startsWith("artery-pair")
      ? depth.parent.endsWith("~cap")
        ? "cap"
        : "plaque"
      : null,
  );
  const selectedLayer =
    branch === "ldl" && (layerPick === "cap" || layerPick === "plaque") ? null : layerPick;
  function markLayer(key: PairPart | null) {
    if (cellClock) cellClock.playing = false;
    chooseLayer(key === selectedLayer ? null : key);
  }
  const monitoring = !!props.watch?.active || !!branch;
  const paired = monitoring && !!props.sensitivity?.both;
  const sampleAt = useRef<TissuePicker>(() => "");
  // The moving stomach and the paired tissue panels supply all their
  // geometry locally. Request the atlas when the visitor returns to the body.
  const requiresAtlas = !branch && !paired && !stomachSurface && needsAtlas(depth?.kind);
  const oxygenResponse = props.watch?.signal === "oxygen";
  const exchange = maximized && (depth?.kind === "air-sac" || depth?.kind === "fibres") && props.watch?.blood;
  const muscleExchange = depth?.kind === "fibres";
  const waterResponse = props.watch?.signal === "adh";
  const [sampleZoom, setSampleZoom] = useState(
    depth?.storeRing
      ? "track-" + depth.storeRing
      : mark?.zone &&
          (mark.zone === "transport" ||
            mark.zone === "binding" ||
            mark.zone === "cell-signal" ||
            sampleAtSite(mark.zone) ||
            trackedGlucose(mark.zone))
        ? mark.zone
        : "cycle",
  );
  const [vasChoice, seeVas] = useState<string | undefined>(
    mark?.zone && ["v2-pocket", "fusion", "two-sides", "adh-action"].includes(mark.zone)
      ? mark.zone
      : undefined,
  );
  const vasZoom = vasChoice ?? (depth?.parent.startsWith("adh-release~") ? "adh-action" : "two-sides");
  const [sinusoidAngle, seeWindow] = useState(
    depth?.liverSugar
      ? "with-solute"
      : mark?.zone === "sieve-plate" || mark?.zone === "with-insulin" || mark?.zone === "with-solute"
        ? mark.zone
        : "blood-channel",
  );
  const cargoKey = depth?.liverPass ? "cargo" : "insulin";
  const hepaticLabel = !depth?.liverPass
    ? "Insulin"
    : depth.liverPass.kind === "glucose"
      ? "Glucose"
      : "Amino acid";
  const cargoColor = !depth?.liverPass
    ? "#52ffda"
    : depth.liverPass.kind === "amino"
      ? "#ff9372"
      : depth.liverPass.direction < 0
        ? "#d3a6ff"
        : "#ffe06d";
  const trackingCargo = sinusoidAngle === "with-solute" || sinusoidAngle === "with-insulin";
  const [pitAngle, lookInPit] = useState(
    mark?.zone === "gland-mouth" || mark?.zone === "food-level" ? mark.zone : "",
  );
  const atPitRim = pitAngle === "gland-mouth";
  const atFood = depth?.kind === "gland" && props.digestion.mixed && pitAngle === "food-level";
  const selectedCoil = depth?.kind === "gland" ? portionNumber(depth.target) : 0;
  const [atPole, seePole] = useState(mark?.zone === "filter-blood");
  const [atCoil, seeCoil] = useState(mark?.zone === "brush-crossing");
  const [atSlit, seeSlit] = useState(mark?.zone === "renal-slit" || !!depth?.filterTrack);
  const [capillary, setCapillary] = useState(
    mark?.zone === "red-cell-ride" || mark?.zone === "brain-entry" ? mark.zone : "",
  );
  const rideCell = capillary === "red-cell-ride",
    carrierSite = capillary === "brain-entry";
  const [rideJuice, withCurrent] = useState(
    mark?.zone === "with-current" || mark?.zone === "with-flake" || mark?.zone === "with-pair"
      ? mark.zone
      : "",
  );
  const mealCurrent =
    depth?.kind === "gastric-fluid" && props.id === "meal" && gastricState(props.frame).amountVisible;
  const atCrumb = mealCurrent && (depth.target === "crumb" || depth.target === "flake");
  const inCurrent = rideJuice === "with-flake" && !mealCurrent ? "" : rideJuice;
  const heldCell = depth?.kind === "brush" ? heldBrush(depth.parent) : undefined;
  const [ride, trackNutrient] = useState(
    mark?.zone === "with-nutrient" || (!!heldCell?.close && heldCell.view.startsWith("villus~")),
  );
  const [pitView, facePits] = useState(mark?.zone === "gastric-pits" || !!depth?.gastricPit);
  const [tracedBite, traceBite] = useState(biteId(mark?.zone.replace(/^at-/, "") ?? ""));
  function goToOutlet() {
    if (!depth) return;
    traceBite(biteId(depth.target));
    facePits(depth.target === "juice" || !!cutPit(depth.target));
    study(
      address(
        "antrum",
        props.view,
        depth.target === "muscle" ? "wall" : depth.targetGroup === "gate" ? "gate" : depth.target,
      ),
    );
  }
  // A local current runs alongside the organ wave without advancing
  // the experiment. Enter at the instant shown in the glass and keep
  // the last replay position when stepping back out.
  const patchTimes = useRef({ juice: 0.39, lining: 0.62 });
  const currentFrom = useRef<{ view: string; site: "juice" | "lining" } | undefined>(undefined);
  const patch = wetSample(depth);
  const showPatch = patch && gastricState(props.frame).amountVisible;
  const liquidSample = patch
    ? stomachSample(patch, false)
    : depth?.kind === "cutaway" && !inStomach
      ? stomachSample(
          depth.targetGroup === "juice" ? "juice" : depth.target,
          props.id === "meal" && gastricState(props.frame).amountVisible,
        )
      : undefined;
  function openCurrent() {
    if (!liquidSample) return;
    props.freeze();
    withCurrent(liquidSample.focus === "flake" ? "with-flake" : "");
    setOpenings((prev) => ({ ...prev, "gastric-fluid": liquidSample.opening }));
    currentFrom.current = patch ? { view: props.view, site: patch } : undefined;
    study(
      address("gastric-fluid", props.view, liquidSample.focus),
      patch ? patchTimes.current[patch] : undefined,
    );
  }
  const towardIntestine = depth?.target === "gate" || depth?.target === "duodenum";
  const cutPiece = depth?.kind === "cutaway" && depth.targetGroup === "gate";
  const atMealOutlet =
    depth?.kind === "cutaway" &&
    !inStomach &&
    props.id === "meal" &&
    depth.arrival === undefined &&
    followingAllowed(entryAt(props.frame, 0));
  const showOutlet = atMealOutlet && (cutPiece || depth.target === "gate") && opening >= 65;
  const canSeeSorting = cutPiece
    ? atMealOutlet
    : depth?.kind === "antrum" &&
      !submerged &&
      props.id === "meal" &&
      (depth.targetGroup === "meal" || depth.target === "gate") &&
      followingAllowed(entryAt(props.frame, 0));
  const withBite = !submerged && depth?.kind === "antrum" && props.id === "meal" && tracedBite > 0;
  useEffect(() => {
    if (
      depth?.kind !== "antrum" &&
      depth?.kind !== "pepsin" &&
      depth?.kind !== "gland" &&
      depth?.kind !== "bend"
    )
      traceBite(0);
  }, [depth?.kind]);
  const atPits = !submerged && !withBite && depth?.kind === "antrum" && pitView;
  const pit = wallPit(depth) || depth?.gastricPit || 0;
  const travelPit = depth?.followPit ?? 0;
  const underPit = pit || travelPit ? gastricState(props.frame) : undefined;
  const [wetLanding, offerLanding] = useState("");
  const [edgeSite, markEdgeSite] = useState("");
  const contactPin = useRef<HTMLDivElement>(null);
  const [missedEdge, offerExample] = useState(false);
  useEffect(() => offerExample(false), [props.view, props.frame]);
  const nearestStrand = useRef<() => string | undefined>(() => undefined);
  const nearestVillus = useRef<() => string | undefined>(() => undefined);
  const findContact = useRef<() => { key: string; stamp: string } | undefined>(() => undefined);
  const sourceAtWall =
    depth?.kind === "tunnel" &&
    (depth.target === "contents" || depth.target === "uptake" || (maximized && !depth.target));
  const [waterline, lowerEye] = useState(!!mark?.waterline);
  const [atLining, seeLining] = useState(
    mark?.zone === "gut-lining" ||
      mark?.zone === "gut-tip-wall" ||
      mark?.zone === "gut-contact-wall" ||
      mark?.zone === "gut-contact-track-wall" ||
      !!heldCell?.wall,
  );
  const [tipLens, lookInTip] = useState(
    !!depth?.tipFlow ||
      !!depth?.tipCell ||
      (depth?.kind === "tunnel" && !!depth.atTip && depth.washAt === undefined) ||
      !!mark?.zone?.startsWith("gut-tip-"),
  );
  const atContact = (depth?.kind === "tunnel" || bendTip) && !!depth?.transfer;
  const atBrush = depth?.transfer === "glucose" && depth.crossingPart === "brush";
  const onwardRoute = depth?.transfer && (props.id === "meal" || props.id === "drink") && (
    <button
      className="onwardRoute"
      type="button"
      onClick={
        atBrush
          ? () => {
              props.clip?.pause();
              setBrushZoom("sglt");
              setOpenings((prev) => ({ ...prev, brush: 82 }));
              const orbit = new URLSearchParams(props.bookmark.current?.()).get("orbit");
              study(
                brushEntry(
                  props.view,
                  props.clip?.current ?? 0.21,
                  atContact ? carry : ride,
                  orbit,
                  atContact && depth.kind === "tunnel" && atLining,
                ),
              );
            }
          : props.follow
      }
    >
      {atBrush
        ? "Glucose entry"
        : props.id === "drink"
          ? "To gut veins"
          : depth.transfer === "fat"
            ? "To lymph"
            : "To portal vein"}
      <ChevronRight size={13} aria-hidden />
    </button>
  );
  const passagePanel = depth?.kind === "passage" || (depth?.kind === "tunnel" && !atContact);
  const [carry, followContact] = useState(
    !!mark?.zone?.startsWith("gut-contact-track") ||
      (!!heldCell?.close && !heldCell.view.startsWith("villus~")),
  );
  const onTip = depth?.kind === "tunnel" && depth.targetGroup === "villi" && tipLens;
  const abovePool =
    depth?.kind === "tunnel" && !atLining && !onTip && !atContact && intestinalState(props.frame).visible;
  const lowered = abovePool && waterline;
  const tipNutrients = depth && nutrients.length ? tipCrossings(props.frame, depth) : [];
  useEffect(() => {
    if (depth?.kind === "tunnel" && !depth.targetGroup) lookInTip(false);
  }, [depth?.kind, depth?.targetGroup]);
  const [insideJunction, setInsideJunction] = useState(mark?.zone === "down-inlet");
  const [cellSpot, seeCellSpot] = useState(
    mark?.zone === "nerve-tip" || mark?.zone === "granule-pore" ? mark.zone : "adrenal-cell",
  );
  const poreArrival = depth?.kind === "sweat" && depth?.parent.startsWith("sweat-duct");
  const [beadPore, magnifyBead] = useState(mark?.zone !== "sweat-gland");
  const watchedPore = depth?.kind === "sweat" && depth.skinBead !== undefined;
  const [originalPore, magnifyOriginal] = useState(!poreArrival && mark?.zone === "sweat-pore");
  const [sentPore, magnifySent] = useState(poreArrival ? mark?.zone !== "sweat-gland" : true);
  const atPore = watchedPore ? beadPore : poreArrival ? sentPore : originalPore;
  const filmAt = useRef(
    depth?.kind === "sweat" || (!depth && props.id === "heat" && (props.watchingHome || mark?.expanded))
      ? (mark?.moment ?? 0.42)
      : 0.42,
  );
  const initialWater = resumePhase("nephron", mark?.filterAt ?? (loopView(mark?.zone) ? 0.31 : 0.21));
  const waterAt = useRef(loopView(mark?.zone) ? loopPhase(loopFraction(initialWater)) : initialWater);
  const nephronBar = useRef<HTMLInputElement>(null);
  const [waterView, setWaterView] = useState(
    mark?.zone === "with-filtrate" || loopView(mark?.zone) ? (mark?.zone ?? "") : "",
  );
  const atLoop = depth?.kind === "nephron" && loopView(waterView);
  const ridingLoop = atLoop && insideLoop(waterView);
  function lookAtLoop() {
    if (!depth) return;
    if (waterAt.current < loopPhase(0) || waterAt.current > loopPhase(1))
      waterAt.current = depth.target === "ascending" ? 0.46 : 0.31;
    if (depth.target && !["descending", "ascending"].includes(depth.target)) study(targetAddress(depth, ""));
    cut(100);
    setWaterView("henle");
  }
  function loopSide(side: "descending" | "ascending") {
    if (!depth) return;
    if (depth.target !== side || ridingLoop) {
      waterAt.current = side === "descending" ? (ridingLoop ? 0.296 : 0.32) : ridingLoop ? 0.454 : 0.46;
      live.current.moving = false;
      props.freeze();
    }
    study(targetAddress(depth, side));
  }
  const surfaceTime = useRef<HTMLInputElement>(null);
  const glandTime = useRef<HTMLInputElement>(null);
  const magnifySkin = watchedPore ? magnifyBead : poreArrival ? magnifySent : magnifyOriginal;
  const [adrView, lookAdr] = useState(
    mark?.zone === "medulla" || mark?.zone === "adrenal-edge" ? mark.zone : "gland",
  );
  const leaveVillus = () => {
    if (inspectingBend && depth) study(targetAddress(depth, depth.target));
  };
  useEffect(() => {
    // A local address stays put while the portion moves away.
    if (
      inspectingBend &&
      !bendTip &&
      ((props.moving && wallSeat(bendSeat) === undefined) || !withinBend(bendSeat))
    )
      leaveVillus();
  }, [inspectingBend, props.moving, bendSeat, bendTip]);
  const outletRide =
    depth?.kind === "antrum" &&
    !submerged &&
    !withBite &&
    !atPits &&
    (props.id === "meal" || props.id === "drink") &&
    followingAllowed(entryAt(props.frame, 0));
  function rideThroughOutlet() {
    // The stomach repeats. Join the first turn of the longer passage
    // at the same point in the current squeeze, even after many waves.
    gastricTime.current = onWave(gastricTime.current);
    moveInBend("in-bend");
    study(address("bend", props.view, props.id === "drink" ? "" : "flake"));
    if (depth?.followCrust && !depth.target) props.localMotion.start();
  }
  function moveInBend(next: string) {
    if (depth?.kind === "bend" && depth.target === "sorting" && next !== "pylorus") {
      study(address("bend", depth.parent, next === "one-portion" || next === "in-bend" ? "flake" : ""));
    } else if (
      depth?.kind === "bend" &&
      ((depth.target === "coarse" && next !== "pylorus") || (depth.target === "flake" && next === "papilla"))
    )
      study(targetAddress(depth, depth.target));
    if (onPortion(next) && (bendSeat === "pylorus" || gastricTime.current > portionSeconds))
      gastricTime.current = onWave(gastricTime.current);
    seeBend(next);
  }
  // Enter through Explore without replacing the active clock or replay.
  // A dry bend still opens as a section, with no invented portion.
  useImperativeHandle(props.enterInside, () => ({
    visitCircuit({ key, t, part, metric, crossing }) {
      const pulse = beatCycle.current;
      if (pulse) beatPhase.current = circuitBeat(pulse, t);
      if (key === "lung") {
        seeWall(true);
        const tracing = crossing !== undefined && props.frame.clearance > 0;
        seeGas(tracing);
        boardCell(crossing === undefined ? 1 : 0);
        airPhase.current = tracing
          ? gasMoment("carbon", 0.33, crossing)
          : passagePhase(1, lungProgress(part));
        setOpenings((prev) => ({ ...prev, "air-sac": 100 }));
      } else if (key === "muscle") {
        passage.current = phaseAtCell(1, 0.38 + 0.29 * part);
        behindCell(0);
        setTravelCell(metric !== "muscleCarbon");
        seeFibre(true);
        setOpenings((prev) => ({ ...prev, fibres: 100 }));
      } else if (key === "left" || key === "right") {
        const fromAtrium = part < 0.29,
          towardExit = part > 0.6;
        const angle =
          key === "left"
            ? fromAtrium
              ? "in-la-mitral"
              : towardExit
                ? "in-lv-aortic"
                : "in-lv-mitral"
            : fromAtrium
              ? "in-ra-tricuspid"
              : towardExit
                ? "in-rv-pulmonary"
                : "in-rv-tricuspid";
        beforeCord.current = beforeCell.current = "";
        goInHeart(angle);
        setOpenings((prev) => ({ ...prev, chambers: 93 }));
      } else if (key === "artery") {
        showOrigins("");
        showBulb(false);
        travelArch(Math.min(0.75, 0.17 + part * 1.2));
        setOpenings((prev) => ({ ...prev, aorta: 100 }));
      } else if (key === "vein") {
        seeAtrialWall(false);
        approachVein(1);
      } else {
        faceValve(false);
        travelTrunk(0.5);
      }
    },
    pauseRoute: () => trip.pause(),
    openBlood(ride) {
      setFrame(undefined);
      showAll("meal-route");
      trip.enterPath(ride);
    },
    keepExerciseView: () => showAll("run"),
    // Enter at the opening the visitor was looking through. Edits in
    // the close section stay local when they return to the body.
    fromPreview() {
      if (bodySection) {
        setOpenings((prev) => ({ ...prev, [bodySection.kind]: bodyCut }));
        return props.view;
      }
      if (!openInPlace || mealCut === 0) return "";
      setOpenings((prev) => ({ ...prev, cutaway: mealCut }));
      return "cutaway";
    },
    viewpoint() {
      if (depth?.followPit) return "juice-ride";
      if (depth?.kind === "tunnel" && depth.transfer === "glucose" && carry) return "villus-glucose";
      if (depth?.glycogen?.muscle && !depth.glycogen.split) return "muscle-sugar";
      if (depth?.byGel) return "mucus-pulse";
      if (depth?.fuelStep) return "fibre-fuel";
      if (depth?.filterTrack === "glucose") return "renal-glucose";
      if (depth?.kind === "bile-pouch" && depth.lumen) return "inside-bile";
      if (depth?.kind === "sinusoids" && depth.canal !== undefined && depth.replay) return "bile-channel";
      if (depth?.kind === "sinusoids" && depth.lumen) return "sinusoid-current";
      if (ridingInside) return "muscle-passage";
      if (downTube) return "airway-fork";
      if (inDuct) return "air-duct";
      if (inPocket) return "pocket-rim";
      if (ridingLoop) return "kidney-loop";
      if (inReservoir) return "bladder-floor";
      if (depth?.kind === "uptake" && trackedGlucose(sampleZoom)) return "glucose-crossing";
      if (depth?.kind === "uptake" && sampleZoom === "cell-signal") return "cell-signal";
      if (ridingDust) return "riding-dust";
      if (depth?.papilla) return "cheek-opening";
      if (riding) return "cell-" + riding;
      if (depth?.kind === "chambers" && whereInHeart === "in-lv-apex") return "chamber-tip";
      if (depth?.kind === "antrum" && pitNumber(depth.target)) return "acid-release";
    },
    prepare(destination: string, fromOutlet = false, viewpoint?: string) {
      // Explorer can go straight to a working surface. Keep the current
      // experiment (including its inputs) and use its own local replay.
      if (viewpoint) {
        if (viewpoint === "villus-glucose" || viewpoint === "tunnel") {
          seeLining(false);
          followContact(viewpoint === "villus-glucose");
        }
        if (viewpoint === "urine-ride" && tubeOnBody) {
          ridePhase.current = rideFromInletPhase(
            bladderPhase.current,
            destination.includes("-right") ? "right" : "left",
          );
          followTube(destination);
        }
        if (viewpoint === "adh-release") rideRelease(true);
        if (viewpoint === "water-crossing") setRideDrop(true);
        if (viewpoint === "v2") seeVas("adh-action");
        if (viewpoint === "muscle-sugar") travelWithUnit(false);
        if (viewpoint === "glucose-crossing") {
          const ring = sampleAtSite(destination.split("~")[2] ?? "");
          if (ring) {
            setSampleZoom("track-" + ring.id);
            if (deliveryAt.current < 0.76) deliveryAt.current = crossingStops(ring.id)[0] / 100;
          }
        } else if (viewpoint === "kidney-loop") {
          if (waterAt.current < 0.25 || waterAt.current > 0.5) waterAt.current = 0.296;
          setWaterView("loop-ride");
        } else if (viewpoint === "bladder-floor") {
          seeInlets(true);
          lookAroundBladder("bladder-floor");
        } else if (viewpoint === "cell-signal") setSampleZoom("cell-signal");
        else if (viewpoint === "riding-dust") setTube("dust-33");
        else if (viewpoint === "acid-release") {
          facePits(true);
          traceBite(0);
        }
        if (viewpoint === "bile-channel") {
          const canal = studyFor("liver", destination, props.id)?.canal;
          setSector(Math.floor((canal ?? 0) / 4));
          seeTract(true);
        }
        if (viewpoint === "antrum") facePits(false);
        if (viewpoint === "nephron") setWaterView("");
        if (viewpoint === "reservoir") {
          seeInlets(false);
          lookAroundBladder(undefined);
        }
        if (viewpoint === "uptake") setSampleZoom("cycle");
        if (viewpoint === "bronchiole") setTube("section");
        if (viewpoint === "airway-fork") {
          setTube("bore");
          followArm(undefined);
          if (!downTube) setOpenings((prev) => ({ ...prev, bronchiole: 74 }));
        }
        if (viewpoint === "alveoli" || viewpoint === "air-duct" || viewpoint === "pocket-rim") {
          seeMouth(viewpoint === "pocket-rim" ? pocketId(destination.split("~")[2] ?? "") : 0);
          seeDuct(viewpoint === "air-duct");
          if (viewpoint === "air-duct" && !lookDuct) moveDuct(28);
        }
        if (viewpoint === "muscle-passage") {
          const seat = carrierId(destination.split("~")[2] ?? "") || 1;
          if (depth?.kind !== "fibres") passage.current = phaseAtCell(seat, 0.39);
          behindCell(seat);
          setTravelCell(true);
          seeFibre(true);
        } else if (viewpoint === "fibres") {
          behindCell(0);
          setTravelCell(false);
          seeFibre(false);
        }
      }
      if (destination.startsWith("tunnel~") && destination.endsWith("~uptake~fat")) followContact(true);
      if (destination === "meal-route") {
        setFrame(undefined);
        showAll("meal-route");
      }
      if (destination === "duct-route") {
        setFrame(undefined);
        showAll("duct");
      }
      if (viewpoint === "pleura" || viewpoint === "pleural-film") frameChest(true);
      if (destination === "chambers") {
        if (viewpoint === "cell-lv" || viewpoint === "cell-rv") {
          beforeCell.current = "";
          goInHeart(viewpoint);
          setOpenings((prev) => ({ ...prev, chambers: 93 }));
        } else goInHeart(viewpoint === "chamber-tip" ? "in-lv-apex" : "in-lv-mitral");
      }
      if (destination.startsWith("proximal~")) seeCoil(true);
      if (destination.startsWith("glomerulus~")) seePole(false);
      if (receivingView && destination.endsWith("~pool"))
        setOpenings((prev) => ({ ...prev, "arrival-view": opening }));
      if (destination === "cutaway~cutaway~~inside")
        setOpenings((prev) => ({ ...prev, "gastric-travel": 95 }));
      if (destination === "swallow~body") setOpenings((prev) => ({ ...prev, "arrival-view": 58 }));
      if (destination.startsWith("air-entry~") && destination.endsWith("~~inside"))
        setOpenings((prev) => ({ ...prev, "air-travel": 61 }));
      if (destination.startsWith("bend~juice-path") || destination.startsWith("bend~bile-route")) {
        gastricTime.current = ductPhase * squeezeSeconds;
        setOpenings((prev) => ({ ...prev, bend: 100 }));
        seeBend(followingAllowed(entryAt(props.frame, 0)) ? "face-ducts" : "papilla");
        return;
      }
      if (destination === "bend~cutaway~papilla") {
        moveInBend("papilla");
        return;
      }
      if (destination.startsWith("bend~")) {
        // The contraction repeats. Start the longer passage on the same
        // phase of the current contraction, even after several waves.
        const crossing = followingAllowed(entryAt(props.frame, 0));
        if (fromOutlet && crossing) gastricTime.current = onWave(gastricTime.current);
        moveInBend(crossing ? "in-bend" : "duodenum");
      }
    },
  }));
  const [atBond, showBond] = useState(mark?.zone === "peptide-bond");
  const [withUnit, followUnit] = useState(mark?.zone === "amino-ride");
  const [withJuice, travelDuct] = useState(mark?.zone === "with-juice");
  const [withBile, travelBile] = useState(mark?.zone === "with-bile");
  const [atActivation, showActivation] = useState(mark?.zone === "activation-link");
  const [pocket, seePocket] = useState(mark?.zone === "lipase-pocket");
  const [atAcidGate, showAcidGate] = useState(mark?.zone === "potassium-site");
  const [cellSide, seeSide] = useState(
    mark?.zone === "na-channel" || mark?.zone === "na-pump" ? mark.zone : "principal-cell",
  );
  const [peptideView, setPeptideView] = useState(
    mark?.zone === "peptide-pocket" || mark?.zone === "peptide-release" ? mark.zone : "peptide-cell",
  );
  const [poreView, seePore] = useState(mark?.zone === "pores" ? "pores" : "file");
  const [atFloor, zoomFloor] = useState(mark?.zone === "cochlear-floor");
  const [closerBone, boneZoom] = useState(mark?.zone === "bone-cell");
  const onLegBone = depth?.kind === "joint" && (depth.target === "tibia" || depth.target === "femur");
  const fromKnee = !!depth?.refill && depth.parent.startsWith("joint~");
  const [aroundBone, boneField] = useState(mark?.zone !== "bone-plate" && mark?.zone !== "bone-cell");
  const withinBone = fromKnee && aroundBone;
  const [crossDistal, setCrossDistal] = useState(mark?.zone === "mineral-cell");
  const [acrossDuct, setAcrossDuct] = useState(
    mark?.zone && /^across(-[1-9])?$/.test(mark.zone) ? mark.zone : "",
  );
  const channelCell = depth?.kind === "collecting" ? waterSite(depth.target)?.cell : undefined;
  const inView = acrossDuct === "across" ? 4 : Number(acrossDuct.slice(7)) - 1;
  const revealChannel = channelCell !== undefined && opening < (100 * (channelCell + 1)) / ductRows;
  const findChannel =
    channelCell !== undefined && (revealChannel || (!!acrossDuct && Math.abs(inView - channelCell) > 1));
  const [rideDrop, setRideDrop] = useState(mark?.zone === "ride-water");
  const [lobeClose, setLobeClose] = useState(mark?.zone === "lobe");
  const [brushZoom, setBrushZoom] = useState(
    mark?.zone === "maltase" || mark?.zone === "sglt" ? mark.zone : "lining-cell",
  );
  const [tubeView, setTube] = useState(
    mark && (mark.zone === "lining" || mark.zone === "bore" || fleckId(mark.zone) || filmFleck(mark.zone))
      ? mark.zone
      : mark?.airwayAt !== undefined
        ? "bore"
        : "section",
  );
  const strip = useRef<HTMLDivElement>(null);
  const nasal = depth?.kind === "air-entry";
  const airway = depth?.kind === "bronchiole";
  const downTube = airway && tubeView === "bore";
  const ridingDust = airway ? fleckId(tubeView) : 0;
  const profileDust = airway ? filmFleck(tubeView) : 0;
  const filmAnchor = airway ? fleckId(depth.target) || ridingDust || profileDust || 33 : 0;
  const rideAnchor = airway ? fleckId(depth.target) || profileDust || 30 : 0;
  function airwayAngle(next: string) {
    if (!airway) return;
    setTube(next);
    const anchor = filmFleck(next);
    if (anchor && !fleckId(depth.target) && !["mucus", "cilia", "lining"].includes(depth.target))
      study(variant(depth, depth.blocked ? "still" : "", "dust-" + anchor));
    else if (fleckId(next) && next !== depth.target)
      study(variant(depth, depth.blocked ? "still" : "", next));
  }
  const atSac = depth?.kind === "air-sac";
  const [byFibre, seeFibre] = useState(
    mark?.zone === "fibre-wall" || mark?.zone === "along-wall" || !!mark?.zone.startsWith("behind-wall-"),
  );
  const [travelCell, setTravelCell] = useState(
    mark?.zone === "along-wall" || mark?.zone === "along-fibre" || !!muscleSeat(mark?.zone),
  );
  const [insideCell, behindCell] = useState(muscleSeat(mark?.zone));
  const ridingInside = depth?.kind === "fibres" ? insideCell : 0;
  const selectedCell = depth?.kind === "fibres" ? carrierId(depth.target) : 0;
  const cellAtWork = ridingInside || selectedCell;
  const ridingFibre = !!cellAtWork && (travelCell || !!ridingInside);
  const fibreWall = depth?.kind === "fibres" && (byFibre || ridingFibre);
  const passage = useRef(
    cellAtWork && mark?.moment !== undefined
      ? phaseAtCell(cellAtWork, mark.moment)
      : resumePhase("fibres", mark?.legPass ?? mark?.fibreAt ?? 0.512),
  );
  useEffect(() => {
    if (!cellAtWork) setTravelCell(false);
  }, [cellAtWork]);
  const split = cellAtWork ? oxygenSplit(props.frame) : null;
  const pairAir = useRef<HTMLInputElement>(null),
    pairUse = useRef<HTMLInputElement>(null);
  const legBar = useRef<HTMLInputElement>(null);
  // Measure position toward the legs. Reverse the clock when comparing
  // the returning vessel without losing the place in the junction.
  const pelvicProgress = useRef(
    mark?.legPass !== undefined && legWall(mark.leg, mark.legWall)?.pelvis
      ? mark.leg === "return"
        ? 1 - mark.legPass
        : mark.legPass
      : 0.39,
  );
  const isletAt = useRef(resumePhase("islet", 0.36));
  const airDuct = depth?.kind === "alveoli";
  const [through, followArm] = useState<ViewMark["through"]>(mark?.through);
  const inFork = downTube || airDuct || atSac;
  useEffect(() => {
    if (!inFork) followArm(undefined);
  }, [inFork]);
  const heatRoute = depth?.kind === "heat-path";
  const coilStudy = depth?.kind === "sweat-coil";
  const [axonView, seeAxon] = useState<string>(nerveZoom.includes(mark?.zone ?? "") ? mark!.zone! : "axon");
  const [nerveZone, setNerveZone] = useState<string>(() => validZone(mark?.zone?.split("~")[0]));
  const [touchZone, setTouchZone] = useState<string>(
    touchZones.find((s) => s === mark?.zone?.split("~")[0]) ?? "touch-body",
  );
  const [fingerView, seeEnding] = useState(mark?.zone?.startsWith("pad-") ? mark.zone : "pad-whole");
  const [atInlet, lookIn] = useState(mark?.zone === "ureter-end");
  const [nearPatch, lookPatch] = useState(mark?.zone === "patch-wall");
  const [nearCoil, lookCoil] = useState(mark?.zone === "one-clear-cell");
  const [heatAngle, focusHeat] = useState(
    ["thermostat", "nerve-root", "back-skin"].includes(mark?.zone || "") ? mark!.zone : "thermal",
  );
  const heatBar = useRef<HTMLDivElement>(null),
    nervePhase = useRef(heatRoute ? (mark?.moment ?? 0.019) : 0.019);
  const [ductTravel, moveDuct] = useState(mark?.ductAt ?? 0);
  const [lookDuct, seeDuct] = useState(
    mark?.ductAt !== undefined || mark?.zone === "down-duct" || mark?.zone.startsWith("at-rim-end-") === true,
  );
  const [mouth, seeMouth] = useState(
    pocketId(mark?.zone.replace(/^at-rim-(?:end|side)-/, "pocket-") ?? "") ||
      (airDuct && pocketCell(depth.target) ? pocketId(depth.target) : (mark?.rimAt ?? 0)),
  );
  const inDuct = airDuct && lookDuct && !mouth;
  const airPocket = airDuct ? pocketId(depth.target) : 0;
  const inPocket = airDuct && airPocket > 0 && mouth === airPocket;
  const wallCell = inPocket ? pocketCell(depth.target) : 0;
  const [compareFilling, showFilling] = useState(mark?.zone === "paired-filling");
  const [wallClose, seeWall] = useState(
    mark?.zone === "gas-wall" ||
      mark?.zone === "cross-wall" ||
      mark?.zone.startsWith("aboard-wall-") === true,
  );
  const [seat, boardCell] = useState(rideId(mark?.zone ?? ""));
  const redCell = atSac ? cellId(depth.target) : 0;
  const cellBar = useRef<HTMLDivElement>(null);
  const juiceSites = useRef<HTMLDivElement>(null);
  const alongMucus = depth?.kind === "gastric-fluid" || depth?.kind === "barrier";
  useLayoutEffect(() => {
    const row = juiceSites.current;
    if (!row || row.scrollWidth <= row.clientWidth) return;
    const selected = row.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
    if (!selected) return;
    // Move only the strip. Scrolling the page here would move the selected tissue.
    const x = selected.offsetLeft;
    if (x < row.scrollLeft || x + selected.offsetWidth > row.scrollLeft + row.clientWidth)
      row.scrollLeft = x + (selected.offsetWidth - row.clientWidth) / 2;
  }, [depth?.kind, depth?.target]);
  const gasBar = useRef<HTMLDivElement>(null);
  const [gasLens, seeGas] = useState(mark?.zone === "cross-wall" || mark?.zone === "cross-sac");
  const localSac = atSac && !!depth.branch && !wallClose && !seat && !gasLens;
  const fillingPair = localSac && compareFilling;
  const gasChoice =
    atSac && (depth.target === "oxygen" || depth.target === "carbon") ? depth.target : undefined;
  const gasValue =
    gasChoice === "oxygen" ? props.frame.uptake : gasChoice === "carbon" ? props.frame.clearance : 0;
  const toBlood = gasChoice === "oxygen" ? gasValue > 0 : gasValue < 0;
  const gasTrace = gasLens && gasChoice && !seat && gasValue ? gasChoice : undefined;
  const [cycleAngle, setCycleAngle] = useState(
    mark?.zone === "ovary" || mark?.zone === "endometrium" ? mark.zone : "cycle-pair",
  );
  const [byGel, seeGel] = useState(mark?.zone === "utricular-hairs" || mark?.zone === "saccular-hairs");
  const [atOutlet, viewOutlet] = useState(mark?.zone === "at-neck");
  const [pelvicAngle, setPelvicAngle] = useState(
    mark?.zone === "pelvic-side" || mark?.zone === "pelvic-ring" || mark?.zone === "pelvic-tube"
      ? mark.zone
      : "pelvic-front",
  );
  const [captureAngle, seeCapture] = useState(
    mark?.zone === "follow-receptor" || mark?.zone === "outer-coat" ? mark.zone : "whole-bud",
  );
  const atReceptor = captureAngle === "follow-receptor";
  const atCoat = captureAngle === "outer-coat";
  const [rideLobule, seeLobuleCell] = useState(mark?.zone === "lobule-ride");
  const [sector, setSector] = useState(() => tractNumber(mark?.zone ?? ""));
  const [atTract, seeTract] = useState(mark?.zone?.startsWith("portal-tract") ?? false);
  const [byCarbon, rideExchange] = useState(mark?.zone === "with-carbon");
  const [nearBsep, seeBsep] = useState(mark?.zone === "salt-pocket");
  const [grooveView, seeGroove] = useState(
    mark?.zone === "follow-salt" || mark?.zone === "canal-wall" ? mark.zone : "canal-section",
  );
  const [rideLDL, followLDL] = useState(mark?.zone === "ldl-pocket");
  const [rideUnit, travelWithUnit] = useState(mark?.zone === "glycogen-unit");
  const [rideGranule, rideRelease] = useState(
    mark?.zone === "insulin-release-ride" || mark?.zone === "adh-release-ride",
  );
  const [atGranule, seeGranule] = useState(mark?.zone === "one-granule");
  const locationView = depth?.lipaseSite
    ? "lipase-site-" + depth.lipaseSite
    : skinDetail?.anchor
      ? "skin-near"
      : depth?.motion
        ? depth.motion === "lift"
          ? byGel
            ? "saccular-hairs"
            : "saccule"
          : byGel
            ? "utricular-hairs"
            : "utricle"
        : depth?.kind === "voiding"
          ? atOutlet
            ? "at-neck"
            : "voiding"
          : depth?.kind === "ovarian"
            ? cycleAngle
            : depth?.kind === "pelvis"
              ? pelvicAngle
              : depth?.glycogen
                ? rideUnit
                  ? "glycogen-unit"
                  : "glycogen-end"
                : depth?.kind === "water-crossing"
                  ? rideDrop
                    ? "ride-water"
                    : "water-site-" + depth.ductGate
                  : depth?.kind === "adh-release"
                    ? rideGranule
                      ? "adh-release-ride"
                      : "open-ending"
                    : depth?.kind === "beta-release"
                      ? rideGranule
                        ? "insulin-release-ride"
                        : "open-granule"
                      : depth?.kind === "acinus"
                        ? atGranule
                          ? "one-granule"
                          : "acinus-ring"
                        : depth?.kind === "insulin-capture"
                          ? captureAngle
                          : depth?.kind === "sinusoids"
                            ? depth.lumen
                              ? "inside-sinusoid"
                              : rideLobule && depth.lobularCell
                                ? "lobule-ride"
                                : atTract
                                  ? sector
                                    ? "portal-tract-" + sector
                                    : "portal-tract"
                                  : "lobule-map"
                            : depth?.kind === "collector"
                              ? pumpView
                              : depth?.kind === "drainage"
                                ? routeView
                                : depth?.kind === "node"
                                  ? nodeView
                                  : depth?.kind === "thymus"
                                    ? closeThymus
                                      ? "t-lobule"
                                      : "lobes"
                                    : depth?.kind === "pineal"
                                      ? closePineal
                                        ? "pineal-bed"
                                        : "pineal-section"
                                      : depth?.kind === "night"
                                        ? nightAngle
                                        : depth?.kind === "thyroid-axis"
                                          ? axisAngle
                                          : depth?.kind === "thyrocyte"
                                            ? releaseView
                                            : depth?.kind === "follicle"
                                              ? nearThyrocyte
                                                ? "cell-edge"
                                                : "follicle"
                                              : depth?.kind === "thyroid"
                                                ? thyroidView
                                                : depth?.kind === "ampulla"
                                                  ? sensorView
                                                  : depth?.kind === "canals"
                                                    ? canalZoom
                                                    : depth?.kind === "balance"
                                                      ? frontEyes
                                                        ? "eye-motion"
                                                        : "head-turn"
                                                      : depth?.kind === "tunnel"
                                                        ? atContact
                                                          ? carry
                                                            ? atLining
                                                              ? "gut-contact-track-wall"
                                                              : "gut-contact-track"
                                                            : atLining
                                                              ? "gut-contact-wall"
                                                              : "gut-contact"
                                                          : onTip
                                                            ? atLining
                                                              ? "gut-tip-wall"
                                                              : "gut-tip-folds"
                                                            : atLining
                                                              ? "gut-lining"
                                                              : "gut-passage"
                                                        : conduction
                                                          ? signalFocus
                                                          : depth?.kind === "chromaffin"
                                                            ? cellSpot
                                                            : depth?.kind === "sweat"
                                                              ? atPore
                                                                ? "sweat-pore"
                                                                : "sweat-gland"
                                                              : depth?.kind === "adrenal"
                                                                ? adrView
                                                                : depth?.kind === "bend"
                                                                  ? atContact
                                                                    ? carry
                                                                      ? "gut-contact-track-bend"
                                                                      : "gut-contact-bend"
                                                                    : bendSeat
                                                                  : depth?.kind === "lymph-valve"
                                                                    ? fromVein
                                                                      ? "from-vein"
                                                                      : mouthView
                                                                        ? "lymph-mouth"
                                                                        : "lymph-wall"
                                                                    : depth?.kind === "bile-route"
                                                                      ? withBile
                                                                        ? "with-bile"
                                                                        : "bile-route"
                                                                      : depth?.kind === "juice-path"
                                                                        ? withJuice
                                                                          ? "with-juice"
                                                                          : "pancreatic-duct"
                                                                        : depth?.kind === "trypsin-start"
                                                                          ? atActivation
                                                                            ? "activation-link"
                                                                            : "activation-site"
                                                                          : depth?.kind === "lipase-cut"
                                                                            ? pocket
                                                                              ? "lipase-pocket"
                                                                              : "lipase-fold"
                                                                            : depth?.kind === "pepsin"
                                                                              ? atBond
                                                                                ? "peptide-bond"
                                                                                : "pepsin-fold"
                                                                              : depth?.kind === "acid-gate"
                                                                                ? atAcidGate
                                                                                  ? "potassium-site"
                                                                                  : "acid-pump"
                                                                                : depth?.kind === "principal"
                                                                                  ? cellSide
                                                                                  : depth?.kind === "pept1"
                                                                                    ? peptideView
                                                                                    : depth?.kind === "reflux"
                                                                                      ? atFolds
                                                                                        ? "reflux-wall"
                                                                                        : insideJunction
                                                                                          ? "down-inlet"
                                                                                          : "inlet-cut"
                                                                                      : depth?.kind === "v2"
                                                                                        ? vasZoom
                                                                                        : depth?.kind ===
                                                                                            "pore"
                                                                                          ? poreView
                                                                                          : depth?.kind ===
                                                                                              "collecting"
                                                                                            ? acrossDuct ||
                                                                                              "duct"
                                                                                            : depth?.kind ===
                                                                                                "pituitary"
                                                                                              ? lobeClose
                                                                                                ? "lobe"
                                                                                                : "signal"
                                                                                              : carrying
                                                                                                ? "delivery"
                                                                                                : pumping
                                                                                                  ? "pump"
                                                                                                  : airway
                                                                                                    ? tubeView
                                                                                                    : breathing
                                                                                                      ? "breath"
                                                                                                      : depth?.kind ===
                                                                                                          "brush"
                                                                                                        ? brushZoom
                                                                                                        : depth?.kind ===
                                                                                                            "uptake"
                                                                                                          ? sampleZoom
                                                                                                          : monitoring
                                                                                                            ? oxygenResponse
                                                                                                              ? "oxygen"
                                                                                                              : waterResponse
                                                                                                                ? "adh"
                                                                                                                : "insulin"
                                                                                                            : swallowing
                                                                                                              ? receivingView
                                                                                                                ? "inside-filling"
                                                                                                                : zoomAt
                                                                                                              : depth?.kind ===
                                                                                                                  "cochlear-duct"
                                                                                                                ? atFloor
                                                                                                                  ? "cochlear-floor"
                                                                                                                  : "cochlear-section"
                                                                                                                : depth?.kind ===
                                                                                                                    "hair"
                                                                                                                  ? (props
                                                                                                                      .sound
                                                                                                                      ?.detail ??
                                                                                                                    "patch")
                                                                                                                  : depth?.kind ===
                                                                                                                      "lymph"
                                                                                                                    ? neck
                                                                                                                      ? "junction"
                                                                                                                      : "chest"
                                                                                                                    : close
                                                                                                                      ? "close"
                                                                                                                      : nearRoute
                                                                                                                        ? "route:" +
                                                                                                                          bed
                                                                                                                        : extent(
                                                                                                                            organ,
                                                                                                                            lens,
                                                                                                                          );
  const fromWalk = props.focus === "muscle" && !depth && mark?.moment !== undefined;
  const [heldStride, holdStride] = useState(fromWalk);
  const strideAt = useRef(
    lungWindow ||
      props.depth?.parent === "leg" ||
      (props.depth?.kind === "fibres" && !!props.depth.parent?.startsWith("FJ"))
      ? (mark?.stride ?? 0.08)
      : (mark?.zone === "surface" && !props.focus) || fromWalk
        ? (mark?.moment ?? 0.08)
        : 0.08,
  );
  const [standing, stand] = useState(!!mark?.stand);
  const [allLabels, labelAnatomy] = useState(false);
  const [traceLeg, setTraceLeg] = useState<LegTrace | undefined>(mark?.leg);
  const directWall = useRef(false);
  function chooseLegSite(site: string) {
    if (!site && directWall.current) {
      directWall.current = false;
      setTraceLeg(undefined);
    }
    pickLegWall(site);
  }
  const [chosenLegWall, pickLegWall] = useState(mark?.legWall ?? "");
  const showOutput = showPump(props.series, props.metric);
  const stepAt = useRef(props.depth?.pace ? (mark?.moment ?? (props.depth.veins ? 0.44 : 0.08)) : 0.08);
  const stepBar = useRef<HTMLDivElement>(null);
  const [walkingLegs, seeLegs] = useState(mark?.zone === "walking-legs");
  const [slowWalk, setSlowWalk] = useState(true);
  const [calfLens, magnifyCalf] = useState(
    mark?.zone === "calf-view" || props.depth?.kind === "calf-section",
  );
  const lastChannel = useRef("calf");
  const [atEar, inspectTaste] = useState(mark?.zone === "taste-ear");
  const [closeBulb, seeBulb] = useState(mark?.zone === "bulb-detail");
  const [smellView, placeSmell] = useState(
    mark?.zone === "cilia" || mark?.zone === "cribriform" ? mark.zone : "smell-cells",
  );
  const [tearView, showTears] = useState(
    mark?.zone === "tear-eye" || mark?.zone === "tear-duct" ? mark.zone : "tear-path",
  );
  const [budView, placeBud] = useState(
    mark?.zone === "taste-pore" || mark?.zone === "taste-fiber" ? mark.zone : "taste-bud",
  );
  const viewpoint = depth?.iliac
    ? "iliac-" + (depth.iliac.vein ? "from-" : "to-") + depth.iliac.side
    : depth?.kind === "tears"
      ? tearView
      : depth?.kind === "axon"
        ? axonView
        : depth?.kind === "smell-cells"
          ? smellView
          : depth?.kind === "taste-bud"
            ? budView
            : onTube
              ? "urine-ride"
              : renalPair && onActivity && organ === "kidneys" && !close
                ? "renal-pair"
                : depth?.kind === "sinusoid-wall"
                  ? sinusoidAngle
                  : atFood
                    ? "food-level"
                    : depth?.kind === "gland" && atPitRim
                      ? "gland-mouth"
                      : depth?.kind === "glomerulus" && atPole
                        ? "filter-blood"
                        : depth?.kind === "nephron" && waterView
                          ? waterView
                          : depth?.kind === "proximal" && atCoil
                            ? "brush-crossing"
                            : depth?.fuelStep
                              ? "with-butyrate"
                              : depth?.filterTrack
                                ? "renal-" + depth.filterTrack
                                : depth?.kind === "filter-wall" && atSlit
                                  ? "renal-slit"
                                  : depth?.kind === "brain-barrier" && capillary
                                    ? capillary
                                    : depth?.byGel
                                      ? "beside-gel"
                                      : depth?.kind === "gastric-fluid" && inCurrent
                                        ? inCurrent
                                        : depth?.transfer && ride
                                          ? "with-nutrient"
                                          : inColon
                                            ? "in-colon"
                                            : inStomach
                                              ? travelPit
                                                ? "along-pit-" + travelPit
                                                : "gastric-cavity"
                                              : submerged
                                                ? "meal-current"
                                                : withBite
                                                  ? "at-bite-" + tracedBite
                                                  : atPits
                                                    ? "gastric-pits"
                                                    : outlet
                                                      ? valveView
                                                        ? "pulmonary-root"
                                                        : "lung-split"
                                                      : systemic
                                                        ? faceWall
                                                          ? "ra-wall"
                                                          : "ra-inlets"
                                                        : inlets
                                                          ? pair
                                                          : lungLoop
                                                            ? posterior
                                                              ? "lung-veins"
                                                              : "lung-arteries"
                                                            : branchMap
                                                              ? "head-supply"
                                                              : arch
                                                                ? atOrigins
                                                                  ? atOrigins
                                                                  : atBulb
                                                                    ? "aortic-root"
                                                                    : insideArch
                                                                      ? "in-aorta"
                                                                      : "aortic-arch"
                                                                : returning
                                                                  ? atCava
                                                                    ? "caval-inlet"
                                                                    : depth.renalReturn
                                                                      ? "renal-cava"
                                                                      : "caval"
                                                                  : inBand
                                                                    ? "heart-band"
                                                                    : inMyocyte
                                                                      ? "myocyte"
                                                                      : onBed
                                                                        ? "coronary-bed"
                                                                        : onSection
                                                                          ? throughCoronary
                                                                            ? "coronary-stream"
                                                                            : "coronary-bend"
                                                                          : cardiac && !openOnSurface
                                                                            ? "four-chambers"
                                                                            : survey
                                                                              ? "body-" + survey
                                                                              : chest &&
                                                                                  (lungWindow || heartWindow)
                                                                                ? "chest"
                                                                                : ridingInside
                                                                                  ? "behind-" +
                                                                                    (byFibre
                                                                                      ? "wall-"
                                                                                      : "fibre-") +
                                                                                    ridingInside
                                                                                  : ridingFibre
                                                                                    ? byFibre
                                                                                      ? "along-wall"
                                                                                      : "along-fibre"
                                                                                    : fibreWall
                                                                                      ? "fibre-wall"
                                                                                      : depth?.kind ===
                                                                                            "reservoir" &&
                                                                                          atInlets &&
                                                                                          !depth.bladderView
                                                                                        ? (bladderLook ??
                                                                                          "inlet-view")
                                                                                        : depth?.kind ===
                                                                                            "nerves"
                                                                                          ? nerveZone +
                                                                                            ([
                                                                                              "nerve-sole",
                                                                                              "nerve-calf",
                                                                                              "nerve-hip",
                                                                                              "nerve-hand",
                                                                                            ].includes(
                                                                                              nerveZone,
                                                                                            )
                                                                                              ? "~" +
                                                                                                depth.foot
                                                                                              : "")
                                                                                          : depth?.kind ===
                                                                                              "touch"
                                                                                            ? touchZone +
                                                                                              ([
                                                                                                "touch-hand",
                                                                                                "touch-wrist",
                                                                                                "touch-neck",
                                                                                              ].includes(
                                                                                                touchZone,
                                                                                              )
                                                                                                ? "~" +
                                                                                                  depth.hand
                                                                                                : "")
                                                                                            : depth?.kind ===
                                                                                                "fingertip"
                                                                                              ? fingerView
                                                                                              : depth?.kind ===
                                                                                                  "ureter"
                                                                                                ? atInlet
                                                                                                  ? "ureter-end"
                                                                                                  : "ureter-wall"
                                                                                                : depth?.patch
                                                                                                  ? nearPatch
                                                                                                    ? "patch-wall"
                                                                                                    : "patch-duct"
                                                                                                  : coilStudy
                                                                                                    ? nearCoil
                                                                                                      ? "one-clear-cell"
                                                                                                      : "coiled-gland"
                                                                                                    : heatRoute
                                                                                                      ? heatAngle
                                                                                                      : airDuct
                                                                                                        ? mouth
                                                                                                          ? "at-rim-" +
                                                                                                            (lookDuct
                                                                                                              ? "end-"
                                                                                                              : "side-") +
                                                                                                            mouth
                                                                                                          : lookDuct
                                                                                                            ? "down-duct"
                                                                                                            : "air-pockets"
                                                                                                        : atSac &&
                                                                                                            wallClose
                                                                                                          ? "gas-wall"
                                                                                                          : depth?.duplex
                                                                                                            ? depth.duplex ===
                                                                                                                "a" ||
                                                                                                              depth.duplex ===
                                                                                                                "b"
                                                                                                              ? "one-valve"
                                                                                                              : "two-valves"
                                                                                                            : depth?.pace
                                                                                                              ? depth.kind ===
                                                                                                                "calf-section"
                                                                                                                ? "calf-section"
                                                                                                                : depth.veins
                                                                                                                  ? calfLens
                                                                                                                    ? "calf-view"
                                                                                                                    : "walking"
                                                                                                                  : walkingLegs
                                                                                                                    ? "walking-legs"
                                                                                                                    : "walking"
                                                                                                              : emptying
                                                                                                                ? "emptying"
                                                                                                                : depth?.refill
                                                                                                                  ? withinBone
                                                                                                                    ? "bone-network"
                                                                                                                    : closerBone
                                                                                                                      ? "bone-cell"
                                                                                                                      : "bone-plate"
                                                                                                                  : depth?.kind ===
                                                                                                                      "parathyroid"
                                                                                                                    ? parathyroid
                                                                                                                    : depth?.kind ===
                                                                                                                        "distal"
                                                                                                                      ? crossDistal
                                                                                                                        ? "mineral-cell"
                                                                                                                        : "mineral-duct"
                                                                                                                      : locationView;
  const [coneLook, setConeLook] = useState(
    mark?.zone === "cone-gates" || mark?.zone === "cone-contact" ? mark.zone : "cone-all",
  );
  const [aboveJaw, viewJaw] = useState(mark?.zone === "above-jaw");
  const cellPair = !!depth?.cellPair && props.series.trial === "sensitivity";
  const oilPair = !!depth?.oilPair && props.digestion.half && props.series.trial === "lipase";
  const fitMeal = wide === "meal-route" && !props.focus && props.id === "meal" && !monitoring && !survey;
  const mealBlood = props.frame.mealBlood[portion === "Protein" ? "aminoAcids" : "glucose"];
  const routeChoice =
    props.id === "meal" && portion !== "Fat" && (props.routeActive || selectedPlace === "portal");
  const inBlood = selectedPlace === "portal" && (fitMeal || wide === props.id);
  const trip = useFoodJourney(inBlood, mealBlood, mark?.bloodAt, props.freeze, mark?.bloodFrom);
  const fromLobule = useMemo(() => {
    if (!trip.origin || props.id !== "meal" || portion === "Fat") return;
    const d = studyFor("liver", trip.origin, "meal", props.series.recipe === "mixed");
    if (
      d?.kind === "sinusoids" &&
      !d.replay &&
      d.canal === undefined &&
      d.portalCargo === (portion === "Protein" ? "amino" : "glucose")
    )
      return trip.origin;
  }, [trip.origin, props.id, props.series.recipe, portion]);
  const fitDuct = wide === "duct" && !props.focus && props.id === "meal" && !monitoring && !survey;
  // Selection belongs to the study. This anchor changes only when Frame is
  // pressed, so inspecting an adjacent wall never drags the camera after it.
  const [branchFrame, frameBranch] = useState(mark?.zone.match(/^vessel-(FJ\d{1,5}M?)$/)?.[1] ?? "");
  const atBranch =
    depth?.kind === "oxygen-loop" && branchFrame && (!depth.branches || depth.branches.has(branchFrame))
      ? branchFrame
      : "";
  useEffect(() => {
    if (!depth) frameBranch("");
  }, [!!depth]);
  useEffect(() => {
    const clip = props.clip;
    if (!clip || !atBranch) return;
    const held = clip.current;
    // Looking at another vessel pauses the sample. Deliberately moving
    // its replay brings that sample back into view.
    return clip.watch(() => {
      if (clip.playing || clip.current !== held) frameBranch("");
    });
  }, [props.clip, atBranch]);
  const zone = atBranch
    ? "vessel-" + atBranch
    : depth?.isletNetwork
      ? "islet-network"
      : depth?.hepatocyte
        ? depth.hepatocyte
        : depth?.kind === "bile-pouch" && depth.lumen
          ? "through-neck"
          : depth?.kind === "gas-cell"
            ? byCarbon
              ? "with-carbon"
              : "gas-cell"
            : depth?.kind === "bsep"
              ? nearBsep
                ? "salt-pocket"
                : "bsep-fold"
              : depth?.kind === "canaliculus"
                ? grooveView
                : depth?.kind === "foam-cell"
                  ? rideLDL
                    ? "ldl-pocket"
                    : "artery-wall"
                  : depth?.kind === "cone-signal"
                    ? coneLook
                    : depth?.kind === "pleural-film"
                      ? "along-pleura"
                      : depth?.kind === "pleura"
                        ? "pleural-section"
                        : cast && !close
                          ? "ventricles"
                          : lungWall
                            ? "surface"
                            : depth?.elbow
                              ? (depth.elbow.left ? "left-arm" : "right-arm") +
                                (depth.elbow.turn !== undefined ? "-turn" : depth.elbow.zoom ? "-joint" : "")
                              : depth?.kind === "ribosome"
                                ? withUnit
                                  ? "amino-ride"
                                  : "ribosome"
                                : depth?.waterStep
                                  ? "one-crossing"
                                  : fitMeal
                                    ? "meal-route"
                                    : fitDuct
                                      ? "duct-route"
                                      : depth?.followFat
                                        ? "with-fat"
                                        : oilPair
                                          ? "paired-drops"
                                          : depth?.kind === "taste-path"
                                            ? atEar
                                              ? "taste-ear"
                                              : "taste-path"
                                            : depth?.kind === "smell-contact"
                                              ? "smell-contact"
                                              : depth?.kind === "smell-relay"
                                                ? "smell-relay"
                                                : depth?.kind === "smell-bulb"
                                                  ? closeBulb
                                                    ? "bulb-detail"
                                                    : "smell-bulb"
                                                  : branch
                                                    ? atBed
                                                      ? cellClock
                                                        ? "cell-pair"
                                                        : "muscle-pair"
                                                      : lumenAt !== undefined
                                                        ? "lumen-pair"
                                                        : "artery-pair"
                                                    : nasal
                                                      ? "air-" + depth.airwayView
                                                      : depth?.kind === "salivary"
                                                        ? "in-parotid"
                                                        : depth?.papilla
                                                          ? "at-papilla"
                                                          : depth?.kind === "chew" && depth.cheek
                                                            ? "cheek"
                                                            : depth?.kind === "chew" && aboveJaw
                                                              ? "above-jaw"
                                                              : heartVisit
                                                                ? heartVisit.zone
                                                                : fillingPair
                                                                  ? "paired-filling"
                                                                  : atSac && gasLens && !seat
                                                                    ? wallClose
                                                                      ? "cross-wall"
                                                                      : "cross-sac"
                                                                    : atSac && seat
                                                                      ? "aboard-" +
                                                                        (wallClose ? "wall-" : "sac-") +
                                                                        seat
                                                                      : depth?.kind === "vessel-wall" &&
                                                                          depth.lumen
                                                                        ? "wall-current"
                                                                        : viewpoint;
  const inStep = heldStride && props.focus === "muscle" && !depth;
  const treadmill =
    props.id === "run" &&
    (inStep || !props.focus) &&
    props.stage < 0 &&
    !depth &&
    !branch &&
    !survey &&
    (inStep || zone === "surface") &&
    // The initial sample already carries the requested workload. The
    // first step belongs to the interval after this resting sample.
    props.frame.time > 0 &&
    props.frame.exercise > 0;
  useLayoutEffect(() => {
    if (!props.focus) holdStride(props.preview === "muscle" && treadmill);
  }, [props.focus, props.preview, treadmill]);
  const stepping = treadmill && !standing;
  const drinking = props.id === "drink" && drinkIntake(props.visits.here.wholeMetric);
  const material =
    props.id === "meal"
      ? mealCrossing(props.frame, portion)
      : drinking && inTransit(props.frame, "water")
        ? "water"
        : undefined;
  const mixed = props.digestion.mixed;
  const intakeStudy = useMemo(
    () => (material ? studyFor("gut", "villus~~~" + material, props.id, mixed) : null),
    [material, mixed, props.id],
  );
  const followUptake = !!intakeStudy?.transfer;
  // The experiment selection survives an in-place inspection. A meal's
  // sugar and protein go first to the liver. Fat follows lymph to a vein.
  const destination = mealLocation(props.visits.here.wholeMetric ?? undefined);
  const downstream =
    props.id === "meal" &&
    wide !== "meal" &&
    !fitMeal &&
    (destination === "portal" || (destination === "lymph" && mixed && portion === "Fat"));
  const experimentPair = useMemo(
    () => liveSections(props.id, portion, followUptake, downstream, drinking),
    [props.id, portion, followUptake, downstream, drinking],
  );
  // The landmarks and live tissue windows share the same margins.
  // A link with the other tissue clock came from the two-window view.
  const naming = inspectingMuscle || lungWindow;
  const [namedWindows, setNamedWindows] = useState<boolean | undefined>(
    (props.preview === "muscle" || props.preview === "lungs") && mark?.fibreAt !== undefined
      ? true
      : undefined,
  );
  useLayoutEffect(() => {
    if (!naming || selection) setNamedWindows(undefined);
  }, [naming, selection]);
  const showWindows = props.windows && (!naming || (namedWindows ?? !!props.selectedSection));
  const canWatch =
    sectionLayout !== "small" &&
    props.stage < 0 &&
    !organ &&
    !depth &&
    !bodySection &&
    !monitoring &&
    !survey &&
    !props.routeActive &&
    !selection &&
    (!selectedPlace || selectedPlace === "digesting" || downstream) &&
    (!props.preview ||
      ((!props.view || inspectingMuscle) && experimentPair.some(({ region }) => region === props.preview)));
  const offerPair = canWatch && maximized;
  const pairButton = canWatch && !props.preview && sectionLayout === "compact";
  const runningLabels =
    props.id === "run" &&
    !props.focus &&
    !props.preview &&
    !depth &&
    !survey &&
    zone === "surface" &&
    props.stage < 0;
  // Compare the paired muscle samples on the same scale, including when pumping changes.
  const legTrace = runningLabels && !allLabels ? traceLeg : undefined;
  const legSite = legWall(legTrace, chosenLegWall)?.id ?? "";
  const tracedRoom = routeChamber(legTrace, legSite);
  const lungRoute = legWall(legTrace, legSite)?.lung;
  const lungPanelStudy = useMemo(
    () => (lungRoute ? studyFor("heart", address("lung-loop", "leg", lungRoute), "run") : null),
    [lungRoute],
  );
  const [isolateRoom, setIsolateRoom] = useState(!!mark?.isolateRoom);
  const heartBar = useRef<HTMLInputElement>(null);
  const pumpStudy = useMemo(
    () => (tracedRoom ? studyFor("heart", address("chambers", "leg", tracedRoom), "run") : null),
    [tracedRoom],
  );
  useEffect(() => {
    if (!tracedRoom && depth?.parent !== "leg") setIsolateRoom(false);
  }, [tracedRoom, depth?.parent]);
  // Keep the first whole-body draw independent of up to three
  // detailed scenes. The previews are already usable. Entering a
  // view goes straight there, even while the pictures are loading.
  const warmSection = useRef<((n: number) => (() => boolean) | undefined) | null>(null);
  // A switch of experiment keeps this component mounted. A linked air
  // sac says nothing about whether a stomach is ready to draw.
  const sectionSet = experimentPair[0].key;
  const [readySections, setReadySections] = useState({ key: sectionSet, count: 0 });
  const started = readySections.key === sectionSet ? readySections.count : 0;
  const sectionsShown = props.watchingHome && !legTrace ? started : 3;
  const livePump = runningLabels && !legTrace && !allLabels && offerPair && props.windows;
  const mealPump = trip.active && trip.available && props.windows;
  const foodHeart = mealPump ? foodPassage(trip.clock.current) : undefined;
  const needsCycle =
    mealPump ||
    depth?.kind === "oxygen-loop" ||
    runningLabels ||
    !!legTrace ||
    heartWindow ||
    (props.preview === "brain" && !props.watch?.active) ||
    pumping ||
    conduction ||
    heartSurface ||
    cardiac ||
    !!props.watch?.replay;
  const [cycleState, setCycleState] = useState("loading");
  const beatReady = useCallback(() => setCycleState("ready"), []);
  const beatFailed = useCallback(() => setCycleState("error"), []);
  useEffect(() => {
    if (!needsCycle) setCycleState("loading");
  }, [needsCycle]);
  const beatCycle = useCycle(needsCycle, props.frame, beatReady, beatFailed);
  const needsRidges =
    !!tracedRoom ||
    depth?.kind === "chambers" ||
    arch ||
    bodySection?.kind === "chambers" ||
    !!props.watch?.replay?.chest;
  // Start loading the interior while looking at the outside. The
  // surface and its control stay usable while that request is pending.
  const warmRidges =
    mealPump ||
    livePump ||
    needsRidges ||
    wallKind === "chambers" ||
    props.activeSample?.study.kind === "chambers";
  const [ridgeState, setRidgeState] = useState(ridgesReady() ? "ready" : "loading");
  useEffect(() => {
    if (!warmRidges) return;
    let active = true;
    prepareRidges().then(
      () => {
        if (active) setRidgeState("ready");
      },
      () => {
        if (active) setRidgeState("error");
      },
    );
    return () => {
      active = false;
    };
  }, [warmRidges]);
  const [glomerulusState, setGlomerulusState] = useState(glomerulusReady() ? "ready" : "loading");
  const waterPair = offerPair && props.windows && props.id === "drink" && !drinking;
  // While a particular vessel is selected, make space for its own
  // explanation and local sample. Clearing restores the same pair.
  const together =
    offerPair && showWindows && !legSite && (!waterPair || glomerulusState === "ready")
      ? experimentPair
      : undefined;
  const branchExample = together && livePump ? arteryExample : null;
  const sugarSite =
    together && mealResponse && !props.preview && !selectedPlace && !downstream && sensitivity?.compareRing
      ? mealSite(props.reference, props.frame, sugarPick.site)
      : undefined;
  useEffect(() => {
    if (!sugarSite) {
      replayEntry.current = false;
      if (!mealResponse || selectedPlace === "digesting") {
        sugarAt.current = 1;
        if (sugarPick.site) selectSugar({ part: "", site: "" });
      }
    }
  }, [mealResponse, !!sugarSite, sugarPick.site, selectedPlace]);
  const bloodTrial =
    together && livePump && (props.series.trial === "hemoglobin" || props.series.trial === "ferritin")
      ? props.series.trial
      : null;
  // The whole lungs and the magnified wall share one breath. Move its
  // volume control next to the air sac when the sample is present.
  const breathAtSac =
    lungWindow && together?.[0].key === "air" && sectionsShown > 0 && !branchExample && !bloodTrial;
  function scrubBreath(phase: number) {
    live.current.moving = false;
    props.freeze();
    airPhase.current = phase;
  }
  const returnedBlood = props.metric === "venousContent";
  const selectedBlood = bloodTrial === "hemoglobin" && /^current-[789]$/.test(bloodPart) ? "" : bloodPart;
  useEffect(() => {
    if (!bloodTrial && (!bloodInput(props.series.trial) || props.id !== "run")) selectBloodPart("");
  }, [bloodTrial, props.series.trial, props.id]);
  useEffect(() => {
    selectOverviewPart(null);
  }, [branchExample]);
  const branchPart =
    branchExample === "ldl" && (overviewPart === "cap" || overviewPart === "plaque") ? null : overviewPart;
  const inset =
    props.activeSample?.study.kind === "chambers" && (ridgeState !== "ready" || cycleState !== "ready")
      ? undefined
      : props.activeSample;
  const overviewPump = useMemo(
    () =>
      sectionsShown >= 3 && livePump && ridgeState === "ready" && cycleState === "ready"
        ? studyFor("heart", "chambers~exercise", "run")
        : undefined,
    [sectionsShown, livePump, ridgeState, cycleState],
  );
  const companion = props.onBodyLink;
  const showContext = !!companion && !together && sectionLayout === "wide";
  const slimContext = !!companion && maximized && !together && sectionLayout === "compact";
  const nextTissue = companion && (
    <button
      type="button"
      className="followBody"
      onClick={companion.open}
      aria-label={"Select " + companion.title.toLowerCase() + " in place"}
      title={"Select " + companion.title.toLowerCase() + " without leaving the body"}
    >
      {slimContext && <small>{companion.cue}</small>}
      <span>
        See {companion.title.toLowerCase()} <ChevronRight size={14} />
      </span>
    </button>
  );
  const finding = !monitoring && props.followFinding;
  const compareAt = (muscle: boolean) => {
    setAtBed(muscle);
    chooseLayer(null);
    setLumenStation(undefined);
    showAll(null);
    props.watch?.switch(false);
    props.trace("branchSupply");
  };
  const openArtery = () => compareAt(false);
  const pairChoice = together && props.changeCondition ? conditionFor(props.series) : undefined;
  const tissueAtLeg = useMemo(() => legSample(legTrace, legSite, stepping), [legTrace, legSite, stepping]);
  function followLeg(next?: LegTrace) {
    directWall.current = false;
    const matching =
      next && next !== legTrace
        ? lungRoute
          ? lungEnd[next]
          : tracedRoom
            ? heartEnd[next]
            : legWall(legTrace, legSite)?.other
        : "";
    pickLegWall(matching ?? "");
    setTraceLeg(next === legTrace ? undefined : next);
  }
  const tint =
    active && (active === "stomach" || active === "water" || props.rest[active] <= 0)
      ? display(props.frame, active) + " " + readings[active][1]
      : active
        ? (props.frame[active] / props.rest[active]).toFixed(2) + "× rest"
        : "";
  useEffect(() => {
    if (selection && (savedClose.current || returnToPart.current === selection.id || sameLoop)) {
      savedClose.current = false;
      setClose(selection.id);
    } else setClose("");
    if (!depth) returnToPart.current = "";
    setFilter("");
  }, [selection, inside, inspectingMuscle]);
  // Keep cuts, context and chosen viewpoints through cross-organ jumps.
  // Starting an experiment again clears both the fittings and the controls.
  const formerExperiment = useRef(props.experiment);
  useEffect(() => {
    if (formerExperiment.current === props.experiment) return;
    formerExperiment.current = props.experiment;
    trip.close();
    setOpenings({});
    labelAnatomy(false);
    directWall.current = false;
    setTraceLeg(undefined);
    pickLegWall("");
    seeInlets(false);
    lookAroundBladder(undefined);
    seeCava(false);
    seeAtrialWall(false);
    approachWall(0);
    showBulb(false);
    showOrigins("");
    travelArch(undefined);
    turnChest(false);
    faceValve(false);
    travelTrunk(0.5);
    showPairOfVeins("la-left");
    approachVein(0.5);
    frameKidneys(false);
    followTube("");
    gastricTime.current = 0;
    setFades({});
    setTractCut(100);
    setMealCut(100);
    setBowelCut(100);
    slideKidney(0);
    slideBrain(0);
    seeSpaces(false);
    showNormalPulse(false);
    setNeck(false);
    setClose("");
    showAll(null);
    showFrontEyes(false);
    seeSignal("conduction");
    stepAt.current = 0.08;
    strideAt.current = 0.08;
    holdStride(false);
    stand(false);
    seeLegs(false);
    setSlowWalk(true);
    magnifyCalf(false);
    lastChannel.current = "calf";
    lookAt("route");
    setSampleZoom("cycle");
    seeVas(undefined);
    seeLining(false);
    setInsideJunction(false);
    seeCellSpot("adrenal-cell");
    magnifyBead(true);
    magnifyOriginal(false);
    magnifySent(true);
    lookCoil(false);
    lookPatch(false);
    lookAdr("gland");
    seeBend("duodenum");
    travelDuct(false);
    showAcidGate(false);
    seeSide("principal-cell");
    setPeptideView("peptide-cell");
    seePore("file");
    setAcrossDuct("");
    setRideDrop(false);
    setLobeClose(false);
    setBrushZoom("lining-cell");
    setTube("section");
    showFilling(false);
    seeWall(false);
    seeGas(false);
    boardCell(0);
    goInHeart("");
    behindCell(0);
    seeFibre(false);
    setTravelCell(false);
    rideRelease(false);
    travelWithUnit(false);
    followLDL(false);
    trackNutrient(false);
    withCurrent("");
    setCapillary("");
    seeSlit(false);
    frameChest(false);
    passage.current = 0.512;
    isletAt.current = 0.36;
    filmAt.current = 0.42;
    skinAt.current = 0;
    waterAt.current = 0.21;
    setWaterView("");
    across.current = 0.34;
  }, [props.experiment]);
  // These interiors surround the camera. A larger frame can extend under
  // the controls without cropping an isolated specimen or a data plot.
  const surrounds =
    !!depth &&
    (depth.kind === "antrum" ||
      depth.kind === "tunnel" ||
      inAirway ||
      downTube ||
      (airDuct && (lookDuct || mouth > 0)) ||
      inStomach ||
      receivingView ||
      inColon ||
      !!heartVisit ||
      insideArch ||
      (outlet && !valveView) ||
      bendTip ||
      withinBend(zone));
  const immersed = maximized && surrounds;
  const fromSection = depth?.kind === "tunnel" && depth.parent.startsWith("passage~");
  const selectedInSection = depth?.kind === "passage" && depth.targetGroup === "villi";
  const selectedInPassage =
    immersed && depth?.kind === "tunnel" && depth.targetGroup === "villi" && !onTip && !atContact;
  const Opening = canTrace || (immersed && (inColon || submerged || inAirway)) ? "div" : "label";
  useEffect(() => {
    hideTools(false);
  }, [immersed, props.view]);
  useEffect(() => {
    if (!maximized) return;
    if (props.stage >= 0 && !depth) {
      maximize(false);
      return;
    }
    function close(e: KeyboardEvent) {
      // Escape in search can synchronously close the dialog before
      // bubbling here. It has already handled this press.
      if (e.defaultPrevented || document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        if (immersed && quietRoom) hideTools(false);
        else maximize(false);
      }
      if (
        immersed &&
        e.key.toLowerCase() === "h" &&
        !e.repeat &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !(e.target instanceof HTMLElement && e.target.closest("input,textarea,select,[contenteditable]"))
      ) {
        e.preventDefault();
        hideTools((q) => !q);
      }
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [maximized, props.stage, !!depth, immersed, quietRoom]);
  const crossing = depth?.kind === "slit";
  const passed = props.clip;
  const band = depth?.kind === "sarcomere";
  const pulling = band && !props.knee;
  const contraction = useRef(resumePhase("sarcomere", 0.18));
  const protein = depth?.kind === "proteolysis";
  const peptideAt = useRef(resumePhase("proteolysis", 0.34));
  const splitMoment = oilPair && !depth?.target && props.frame.splitting > 0 && props.frame.gutFat > 0.05;
  const mixMoment = splitMoment
    ? 0.76
    : protein
      ? proteinMoment(depth.target, props.frame)
      : depth?.kind === "mixing"
        ? mixStep(depth.target, props.frame)
        : undefined;
  const pairedDelivery = paired && props.metric === "action";
  const uptakeWindow = monitoring && !paired && !!props.watch?.effect;
  const closeSite = pairedDelivery && props.sensitivity?.site;
  const atRing = closeSite ? sampleAtSite(closeSite) : undefined;
  const samples = atRing ? [props.frame, props.reference].map((f) => recruitment(f, 1)) : [];
  const mealReachingCell = samples.some((r) => r.sugar);
  const hasTransfer = atRing && samples.some((r) => r.sugar && atRing.index < r.recruited);
  const compareRing = pairedDelivery && pairedRing(props.reference, props.frame, props.sensitivity?.match);
  const entryStart = props.watchingHome && !depth ? 0.89 : 0.27;
  const deliveryAt = useRef(
    depth?.storeRing
      ? 1
      : pairedDelivery
        ? Math.max(closeSite ? 0.76 : 0, mark?.moment ?? 0.88)
        : uptakeWindow
          ? (mark?.moment ?? (props.watchingHome ? entryStart : 0.2))
          : Math.max(trackedGlucose(sampleZoom) ? 0.76 : 0, resumePhase("uptake", entryStart)),
  );
  const delivery = depth?.kind === "uptake";
  const sugarRide = delivery ? trackedGlucose(sampleZoom) : undefined;
  const passStep = (forward: boolean) => {
    props.freeze();
    const t = Math.round(deliveryAt.current * 100);
    const stops = sugarRide ? crossingStops(sugarRide.id) : [0, 12, 16, 20, 24, 41, 53, 73, 83, 89, 100];
    const next = forward
      ? (stops.find((k) => k > t) ?? stops[0])
      : (stops.reverse().find((k) => k < t) ?? stops[0]);
    deliveryAt.current = next / 100;
  };
  const enteringMuscle =
    depth?.kind === "reserve" && props.id === "meal" ? recruitment(props.frame, 1) : undefined;
  const exchangingLiver =
    depth?.kind === "lobule" && props.id === "meal" ? cargoAt("glucose", props.frame).direction : 0;
  const selectedSugar = delivery ? sampleAtSite(depth.target) : undefined;
  const fibreSample = enteringMuscle ? sampleAtSite(depth?.target ?? "") : undefined;
  // Start at a site which actually receives a carrier in the usual
  // example. Use that same example for the address on either setting.
  const usualSites =
    enteringMuscle && sensitivity?.half
      ? recruitment(props.reference, 1).recruited
      : enteringMuscle?.recruited;
  const fibreProbe = fibreSample ?? glucoseSamples[Math.min(5, Math.max(0, (usualSites ?? 1) - 1))];
  const atFibre =
    !!enteringMuscle && (depth?.parent === "blood-trip" || !!fibreSample || depth?.target === "action");
  const sugarLens = sugarRide ?? sampleAtSite(sampleZoom);
  const ringViews = sugarLens && sugarLens !== selectedSugar ? [sugarLens, selectedSugar] : [selectedSugar];
  // The surface and cell replays are independent after entry. Re-seed
  // only on direct entry. Opening a shared close-up must not replace
  // the visitor's saved local time or heart cut with the parent stop.
  const releaseClip = useRef<SceneClock | undefined>(undefined);
  useLayoutEffect(() => {
    if (depth?.isletBurst && releaseClip.current) isletAt.current = releaseClip.current.current;
    releaseClip.current = depth?.kind === "beta-release" ? props.clip : undefined;
  }, [depth?.kind, depth?.isletBurst, props.clip]);
  const priorSignalFocus = useRef(props.focus);
  useLayoutEffect(() => {
    const entered = !priorSignalFocus.current && !!props.focus;
    priorSignalFocus.current = props.focus;
    const route = props.watch?.replay;
    if (!route || !entered) return;
    const valve = route.chest;
    if (valve && depth?.kind === "chambers" && depth.target === signalPart(valve, "heart"))
      setOpenings((old) => ({ ...old, chambers: 100 - viewForValve(valve) }));
    const phase = signalProgress(route.index, route.clock.current);
    if (route.stage.metric === "mealMuscle" && depth?.kind === "branch-tip") props.clip?.seek(phase);
    if (route.stage.metric === "action" && delivery) deliveryAt.current = phase;
    if (route.stage.metric === "release") {
      if (depth?.kind === "islet") isletAt.current = phase;
      if (depth?.kind === "beta-release") props.clip?.seek(phase);
    }
    if (depth?.insulinInflow) {
      setSector(0);
      seeTract(true);
      props.clip?.seek(phase);
    }
    if (route.stage.metric === "liverInsulin" && depth?.kind === "insulin-capture") props.clip?.seek(phase);
  }, [props.focus]);
  const [admittedSugar, setAdmittedSugar] = useState("");
  const dropBar = useRef<HTMLInputElement>(null),
    dropLabel = useRef<HTMLSpanElement>(null),
    dropAt = useRef(resumePhase("mixing", 0.36));
  const approach = useRef<HTMLInputElement>(null),
    approachValue = useRef(0),
    travelTo = useRef((percent: number) => {});
  const respiratoryBar = useRef<HTMLDivElement>(null),
    airPhase = useRef(
      depth?.kind === "pleural-film" ||
        depth?.kind === "pleura" ||
        depth?.airPair ||
        nasal ||
        lungWindow ||
        breathing ||
        lungPanel ||
        airway ||
        airDuct ||
        atSac ||
        (monitoring && oxygenResponse)
        ? (mark?.moment ?? 0.16)
        : (mark?.airAt ?? 0.16),
    );
  const lungHost = useRef<HTMLDivElement>(null);
  const guideHost = useRef<HTMLDivElement>(null);
  const pullLabels = useRef<HTMLDivElement>(null);
  const joints = selection?.key === "muscle" && !depth ? pullSites(selection.id) : [];
  const marker = useRef<HTMLDivElement>(null);
  const [nearTorso, showTorso] = useState(false);
  const frameTorso = useRef(() => {});
  const branchLens = useRef<HTMLElement>(null);
  const mountLens = (el: HTMLElement | null) => {
    branchLens.current = el;
  };
  const muscleLens = useRef<HTMLButtonElement>(null);
  const fibreLens = useRef<HTMLDivElement>(null);
  const fibreBar = useRef<HTMLInputElement>(null);
  const sampledMuscle =
    inspectingMuscle &&
    props.id === "run" &&
    maximized &&
    !!props.siteAction &&
    selection?.key === "muscle" &&
    !props.pullSite;
  function approachMuscle() {
    if (!selection) return;
    if (inspectingMuscle) {
      savedClose.current = true;
      props.enter();
    }
    setClose(selection.id);
  }
  const beyond = useRef<HTMLButtonElement>(null);
  const nameTag = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null),
    root = useRef<HTMLDivElement>(null),
    zoom = useRef((n: number) => {}),
    live = useRef({
      ...props,
      moving: props.moving || waterPlayback.playing,
      admittedSugar,
      ring,
      ringSection,
      trip,
      needsRidges,
      inset,
      together,
      branchExample,
      sugarSite,
      sugarPick,
      bloodTrial,
      returnedBlood,
      selectedBlood,
      branchPart,
      overviewPump,
      sectionsShown,
      runningLabels,
      allLabels,
      intakeStudy,
      legTrace,
      legSite,
      tissueAtLeg,
      pumpStudy,
      tracedRoom,
      lungPanelStudy,
      isolateRoom,
      savedTrace: traceLeg,
      savedWall: chosenLegWall,
      branch,
      cellClock,
      lumenAt,
      selectedLayer,
      localArea,
      stepping,
      survey,
      heartWindow,
      pumpWindow,
      slowWalk,
      detail: false,
      tractOpen,
      openInPlace,
      lens,
      reveal,
      isolated,
      selection,
      zone,
      lowered,
      archAt,
      veinAt,
      trunkAt,
      opening,
      through,
      openOnSurface,
      renalPanel,
      brainPanel,
      cast,
      normalPulse,
      tubeSite,
      seeArrival,
      lungWall,
      stomachSurface,
      requiresAtlas,
      enterWall,
    });
  const detail =
    !props.focus &&
    !monitoring &&
    // Selecting an organ keeps the experiment camera. Framing a region
    // or entering the organ is an explicit next step.
    wide !== props.id &&
    (props.id === "meal" || props.id === "drink");
  live.current = {
    ...props,
    moving: props.moving || waterPlayback.playing,
    admittedSugar,
    ring,
    ringSection,
    trip,
    needsRidges,
    inset,
    together,
    branchExample,
    sugarSite,
    sugarPick,
    bloodTrial,
    returnedBlood,
    selectedBlood,
    branchPart,
    overviewPump,
    sectionsShown,
    runningLabels,
    allLabels,
    intakeStudy,
    legTrace,
    legSite,
    tissueAtLeg,
    pumpStudy,
    tracedRoom,
    lungPanelStudy,
    isolateRoom,
    savedTrace: traceLeg,
    savedWall: chosenLegWall,
    branch,
    cellClock,
    lumenAt,
    selectedLayer,
    localArea,
    stepping,
    survey,
    heartWindow,
    pumpWindow,
    slowWalk,
    detail,
    tractOpen,
    openInPlace,
    lens,
    reveal: lungWall ? lungAt : renalPanel ? kidneyAt : brainPanel ? brainAt : reveal,
    isolated,
    selection,
    zone,
    lowered,
    archAt,
    veinAt,
    trunkAt,
    through: downTube ? through : undefined,
    opening: onTube
      ? tubeCut
      : inDuct
        ? ductTravel
        : bodySection
          ? bodyCut
          : stomachSurface
            ? 0
            : swallowing && !props.swallow?.filling
              ? swallowCut
              : opening,
    openOnSurface,
    renalPanel,
    brainPanel,
    cast,
    normalPulse,
    tubeSite,
    seeArrival,
    lungWall,
    stomachSurface,
    requiresAtlas,
    enterWall,
  };
  const bloodMap = inBlood;
  const total = props.shares.reduce((a, [key]) => a + props.frame[key], 0);
  const showBar =
    !props.swallow?.sequence &&
    (onTube || (props.shares.length > 0 && (!inside || (inspectingMuscle && storedInMuscle)) && !monitoring));
  const renalSplit = props.id === "drink" && renalSection;
  const lowFilter = props.series.trial === "filtration";
  const offerRates = props.waterBalance !== null;
  const rateSplit = props.waterBalance === "kidneys";
  const inspectRate = (rate: WaterRate, phase: number) => {
    live.current.moving = false;
    props.freeze();
    if (!depth && !props.windows) props.showWindows(true);
    waterAt.current = phase;
    showFiltrate(nephronBar.current, phase);
    props.trace(rate);
  };
  const heading = bladderSection
    ? "Urine made"
    : props.focus || renalSplit
      ? "Both kidneys filter"
      : props.id === "meal"
        ? "This meal"
        : props.id === "drink"
          ? "This drink"
          : "Water lost";
  const [lungSurface, setLungSurface] = useState<T.BufferGeometry>();
  const [atlasState, setAtlasState] = useState("loading"),
    [context, setContext] = useState("loading"),
    [percent, progress] = useState(0);
  // Have the main-bronchus stop available by the time the user enters.
  // The airway screen handles any load error when it opens.
  const showCompanion = !!depth?.airPair;
  useEffect(() => {
    if (showCompanion || branchId) void prepareCast().catch(() => {});
  }, [showCompanion, branchId]);
  const [nasalState, setNasalState] = useState(noseReady() ? "ready" : "loading");
  useEffect(() => {
    if (
      !lungWindow &&
      depth?.kind !== "flavor" &&
      depth?.kind !== "air-entry" &&
      depth?.kind !== "smell-bulb"
    )
      return;
    let here = true;
    // Reaching a branch from the windpipe reuses the same scene. The
    // map and waypoints still need a render when their own data arrives.
    if (inAirway && !castReady()) setNasalState("loading");
    Promise.all([prepareNose(), ...(inAirway ? [prepareCast()] : [])]).then(
      () => {
        if (here) setNasalState("ready");
      },
      () => {
        if (here) setNasalState("error");
      },
    );
    return () => {
      here = false;
    };
  }, [depth?.kind, inAirway, lungWindow]);
  const [nerveState, setNerveState] = useState(nervesReady() ? "ready" : "loading");
  useEffect(() => {
    if (depth?.kind !== "nerves" && depth?.kind !== "taste-path") return;
    let active = true;
    prepareNerves().then(
      () => {
        if (active) setNerveState("ready");
      },
      () => {
        if (active) setNerveState("error");
      },
    );
    return () => {
      active = false;
    };
  }, [depth?.kind]);
  const [armState, setArmState] = useState(touchReady() ? "ready" : "loading");
  useEffect(() => {
    if (depth?.kind !== "touch" && (organ !== "brain" || depth)) return;
    let active = true;
    prepareTouch().then(
      () => {
        if (active) setArmState("ready");
      },
      () => {
        if (active) setArmState("error");
      },
    );
    return () => {
      active = false;
    };
  }, [depth?.kind, organ]);
  const [kidneyLoaded, setKidneyLoaded] = useState(renalReady);
  const needsKidney = depth?.kind === "kidney" || renalSection;
  useEffect(() => {
    if (needsKidney && !kidneyLoaded) prepareKidneys().then(() => setKidneyLoaded(true));
  }, [needsKidney, kidneyLoaded]);
  const [pelvicState, setPelvicState] = useState(pelvicReady() ? "ready" : "loading");
  useEffect(() => {
    if (depth?.kind !== "pelvis") return;
    let alive = true;
    preparePelvis().then(
      () => {
        if (alive) setPelvicState("ready");
      },
      () => {
        if (alive) setPelvicState("error");
      },
    );
    return () => {
      alive = false;
    };
  }, [depth?.kind]);
  useEffect(() => {
    if (!waterPair && depth?.kind !== "glomerulus" && depth?.kind !== "nephron") return;
    let alive = true;
    prepareGlomerulus().then(
      () => {
        if (alive) setGlomerulusState("ready");
      },
      () => {
        if (alive) setGlomerulusState("error");
      },
    );
    return () => {
      alive = false;
    };
  }, [depth?.kind, waterPair]);
  const loadingModel =
    context === "ready" &&
    (depth?.kind === "flavor" || depth?.kind === "smell-bulb" || nasal) &&
    nasalState !== "ready"
      ? nasalState
      : context === "ready" &&
          (depth?.kind === "nerves" || depth?.kind === "taste-path") &&
          nerveState !== "ready"
        ? nerveState
        : context === "ready" && depth?.kind === "touch" && armState !== "ready"
          ? armState
          : context === "ready" && needsRidges && ridgeState !== "ready"
            ? ridgeState
            : context === "ready" && needsKidney && !kidneyLoaded
              ? "loading"
              : context === "ready" && depth?.kind === "pelvis"
                ? pelvicState
                : context === "ready" && (depth?.kind === "glomerulus" || depth?.kind === "nephron")
                  ? glomerulusState
                  : context === "ready" && requiresAtlas
                    ? atlasState
                    : context;
  const waitingForBeat = loadingModel === "ready" && (cardiac || conduction || !!tracedRoom || !!lungRoute);
  const state = waitingForBeat ? cycleState : loadingModel;
  const stomachLocator =
    inStomach && !receivingView && !travelPit && !depth?.target && state === "ready" ? (
      <StomachLocator load={gastricState(props.frame)} position={opening} move={cut} />
    ) : null;
  // Use the final experiment bar and window positions from the first
  // frame. Keep the normal readings view for the no-WebGL fallback.
  const openingHome = props.watchingHome && state === "loading";
  // Coming from the lining can trigger the first full atlas download.
  // Keep the route action in its final place throughout that transition.
  const openingRoute = props.routeActive && state === "loading";
  // Frame the head against its final canvas from the first render.
  const openingAirway = nasal && state === "loading";
  useEffect(() => {
    if (state !== "ready" || sectionsShown === 3 || !together) return;
    // Give the last paint and any requested navigation a turn.
    let request = requestAnimationFrame(() => {
      const compiled = warmSection.current?.(started);
      const done = () => {
        if (!compiled || compiled())
          setReadySections({
            key: sectionSet,
            count: started === 1 && sectionSet !== "air" ? 3 : started + 1,
          });
        else request = requestAnimationFrame(done);
      };
      request = requestAnimationFrame(done);
    });
    return () => cancelAnimationFrame(request);
  }, [state, sectionSet, sectionsShown, started, !!together]);
  // A selected structure can explain itself immediately in the side
  // column or a passage with enough room around the central activity.
  useLayoutEffect(() => {
    if (!maximized || !depth?.target || depth.kind === "oxygen-loop" || state !== "ready") return;
    const info = root.current?.querySelector<HTMLDetailsElement>(".spotInfo");
    if (info && getComputedStyle(info).getPropertyValue("--room-for-detail").trim() === "1") info.open = true;
  }, [maximized, depth?.target, props.view, state]);
  useEffect(() => {
    replayReady?.(state === "ready");
  }, [state, swallowing, replayReady]);
  useEffect(() => {
    const canvas = ref.current!,
      board = root.current!,
      ctl = new AbortController();
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: true });
    } catch {
      setContext("error");
      return;
    }
    const camera = new T.PerspectiveCamera(27, 1, 1, 11000),
      scene = new T.Scene(),
      orbit = new OrbitControls(camera, canvas);
    let tracks: ReturnType<typeof legBlood> | undefined;
    let carrierLens: InteriorScene | undefined;
    let inlet: InteriorScene | undefined, outlet: InteriorScene | undefined;
    let pancreaticOutlet: InteriorScene | undefined;
    let oneCoil: InteriorScene | undefined;
    let arrival: ReturnType<typeof urinaryArrival> | undefined;
    let tubeWall: ReturnType<typeof livingUreter> | undefined;
    let skullBase: ReturnType<typeof cranialBase> | undefined;
    let brainRoute: ReturnType<typeof brainInPlace> | undefined;
    let coronal: ReturnType<typeof brainSection> | undefined;
    let csf: ReturnType<typeof ventricularCast> | undefined;
    let renalFace: ReturnType<typeof openKidneys> | undefined;
    let renalPlanes = new T.Vector2(200, 200);
    let upperAir: ReturnType<typeof upperBreath> | undefined;
    let lungFace: ReturnType<typeof lungSection> | undefined;
    let firstBend: InteriorScene | undefined;
    let swallowTube: ReturnType<typeof bodyEsophagus> | undefined;
    const details = new Map<StudyKind, InteriorScene>();
    let loupes: ReturnType<typeof mealWindows> | undefined;
    let pumpLens: ReturnType<typeof mealWindows> | undefined,
      pumpAt = -Infinity;
    let chestGlass: { id: string; item: ReturnType<typeof chestLens> } | undefined;
    const comparisonLens = new T.PerspectiveCamera(22, 1, 0.1, 1700);
    const oilLens = new T.PerspectiveCamera();

    renderer.setPixelRatio(Math.min(1.65, Math.max(1.12, devicePixelRatio)));
    orbit.enableDamping = true;
    orbit.enablePan = true;
    orbit.zoomToCursor = true;
    orbit.rotateSpeed = 0.68;
    let joins: ReturnType<typeof heartLinks> | undefined;
    let archMotion: ReturnType<typeof chestArch> | undefined;
    let flow: ReturnType<typeof flowLayer> | undefined;
    const nearestSignal = () => {
      if (!flow) return;
      const rect = canvas.getBoundingClientRect();
      const dock = board.querySelector(".signalReplay")?.getBoundingClientRect();
      const footer = dock ? dock.top - (matchMedia(widePhone).matches ? 3 : 79) : rect.bottom;
      const windows = Array.from(board.querySelectorAll(".liveTissue"), (e) => e.getBoundingClientRect());
      return flow.pickSignal(undefined, 0, {
        visible(point) {
          point.project(camera);
          const x = rect.left + (rect.width * (1 + point.x)) / 2,
            y = rect.top + (rect.height * (1 - point.y)) / 2;
          return (
            Math.abs(point.x) < 0.98 &&
            Math.abs(point.y) < 0.98 &&
            y < footer &&
            !windows.some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom + 34)
          );
        },
      });
    };
    let vessels: VesselGraph | undefined;
    let tracedVessels = false;
    let airLink = "";
    let served: ReturnType<typeof suppliedLobe>;
    let supply: BranchMark[] | undefined;
    let pump: ReturnType<typeof heartReturn> | undefined;
    turn.current = () => {
      const delta = camera.position.clone().sub(orbit.target);
      delta.x *= -1;
      delta.z *= -1;
      camera.position.copy(orbit.target).add(delta);
      orbit.update();
    };
    let mealField: ReturnType<typeof absorptionField> | undefined;
    let effects: ReturnType<typeof transfers> | undefined,
      oldCase: Case | undefined,
      wasDetail = false;
    let meshes: BodyMeshes = Object.assign(new Map<Piece, T.Mesh<T.BufferGeometry, T.ShaderMaterial>>(), {
        structures: new Map<string, T.BufferGeometry>(),
        skinDepth: undefined,
        releaseField: () => {},
      }),
      requested = false,
      was: Region | null | undefined,
      oldStage = -2,
      last = 0,
      phase = 0,
      oldResp = -1,
      oldNerve = -1,
      travel = 0,
      distance = 0,
      dirty = true;
    let walker: ReturnType<typeof exercisePose> | undefined,
      anchorIndex = 0;
    let pull: ReturnType<typeof musclePull>;
    let activePull = "";
    let enlarged: T.Mesh<T.BufferGeometry, T.ShaderMaterial> | undefined;
    let lobar: ReturnType<typeof lobeWindow>;
    let sliceWindow: ReturnType<typeof ringWindow> | undefined;
    // A passage can be much taller than a landscape viewport. Store
    // panning in fixed anatomy coordinates and zoom relative to the
    // fitted view, independently of the space occupied by the controls.
    let panDistance = 0;
    const pose = () => {
      const target = orbit.target
        .clone()
        .sub(center)
        .divideScalar(panDistance || distance);
      const position = panDistance
        ? camera.position.clone().sub(orbit.target).divideScalar(distance).add(target)
        : camera.position.clone().sub(center).divideScalar(distance);
      return { position, target };
    };
    let initialOrbit = props.resumeBeat !== undefined ? props.returnOrbit : undefined;
    let initialView = mark;
    let entryPoint: ReturnType<typeof heldBrush>;
    props.bookmark.current = () => {
      const v = pose();
      return (
        "beat=" +
        beatPhase.current +
        (live.current.depth?.kind === "chambers" || live.current.depth?.kind === "coronary-slice"
          ? "&cut=" + live.current.opening
          : "") +
        "&orbit=" +
        [...v.position, ...v.target].map((x) => Number(x.toFixed(7))).join(",") +
        (live.current.depth?.kind === "rhythm" ||
        live.current.depth?.kind === "chambers" ||
        live.current.depth?.kind === "coronary-slice" ||
        live.current.depth?.kind === "myocyte" ||
        live.current.depth?.kind === "heart-band" ||
        live.current.depth?.kind === "coronary-bed" ||
        live.current.heartWindow ||
        (live.current.focus === "heart" && !live.current.depth && live.current.lens === "Surface")
          ? "&angle=" + live.current.zone
          : "")
      );
    };
    type Pose = ReturnType<typeof pose>;
    // A fitted view is independent of the selected part and the route
    // taken to reach it. Close-ups alone are fitted to individual parts.
    const poses = new Map<string, Pose>();
    let activeFit = "",
      experiment = props.experiment;
    const restore = (saved: Pose) => {
      orbit.target
        .copy(saved.target)
        .multiplyScalar(panDistance || distance)
        .add(center);
      if (panDistance)
        camera.position.copy(saved.position).sub(saved.target).multiplyScalar(distance).add(orbit.target);
      else camera.position.copy(saved.position).multiplyScalar(distance).add(center);
      orbit.update();
      dirty = true;
    };
    const anchor = new T.Vector3(),
      kidneyAnchor = new T.Vector3();
    const organBounds = new T.Box3(),
      organProjection = new T.Matrix4();
    const lensBounds = new T.Box3(),
      lensSpan = new T.Vector3();
    const center = new T.Vector3(),
      arr = Array.from(board.querySelectorAll<HTMLButtonElement>(".tag"));
    const pinEnds = arr.map(() => new T.Vector2());
    let lungNames: ReturnType<typeof lungGuide> | undefined;
    let muscleNames: ReturnType<typeof muscleGuide> | undefined;
    function frame(focus: Region | null, keepView = false) {
      // When the inspector opens, the available height changes. Fit to
      // that space without losing the viewer's angle or relative zoom.
      const relative = keepView && distance > 0 ? pose() : null;
      // A drag can leave a small angular velocity after the controls stop
      // emitting changes. Consume it on the outgoing fitted view, after
      // capturing that pose. It must not turn the next specimen as well.
      if (distance > 0) {
        orbit.enableDamping = false;
        orbit.update();
        orbit.enableDamping = true;
      }
      center.set(0, 855, 0);
      let size = Math.max(1890, 1040 / camera.aspect);
      let trayOffset = 0;
      panDistance = 0;
      if (
        focus &&
        meshes.size &&
        (!live.current.depth || live.current.openOnSurface) &&
        !live.current.stomachSurface
      ) {
        const box = new T.Box3();
        const { selection, zone } = live.current;
        if (selection && zone === "close") {
          if (selection.key === "muscle" && live.current.stepping && walker)
            walker.fitMuscle(selection, strideAt.current, box);
          else box.copy(selection.bounds);
          if (pull?.tendon) {
            if (live.current.stepping && walker) {
              const end = new T.Box3();
              walker.fitMuscle(pull.tendon, strideAt.current, end);
              box.union(end);
            } else box.union(pull.tendon.bounds);
          }
          // Leave room for both daughters of the short left main.
          if (selection.id === "surface~left-main") box.expandByScalar(10);
        } else {
          const include: Piece[] = [focus];
          if (focus === "lungs") include.push("airway");
          if (focus === "liver") include.push("pancreaticPouch", "hepatic", "pancreaticBend");
          if (focus === "pancreas") include.push("pancreaticBend", "pancreaticBile", "pancreaticPouch");
          if (focus === "muscle" && live.current.stage < 0) include.push("bones");
          if (focus === "vessels") include.push("veins");
          if (zone === "urinary") include.push("ureters", "bladder");
          if (zone === "portal") include.push("portal", "mesenteric");
          if (zone === "chest") include.push("diaphragm");
          if (zone === "bladder") include.push("kidneys", "inflow", "outlet");

          if (zone === "esophagus") include.push("esophagus", "exit");

          for (const key of include) {
            const m = meshes.get(key);
            // Frame the full pouch even after a meal. A fit during panel
            // layout must not shift the center as the pouch empties.
            if (m && key === "pancreaticPouch") {
              if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
              box.union(m.geometry.boundingBox!);
            } else if (m) box.expandByObject(m);
          }
        }
        box.getCenter(center);
        const v = box.getSize(new T.Vector3());
        // Follow a held muscle without breathing the zoom as its long axis turns.
        if (zone === "close" && selection?.key === "muscle" && live.current.stepping) {
          const span = (pull?.tendon ? selection.bounds.clone().union(pull.tendon.bounds) : selection.bounds)
            .getSize(v)
            .length();
          v.set(span, span, span);
        }
        size =
          Math.max(v.y, v.x / camera.aspect, v.z, 12) *
          (zone === "close"
            ? selection?.key === "muscle"
              ? pull?.tendon
                ? 1.34
                : 1.62
              : 1.27
            : isLayer(focus)
              ? 1.09
              : focus === "lungs"
                ? zone === "chest"
                  ? 1.14
                  : 1.36
                : focus === "liver"
                  ? 1.16
                  : focus === "heart" && zone === "surface"
                    ? canvas.clientWidth >= 1100
                      ? 1.18
                      : 1.24
                    : 1.34);
        if (zone === "ventricles") {
          center.set(-0.65, 1615, -25);
          size = Math.max(124, 139 / camera.aspect);
        }
        if (focus === "face" && zone !== "close") {
          center.set(-0.71, 1572, 9);
          size = Math.max(274, 222 / camera.aspect);
        }
        if (isLandmark(focus) && zone !== "close")
          size = Math.max(size, landmarks[focus].span, (landmarks[focus].span * 0.86) / camera.aspect);
        if (focus === "bladder" && zone === "surface") {
          size *= 1.33;
          center.y += 8;
        }
      }
      if (live.current.zone === "urine-ride") {
        center.set(0, 989, 0);
        size = Math.max(65, 84 / camera.aspect);
        camera.near = 0.12;
      }
      if (live.current.zone === "emptying") {
        center.set(26, 1151, 32);
        size = transferLayout(canvas.clientWidth, canvas.clientHeight).height;
      }
      if (live.current.zone === "breath") {
        center.set(0, 1270, 0);
        size = Math.max(446, 330 / camera.aspect);
      }
      if (live.current.zone === "insulin" || live.current.zone === "oxygen" || live.current.zone === "adh") {
        // Fit the figure between the header and the replay controls.
        const stacked = canvas.clientWidth <= 740 || camera.aspect < 0.9;
        center.set(0, stacked ? 868 : 714, 2);
        size = Math.max(stacked ? 1975 : 2140, 1160 / camera.aspect);
      }
      if (live.current.zone === "meal-route") {
        center.set(0, 1051, 7);
        size = Math.max(994, 567 / camera.aspect);
      } else if (live.current.zone === "duct-route") {
        center.set(0, 1144, 11);
        size = Math.max(724, 462 / camera.aspect);
      } else if (live.current.detail) {
        center.set(0, 1053, 10);
        size = Math.max(555, 490 / camera.aspect);
      }
      const stage = live.current.stage;
      const mode =
        live.current.stomachSurface || isReceiving(live.current.zone)
          ? "cutaway"
          : live.current.openOnSurface
            ? undefined
            : live.current.depth?.kind;
      const downAirway = mode === "bronchiole" && live.current.zone === "bore";
      const insideInlet = mode === "reflux" && live.current.zone === "down-inlet";
      const atContact = (mode === "tunnel" || mode === "bend") && live.current.zone.startsWith("gut-contact");
      const contactLens = atContact && live.current.zone.startsWith("gut-contact-track");
      const atTip =
        atContact ||
        (mode === "bend" && live.current.zone === "bend-tip") ||
        (mode === "tunnel" && live.current.zone.startsWith("gut-tip-"));
      const inBowel = mode === "tunnel" && !atTip,
        atWall = inBowel && live.current.zone === "gut-lining";
      const downDuct = mode === "alveoli" && live.current.zone === "down-duct";
      const atMouth = mode === "alveoli" && live.current.zone.startsWith("at-rim-");
      const chamberEye =
        mode === "chambers"
          ? heartSeat(live.current.zone)
          : (rootLook(live.current.zone) ?? (live.current.zone === "aortic-root" ? rootEye : undefined));
      const inBend = mode === "bend" && withinBend(live.current.zone);
      const inTube =
        mode === "iliac" ||
        mode === "pleural-film" ||
        !!muscleSeat(live.current.zone) ||
        !!bladderSeat(live.current.zone) ||
        insideLoop(live.current.zone) ||
        live.current.zone === "through-neck" ||
        live.current.zone === "wall-current" ||
        live.current.zone === "inside-sinusoid" ||
        live.current.zone === "coronary-stream" ||
        live.current.zone === "in-colon" ||
        live.current.zone === "meal-current" ||
        live.current.zone === "gastric-cavity" ||
        live.current.zone.startsWith("along-pit-") ||
        live.current.zone === "inside-filling" ||
        live.current.zone === "air-inside" ||
        downAirway ||
        downDuct ||
        inBend ||
        live.current.zone === "in-aorta" ||
        atVeins(live.current.zone) ||
        inTrunk(live.current.zone) ||
        (mode === "swallow" && (live.current.zone === "under-folds" || live.current.zone === "with-bite"));
      const inPassage = mode === "antrum" || atMouth || downDuct || downAirway || insideInlet || inBowel;
      const inMeal = mode === "antrum" && live.current.zone.startsWith("at-bite-");
      const sideWall = mode === "antrum" && live.current.zone === "gastric-pits";
      camera.fov =
        live.current.zone === "follow-salt"
          ? 67
          : live.current.zone === "from-vein"
            ? 71
            : inTube
              ? passageEye.fov
              : chamberEye
                ? chamberEye.fov
                : sideWall || atMouth
                  ? 54
                  : atWall
                    ? 52
                    : inPassage
                      ? 72
                      : 27;
      // A local turn ends where the pointer stops. An inertial tail
      // here could swing the point of view away from a selected opening.
      orbit.enableDamping = !inTube && !chamberEye;
      orbit.enablePan = !inPassage && !chamberEye && !inTube;
      orbit.zoomToCursor = !inPassage && !chamberEye && !inTube;
      orbit.minAzimuthAngle = atWall ? 0.83 : inBowel ? -0.155 : inPassage ? -0.29 : -Infinity;
      orbit.maxAzimuthAngle = atWall ? 1.27 : inBowel ? 0.155 : inPassage ? 0.29 : Infinity;
      orbit.minPolarAngle = atWall
        ? 0.68
        : inBowel
          ? Math.PI / 2 - 0.118
          : inPassage
            ? Math.PI / 2 - 0.18
            : 0;
      orbit.maxPolarAngle = atWall
        ? 1.067
        : inBowel
          ? Math.PI / 2 + 0.005
          : inPassage
            ? Math.PI / 2 + 0.115
            : Math.PI;
      if (inMeal) {
        orbit.minAzimuthAngle = -0.78;
        orbit.maxAzimuthAngle = 0.78;
        orbit.minPolarAngle = 0.45;
        orbit.maxPolarAngle = 1.44;
      }
      if (sideWall) {
        orbit.minAzimuthAngle = -1.7;
        orbit.maxAzimuthAngle = -0.97;
        orbit.minPolarAngle = 1;
        orbit.maxPolarAngle = 1.56;
      }
      if (mode === "reflux") {
        camera.near = 0.08;
        if (live.current.zone === "reflux-wall") {
          size = Math.max(15.75, 14.9 / camera.aspect);
          center.set(0, 0, 0);
        } else if (insideInlet) {
          size = 17.42;
          center.set(-1.057, -0.083, 57.35);
        } else {
          size = Math.max(166, 142 / camera.aspect);
          center.set(8, 10, 0);
        }
      } else if (mode === "swallow") {
        const view = live.current.zone;
        if (view === "under-folds" || view === "with-bite") {
          center.set(0, 0, 0);
          size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        } else if (view === "at-wall" && live.current.swallow) {
          center.copy(wallPoint(live.current.swallow.level ?? 130));
          size = Math.max(54, 39 / camera.aspect);
        } else if (view === "follow" && live.current.swallow) {
          center.copy(
            followSwallow(
              live.current.swallow.phase.place,
              live.current.id === "drink",
              live.current.swallow.phase.open,
            ),
          );
          size = Math.max(90, 112 / camera.aspect);
        } else if (view === "chest") {
          center.set(0, 1330, 0);
          size = Math.max(507, 396 / camera.aspect);
        } else if (view === "throat") {
          center.set(-3.8, 1490, 1.65);
          size = Math.max(75, 90 / camera.aspect);
        } else if (view === "oral") {
          center.set(-25, 1524, 17);
          size = Math.max(130, 151 / camera.aspect);
        } else if (view === "entrance") {
          center.set(-15, 1201, 55);
          size = Math.max(202, 225 / camera.aspect);
        } else {
          center.set(0, 1355, 0);
          size = Math.max(566, 408 / camera.aspect);
        }
        camera.near = inTube ? 0.024 : 0.25;
      } else if (mode === "alveoli") {
        size = atMouth
          ? Math.max(1.29, 1.34 / camera.aspect)
          : downDuct
            ? 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360)
            : Math.max(5.1, 7.14 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = downDuct ? 0.015 : 0.045;
        if (downDuct) {
          orbit.minAzimuthAngle = -Math.PI;
          orbit.maxAzimuthAngle = Math.PI;
          orbit.minPolarAngle = 0.04;
          orbit.maxPolarAngle = Math.PI - 0.04;
        }
      } else if (mode === "pleural-film") {
        size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        camera.near = 0.022;
        center.set(0, 0, 0);
        orbit.minPolarAngle = 1.03;
        orbit.maxPolarAngle = 2.12;
        orbit.minAzimuthAngle = -0.75;
        orbit.maxAzimuthAngle = 0.75;
      } else if (mode === "pleura") {
        size = Math.max(10.85, 22.2 / camera.aspect);
        center.set(0.43, -0.12, 0);
        camera.near = 0.05;
      } else if (mode === "bronchiole") {
        const lining = live.current.zone === "lining";
        const profile = filmFleck(live.current.zone);
        const riding = fleckId(live.current.zone);
        size = profile
          ? Math.max(9.1, 21.4 / camera.aspect)
          : downAirway
            ? 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360)
            : riding
              ? Math.max(7.2, 8.6 / camera.aspect)
              : lining
                ? Math.max(12.8, 20 / camera.aspect)
                : Math.max(106, 226 / camera.aspect);
        if (lining) center.set(-30, -5, -12);
        else center.set(profile || downAirway || riding ? 0 : 25, 0, 0);
        camera.near = 0.12;
        if (profile) {
          orbit.enablePan = false;
          orbit.zoomToCursor = false;
          orbit.minAzimuthAngle = -0.55;
          orbit.maxAzimuthAngle = 0.55;
          orbit.minPolarAngle = 1.05;
          orbit.maxPolarAngle = 1.69;
        } else if (riding) {
          orbit.enablePan = false;
          orbit.zoomToCursor = false;
          // Stay above the wet surface while following a small speck.
          orbit.minAzimuthAngle = -1.06;
          orbit.maxAzimuthAngle = 1.06;
          orbit.minPolarAngle = 1.22;
          orbit.maxPolarAngle = 1.93;
        } else if (downAirway) {
          orbit.minAzimuthAngle = -1.29;
          orbit.maxAzimuthAngle = 1.29;
          orbit.minPolarAngle = 0.48;
          orbit.maxPolarAngle = 2.66;
        }
      } else if (mode === "insulin-capture") {
        const near = live.current.zone === "follow-receptor";
        const coat = live.current.zone === "outer-coat";
        size = near
          ? Math.max(46, 48 / camera.aspect)
          : coat
            ? Math.max(79, 87 / camera.aspect)
            : Math.max(98, 102 / camera.aspect);
        center.set(12, near ? 5 : coat ? -25 : -16, coat ? -12 : 0);
        camera.near = 0.075;
      } else if (mode === "uptake") {
        const patch = live.current.zone;
        const track = trackedGlucose(patch);
        const ring = track ?? sampleAtSite(patch);
        if (ring) {
          const { x, z } = finalSite(ring);
          size = track ? Math.max(15.7, 12 / camera.aspect) : Math.max(31, 19 / camera.aspect);
          center.set(x, 0.55, z);
        } else if (patch === "binding") {
          size = Math.max(34, 24 / camera.aspect);
          center.set(-26, 5.6, -1.4);
        } else if (patch === "cell-signal") {
          size = Math.max(55, 54 / camera.aspect);
          center.set(-11, -8, -2.4);
        } else if (patch === "transport") {
          size = Math.max(24, 32 / camera.aspect);
          center.set(12, -0.6, -0.4);
        } else {
          size = Math.max(76, 88 / camera.aspect);
          center.set(0, -8.4, -1);
        }
        camera.near = 0.085;
      } else if (
        mode === "iliac" ||
        live.current.zone === "in-aorta" ||
        atVeins(live.current.zone) ||
        inTrunk(live.current.zone)
      ) {
        center.set(0, 0, 0);
        size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        camera.near = 0.038;
      } else if (mode === "vessel-wall" && inTube) {
        center.set(0, 0, 0);
        size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        camera.near = 0.008;
      } else if (mode === "vessel-wall") {
        size =
          camera.aspect < 0.94 ? Math.max(9.6, 5.85 / camera.aspect) : Math.max(4.95, 9.85 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.025;
      } else if (mode === "oxygen-loop") {
        size = Math.max(851, 551 / camera.aspect);
        center.set(camera.aspect < 1 ? 73 : 12, 1098, -5);
        if (live.current.zone.startsWith("vessel-")) {
          const id = live.current.zone.slice(7);
          const wall =
            meshes &&
            [meshes.get("vessels"), meshes.get("veins")]
              .flatMap((m) => (m ? detailsFor(m.geometry) : []))
              .find((w) => w.id === id);
          if (wall) {
            const span = wall.bounds.getSize(new T.Vector3()).length();
            wall.bounds.getCenter(center);
            size = Math.max(54, 1.33 * span) / Math.min(1, camera.aspect);
          }
        }
        camera.near = 0.23;
      } else if (mode === "lung-loop") {
        size = Math.max(camera.aspect < 1.55 ? 365 : 337, 396 / camera.aspect);
        center.set(0, camera.aspect < 1.55 ? 1284 : 1294, -4);
        camera.near = 0.18;
      } else if (mode === "heart-band") {
        size = Math.max(21.3, 38.4 / camera.aspect);
        center.set(0, 0.58, -0.32);
        camera.near = 0.06;
      } else if (mode === "myocyte") {
        size = Math.max(9.2, 17.2 / camera.aspect);
        center.set(0, 0.25, 0);
        camera.near = 0.045;
      } else if (mode === "coronary-bed") {
        size = Math.max(16.8, 30 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.06;
      } else if (mode === "coronary-slice" && inTube) {
        size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        center.set(0, 0, 0);
        camera.near = 0.08;
      } else if (mode === "coronary-slice") {
        size = Math.max(79, 141 / camera.aspect);
        center.set(0, camera.aspect < 1.4 ? 8 : 0, 0);
        camera.near = 0.05;
      } else if (mode === "head-supply") {
        size = Math.max(568, 536 / camera.aspect);
        center.set(0, 1461, 0);
        camera.near = 0.22;
      } else if (mode === "aorta" && !chamberEye) {
        size = Math.max(205, 161 / camera.aspect);
        center.set(-4, 20, -26);
        camera.near = 0.13;
      } else if (mode === "caval-return") {
        const near = live.current.zone === "caval-inlet";
        size = near ? Math.max(150, 158 / camera.aspect) : Math.max(300, 308 / camera.aspect);
        if (near) center.set(-13, 1284, 18);
        else if (live.current.zone === "renal-cava") {
          center.set(-10, 1211, 14);
          size = Math.max(386, 350 / camera.aspect);
        } else center.set(-17, 1250, 17);
        camera.near = 0.16;
      } else if (chamberEye) {
        size = 2 * chamberEye.radius * Math.tan((camera.fov * Math.PI) / 360);
        center.copy(chamberEye.center);
        camera.near = 0.16;
        orbit.minPolarAngle = 0.022;
        orbit.maxPolarAngle = Math.PI - 0.022;
      } else if (mode === "chambers") {
        // Offset toward the roots, keeping their openings and both
        // ventricles in view as the wall moves through the blood pools.
        camera.fov = 19;
        size = Math.max(145, 135 / camera.aspect);
        center.set(2.2, -14.2, 3.3);
        camera.near = 0.16;
      } else if (mode === "rhythm") {
        if (live.current.zone === "sa-node") {
          size = Math.max(50, 70 / camera.aspect);
          center.set(-45.66, 11, -9.1);
        } else if (live.current.zone === "his-bundle") {
          size = Math.max(93, 116 / camera.aspect);
          center.set(4.7, -42.3, 10.1);
        } else {
          size = Math.max(156, 169 / camera.aspect);
          center.set(-0.75, -12.7, 1);
        }
        camera.near = 0.56;
      } else if (mode === "chromaffin") {
        if (live.current.zone === "nerve-tip") {
          size = Math.max(13.5, 20 / camera.aspect);
          center.set(-0.5, 10.4, 0.2);
        } else if (live.current.zone === "granule-pore") {
          size = Math.max(15.7, 21 / camera.aspect);
          center.set(-0.5, -11.64, 0.05);
        } else {
          size = Math.max(45, 49 / camera.aspect);
          center.set(-0.5, -1.6, 0.27);
        }
        camera.near = 0.08;
      } else if (mode === "principal") {
        const spot = live.current.zone;
        if (spot === "na-channel") {
          size = Math.max(11.9, 16.1 / camera.aspect);
          center.set(-9.14, -0.42, 0.11);
        } else if (spot === "na-pump") {
          size = Math.max(12.96, 18 / camera.aspect);
          center.set(6.86, 0.61, 0.13);
        } else {
          size = Math.max(18.1, 37.2 / camera.aspect);
          center.set(0, 0, 0.09);
        }
        camera.near = 0.046;
      } else if (mode === "pept1") {
        if (live.current.zone === "peptide-pocket") {
          size = Math.max(6.45, 8.2 / camera.aspect);
          center.set(0.17, 0.26, 0.1);
        } else if (live.current.zone === "peptide-release") {
          size = Math.max(5.9, 7.1 / camera.aspect);
          center.set(0, -4, 0.68);
        } else {
          size = Math.max(15.7, 13.6 / camera.aspect);
          center.set(0.19, -0.23, 0.15);
        }
        camera.near = 0.05;
      } else if (mode === "lymph-valve") {
        const up = live.current.zone === "from-vein";
        const close = live.current.zone === "lymph-mouth";
        size = up
          ? Math.max(5.21, Math.min(6.05, 4.46 / camera.aspect))
          : close
            ? Math.max(6.8, 8.6 / camera.aspect)
            : Math.max(15.5, 22 / camera.aspect);
        center.set(close ? 0 : -0.12, up ? 2.18 : close ? 1.78 : 1.32, 0);
        camera.near = 0.025;
      } else if (mode === "trypsin-start") {
        const close = live.current.zone === "activation-link";
        size = close ? Math.max(4.31, 6.86 / camera.aspect) : Math.max(10.9, 15.9 / camera.aspect);
        center.set(close ? 0.74 : 0.89, close ? 0.62 : -0.27, close ? 1.11 : 0.18);
        camera.near = 0.024;
      } else if (mode === "lipase-cut") {
        const close = live.current.zone === "lipase-pocket";
        size = close ? Math.max(4.3, 5.55 / camera.aspect) : Math.max(7.67, 10.7 / camera.aspect);
        center.set(close ? 0 : 1.18, close ? -0.82 : 0, close ? 0.72 : -0.74);
        camera.near = 0.022;
      } else if (mode === "pepsin") {
        const close = live.current.zone === "peptide-bond";
        size = close ? Math.max(2.24, 2.67 / camera.aspect) : Math.max(6.1, 8.73 / camera.aspect);
        center.set(0, close ? 0.03 : 0.16, close ? 0.18 : 0.24);
        camera.near = 0.018;
      } else if (mode === "proteolysis") {
        size = Math.max(5.85, 7.94 / camera.aspect);
        center.set(0.08, 0.1, -0.44);
        camera.near = 0.023;
      } else if (mode === "mixing") {
        size =
          live.current.zone === "with-fat"
            ? Math.max(76, 88 / camera.aspect)
            : Math.max(145, 202 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.18;
      } else if (mode === "bend") {
        if (atTip) {
          size = contactLens ? Math.max(0.59, 0.69 / camera.aspect) : Math.max(3.54, 3.03 / camera.aspect);
          center.set(0, 0, 0);
        } else if (inBend) {
          size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
          center.set(0, 0, 0);
        } else if (live.current.zone === "one-portion") {
          size = Math.max(35, 43 / camera.aspect);
          center.copy(portionRing(gastricTime.current / squeezeSeconds).p);
        } else if (live.current.zone === "papilla") {
          size = Math.max(29, 37 / camera.aspect);
          center.set(-48, 1099, 17);
        } else if (live.current.zone === "pylorus") {
          // Include the flake upstream before the wave reaches the ring.
          size = Math.max(40, 66 / camera.aspect);
          center.set(-14, 1144, 54);
        } else {
          size = Math.max(125, 159 / camera.aspect);
          center.set(-1, 1114, 35);
        }
        camera.near = inBend ? 0.024 : 0.17;
      } else if (mode === "bile-route") {
        const near = live.current.zone === "with-bile";
        size = near ? Math.max(19, 23 / camera.aspect) : Math.max(212, 194 / camera.aspect);
        if (near) center.copy(details.get("bile-route")?.follow ?? new T.Vector3());
        else center.set(-12, 1152, 29);
        camera.near = 0.034;
      } else if (mode === "juice-path") {
        const close = live.current.zone === "with-juice";
        size = close ? Math.max(14, 18 / camera.aspect) : Math.max(103, 148 / camera.aspect);
        if (close) center.copy(details.get("juice-path")?.follow ?? new T.Vector3());
        else center.set(-1, 1115, 24);
        camera.near = 0.035;
      } else if (mode === "bile-pouch") {
        size = inTube
          ? 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360)
          : camera.aspect < 0.92
            ? Math.max(77, 49 / camera.aspect)
            : Math.max(47.5, 76 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = inTube ? 0.006 : 0.07;
      } else if (mode === "biliary") {
        size = Math.max(234, 263 / camera.aspect);
        center.set(-8, 1162, 31);
        camera.near = 0.3;
      } else if (mode === "lymph") {
        if (live.current.zone === "junction") {
          size = Math.max(118, 175 / camera.aspect);
          center.set(13, 1407, 12);
        } else {
          size = Math.max(640, 446 / camera.aspect);
          center.set(0, 1174, 18);
        }
        camera.near = 0.3;
      } else if (mode === "muscle-amino") {
        size = Math.max(101, 143 / camera.aspect);
        center.set(0, -1, 0);
        camera.near = 0.12;
      } else if (mode === "adipose") {
        const station = live.current.depth?.lipaseSite;
        if (station) {
          const { p, angle } = enzymeSite(station);
          center.copy(p).add(new T.Vector3(-Math.sin(angle) * 3.2, Math.cos(angle) * 3.2, 0));
          size = Math.max(14.7, 19.8 / camera.aspect);
          camera.near = 0.032;
        } else {
          size = Math.max(142, 219 / camera.aspect);
          center.set(0, 0, 0);
          camera.near = 0.15;
        }
      } else if (mode === "acid-gate") {
        const close = live.current.zone === "potassium-site";
        size = close ? Math.max(2.89, 3.58 / camera.aspect) : Math.max(20.65, 21.1 / camera.aspect);
        center.set(close ? 0 : -0.96, close ? 0.43 : -1.26, 0.16);
        camera.near = 0.017;
      } else if (mode === "sinusoid-wall") {
        const near = live.current.zone === "sieve-plate",
          follow = live.current.zone === "with-insulin" || live.current.zone === "with-solute";
        size = near
          ? Math.max(18.6, 25 / camera.aspect)
          : follow
            ? live.current.zone === "with-solute"
              ? Math.max(6.4, 7.3 / camera.aspect)
              : Math.max(8.5, 10.3 / camera.aspect)
            : Math.max(60, 98 / camera.aspect);
        center.set(0, near ? -11.65 : follow ? -10 : -0.6, near ? -1.19 : 0);
        camera.near = 0.039;
      } else if (mode === "proximal") {
        const close = live.current.zone === "brush-crossing";
        size = close ? Math.max(40, 38 / camera.aspect) : Math.max(75.4, 90 / camera.aspect);
        center.set(0, close ? -5.7 : 8.8, 0);
        camera.near = 0.063;
      } else if (mode === "filter-wall") {
        const near = live.current.zone === "renal-slit";
        const track = live.current.depth?.filterTrack;
        if (track) {
          size =
            track === "glucose" ? Math.max(7.8, 10.5 / camera.aspect) : Math.max(10.6, 13.2 / camera.aspect);
          center.copy(details.get("filter-wall")?.follow ?? new T.Vector3());
        } else {
          size = near ? Math.max(22, 32 / camera.aspect) : Math.max(67, 109 / camera.aspect);
          center.set(0, near ? -12 : 5, near ? -2.3 : 0);
        }
        camera.near = 0.066;
      } else if (mode === "brain-barrier") {
        size =
          live.current.zone === "brain-entry"
            ? Math.max(19.6, 26 / camera.aspect)
            : live.current.zone === "red-cell-ride"
              ? Math.max(36, 46 / camera.aspect)
              : Math.max(90, 113 / camera.aspect);
        if (live.current.zone === "brain-entry") center.set(1.15, -10.16, 2.1);
        else center.set(0, 0, 0);
        camera.near = 0.13;
      } else if (mode === "gastric-fluid") {
        size =
          live.current.zone === "beside-gel"
            ? Math.max(42.7, 46 / camera.aspect)
            : live.current.zone === "with-pair"
              ? pairWindow(0, camera.aspect).span
              : live.current.zone === "with-flake"
                ? Math.max(27, 35 / camera.aspect)
                : live.current.zone === "with-current"
                  ? Math.max(21, 31 / camera.aspect)
                  : Math.max(85, 116 / camera.aspect);
        orbit.enablePan = false;
        orbit.zoomToCursor = false;
        orbit.minAzimuthAngle = -0.42;
        orbit.maxAzimuthAngle = 0.42;
        orbit.minPolarAngle = 1.06;
        orbit.maxPolarAngle = 1.68;
        if (live.current.depth?.byGel) center.copy(details.get(mode)?.follow ?? new T.Vector3());
        else center.set(0, 0, 0);
        camera.near = 0.1;
      } else if (mode === "barrier") {
        size = Math.max(98, 125 / camera.aspect);
        center.set(0, -2, -1);
        camera.near = 0.14;
      } else if (mode === "parietal") {
        size = Math.max(115, 130 / camera.aspect);
        center.set(0, -3, 0);
        camera.near = 0.14;
      } else if (mode === "gland") {
        const rim = live.current.zone === "gland-mouth";
        const food = live.current.zone === "food-level";
        size = food
          ? Math.max(91, 225 / camera.aspect)
          : rim
            ? Math.max(59, 72 / camera.aspect)
            : Math.max(164, 220 / camera.aspect);
        if (food) center.set(1, 33, 3);
        else if (rim) center.set(1, 34, 6);
        else center.set(0, 0, 0);
        camera.near = 0.2;
      } else if (mode === "heat-path") {
        const lens = live.current.zone;
        camera.near = 0.22;
        if (lens === "thermostat") {
          center.set(-1, 92, -8);
          size = Math.max(92, 130 / camera.aspect);
        } else if (lens === "nerve-root") {
          center.set(-18, -108, -44);
          size = Math.max(125, 170 / camera.aspect);
        } else if (lens === "back-skin") {
          center.set(-51, -135, -128);
          size = Math.max(57, 82 / camera.aspect);
        } else {
          center.set(-23, -1, -24);
          size = Math.max(447, 296 / camera.aspect);
        }
      } else if (mode === "axon") {
        const at = viewAxon(live.current.zone);
        center.copy(at.center);
        size = Math.max(at.h, at.w / camera.aspect);
        camera.near = live.current.zone === "axon-node" ? 0.008 : 0.052;
      } else if (mode === "nerves") {
        const at = frameNerves(live.current.zone.split("~")[0], live.current.depth!.foot!);
        center.copy(at.center);
        size = Math.max(at.h, at.w / camera.aspect);
        camera.near = 0.4;
      } else if (mode === "touch") {
        const c = cameraSite(live.current.zone.split("~")[0], live.current.depth!.hand!);
        center.set(c.x, c.y, c.z);
        size = Math.max(c.size, (c.size * 0.98) / camera.aspect);
        camera.near = 0.44;
      } else if (mode === "fingertip") {
        const where = live.current.zone;
        const both = where === "pad-both",
          far = where === "pad-whole";
        center.set(both || far ? 0 : where === "pad-gold" ? -1.27 : 1.26, far ? 0.26 : -0.18, 0.03);
        size = far
          ? Math.max(9.42, 15.53 / camera.aspect)
          : both
            ? Math.max(5.68, 7.8 / camera.aspect)
            : Math.max(3.92, 3.84 / camera.aspect);
        camera.near = 0.053;
      } else if (mode === "ureter") {
        const near = live.current.zone === "ureter-end";
        center.set(near ? -8.66 : 0, near ? 0.62 : 0, 0);
        size = near ? Math.max(8.4, 8.4 / camera.aspect) : Math.max(11.88, 24.84 / camera.aspect);
        camera.near = 0.075;
      } else if (mode === "sweat-duct") {
        const near = live.current.zone === "patch-wall";
        center.set(near ? -0.45 : 0, near ? 1.11 : 0, 0.2);
        size = near ? Math.max(4.99, 5.82 / camera.aspect) : Math.max(9.04, 15.61 / camera.aspect);
        camera.near = 0.047;
      } else if (mode === "sweat-coil") {
        const near = live.current.zone === "one-clear-cell";
        size = near ? Math.max(4.52, 5.58 / camera.aspect) : Math.max(10.3, 15.95 / camera.aspect);
        center.set(near ? 0.12 : 0, near ? 2.034 : 0.51, 0.08);
        camera.near = 0.057;
      } else if (mode === "sweat") {
        if (live.current.zone === "sweat-pore") {
          size = Math.max(21.5, 28.5 / camera.aspect);
          center.set(-7.5, 25.3, 2);
        } else {
          size = Math.max(149, 217 / camera.aspect);
          center.set(0, 0, 0);
        }
        camera.near = 0.2;
      } else if (mode === "v2") {
        if (live.current.zone === "v2-pocket") {
          size = Math.max(32, 33 / camera.aspect);
          center.set(-19, -50, 0);
        } else if (live.current.zone === "fusion") {
          size = Math.max(60, 69 / camera.aspect);
          center.set(12, -16, 0);
        } else {
          size = Math.max(82, 90 / camera.aspect);
          center.set(-1, -28, 0);
        }
      } else if (mode === "pore") {
        const four = live.current.zone === "pores";
        size = four ? Math.max(9.32, 11.6 / camera.aspect) : Math.max(8.15, 8.32 / camera.aspect);
        center.set(0, 0, four ? 0 : 1.8);
        camera.near = 0.035;
      } else if (mode === "water-crossing") {
        const index = live.current.depth?.ductGate ?? 19,
          cell = Math.floor(index / 4);
        const riding = live.current.zone === "ride-water";
        size = riding ? Math.max(5.7, 6.65 / camera.aspect) : Math.max(19.6, 19.5 / camera.aspect);
        center.set(ductCellX(cell), -10.84, 0.82);
        camera.near = 0.031;
      } else if (mode === "collecting" || mode === "distal") {
        const cell = /^across-([1-9])$/.exec(live.current.zone);
        const close = !!cell || live.current.zone === "across" || live.current.zone === "mineral-cell";
        size = close ? Math.max(18.8, 23.5 / camera.aspect) : Math.max(41, 73 / camera.aspect);
        center.set(cell ? ductCellX(Number(cell[1]) - 1) : 0, close ? -11.5 : -3.22, 0);
        camera.near = 0.15;
      } else if (mode === "glomerulus") {
        const pole = live.current.zone === "filter-blood";
        size = pole ? Math.max(23, 30 / camera.aspect) : Math.max(77, 80 / camera.aspect);
        center.set(pole ? -3.1 : 0, pole ? 22.7 : -3, pole ? 10 : 0);
        camera.near = 0.08;
      } else if (mode === "nephron" && inTube) {
        size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        center.set(0, 0, 0);
        camera.near = 0.014;
      } else if (mode === "nephron") {
        size =
          live.current.zone === "with-filtrate"
            ? Math.max(62, 81 / camera.aspect)
            : live.current.zone === "henle"
              ? Math.max(71, 63 / camera.aspect)
              : Math.max(139, 221 / camera.aspect);
        center.set(0, live.current.zone === "henle" ? -28 : 0, 0);
        camera.near = 0.2;
      } else if (mode === "sinusoids") {
        const near = live.current.zone.startsWith("portal-tract");
        size = inTube
          ? 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360)
          : live.current.zone === "lobule-ride"
            ? Math.max(10.1, 11 / camera.aspect)
            : near
              ? Math.max(40, 33 / camera.aspect)
              : Math.max(122, 137 / camera.aspect);
        center.copy(tractAt(tractNumber(live.current.zone), near ? 45.22 : 0, 0));
        camera.near = inTube ? 0.027 : 0.12;
      } else if (mode === "ribosome") {
        const near = live.current.zone === "amino-ride";
        size = near ? Math.max(76, 92 / camera.aspect) : Math.max(265, 307 / camera.aspect);
        center.set(0, near ? 48 : 5, 0);
        camera.near = 0.18;
      } else if (mode === "gas-cell") {
        const close = live.current.zone === "with-carbon";
        size = close ? Math.max(5.54, 7.76 / camera.aspect) : Math.max(15.7, 20.35 / camera.aspect);
        if (close) center.copy(details.get(mode)?.follow ?? new T.Vector3());
        else center.set(0, -0.42, 0);
        camera.near = 0.045;
      } else if (mode === "bsep") {
        const near = live.current.zone === "salt-pocket";
        size = near ? Math.max(7, 11.94 / camera.aspect) : Math.max(12.86, 19.16 / camera.aspect);
        center.set(near ? 0.47 : -1.68, 0, 0);
        camera.near = 0.042;
      } else if (mode === "canaliculus") {
        const by = live.current.zone === "canal-wall";
        size = by ? Math.max(1.39, 2.43 / camera.aspect) : Math.max(3.73, 4.54 / camera.aspect);
        center.set(by ? -1.01 : 0, by ? 0.017 : 0, by ? -0.045 : 0);
        if (live.current.zone === "follow-salt") {
          size = Math.max(0.985, 0.69 / camera.aspect);
          center.copy(details.get("canaliculus")?.follow ?? new T.Vector3());
        }
        camera.near = live.current.zone === "follow-salt" ? 0.207 : 0.018;
      } else if (mode === "foam-cell") {
        if (live.current.zone === "ldl-pocket") {
          size = Math.max(1.092, 1.245 / camera.aspect);
          center.copy(details.get("foam-cell")?.follow ?? new T.Vector3());
        } else {
          size = Math.max(3.76, 5.08 / camera.aspect);
          center.set(0, 0.19, 0);
        }
        camera.near = 0.01;
      } else if (mode === "store-glucose") {
        size = Math.max(1.84, 2.31 / camera.aspect);
        center.set(-0.058, 0.025, 0);
        camera.near = 0.009;
      } else if (mode === "branch-tip") {
        size =
          live.current.zone === "glycogen-unit"
            ? Math.max(1.67, 2.51 / camera.aspect)
            : Math.max(4.46, 6.63 / camera.aspect);
        center.set(0.01, 0.02, 0);
        camera.near = 0.007;
      } else if (mode === "adh-release") {
        size =
          live.current.zone === "adh-release-ride"
            ? Math.max(10, 13.5 / camera.aspect)
            : Math.max(27.5, 34.5 / camera.aspect);
        center.set(0, 1.7, 0);
        camera.near = 0.052;
      } else if (mode === "beta-release") {
        size =
          live.current.zone === "insulin-release-ride"
            ? Math.max(10, 12.7 / camera.aspect)
            : Math.max(24.9, 34.9 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.053;
      } else if (mode === "acinus") {
        const near = live.current.zone === "one-granule";
        size = near ? Math.max(19.5, 25 / camera.aspect) : Math.max(109, 148 / camera.aspect);
        center.set(near ? -36 : -1.5, 0, near ? 0.3 : 0);
        camera.near = 0.08;
      } else if (mode === "pancreas-cut") {
        size = Math.max(102, 157 / camera.aspect);
        center.set(3, 1110, 19);
        camera.near = 0.21;
      } else if (mode === "liver-cut") {
        size = Math.max(194, 259 / camera.aspect);
        center.set(-12, 1187, 32);
        camera.near = 0.31;
      } else if (mode === "lobule" && live.current.depth?.hepatocyte) {
        const cell = hepaticWindow(live.current.depth.hepatocyte);
        center.copy(cell.center);
        size = Math.max(cell.height, cell.width / camera.aspect);
        camera.near = 0.07;
      } else if (mode === "lobule" || mode === "reserve" || mode === "islet") {
        size =
          zone === "islet-network"
            ? Math.max(257, 309 / camera.aspect)
            : mode === "islet"
              ? Math.max(147, 251 / camera.aspect)
              : mode === "reserve" && live.current.id === "meal" && !board.classList.contains("maximized")
                ? Math.max(
                    canvas.clientHeight < 230 ? 166 : 146,
                    (window.innerWidth > 960 ? 264 : 238) / camera.aspect,
                  )
                : Math.max(143, 238 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.25;
      } else if (mode === "spinal") {
        size = Math.max(145, 282 / camera.aspect);
        center.set(3, 4, 0);
        camera.near = 0.25;
      } else if (mode === "cochlear-duct") {
        const close = live.current.zone === "cochlear-floor";
        size = close ? Math.max(104, 158 / camera.aspect) : Math.max(293, 391 / camera.aspect);
        center.set(close ? 29 : 0, close ? 1 : 0, close ? -9 : -31);
        camera.near = 0.36;
      } else if (mode === "hair") {
        const inner = live.current.zone === "inner";
        size = inner ? Math.max(55.8, 43 / camera.aspect) : Math.max(83, 128 / camera.aspect);
        if (inner) center.set(-25.5, 1.1, 3);
        else center.set(-1, 2, -5);
        if (live.current.zone === "tips") {
          size = Math.max(17.8, 24 / camera.aspect);
          center.set(-23.35, 19.5, 1.5);
        }
        if (live.current.zone === "contact") {
          size = Math.max(17.4, 21 / camera.aspect);
          center.set(-28, -15.4, 5.4);
        }
        camera.near = 0.05;
      } else if (mode === "ampulla") {
        const z = live.current.zone;
        if (z === "bundle-tip") {
          size = Math.max(6.94, 9.24 / camera.aspect);
          center.set(0.05, 2.62, 0);
        } else if (z === "nerve-ending") {
          size = Math.max(4.32, 5.77 / camera.aspect);
          center.set(0.04, -7.36, 0.55);
        } else {
          size = Math.max(20.82, 20.85 / camera.aspect);
          center.set(0, -3.13, 0);
        }
        camera.near = 0.013;
      } else if (mode === "canals") {
        const near = live.current.zone === "cupula",
          sacs = live.current.zone === "two-sacs";
        size = sacs
          ? Math.max(6.94, 7.02 / camera.aspect)
          : near
            ? Math.max(3.5, 5.22 / camera.aspect)
            : Math.max(14.2, 16.75 / camera.aspect);
        if (sacs) center.set(3.06, 1.92, -3.43);
        else if (near) center.set(0.755, 3.96, -1.741);
        else center.set(2.6, 3.48, -4.26);
        camera.near = 0.016;
      } else if (mode === "balance") {
        const face = live.current.zone === "eye-motion";
        size = face ? Math.max(61, 147 / camera.aspect) : Math.max(200, 198 / camera.aspect);
        center.set(0, face ? 3 : -5, face ? 70 : 9);
        camera.near = 0.5;
      } else if (mode === "ear" || mode === "cochlea") {
        size = mode === "ear" ? Math.max(20.9, 33 / camera.aspect) : Math.max(11.3, 13.7 / camera.aspect);
        if (mode === "ear") center.set(-0.2, 0.08, 0);
        else center.set(6.91, -0.46, -0.42);
        camera.near = 0.035;
      } else if (mode === "cone-signal") {
        if (live.current.zone === "cone-contact") {
          center.set(7.97, -0.335, 0);
          size = Math.max(5.34, 6.45 / camera.aspect);
        } else if (live.current.zone === "cone-gates") {
          center.set(-8.33, 0.56, 0);
          size = Math.max(6.33, 7.2 / camera.aspect);
        } else {
          center.set(-0.17, -0.48, 0);
          size = Math.max(11.83, 25.7 / camera.aspect);
        }
        camera.near = 0.08;
      } else if (mode === "cones") {
        size = Math.max(47, 65 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 2;
        camera.fov = 4.2;
        orbit.minAzimuthAngle = -0.73;
        orbit.maxAzimuthAngle = 0.73;
        orbit.minPolarAngle = 1.15;
        orbit.maxPolarAngle = 2.11;
      } else if (mode === "fundus") {
        camera.near = 0.028;
        size = Math.max(10.9, 11.45 / camera.aspect);
        center.set(10.2, 0.24, -2.16);
        camera.fov = (2 * Math.atan(size / 28.5) * 180) / Math.PI;
        orbit.enablePan = false;
        orbit.zoomToCursor = false;
        orbit.minAzimuthAngle = -2.22;
        orbit.maxAzimuthAngle = -0.91;
        orbit.minPolarAngle = 0.87;
        orbit.maxPolarAngle = 2.29;
      } else if (mode === "focus") {
        size = Math.max(30.8, 45 / camera.aspect);
        center.set(-0.8, 0, 0);
        camera.near = 0.05;
      } else if (mode === "eyes" || mode === "optic") {
        size = mode === "eyes" ? Math.max(66, 111 / camera.aspect) : Math.max(138, 105 / camera.aspect);
        center.set(0, mode === "eyes" ? 0 : -2, 0);
        camera.near = 0.1;
      } else if (mode === "menisci") {
        size = Math.max(74, 101 / camera.aspect);
        center.set(-6, 8, -27);
        camera.near = 0.25;
      } else if (mode === "joint") {
        size = Math.max(196, 262 / camera.aspect);
        center.set(0, -2, 0);
        camera.near = 0.35;
      } else if (mode === "calf-section") {
        size = Math.max(171, 171 / camera.aspect);
        center.set(0, 0, -28);
        camera.near = 0.35;
      } else if (mode === "stride") {
        const close = live.current.zone === "walking-legs";
        const calf = live.current.zone === "calf-view";
        size = calf
          ? Math.max(365, 225 / camera.aspect)
          : close
            ? Math.max(1100, 1090 / camera.aspect)
            : Math.max(1900, 1150 / camera.aspect);
        if (calf) center.set(-82, 370, -53);
        else center.set(0, close ? 488 : 838, 0);
        camera.near = 8;
      } else if (mode === "elbow") {
        const zoom = live.current.zone.endsWith("-joint");
        if (live.current.zone.endsWith("-turn")) {
          size = Math.max(367, 590 / camera.aspect);
          center.set(live.current.zone.startsWith("left") ? 156 : -156, -104, 58);
        } else {
          size = zoom ? Math.max(232, 264 / camera.aspect) : Math.max(822, 735 / camera.aspect);
          if (zoom) center.set(0, 14, 0);
          else center.set(live.current.zone.startsWith("left") ? -146 : 146, -36, 0);
        }
        camera.near = 1;
      } else if (mode === "knee" || mode === "tap") {
        size = Math.max(813, 1160 / camera.aspect);
        center.set(0, -137, 0);
        camera.near = 1;
      } else if (mode === "colon-wall") {
        const single = live.current.zone === "one-crossing";
        size = single ? Math.max(42.2, 34 / camera.aspect) : Math.max(124, 186 / camera.aspect);
        if (single) center.set(26.7, 17, 0);
        else center.set(0, -3, -2);
        camera.near = 0.1;
      } else if (mode === "flora") {
        if (live.current.depth?.fuelStep) {
          size = Math.max(20.8, 27.3 / camera.aspect);
          center.copy(details.get(mode)?.follow ?? new T.Vector3());
        } else {
          size = Math.max(124, 132 / camera.aspect);
          center.set(0, 3, 0);
        }
        camera.near = 0.1;
      } else if (mode === "colon-path" && inTube) {
        size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        center.set(0, 0, 0);
        camera.near = 0.024;
      } else if (mode === "colon-path") {
        size = Math.max(358, 369 / camera.aspect);
        center.set(0, 990, 2);
        camera.near = 0.5;
      } else if (mode === "colon") {
        size = Math.max(119, 248 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.15;
      } else if (mode === "passage" || mode === "tunnel" || mode === "villus") {
        size =
          mode === "passage"
            ? Math.max(139, 254 / camera.aspect)
            : inBowel
              ? atWall
                ? 19.5
                : 117
              : Math.max(132, 154 / camera.aspect);
        if (atTip) {
          size = contactLens
            ? Math.max(0.83, 0.96 / camera.aspect)
            : Math.max(3.54, (atContact ? 4.11 : 3.03) / camera.aspect);
          center.set(0, 0, 0);
        } else if (mode === "villus" && live.current.zone === "with-nutrient") {
          size = Math.max(23.5, 27 / camera.aspect);
          center.set(0, 0, 0);
        } else if (atWall) center.set(-21, -7.15, 34);
        else center.set(0, mode === "passage" ? -3 : inBowel ? 4.8 : 0, 0);
        camera.near = 0.15;
      } else if (mode === "otolith") {
        const up = live.current.depth?.motion === "lift",
          zoom = live.current.zone.endsWith("-hairs");
        size = zoom
          ? Math.max(6.33, 7.68 / camera.aspect)
          : up
            ? Math.max(15.66, 9.87 / camera.aspect)
            : Math.max(9.95, 15.98 / camera.aspect);
        center.set(up && zoom ? -1.12 : 0, !up && zoom ? 1.06 : -0.15, zoom ? 0.82 : -0.31);
        camera.near = 0.006;
      } else if (mode === "voiding") {
        const close = live.current.zone === "at-neck";
        size = close ? Math.max(46.5, 57 / camera.aspect) : Math.max(132, 115 / camera.aspect);
        center.set(close ? -5.4 : 0, close ? -11.8 : 26, 0.05);
        camera.near = 0.047;
      } else if (mode === "ovarian") {
        const which = live.current.zone;
        const pair = which === "cycle-pair";
        size = pair ? Math.max(31.15, 57.5 / camera.aspect) : Math.max(24.27, 26.32 / camera.aspect);
        center.set(pair ? 0 : which === "ovary" ? -13.65 : 13, which === "endometrium" ? -0.65 : 0.94, -0.78);
        camera.near = 0.033;
      } else if (mode === "pelvis") {
        const view = live.current.zone;
        if (view === "pelvic-ring") {
          size = Math.max(264, 376 / camera.aspect);
          center.set(0, 2, -38);
        } else if (view === "pelvic-side") {
          size = Math.max(194, 216 / camera.aspect);
          center.set(0, -8, -30);
        } else if (view === "pelvic-tube") {
          size = Math.max(62, 48 / camera.aspect);
          center.set(45, 24, 6);
        } else {
          size = Math.max(146, 159 / camera.aspect);
          center.set(0, -9, -7);
        }
        camera.near = 0.12;
      } else if (mode === "reservoir" && inTube) {
        size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        center.set(0, 0, 0);
        camera.near = 0.022;
      } else if (mode === "reservoir") {
        const inlet = live.current.zone === "inlet-view";
        center.set(0, inlet ? -17 : 0, inlet ? -10 : 0);
        size = inlet ? Math.max(49, 69 / camera.aspect) : Math.max(129, 132 / camera.aspect);
        camera.near = 0.22;
      } else if (mode === "brush") {
        const spot = live.current.zone;
        if (spot === "maltase") {
          size = Math.max(6.84, 9.91 / camera.aspect);
          center.set(-3.39, 6.35, 0.18);
        } else if (spot === "sglt") {
          size = Math.max(10.75, 9.3 / camera.aspect);
          center.set(3.3, 0.15, 0);
        } else {
          size = Math.max(17.42, 19.6 / camera.aspect);
          center.set(0, 2.33, 0);
        }
        camera.near = 0.07;
      } else if (mode === "amylase" || mode === "pan-amylase") {
        size = Math.max(3.38, 5.45 / camera.aspect);
        center.set(0.014, 0.13, 0.36);
        camera.near = 0.015;
      } else if (mode === "smell-contact") {
        size = Math.max(14.6, 21.69 / camera.aspect);
        center.set(0.05, -0.45, 0);
        camera.near = 0.027;
      } else if (mode === "smell-relay") {
        size = Math.max(46.7, 42 / camera.aspect);
        center.set(0.48, 0.1, 0);
        camera.near = 0.054;
      } else if (mode === "smell-bulb") {
        const near = live.current.zone === "bulb-detail";
        size = near ? Math.max(13.1, 21.7 / camera.aspect) : Math.max(30.9, 32 / camera.aspect);
        if (near) center.set(1.46, 4.71, 0.61);
        else center.set(4.65, -4, 0);
        camera.near = 0.043;
      } else if (mode === "smell-cells") {
        const cilia = live.current.zone === "cilia",
          bone = live.current.zone === "cribriform";
        size = cilia
          ? Math.max(23, 30 / camera.aspect)
          : bone
            ? Math.max(29.5, 32 / camera.aspect)
            : Math.max(100, 96 / camera.aspect);
        if (cilia) center.set(1.7, -21.1, 4.4);
        else if (bone) center.set(0, 29.5, 1.3);
        else center.set(0, 1.7, 0);
        camera.near = 0.08;
      } else if (mode === "taste-path") {
        const near = live.current.zone === "taste-ear";
        size = near ? Math.max(61.6, 85.2 / camera.aspect) : Math.max(149, 192 / camera.aspect);
        if (near) center.set(-29.2, 1579.61, -12.5);
        else center.set(-13, 1559, 15.32);
        camera.near = 0.18;
      } else if (mode === "taste-bud") {
        const pore = live.current.zone === "taste-pore",
          nerve = live.current.zone === "taste-fiber";
        size = pore
          ? Math.max(21, 24 / camera.aspect)
          : nerve
            ? Math.max(16, 18.6 / camera.aspect)
            : Math.max(96, 98 / camera.aspect);
        if (pore) center.set(0, 25.8, 0);
        else if (nerve) center.set(1.5, -9.45, 10.7);
        else center.set(0, -2.9, 0);
        camera.near = 0.08;
      } else if (mode === "tears") {
        const near = live.current.zone === "tear-eye",
          duct = live.current.zone === "tear-duct";
        const side = live.current.depth?.glandSide === "left" ? 1 : -1;
        size = near
          ? Math.max(23, 37 / camera.aspect)
          : duct
            ? Math.max(43, 31 / camera.aspect)
            : Math.max(61, 58 / camera.aspect);
        if (near) center.set(0, -0.45, 10.8);
        else if (duct) center.set(-14.2 * side, -16, 7);
        else center.set(-2.7 * side, -7.55, 6.5);
        camera.near = 0.09;
      } else if (mode === "air-entry") {
        const angle = live.current.depth?.airwayView;
        if (inTube) {
          center.set(0, 0, 0);
          size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        } else if (angle === "nose") {
          size = Math.max(119, 155 / camera.aspect);
          center.set(-4, 1567, 42);
        } else if (angle === "throat") {
          size = Math.max(97, 91 / camera.aspect);
          center.set(1, 1493, 4);
        } else if (angle === "chest") {
          size = Math.max(627, 365 / camera.aspect);
          center.set(0, 1348, 13);
        } else {
          size = Math.max(213, 173 / camera.aspect);
          center.set(-1, 1525, 40);
        }
        camera.near = inTube ? 0.019 : 0.13;
      } else if (mode === "flavor") {
        size = Math.max(146, 156 / camera.aspect);
        center.set(0, -4, -6);
        camera.near = 0.18;
      } else if (mode === "salivary") {
        size = Math.max(11.55, 23.3 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.085;
      } else if (mode === "chew") {
        if (live.current.zone === "at-papilla") {
          camera.fov = 61;
          size = Math.max(20.7, 20.5 / camera.aspect);
          center.set(14.28, 3.93, -1.2);
          orbit.enablePan = false;
          orbit.zoomToCursor = false;
          orbit.minAzimuthAngle = -0.109;
          orbit.maxAzimuthAngle = 0.189;
          orbit.minPolarAngle = 1.32;
          orbit.maxPolarAngle = 1.77;
        } else if (live.current.zone === "cheek") {
          size = Math.max(234, 238 / camera.aspect);
          center.set(7, 54, -28);
        } else if (live.current.zone === "above-jaw") {
          size = Math.max(66, 83 / camera.aspect);
          center.set(-12, -2, 0);
        } else {
          size = Math.max(61, 97 / camera.aspect);
          center.set(0, 0, 0);
        }
        camera.near = 0.22;
      } else if (mode === "heme") {
        size = Math.max(32.2, 44 / camera.aspect);
        center.set(0, 0.12, 0);
        camera.near = 0.094;
      } else if (mode === "island") {
        size = Math.max(31, 46 / camera.aspect);
        center.set(-0.9, 0, 0);
        camera.near = 0.085;
      } else if (mode === "remodel") {
        const near = live.current.zone === "bone-cell";
        const field = live.current.zone === "bone-network";
        size = field
          ? Math.max(64, 95 / camera.aspect)
          : near
            ? Math.max(20.8, 27 / camera.aspect)
            : Math.max(28.4, 51.2 / camera.aspect);
        center.set(0, field ? 0 : near ? 1 : -1, field ? -9 : near ? 0 : -2.1);
        camera.near = 0.13;
      } else if (mode === "marrow") {
        size = Math.max(83, 141 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.16;
      } else if (mode === "iron-export") {
        size = Math.max(14.85, 19.64 / camera.aspect);
        center.set(0, 2.87, 0);
        camera.near = 0.06;
      } else if (mode === "clearance") {
        size = Math.max(18.1, 28.4 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.12;
      } else if (mode === "slit") {
        size = Math.max(15.4, 27.3 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.09;
      } else if (mode === "duplex") {
        const one = live.current.zone === "one-valve";
        size = Math.max(one ? 27 : 29, (one ? 16 : 29) / camera.aspect);
        center.set(0, 0, -1.5);
        camera.near = 0.1;
      } else if (mode === "collector") {
        const close = live.current.zone !== "lymph-pump";
        size = close ? Math.max(12.1, 14.8 / camera.aspect) : Math.max(16, 40.82 / camera.aspect);
        center.set(!close ? 0 : live.current.zone === "pump-inlet" ? -9.77 : 7.04, 0, 0);
        camera.near = 0.056;
      } else if (mode === "drainage") {
        const zone = live.current.zone;
        camera.near = 0.36;
        if (zone === "groin") {
          size = Math.max(244, 232 / camera.aspect);
          center.set(31, 889, 35);
        } else if (zone === "neck-duct") {
          size = Math.max(144, 212 / camera.aspect);
          center.set(7, 1400, 11);
        } else if (zone === "leg-map") {
          size = Math.max(1850, 938 / camera.aspect);
          center.set(17, 849, 5);
        } else {
          size = Math.max(820, 592 / camera.aspect);
          center.set(7, 1127, 13);
        }
      } else if (mode === "node") {
        const zone = live.current.zone;
        if (zone === "node-wall") {
          size = Math.max(5.53, 7.58 / camera.aspect);
          center.set(-4.7, 0.12, 0.62);
        } else if (zone === "node-exit") {
          size = Math.max(11, 19.3 / camera.aspect);
          center.set(9.1, -0.64, 0.24);
        } else if (zone === "node-tissue") {
          size = Math.max(9.56, 14.63 / camera.aspect);
          center.set(-0.98, 0.62, 0.47);
        } else {
          size = Math.max(31, 39.1 / camera.aspect);
          center.set(-0.73, 0.26, 0);
        }
        camera.near = 0.014;
      } else if (mode === "thymus") {
        const near = live.current.zone === "t-lobule";
        size = near ? Math.max(22.01, 22.58 / camera.aspect) : Math.max(98, 73 / camera.aspect);
        const left = live.current.depth?.glandSide === "left";
        center.set(
          near ? (left ? 8.12 : -15.16) : -1.75,
          near ? (left ? -20.6 : -7.6) : -1.8,
          near ? 0.5 : 0,
        );
        camera.near = 0.032;
      } else if (mode === "pineal") {
        const near = live.current.zone === "pineal-bed";
        size = near ? Math.max(2.39, 3.59 / camera.aspect) : Math.max(9.45, 13.74 / camera.aspect);
        center.set(near ? -0.36 : 0, near ? 0.25 : 0.15, near ? 0.04 : 0);
        camera.near = 0.005;
      } else if (mode === "night") {
        const near = live.current.zone === "clock-head";
        size = near ? Math.max(114, 171 / camera.aspect) : Math.max(335, 277 / camera.aspect);
        center.set(0, near ? 73 : 15, near ? 0 : -5);
        camera.near = 0.05;
      } else if (mode === "parathyroid") {
        const here = parathyroids.find(([key]) => key === live.current.zone);
        size = here ? Math.max(8.7, 10.72 / camera.aspect) : Math.max(52, 59 / camera.aspect);
        if (here) center.set(here[3], here[4], here[5]);
        else center.set(0, 3, 1);
        camera.near = 0.013;
      } else if (mode === "thyroid-axis") {
        const z = live.current.zone;
        if (z === "portal-bed") {
          size = Math.max(33.4, 25.32 / camera.aspect);
          center.set(-0.21, 0.11, 0);
        } else if (z === "tsh-cell") {
          size = Math.max(11.46, 13.32 / camera.aspect);
          center.set(-3.71, -9.48, 0);
        } else {
          size = Math.max(314, 382 / camera.aspect);
          center.set(12, -43, 0);
        }
        camera.near = 0.053;
      } else if (mode === "thyrocyte") {
        const z = live.current.zone;
        if (z === "uptake-pocket") {
          size = Math.max(10.41, 13.77 / camera.aspect);
          center.set(0, 3.82, 0);
        } else if (z === "t4-carrier") {
          size = Math.max(9.4, 11.38 / camera.aspect);
          center.set(2.08, -5.79, 0);
        } else {
          size = Math.max(22.47, 20.8 / camera.aspect);
          center.set(0, -1.25, 0);
        }
        camera.near = 0.023;
      } else if (mode === "follicle") {
        const near = live.current.zone === "cell-edge";
        size = near ? Math.max(30, 41 / camera.aspect) : Math.max(128, 156 / camera.aspect);
        center.set(0, near ? -42 : 0, 0);
        camera.near = 0.039;
      } else if (mode === "thyroid") {
        const z = live.current.zone;
        const side = z === "thyroid-left" || z === "thyroid-right";
        if (z === "thyroid-follicles") {
          size = Math.max(8.38, 10.5 / camera.aspect);
          center.set(-13.32, -3.43, 3.21);
        } else if (side) {
          size = Math.max(55, 48 / camera.aspect);
          center.set(z === "thyroid-left" ? 13 : -13, -1, 0);
        } else {
          size = Math.max(77, 64 / camera.aspect);
          center.set(0, 1, 1);
        }
        camera.near = 0.032;
      } else if (mode === "adrenal") {
        const spot = live.current.zone;
        const right = live.current.depth?.glandSide === "right";
        if (spot === "medulla") {
          size = Math.max(18, 24 / camera.aspect);
          center.set(right ? -7.74 : 1.7, right ? 5.7 : 4.3, 0.6);
        } else if (spot === "adrenal-edge") {
          size = Math.max(13.4, 18.2 / camera.aspect);
          center.set(right ? -5.6 : 5.5, 12.5, 0.4);
        } else {
          size = Math.max(47, 64 / camera.aspect);
          center.set(right ? 0.47 : -4.8, right ? 0.64 : -1.4, 0.15);
        }
        camera.near = 0.11;
      } else if (mode === "pituitary") {
        const lobe = live.current.zone === "lobe";
        size = lobe ? Math.max(9.7, 12.6 / camera.aspect) : Math.max(33.2, 24 / camera.aspect);
        center.set(lobe ? -2.73 : -0.18, lobe ? -9.67 : 0.19, 0);
        camera.near = 0.075;
      } else if (mode === "splenic") {
        size = Math.max(90, 130 / camera.aspect);
        center.set(-1, -4, -3);
        camera.near = 0.2;
      } else if (mode === "kidney") {
        size = renalIllustration()
          ? Math.max(127, 110 / camera.aspect)
          : live.current.depth?.kidneySide === "right"
            ? Math.max(128, 147 / camera.aspect)
            : Math.max(152, 128 / camera.aspect);
        center.set(0, -1, 0);
        camera.near = 0.2;
      } else if (mode === "antrum" && inTube) {
        size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
        center.set(0, 0, 0);
        camera.near = 0.043;
      } else if (inMeal) {
        center.copy(details.get("antrum")?.follow ?? new T.Vector3());
        size = 28.4;
        camera.near = 0.09;
      } else if (sideWall) {
        center.set(33, -9, 68);
        size = 49;
        camera.near = 0.085;
      } else if (inPassage) {
        size = 130;
        center.set(0, 2.8, 0);
        camera.near = 0.14;
      } else if (mode === "sarcomere") {
        size = Math.max(
          14.71,
          (canvas.clientWidth > 595 && !root.current?.classList.contains("maximized") ? 35.9 : 32.5) /
            camera.aspect,
        );
        center.set(0, 0, -0.72);
        camera.near = 0.16;
      } else if (mode === "crista") {
        size = Math.max(33.7, 44 / camera.aspect);
        center.set(0, 5.1, 0);
        camera.near = 0.12;
      } else if (mode === "mitochondrion" || mode === "synthase") {
        const large = mode === "synthase";
        size = large ? Math.max(27, 31 / camera.aspect) : Math.max(6.8, 11.3 / camera.aspect);
        center.set(0, large ? 6.9 : 0, 0);
        camera.near = 0.06;
      } else if (mode === "capacity") {
        size = Math.max(449, 409 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.21;
      } else if (mode === "hemoglobin") {
        size = Math.max(78, 78 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = 0.18;
      } else if (mode === "cutaway") {
        size = inTube
          ? 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360)
          : Math.max(171, 209 / camera.aspect);
        center.set(0, 0, 0);
        camera.near = inTube ? 0.037 : 0.45;
      } else if (mode) {
        const sac = mode === "air-sac";
        size = Math.max(sac ? 8.7 : 7.7, 11.5 / camera.aspect);
        center.set(sac ? 0 : 0.45, sac ? 0.47 : -0.16, 0);
        camera.near = 0.1;
        if (mode === "fibres" && muscleSeat(live.current.zone)) {
          size = 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360);
          center.set(0, 0, 0);
          camera.near = 0.008;
        } else if (
          mode === "fibres" &&
          (live.current.zone === "along-wall" || live.current.zone === "along-fibre")
        ) {
          size = Math.max(2.88, 3.65 / camera.aspect);
          center.set(0, 1.34, 0.94);
          camera.near = 0.04;
        } else if (mode === "fibres" && live.current.zone === "fibre-wall") {
          size = Math.max(2.83, 3.57 / camera.aspect);
          center.set(-0.45, 1.175, 0.95);
          camera.near = 0.04;
        }
        if (sac && rideId(live.current.zone)) {
          size = Math.max(1.71, 2.38 / camera.aspect);
          center.set(0, 0, 0);
          camera.near = 0.035;
        }
        if (sac && (live.current.zone === "cross-wall" || live.current.zone === "cross-sac")) {
          size = Math.max(2.98, 3.05 / camera.aspect);
          center.set(-0.06, 0.095, 0);
          camera.near = 0.04;
        }
        if (sac && live.current.zone === "gas-wall") {
          size = Math.max(2.22, 3.54 / camera.aspect);
          // Enlarge the chosen sample at its current station. Once
          // inside, a separate Follow action moves with the cell.
          const sample = cellId(live.current.depth?.target ?? "");
          const marked = live.current.depth?.parent.startsWith("alveoli~");
          const space = airSpaces[spaceId(live.current.depth?.target ?? "") - 1];
          if (space) {
            center.set(
              space.x,
              space.depth ? capillaryHeight(space.x) + space.side * 0.57 : space.y,
              space.depth ? 0 : -0.83,
            );
          } else if (sample && marked) {
            const x = (2 * cellTransit(sample, airPhase.current) - 1) * capillarySpan;
            center.set(x, capillaryHeight(x) + 0.25, 0);
          } else center.set(0.07, -0.013, 0);
          camera.near = 0.04;
        }
      } else {
        camera.near = 1;
        const skin = focus === "skin" ? chosenSkin(live.current.view) : undefined;
        if (skin?.anchor && live.current.zone === "skin-near" && effects) {
          center.copy(effects.outer.nearest(skin.anchor).point);
          size = Math.max(84, 103 / camera.aspect);
        } else if (focus === "skin" && live.current.zone === "surface") {
          size = Math.max(1840, 1020 / camera.aspect);
        }
        if (live.current.zone.startsWith("route:")) {
          const [y, h, w] = routeWindow[traceRegion(live.current.view)];
          center.set(0, y, 0);
          size = Math.max(h, w / camera.aspect);
        }
        if (live.current.survey) {
          const bounds = regionFrames[live.current.survey];
          center.fromArray(bounds.center);
          size = Math.max(bounds.height, bounds.width / camera.aspect);
          if (live.current.survey === "passage" || live.current.survey === "landing") {
            panDistance = bounds.height / (2 * Math.tan((camera.fov * Math.PI) / 360));
            const bar = board
                .querySelector(live.current.swallow?.sequence ? ".digestivePeek" : ".sampleSwallow")
                ?.getBoundingClientRect(),
              area = canvas.getBoundingClientRect();
            if (bar && area.height) {
              // A tray beside the organ needs no vertical allowance.
              const edge = area.left + area.width / 2 + (area.height * bounds.width) / (2 * size);
              if (bar.left < edge) {
                const share = Math.max(0.52, Math.min(1, (bar.top - area.top - 4) / area.height));
                size = Math.max(bounds.height / share, bounds.width / camera.aspect);
                trayOffset = 0.5 * (1 - share) * area.height;
              }
            }
          }
        }
        if (live.current.zone === "chest") {
          center.set(0, 1268, 0);
          size = Math.max(579, 464 / camera.aspect);
        }
        if (live.current.zone === "delivery") {
          size = Math.max(993, 638 / camera.aspect);
          center.set(0, 954, 0);
        }
        if (live.current.zone === "pump") {
          size = Math.max(303, 335 / camera.aspect);
          center.set(0, 1308, 1);
        }
      }
      // The wall opposite the pits and the roof above the food are
      // close. Fit a portrait screen by widening the lens, keeping the
      // same orbit radius and the selected material in front of us.
      if (sideWall || inMeal) {
        const spread = Math.max(
          1,
          Math.min(sideWall ? 2.17 : 1.8, (sideWall ? 47 : 26.2) / (size * camera.aspect)),
        );
        camera.fov = (360 / Math.PI) * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * spread);
        size *= spread;
      }
      // On phones, keep the pool and the exits above the controls. Hiding
      // controls and selecting a structure preserve this same framing.
      const poolView = mode === "cutaway" && live.current.zone === "gastric-cavity";
      if (
        (poolView ||
          (inBowel && !atWall) ||
          downAirway ||
          downDuct ||
          atMouth ||
          ((live.current.zone === "lung-split" || live.current.zone === "in-aorta") && camera.aspect < 1) ||
          (mode === "chambers" && live.current.zone.startsWith("in-") && camera.aspect < 1)) &&
        root.current?.classList.contains("immersed") &&
        canvas.clientWidth <= 740 &&
        canvas.clientHeight >= (inBowel || poolView ? 370 : 460)
      )
        camera.setViewOffset(
          canvas.clientWidth,
          canvas.clientHeight,
          0,
          poolView
            ? Math.min(104, canvas.clientHeight * 0.215)
            : inBowel
              ? Math.min(78, canvas.clientHeight * 0.157)
              : atMouth
                ? 31
                : mode === "chambers"
                  ? Math.min(85, canvas.clientHeight * 0.103)
                  : 72,
          canvas.clientWidth,
          canvas.clientHeight,
        );
      else if (trayOffset)
        camera.setViewOffset(
          canvas.clientWidth,
          canvas.clientHeight,
          0,
          trayOffset,
          canvas.clientWidth,
          canvas.clientHeight,
        );
      else if (camera.view?.enabled) camera.clearViewOffset();
      camera.updateProjectionMatrix();
      distance = size / (2 * Math.tan((camera.fov * Math.PI) / 360));
      orbit.minDistance =
        distance * (sideWall || atMouth ? 0.805 : insideInlet ? 0.945 : atWall ? 0.78 : 0.25);
      orbit.maxDistance = distance * (inPassage ? 1 : mode === "gastric-fluid" ? 1.25 : 1.7);
      if (mode === "fundus") {
        orbit.minDistance = distance * 0.32;
        orbit.maxDistance = distance * 1.08;
      }
      if (chamberEye || inTube || live.current.zone === "at-papilla") {
        orbit.minDistance = distance * 0.71;
        orbit.maxDistance = distance * 1.12;
      }
      if (live.current.zone === "follow-salt") {
        orbit.enablePan = false;
        orbit.zoomToCursor = false;
        orbit.minDistance = 0.71 * distance;
        orbit.maxDistance = distance * 1.65;
      }
      if (live.current.zone === "from-vein") {
        orbit.minDistance = distance * 0.73;
        orbit.maxDistance = distance * 1.08;
        orbit.minPolarAngle = 2.51;
        orbit.maxPolarAngle = Math.PI - 0.038;
        orbit.minAzimuthAngle = -1.1;
        orbit.maxAzimuthAngle = 1.1;
        orbit.enablePan = false;
        orbit.zoomToCursor = false;
      }
      orbit.target.copy(center);
      if (relative) restore(relative);
      else if (mode === "fundus") camera.position.set(-1, 0.015, 0.16).setLength(distance).add(center);
      else if (live.current.zone === "close" && pull)
        camera.position.copy(pull.facing).setLength(distance).add(center);
      else if (live.current.zone === "ventricles")
        camera.position.set(0.64, 0.14, 1).setLength(distance).add(center);
      else if (
        focus === "brain" &&
        live.current.zone === "close" &&
        fluidSite(live.current.selection?.id ?? "")
      )
        camera.position.set(1, 0.16, 0.51).setLength(distance).add(center);
      else if (focus === "skin" && live.current.zone === "skin-near" && effects) {
        const pos = chosenSkin(live.current.view)!.anchor!;
        const orientation = effects.outer.nearest(pos).normal;
        camera.position.copy(orientation).setLength(distance).add(center);
      } else if (inMeal) camera.position.set(0, 0.76, 1).setLength(distance).add(center);
      else if (sideWall) camera.position.set(-1, 0.32, 0.27).setLength(distance).add(center);
      else if (live.current.zone === "urine-ride")
        camera.position
          .set(live.current.selection?.id.includes("right") ? -0.46 : 0.46, -0.06, 1)
          .setLength(distance)
          .add(center);
      else if (live.current.zone === "with-nutrient")
        camera.position.fromArray(absorptionEye).setLength(distance).add(center);
      else if (contactLens) camera.position.set(-0.11, 0.123, 1).setLength(distance).add(center);
      else if (atTip) camera.position.set(0.22, 0.21, 1).setLength(distance).add(center);
      else if (atWall) camera.position.set(0.89, 0.71, 0.49).setLength(distance).add(center);
      else if (inBowel) camera.position.set(0, 0.05, 1).setLength(distance).add(center);
      else if (mode === "reflux")
        camera.position
          .set(
            live.current.zone === "down-inlet" ? 0 : -0.14,
            live.current.zone === "down-inlet" ? 0 : 0.174,
            1,
          )
          .setLength(distance)
          .add(center);
      else if (inTube) camera.position.set(0, 0, passageEye.radius);
      else if (mode === "bend")
        camera.position
          .set(live.current.zone === "papilla" ? -0.32 : -0.2, -0.06, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "brush") camera.position.set(0.051, 0.068, 1).setLength(distance).add(center);
      else if (mode === "amylase" || mode === "pan-amylase")
        camera.position.set(0.22, 0.55, 1).setLength(distance).add(center);
      else if (mode === "taste-path")
        (live.current.zone === "taste-ear"
          ? camera.position.set(-0.194, 0.713, 0.674)
          : camera.position.set(-1, 0.247, 0.376)
        )
          .setLength(distance)
          .add(center);
      else if (mode === "smell-contact") camera.position.set(0.071, 0.064, 1).setLength(distance).add(center);
      else if (mode === "smell-relay") camera.position.set(0.077, 0.069, 1).setLength(distance).add(center);
      else if (mode === "smell-bulb") camera.position.set(0.184, 0.181, 1).setLength(distance).add(center);
      else if (mode === "smell-cells") {
        camera.position
          .copy(
            live.current.zone === "cilia"
              ? new T.Vector3(-0.11, -0.59, 1)
              : live.current.zone === "cribriform"
                ? new T.Vector3(0.302, 0.821, 1)
                : new T.Vector3(0.22, -0.129, 1),
          )
          .setLength(distance)
          .add(center);
      } else if (mode === "taste-bud") {
        camera.position
          .copy(
            live.current.zone === "taste-pore"
              ? new T.Vector3(0.08, 0.68, 1)
              : live.current.zone === "taste-fiber"
                ? new T.Vector3(-0.33, 0.055, 1)
                : new T.Vector3(0.18, 0.13, 1),
          )
          .setLength(distance)
          .add(center);
      } else if (mode === "tears")
        camera.position
          .set(
            (live.current.depth?.glandSide === "left" ? -1 : 1) *
              (live.current.zone === "tear-duct" ? 0.54 : 0.13),
            0.041,
            1,
          )
          .setLength(distance)
          .add(center);
      else if (mode === "air-entry") {
        if (live.current.depth?.airwayView === "chest")
          camera.position.set(0.526, 0.038, 1).setLength(distance).add(center);
        else if (live.current.depth?.airwayView === "throat")
          camera.position.set(1, 0.19, -0.23).setLength(distance).add(center);
        else camera.position.set(1, 0.033, 0.064).setLength(distance).add(center);
      } else if (mode === "flavor") camera.position.set(1, 0.078, 0.098).setLength(distance).add(center);
      else if (mode === "chew") {
        if (live.current.zone === "at-papilla")
          camera.position.set(0.111, -0.12, 1).setLength(distance).add(center);
        else if (live.current.zone === "cheek")
          camera.position.set(1, -0.09, 0.253).setLength(distance).add(center);
        else if (live.current.zone === "above-jaw")
          camera.position.set(0.045, 1, 0.15).setLength(distance).add(center);
        else camera.position.set(1, 0.117, 0.44).setLength(distance).add(center);
      } else if (mode === "heme") camera.position.set(0.015, 0.112, 1).setLength(distance).add(center);
      else if (mode === "cochlear-duct")
        camera.position
          .set(live.current.zone === "cochlear-floor" ? -0.089 : 0.17, 0.085, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "island") camera.position.set(0.024, 0.092, 1).setLength(distance).add(center);
      else if (mode === "remodel")
        camera.position
          .set(
            -0.074,
            live.current.zone === "bone-network" ? 0.158 : live.current.zone === "bone-cell" ? 0.034 : 0.053,
            1,
          )
          .setLength(distance)
          .add(center);
      else if (mode === "marrow") camera.position.set(-0.084, 0.39, 1).setLength(distance).add(center);
      else if (mode === "iron-export") camera.position.set(0.06, 0.143, 1).setLength(distance).add(center);
      else if (mode === "clearance") camera.position.set(0.12, 0.06, 1).setLength(distance).add(center);
      else if (mode === "slit") camera.position.set(0.08, 0.094, 1).setLength(distance).add(center);
      else if (mode === "principal") camera.position.set(0, 0.019, 1).setLength(distance).add(center);
      else if (mode === "v2") camera.position.set(-0.039, 0.039, 1).setLength(distance).add(center);
      else if (mode === "pore")
        camera.position
          .copy(
            live.current.zone === "pores" ? new T.Vector3(0.015, 1, 0.107) : new T.Vector3(-0.042, 0.052, 1),
          )
          .setLength(distance)
          .add(center);
      else if (mode === "distal") camera.position.set(0.024, 0.055, 1).setLength(distance).add(center);
      else if (mode === "water-crossing")
        camera.position.set(-0.046, 0.068, 1).setLength(distance).add(center);
      else if (mode === "collecting") camera.position.set(-0.13, 0.145, 1).setLength(distance).add(center);
      else if (mode === "vessel-wall")
        camera.position
          .copy(camera.aspect < 0.94 ? new T.Vector3(-0.18, 0.57, 1) : new T.Vector3(-0.63, 0.14, 1))
          .setLength(distance)
          .add(center);
      else if (mode === "oxygen-loop") camera.position.set(-0.177, 0.082, 1).setLength(distance).add(center);
      else if (mode === "lung-loop")
        camera.position
          .set(
            live.current.zone === "lung-veins" ? -0.14 : 0.16,
            0.14,
            live.current.zone === "lung-veins" ? -1 : 1,
          )
          .setLength(distance)
          .add(center);
      else if (mode === "heart-band") camera.position.set(0.102, 0.168, 1).setLength(distance).add(center);
      else if (mode === "myocyte") camera.position.set(0.145, 0.18, 1).setLength(distance).add(center);
      else if (mode === "coronary-slice") camera.position.set(0.253, 0.12, 1).setLength(distance).add(center);
      else if (mode === "head-supply") camera.position.set(0.073, 0.014, 1).setLength(distance).add(center);
      else if (mode === "aorta" && !chamberEye)
        camera.position.set(0.85, 0.12, 0.52).setLength(distance).add(center);
      else if (mode === "caval-return")
        camera.position
          .set(live.current.zone === "renal-cava" ? -0.26 : -0.72, -0.12, 1)
          .setLength(distance)
          .add(center);
      else if (chamberEye) camera.position.copy(chamberEye.eye);
      else if (mode === "chambers") camera.position.set(0.162, 0.9, 0.406).setLength(distance).add(center);
      else if (mode === "rhythm") {
        const zone = live.current.zone;
        if (zone === "sa-node") camera.position.set(-1, 0.32, -0.71);
        else if (zone === "his-bundle") camera.position.set(-0.62, 0.38, 1);
        else camera.position.set(-0.258, 0.21, 1);
        camera.position.setLength(distance).add(center);
      } else if (mode === "heat-path") {
        const lens = live.current.zone;
        if (lens === "thermostat") camera.position.set(-0.68, 0.057, 0.96);
        else if (lens === "nerve-root") camera.position.set(-0.89, 0.37, 0.55);
        else if (lens === "back-skin") camera.position.set(-0.86, -0.25, -0.83);
        else camera.position.set(-1, 0.069, 0.88);
        camera.position.setLength(distance).add(center);
      } else if (mode === "sweat" && live.current.zone === "sweat-pore")
        camera.position.set(0.12, 1.03, 1).setLength(distance).add(center);
      else if (live.current.zone === "from-vein")
        camera.position.set(-0.14, -1, 0.135).setLength(distance).add(center);
      else if (mode === "lymph-valve")
        camera.position
          .set(0.045, live.current.zone === "lymph-mouth" ? -0.36 : -0.05, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "bile-route") camera.position.set(-0.11, 0.075, 1).setLength(distance).add(center);
      else if (mode === "juice-path") camera.position.set(-0.15, -0.19, 1).setLength(distance).add(center);
      else if (mode === "lipase-cut" || mode === "trypsin-start")
        camera.position.set(0, 0, 1).setLength(distance).add(center);
      else if (mode === "pepsin")
        camera.position
          .set(0, live.current.zone === "peptide-bond" ? -0.61 : -0.16, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "acid-gate") camera.position.set(0.02, 0.011, 1).setLength(distance).add(center);
      else if (mode === "sinusoid-wall")
        camera.position
          .set(0.035, live.current.zone === "sieve-plate" ? 0.185 : 0.086, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "gland" && live.current.zone === "food-level")
        camera.position.set(-0.083, 0.133, 1).setLength(distance).add(center);
      else if (mode === "gland" && live.current.zone === "gland-mouth")
        camera.position.set(0.064, 1, 0.41).setLength(distance).add(center);
      else if (mode === "glomerulus")
        camera.position
          .set(-0.023, live.current.zone === "filter-blood" ? 0.27 : 0.26, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "proximal") camera.position.set(0, 0.045, 1).setLength(distance).add(center);
      else if (mode === "filter-wall")
        camera.position
          .set(0.043, live.current.zone === "renal-slit" ? 0.066 : 0.1, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "brain-barrier")
        camera.position
          .set(
            live.current.zone === "red-cell-ride" ? -0.29 : 0.068,
            live.current.zone === "brain-entry" ? 0.024 : 0.13,
            1,
          )
          .setLength(distance)
          .add(center);
      else if (mode === "gastric-fluid")
        camera.position
          .set(0, live.current.zone === "with-pair" ? 0.32 : 0.17, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "barrier") camera.position.set(0.131, 0.104, 1).setLength(distance).add(center);
      else if (mode === "insulin-capture" && live.current.zone === "outer-coat")
        camera.position.set(-0.19, -0.41, -1).setLength(distance).add(center);
      else if (mode === "bile-pouch") camera.position.set(0, 0.055, 1).setLength(distance).add(center);
      else if (mode === "gas-cell") camera.position.set(0.035, 0.07, 1).setLength(distance).add(center);
      else if (mode === "bsep") camera.position.set(-0.072, 0.084, 1).setLength(distance).add(center);
      else if (mode === "canaliculus")
        camera.position
          .set(
            live.current.zone === "canal-wall" ? 0.16 : live.current.zone === "follow-salt" ? 0.19 : 0,
            0,
            1,
          )
          .setLength(distance)
          .add(center);
      else if (mode === "sinusoids") camera.position.set(0.074, -0.16, 1).setLength(distance).add(center);
      else if (mode === "alveoli")
        camera.position
          .set(downDuct || atMouth ? 0 : -0.205, downDuct || atMouth ? 0 : 0.152, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "axon")
        camera.position.copy(viewAxon(live.current.zone).dir).setLength(distance).add(center);
      else if (mode === "nerves")
        camera.position
          .copy(frameNerves(live.current.zone.split("~")[0], live.current.depth!.foot!).dir)
          .setLength(distance)
          .add(center);
      else if (mode === "touch") {
        const v = cameraSite(live.current.zone.split("~")[0], live.current.depth!.hand!).view;
        camera.position.fromArray(v).setLength(distance).add(center);
      } else if (mode === "fingertip")
        camera.position
          .set(0.117, live.current.zone === "pad-whole" ? 0.139 : 0.018, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "ureter")
        camera.position
          .copy(
            live.current.zone === "ureter-end"
              ? new T.Vector3(-1, 0.015, 0.025)
              : new T.Vector3(-0.21, 0.14, 1),
          )
          .setLength(distance)
          .add(center);
      else if (mode === "sweat-duct") camera.position.set(0.101, 0.054, 1).setLength(distance).add(center);
      else if (mode === "sweat-coil") camera.position.set(0.029, 0.04, 1).setLength(distance).add(center);
      else if (mode === "foam-cell")
        camera.position.set(0.015, 0.05, 1).normalize().multiplyScalar(distance).add(center);
      else if (mode === "store-glucose") camera.position.set(0, 0, distance).add(center);
      else if (mode === "branch-tip") camera.position.set(0.014, -0.12, 1).setLength(distance).add(center);
      else if (mode === "beta-release" || mode === "adh-release")
        camera.position.set(0.022, 0.107, 1).setLength(distance).add(center);
      else if (mode === "acinus") camera.position.set(-0.05, -0.098, 1).setLength(distance).add(center);
      else if (mode === "pancreas-cut") camera.position.set(0.11, 0.13, 1).setLength(distance).add(center);
      else if (mode === "liver-cut") camera.position.set(-0.17, 0.15, 1).setLength(distance).add(center);
      else if (mode === "parietal") camera.position.set(0.067, 0.09, 1).setLength(distance).add(center);
      else if (mode === "duplex") camera.position.set(0, 0.052, 1).setLength(distance).add(center);
      else if (mode === "collector")
        camera.position
          .set(live.current.zone === "lymph-pump" ? 0.138 : 0.361, 0.105, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "drainage")
        camera.position
          .set(
            live.current.zone === "neck-duct" ? 1.16 : live.current.zone === "groin" ? 0.41 : -0.52,
            0.035,
            1,
          )
          .setLength(distance)
          .add(center);
      else if (mode === "node") camera.position.set(-0.035, 0.044, 1).setLength(distance).add(center);
      else if (mode === "otolith") camera.position.set(-0.11, 0.15, 1).setLength(distance).add(center);
      else if (mode === "voiding") camera.position.set(0.041, 0.035, 1).setLength(distance).add(center);
      else if (mode === "ovarian") camera.position.set(0.025, 0.146, 1).setLength(distance).add(center);
      else if (mode === "pelvis") {
        const side = live.current.zone === "pelvic-side",
          ring = live.current.zone === "pelvic-ring";
        camera.position
          .set(side ? 1 : 0.047, side ? 0.074 : ring ? 0.21 : -0.23, side ? 0.19 : 1)
          .setLength(distance)
          .add(center);
      } else if (mode === "reservoir")
        camera.position
          .set(0.084, live.current.zone === "inlet-view" ? 0.128 : 0.01, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "thymus") camera.position.set(-0.082, 0.059, 1).setLength(distance).add(center);
      else if (mode === "pineal") camera.position.set(-0.081, 0.08, 1).setLength(distance).add(center);
      else if (mode === "night") camera.position.set(-1, 0.097, 0.345).setLength(distance).add(center);
      else if (mode === "parathyroid") camera.position.set(0.093, 0.057, 1).setLength(distance).add(center);
      else if (mode === "thyroid-axis") {
        const close = live.current.zone !== "head-neck";
        camera.position
          .set(close ? -0.18 : -0.419, close ? 0.056 : 0.03, 1)
          .setLength(distance)
          .add(center);
      } else if (mode === "thyrocyte") camera.position.set(0.03, 0.054, 1).setLength(distance).add(center);
      else if (mode === "follicle") {
        const near = live.current.zone === "cell-edge";
        camera.position
          .set(near ? 0.016 : 0.1, near ? -0.1 : 0.09, 1)
          .setLength(distance)
          .add(center);
      } else if (mode === "thyroid") {
        const z = live.current.zone;
        const side = z === "thyroid-right" || z === "thyroid-follicles" ? -1 : z === "thyroid-left" ? 1 : 0;
        camera.position
          .set(side ? 1.57 * side : -0.115, side ? -0.11 : 0.05, z === "thyroid-back" ? -1 : 1)
          .setLength(distance)
          .add(center);
      } else if (mode === "adrenal") camera.position.set(-0.053, 0.187, 1).setLength(distance).add(center);
      else if (mode === "pituitary") camera.position.set(-0.23, 0.05, 1).setLength(distance).add(center);
      else if (mode === "splenic") camera.position.set(-0.212, 0.32, 1).setLength(distance).add(center);
      else if (mode === "sarcomere") camera.position.set(0.14, 0.184, 1).setLength(distance).add(center);
      else if (mode === "crista") camera.position.set(0.028, 0.162, 1).setLength(distance).add(center);
      else if (mode === "synthase") camera.position.set(-0.31, 0.21, 1).setLength(distance).add(center);
      else if (mode === "mitochondrion") camera.position.set(0.22, 0.085, 1).setLength(distance).add(center);
      else if (mode === "ampulla")
        camera.position
          .set(
            live.current.zone === "bundle-tip" ? 0.32 : 0.064,
            live.current.zone === "nerve-ending" ? 0.048 : 0.12,
            1,
          )
          .setLength(distance)
          .add(center);
      else if (mode === "canals")
        camera.position
          .copy(
            live.current.zone === "two-sacs"
              ? new T.Vector3(-1.19, -0.335, 1)
              : live.current.zone === "cupula"
                ? new T.Vector3(0.098, 0.11, 1)
                : new T.Vector3(-1.08, -0.42, 1),
          )
          .setLength(distance)
          .add(center);
      else if (mode === "balance")
        camera.position
          .set(0, live.current.zone === "eye-motion" ? 0.065 : 0.59, 1)
          .setLength(distance)
          .add(center);
      else if (mode === "calf-section" || mode === "cones" || mode === "cone-signal")
        camera.position.set(0, 0, 1).setLength(distance).add(center);
      else if (mode === "stride") {
        if (live.current.zone === "calf-view") camera.position.set(-0.37, 0.02, -1);
        else camera.position.set(-1.54, 0.093, 1);
        camera.position.setLength(distance).add(center);
      } else if (mode === "capacity") camera.position.set(0, 0, 1).setLength(distance).add(center);
      else if (mode === "fibres") {
        if (["fibre-wall", "along-wall", "along-fibre"].includes(live.current.zone))
          camera.position.set(0.059, 0.14, 1);
        else camera.position.set(0.51, 0.092, 1);
        camera.position.setLength(distance).add(center);
      } else if (mode === "swallow" && live.current.zone === "chest") {
        camera.position.set(-0.51, 0.078, 1).setLength(distance).add(center);
      } else if (mode === "swallow" && live.current.zone === "throat") {
        camera.position.set(0.72, 0.162, 1).setLength(distance).add(center);
      } else if (mode === "swallow" && live.current.zone === "at-wall") {
        camera.position.set(-0.16, 0.1, 1).setLength(distance).add(center);
      } else if (mode === "swallow" && live.current.zone === "follow") {
        // This oblique view spans the open throat and the gastric section.
        camera.position.set(-0.21, 0.127, 1).setLength(distance).add(center);
      } else if (live.current.zone === "pump")
        camera.position.set(0.21, 0.08, 1).setLength(distance).add(center);
      else
        camera.position
          .set(
            mode === "bronchiole"
              ? live.current.zone === "section"
                ? -0.14
                : fleckId(live.current.zone)
                  ? 0.64
                  : live.current.zone === "lining"
                    ? 0.28
                    : 0
              : mode === "swallow" && live.current.zone === "entrance"
                ? -1.37
                : mode === "ear"
                  ? 0.36
                  : mode === "hair"
                    ? live.current.zone === "tips"
                      ? -0.36
                      : -0.125
                    : mode === "cochlea"
                      ? 0.31
                      : stage === 2
                        ? 0.55
                        : stage >= 0 || mode
                          ? 0
                          : focus === "brain"
                            ? 1.9
                            : focus === "heart"
                              ? 0.58
                              : focus
                                ? 0.32
                                : // An unposed deep link to a body region opens facing forward.
                                  // Keep explicit angles and the side view of the whole stride.
                                  live.current.stepping && !live.current.preview
                                  ? 0.425
                                  : 0,
            mode === "bronchiole"
              ? downAirway
                ? 0
                : fleckId(live.current.zone)
                  ? 0.22
                  : live.current.zone === "lining"
                    ? 0.095
                    : 0.09
              : mode === "uptake"
                ? 0.125
                : mode === "menisci"
                  ? 0.08
                  : mode === "joint"
                    ? 0.48
                    : mode === "ear"
                      ? 0.22
                      : mode === "hair"
                        ? live.current.zone === "tips"
                          ? 0.29
                          : live.current.zone === "contact"
                            ? -0.14
                            : 0.12
                        : mode === "cochlea"
                          ? -0.09
                          : mode === "elbow"
                            ? 0.04
                            : mode === "knee"
                              ? 0.12
                              : mode === "colon-wall"
                                ? live.current.zone === "one-crossing"
                                  ? 0.035
                                  : 0.175
                                : mode === "flora"
                                  ? 0.22
                                  : mode === "colon"
                                    ? 0.31
                                    : mode
                                      ? 0
                                      : focus === "brain"
                                        ? 0.89
                                        : focus === "liver"
                                          ? live.current.zone === "portal"
                                            ? -0.12
                                            : -0.56
                                          : focus === "heart"
                                            ? 0.16
                                            : 0.015,
            1,
          )
          .setLength(distance)
          .add(center);
      orbit.update();
      dirty = true;
    }
    // A controls change can resize the canvas just before a transition.
    // Use the new dimensions on its very first frame, before advertising
    // a new view or applying the saved orbit. The observer alone runs late.
    let resizeNeeded = true,
      fittedWidth = 0,
      fittedHeight = 0;
    const observer = new ResizeObserver(() => {
      resizeNeeded = true;
    });
    observer.observe(canvas);
    // Opening the explanation can move the free space for a sample
    // without resizing the immersed canvas.
    board.addEventListener(
      "toggle",
      () => {
        dirty = true;
      },
      { capture: true, signal: ctl.signal },
    );
    function measure() {
      resizeNeeded = false;
      const w = Math.max(1, canvas.clientWidth),
        h = Math.max(1, canvas.clientHeight);
      if (live.current.zone === "through-neck") {
        const bottom = board.getBoundingClientRect().bottom - canvas.getBoundingClientRect().bottom;
        board.style.setProperty("--bile-floor", Math.max(0, bottom) + "px");
      }
      if (w === fittedWidth && h === fittedHeight) return false;
      fittedWidth = w;
      fittedHeight = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      return true;
    }
    framePulmonary.current = () => {
      const d = live.current.depth;
      if (d?.kind !== "lung-loop") return;
      const wall = pulmonaryBranch(d.target);
      if (!wall) return;
      // Fit the actual atlas pieces, allowing for motion and the fine
      // illustrated tips beyond the atlas surface. A pick never fits.
      lensBounds.makeEmpty();
      for (const id of wall.parts) {
        const g = meshes.structures.get(id);
        if (!g) continue;
        if (!g.boundingBox) g.computeBoundingBox();
        if (g.boundingBox) lensBounds.union(g.boundingBox);
      }
      if (d.airPair) {
        const bronchus = groupBranches(detailsFor(meshes.get("bronchi")!.geometry)).find(
          (b) => b.id === d.airPair!.id,
        );
        if (bronchus) lensBounds.union(bronchus.bounds);
      }
      if (lensBounds.isEmpty()) return;
      const axis = camera.position.clone().sub(orbit.target).normalize();
      lensBounds.getCenter(orbit.target);
      const span = lensBounds.getSize(lensSpan).length();
      const size = Math.max(67, span + 31) / Math.min(1, camera.aspect);
      const range = size / (2 * Math.tan((camera.fov * Math.PI) / 360));
      camera.position.copy(orbit.target).addScaledVector(axis, Math.max(orbit.minDistance, range));
      orbit.update();
      dirty = true;
    };
    faceSection.current = (back) => {
      if (live.current.focus !== "heart" || !distance) return;
      if (back) {
        restore(back);
        setHeartAngle(undefined);
        return;
      }
      // The exterior and its wall share a fit. Save the visitor's
      // direction and distance, including any manual orbit and zoom.
      setHeartAngle(pose());
      orbit.target.copy(heartOrigin).add(new T.Vector3(4, -16, 5));
      const framed = Math.max(154, 150 / camera.aspect) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      camera.position.set(0.37, 0.88, 0.39).setLength(framed).add(orbit.target);
      orbit.update();
      dirty = true;
    };
    frameTorso.current = () => {
      // Keep the current viewing direction. Only an explicit choice
      // moves the centre from the full figure to the torso and back.
      const close = orbit.getDistance() < distance * 0.78;
      const sight = camera.position.sub(orbit.target);
      // Leave both named endpoints in the closer frame. Oxygen travels
      // between lung and thigh, ADH between the pituitary and kidney.
      const oxygen = live.current.zone === "oxygen";
      const water = live.current.zone === "adh";
      if (close) orbit.target.copy(center);
      else orbit.target.set(0, oxygen ? 1071 : water ? 1214 : 1120, 2);
      const size = Math.max(
        oxygen ? 1332 : water ? 1152 : 748,
        (oxygen || water ? 780 : 590) / camera.aspect,
      );
      const range = close ? distance : size / (2 * Math.tan((camera.fov * Math.PI) / 360));
      sight.setLength(range).add(orbit.target);
      orbit.update();
    };
    zoom.current = (n) => {
      if (!n) frame(live.current.focus);
      else camera.position.sub(orbit.target).multiplyScalar(n).add(orbit.target);
      orbit.update();
    };
    travelTo.current = (percent) => {
      camera.position
        .sub(orbit.target)
        .setLength(distance * (1 - percent * 0.0075))
        .add(orbit.target);
      orbit.update();
    };
    orbit.addEventListener("change", () => {
      dirty = true;
      if (
        (live.current.zone === "insulin" || live.current.zone === "oxygen" || live.current.zone === "adh") &&
        distance > 0
      )
        showTorso(orbit.getDistance() < distance * 0.78);
      if (approach.current && distance > 0) {
        approachValue.current = Math.max(0, Math.min(100, (1 - orbit.getDistance() / distance) / 0.0075));
        approach.current.value = String(Math.round(approachValue.current));
      }
    });
    const ray = new T.Raycaster();
    findContact.current = () => {
      const site = details.get("tunnel")?.wetSite?.(camera);
      if (!site) return;
      const from = pose()
        .position.toArray()
        .map((v) => Math.round((1 + v) * 1e7))
        .join("-");
      return {
        key: site.key,
        stamp:
          "wet-" + Math.round(1000 * site.seconds) + (live.current.zone === "gut-passage" ? "-" + from : ""),
      };
    };
    nearestStrand.current = () => details.get("colon-path")?.visibleStrand?.(camera);
    nearestVillus.current = () => {
      const bend = live.current.depth?.kind === "bend";
      const scene = details.get(
        bend ? "bend" : live.current.depth?.kind === "passage" ? "passage" : "tunnel",
      );
      if (!scene) return;
      const touching = scene.atLiquid?.(camera);
      if (touching) return touching;
      // Keyboard entry should reach tissue in the current field of view,
      // even when the centre of the passage looks straight into the meal.
      for (const [x, y] of [
        ...(live.current.depth?.kind === "passage"
          ? [
              [0, 0.13],
              [-0.14, 0.16],
              [0.16, 0.08],
              [-0.24, 0.21],
              [0.3, 0.05],
            ]
          : []),
        // In a forward view the nearest leaves lie at the sides.
        ...(bend
          ? [
              [-0.5, 0.44],
              [0.68, 0.48],
              [-0.74, 0.65],
            ]
          : []),
        [0, 0],
        [0, 0.38],
        [-0.45, 0.22],
        [0.47, 0.3],
        [0.8, 0.43],
        [-0.82, 0.25],
        [0, 0.88],
        [0.66, -0.55],
      ]) {
        ray.setFromCamera(new T.Vector2(x, y), camera);
        const key = scene.pick(ray);
        if (key?.startsWith(bend ? "leaf-" : "villus-")) return key;
      }
    };
    let pressing = false;
    function identify(e: PointerEvent): PointChoice | undefined {
      const path = (name: string, next: string) => choice(name, () => live.current.study(next));
      const title = (detail?: Detail) => detail?.site?.name || detail?.name || "";
      const place = (key: Piece) => (key in interior ? interior[key as Interior][2] : organs[region(key)][0]);
      const tissueName = (d: Study | null, hit: string | undefined) => {
        if (!hit || !d) return "";
        if (d.kind === "colon-path" && hit.startsWith("strand-")) return "Fibre strand";
        const label = d.sites.find((s) => s.id === hit)?.name;
        if (label) return label;
        // A few views generate local targets on demand (e.g. a single villus).
        const site = studyFor(
          live.current.focus ?? live.current.preview,
          address(d.kind, d.parent, hit),
          live.current.id,
          live.current.digestion.mixed,
        );
        return site?.target === hit ? site.title : "";
      };
      const { focus, stage, lens, zone, selection, study, isolated } = live.current;
      if (
        (!meshes.size && live.current.requiresAtlas) ||
        (stage > 0 && zone !== "pump" && zone !== "delivery" && !live.current.depth) ||
        (zone === "close" && !live.current.depth && !pull && !live.current.ringSection)
      )
        return;
      const b = canvas.getBoundingClientRect();
      if (guideHost.current && muscleNames?.host === guideHost.current) {
        const part = muscleNames.hit(
          e.clientX - b.left,
          e.clientY - b.top,
          e.pointerType === "touch" ? 9 : 5,
        );
        if (part)
          return choice(title(part), () =>
            focus === "muscle" ? study(part.id) : live.current.musclePreview(part.id),
          );
      }
      ray.setFromCamera(
        new T.Vector2(((e.clientX - b.left) * 2) / b.width - 1, 1 - ((e.clientY - b.top) * 2) / b.height),
        camera,
      );
      if (live.current.ringSection && enlarged?.visible && selection?.key === "gut") {
        // Pick the visible section, even through an overlying faded loop.
        const hit = ray.intersectObject(enlarged)[0];
        const coords = enlarged.geometry.getAttribute("bowelArc");
        const next = hit?.face && coords && inTurn(live.current.ringSection, coords.getW(hit.face.a));
        if (next) {
          const clear = Math.abs(next - (live.current.ring ?? -99)) < 5;
          return choice(clear ? "Clear muscle ring" : "Circular muscle", () =>
            pinRing(clear ? undefined : next),
          );
        }
        if (zone === "close")
          return live.current.ring ? choice("Clear muscle ring", () => pinRing(undefined)) : undefined;
      }
      if (pull && selection?.key === "muscle" && !live.current.depth) {
        const pixels = e.pointerType === "touch" ? 8 : 4;
        const hit = pull.pick(ray, (2 * pixels * Math.tan((camera.fov * Math.PI) / 360)) / b.height);
        if (hit) return choice(hit.title, () => live.current.choosePull(hit.id));
        if (zone === "close")
          return live.current.pullSite
            ? choice(selection.name, () => live.current.choosePull(""))
            : undefined;
      }
      const insulin = live.current.signalReplay;
      if (zone === "insulin" && insulin?.active && !live.current.preview) {
        const pixels = e.pointerType === "touch" ? 5 : 2;
        const wall = flow?.pickSignal(
          ray.ray,
          (pixels * 2 * Math.tan((camera.fov * Math.PI) / 360)) / b.height,
        );
        if (wall) return choice(wall.name, () => insulin.chooseWall(wall));
      }
      if (live.current.legTrace || (live.current.runningLabels && !live.current.allLabels)) {
        const trace = live.current.legTrace;
        const touch = e.pointerType === "touch";
        // The overview has competing targets (a whole muscle, the heart,
        // the lung). Use a narrower margin than on an isolated route.
        const pixels = trace ? (touch ? 9 : 4) : touch ? 2.5 : 0.8;
        const tolerance = (pixels * 2 * Math.tan((camera.fov * Math.PI) / 360)) / b.height;
        const id = flow?.pickLeg(ray.ray, tolerance, walker?.active ? walker.project : undefined);
        const direction = trace ?? (legWall("supply", id) ? "supply" : "return");
        const wall = legWall(direction, id);
        if (wall)
          return choice(wall.name, () => {
            if (!trace) {
              directWall.current = true;
              setTraceLeg(direction);
            }
            chooseLegSite(live.current.legSite === wall.id ? "" : wall.id);
          });
      }
      if (zone === "urine-ride" && arrival?.pick(ray))
        return choice("Inspect bladder inlet", live.current.seeArrival);
      if (zone === "urine-ride" && tubeWall?.group.visible) {
        const id = tubeWall.pick(ray);
        const site = ureterSites.find((s) => s.id === id);
        if (site)
          return choice(site.name, () => chooseTube(live.current.tubeSite === site.id ? "" : site.id));
        if (live.current.tubeSite) return choice("Clear selection", () => chooseTube(""));
      }
      const inset = live.current.inset;
      if (inset && loupes?.hitSection(e.clientX - b.left, e.clientY - b.top, ray)) {
        const drawing = details.get(inset.study.kind);
        const hit = drawing ? (loupes.select(drawing, e.clientX - b.left, e.clientY - b.top, ray) ?? "") : "";
        const name = tissueName(inset.study, hit);
        return choice(name || inset.lens.name, () => inset.pick(name ? hit : ""));
      }
      const section = live.current.bodySection;
      if (section && loupes?.hitSection(e.clientX - b.left, e.clientY - b.top, ray)) {
        const hit = details.get(section.kind)?.pick(ray);
        if (hit || section.target)
          return path(tissueName(section, hit), targetAddress(section, hit || section.target));
        return;
      }
      if (zone === "delivery") {
        const key = tracks?.pick(ray);
        return path(
          key ? checkpoints[key] : "",
          key && key !== live.current.view.split("~")[1] ? "delivery~" + key : "delivery",
        );
      }
      if (zone === "pump" || live.current.pumpWindow) {
        const target = pump?.pick(ray);
        if (!target && live.current.pumpWindow) {
          const lungs = meshes.get("lungs");
          if (lungs && respiratoryHits(ray, [lungs])[0]) {
            return choice("Lungs", () => live.current.inspect("lungs"));
          }
        }
        return path(
          target ? pumpSteps[target].name : "",
          breathingView(target && target !== live.current.view.split("~")[1] ? target : ""),
        );
      }
      if (zone === "emptying") {
        const stomach = meshes.get("stomach");
        const receiver = details.get("bend");
        const hit =
          stomach && ray.intersectObject(stomach).length ? "antrum" : receiver?.pick(ray) ? "bend" : "";
        return path(
          hit === "antrum" ? "Stomach outlet" : hit ? "Duodenum" : "",
          hit && hit !== emptyingTarget(live.current.view) ? "activity~" + hit : "activity",
        );
      }
      if (live.current.stomachSurface) {
        const target = details.get("cutaway")?.pick(ray);
        if (target)
          return choice(
            tissueName(studyFor("stomach", "cutaway", live.current.id), target) || "Stomach",
            () => live.current.enterWall(target),
          );
        return;
      }
      if (live.current.lungWall && lungFace) {
        const shell = meshes.get("lungs"),
          tree = meshes.get("bronchi");
        if (!shell || !tree) return;
        const margin =
          ((e.pointerType === "touch" ? 6 : 3) * 2 * Math.tan((camera.fov * Math.PI) / 360)) / b.height;
        const part = lungFace.pick(
          ray,
          shell,
          tree,
          margin,
          lungPlane(live.current.reveal),
          shell.material.uniforms.breath.value,
        );
        const next = part?.key === "lungs" ? part?.site?.action?.[1] : part?.id;
        if (next || selection)
          return path(title(part), lungView(live.current.view, !next || next === selection?.id ? "" : next));
        return;
      }
      const d = live.current.depth;
      if (d) {
        const section = details.get(isReceiving(live.current.zone) ? "cutaway" : d.kind);
        const target =
          d.cellPair && section && live.current.series.trial === "sensitivity"
            ? hitStoragePair(
                ray,
                canvas,
                e.clientX - b.left,
                e.clientY - b.top,
                section,
                camera,
                oilLens,
                d,
                live.current.reference,
                live.current.frame,
              )
            : zone === "paired-filling" && section && d.branch
              ? hitFilling(
                  ray,
                  e.clientX - b.left,
                  e.clientY - b.top,
                  b.width,
                  b.height,
                  section,
                  camera,
                  oilLens,
                  d,
                  live.current.frame,
                  airPhase.current,
                )
              : zone === "paired-drops" && section
                ? hitDrop(
                    ray,
                    e.clientX - b.left,
                    e.clientY - b.top,
                    b.width,
                    b.height,
                    section,
                    camera,
                    oilLens,
                    d,
                    live.current.reference,
                    live.current.frame,
                    dropAt.current,
                  )
                : section?.pickPixel
                  ? section.pickPixel(
                      renderer,
                      scene,
                      camera,
                      (e.clientX - b.left) / b.width,
                      (e.clientY - b.top) / b.height,
                    )
                  : section?.pick(ray);
        if (d.kind === "cochlea" && target === "partition" && section) {
          const hz = section.group.userData.siteHz;
          return choice("Membrane · about " + hz + " Hz", () => {
            const sound = live.current.sound;
            if (!sound) return;
            sound.pin(hz);
            if (d.target !== "partition") study(address("cochlea", d.parent, "partition"));
          });
        }
        if (d.kind === "swallow" && target?.startsWith("tube:")) {
          const at = Number(target.slice(5));
          return choice("Wall", () => {
            const replay = live.current.swallow;
            if (!replay) return;
            replay.seek(replay.frame);
            if (d.target === "tube" && replay.level === at) {
              replay.anchorAt(undefined);
              study(address(d.kind, d.parent));
            } else {
              replay.anchorAt(at);
              study(address(d.kind, d.parent, "tube"));
            }
          });
        }
        if (d.airPair && (target === "FJ2541" || target === "FJ2450" || target === "FJ2539")) {
          return path(
            target === "FJ2541" ? "Windpipe" : "Main bronchus",
            variant(d, target === "FJ2541" ? "windpipe" : "main", d.target),
          );
        }
        if (d.airPair && (target === d.airPair.id || target === d.target)) {
          const air = target === d.airPair.id;
          return path(air ? "Bronchus" : tissueName(d, target), variant(d, pairSample(air), d.target));
        }
        if (d.kind === "sinusoids" && target?.startsWith("cell-")) {
          const [path, at] = target.split(":");
          return choice(at ? "Trace this red cell" : "Red cell", () => {
            if (at) live.current.study(address(d.kind, d.parent, path), Number(at));
            else seeLobuleCell(true);
          });
        }
        if (d.kind === "bend" && zone === "bend-tip" && target === "uptake") {
          const k = tipCrossings(live.current.frame, d)[0];
          if (k)
            return choice("Follow " + uptakeKinds[k].name.toLowerCase(), () => {
              followContact(false);
              live.current.study(bendCrossing(d, k, elapsedPart(gastricTime.current)), tipPhase.current);
            });
        }
        if (
          d.kind === "bend" &&
          wallSeat(zone) !== undefined &&
          d.targetGroup === "villi" &&
          (target === "blood" || target === "lymph")
        ) {
          return path(tissueName(d, target), address("bend", d.parent, inspectTip(d.target, target)));
        }
        if ((d.kind === "tunnel" || d.kind === "bend") && d.transfer) {
          // Inspection holds the material, the contact and both clocks.
          // Only the nutrient switch changes which route is illustrated.
          const part = crossingPart(target);
          if (!part && !d.crossingPart) return;
          return choice(part ? crossingParts[part] : "Clear inspection", () => {
            live.current.clip?.pause();
            live.current.study(
              inspectCrossing(d, part === d.crossingPart ? undefined : part),
              live.current.clip?.current,
            );
          });
        }
        if (
          (d.kind === "tunnel" && zone.startsWith("gut-tip-")) ||
          (d.kind === "bend" && zone === "bend-tip")
        ) {
          return path(
            tissueName(d, target),
            variant(d, d.kind === "bend" ? "open" : "", inspectTip(d.target, target)),
          );
        }
        if (d.kind === "barrier" && target?.startsWith("gel-")) {
          return choice("Mucus layer", () => {
            setOpenings((prev) => ({ ...prev, barrier: Number(target.slice(4)) }));
            if (d.target !== "gel") study(targetAddress(d, "gel"));
          });
        }
        if (!target && !d.target) return;
        if (d.kind === "oxygen-loop" && target && d.branches?.has(target))
          return choice(d.branches.get(target)!.name, () => {
            live.current.clip?.pause();
            study(targetAddress(d, target));
          });
        return choice(tissueName(d, target), () => {
          if ((d.kind === "reserve" && target && sampleAtSite(target)) || (d.kind === "nephron" && target)) {
            live.current.moving = false;
            live.current.freeze();
          }
          if (d.kind === "colon-path" && d.lumen && target && live.current.colon?.playing)
            live.current.colon.seek(live.current.colon.minute);
          if (d.kind === "villus" && d.transfer && target) live.current.clip?.pause();
          if (d.kind === "swallow" && target && live.current.swallow?.playing)
            live.current.swallow.seek(live.current.swallow.frame);
          if (
            (d.kind === "sinusoids" && d.lumen && target) ||
            (d.followFat && target) ||
            (d.kind === "bronchiole" && fleckId(target ?? "")) ||
            (d.kind === "antrum" && target === "flake") ||
            (d.kind === "cutaway" &&
              (target === "flake" ||
                target === "coarse" ||
                target === "meal-oil" ||
                !!cutPit(target ?? ""))) ||
            (d.kind === "adipose" && target && lipaseTarget(target)) ||
            (d.kind === "bend" && target?.startsWith("leaf-")) ||
            (d.kind === "colon-path" && target?.startsWith("strand-")) ||
            (d.kind === "passage" && target?.startsWith("villus-")) ||
            (d.kind === "fibres" && carrierId(target ?? ""))
          ) {
            live.current.moving = false;
            live.current.freeze();
          }
          if (target) study(targetAddress(d, target));
          else if (d.target) study(targetAddress(d, d.target));
        });
      }
      if (swallowTube?.group.visible) {
        const hit = swallowTube.pick(ray);
        if (hit && hit.point.y > 1200) {
          return choice("Esophagus", () => {
            if (live.current.openInPlace) {
              if (live.current.swallow?.playing) live.current.swallow.seek(live.current.swallow.frame);
              else live.current.study(live.current.view === "surface~esophagus" ? "" : "surface~esophagus");
            } else live.current.inspect("stomach", "surface~esophagus");
          });
        }
      }
      const bendHit = firstBend?.group.visible && live.current.preview && firstBend.pick(ray);
      // A neighbor's label may end on a fold of the selected organ.
      // Honor a precise tap on its dot, preserving drag-to-orbit and the
      // active organ's own surface and branch picking everywhere else.
      if (live.current.preview && !focus && !selection) {
        let radius = e.pointerType === "touch" ? 9 : 5;
        let nearest: HTMLButtonElement | undefined;
        arr.forEach((button, i) => {
          if (button.hidden || !button.dataset.locate) return;
          const spot = pinEnds[i];
          const gap = Math.hypot(e.clientX - b.left - spot.x, e.clientY - b.top - spot.y);
          if (gap < radius) {
            radius = gap;
            nearest = button;
          }
        });
        // A fingertip can cover both the pancreas dot and the first
        // bend. Keep the visible wall pickable beside the tiny dot.
        if (nearest && nearest.getAttribute("aria-pressed") === "false" && (radius <= 5 || !bendHit)) {
          const dot = nearest;
          return choice(dot.getAttribute("aria-label") || "", () => dot.click());
        }
      }
      if (bendHit) {
        return choice("Duodenum", () => {
          if (live.current.openInPlace) live.current.inspect("gut", "surface~duodenum~activity");
          else study("");
        });
      }
      const slice = live.current.bodySection;
      if (slice && inAtlas(slice.kind)) {
        const site = details.get(slice.kind)?.pick(ray);
        if (site) {
          return path(tissueName(slice, site), targetAddress(slice, site));
        }
      }
      if (live.current.preview === "brain" && !live.current.watch?.active && brainRoute?.group.visible) {
        let inlet = brainRoute.pick(ray);
        if (!inlet) {
          // A vertebral artery spans only a few pixels in the body.
          // Keep the original ray for the next organ if all samples miss.
          const sample = new T.Raycaster(),
            at = new T.Vector2();
          search: for (const radius of e.pointerType === "touch" ? [2, 4, 7] : [2, 4]) {
            for (let i = 0; i < 8; i++) {
              const a = (i * Math.PI) / 4;
              sample.setFromCamera(
                at.set(
                  (2 * (e.clientX - b.left + radius * Math.cos(a))) / b.width - 1,
                  1 - (2 * (e.clientY - b.top + radius * Math.sin(a))) / b.height,
                ),
                camera,
              );
              inlet = brainRoute.pick(sample);
              if (inlet) break search;
            }
          }
        }
        if (inlet) {
          const vessel = detailsFor(meshes.get("cerebral")!.geometry).find((p) => p.id === inlet);
          if (vessel) return path(title(vessel), selection?.id === inlet ? "" : inlet);
        }
      }
      if (live.current.localArea && live.current.preview) {
        const r = live.current.preview;
        // Test the selected organ before its translucent neighbors.
        const candidates = [...meshes.values()].filter((m) => m.visible && region(m.name as Piece) === r);
        for (const hit of ray.intersectObjects(candidates)) {
          const item = picked((hit.object as T.Mesh).geometry, hit.faceIndex ?? -1);
          if (!item?.site || !exteriorMember(item, r)) continue;
          const key = exteriorId(
            item.id,
            r === "gut" && (live.current.id === "meal" || live.current.id === "drink"),
          );
          if (item.key === "ureters" && live.current.id === "drink" && !slice)
            return choice(title(item), () => {
              live.current.freeze();
              live.current.study(key === selection?.id ? "" : key);
            });
          if (slice?.kind === "kidney" && key.startsWith("surface~kidney-") && key !== selection?.id)
            return path(title(item), address("kidney", key));
          else return path(title(item), key === selection?.id ? "" : key);
        }
      }
      if (live.current.heartWindow) {
        const heart = meshes.get("heart");
        if (heart) {
          if (archMotion && enlarged?.visible && heartHit(ray, enlarged).length)
            return path("Aorta and branches", "");
          const hit = heartHit(ray, heart)[0];
          const continuation = joins?.pick(ray);
          if (continuation && (!hit || continuation.distance < hit.distance))
            return path(continuation.name, continuation.tag === selection?.id ? "" : continuation.tag);
          if (hit) {
            const part = picked(heart.geometry, hit.faceIndex ?? -1);
            return path(title(part), part?.id && part.id !== selection?.id ? part.id : "");
          }
        }
      }
      if (live.current.preview === "lungs" && !live.current.watch?.active) {
        const bone = ribTarget(live.current.view);
        if (bone !== undefined) {
          // Honor the first visible surface. A tap in a gap should not
          // select the back of another rib through the entire lung.
          const sheet = layerNumber(bone);
          const layers = [...meshes.values()].filter(
            (m) =>
              m.visible &&
              (["bones", "lungs", "diaphragm"].includes(m.name) || (m.name === "muscle" && sheet > 0)),
          );
          for (const h of respiratoryHits(ray, layers)) {
            const hit = picked((h.object as T.Mesh).geometry, h.faceIndex ?? -1);
            if (h.object.name === "diaphragm") {
              return path("Diaphragm", breathingView("diaphragm"));
            }
            if (sheet && h.object.name === "muscle" && hit && layerNumber(hit.id) === sheet) {
              return path(title(hit), ribView(hit.id === bone ? intercostals[sheet - 1].id : hit.id));
            }
            if (hit && inWall(hit)) {
              return path(title(hit), ribView(hit.id === bone ? "" : hit.id));
            }
            if (hit && h.object.name === "lungs") {
              return path(title(hit), hit.id);
            }
          }
          if (bone) return path("", ribView(""));
          return;
        }
        const inner = live.current.view.split("~")[0] === "activity";
        if (upperAir?.pick(ray)) {
          const id = inner ? "FJ2541" : "surface~FJ2541";
          const next = selection?.id === id ? "" : id;
          return path("Nose to lungs", inner ? breathingView(next) : next);
        }
        if (inner && lungHost.current && lungNames?.host === lungHost.current) {
          const named = lungNames.pick(
            e.clientX - b.left,
            e.clientY - b.top,
            e.pointerType === "touch" ? 5 : 4,
          );
          if (named)
            return path(
              title(named),
              breathingView(named.id === selection?.id ? (lungHost.current.dataset.family ?? "") : named.id),
            );
        }
        const items = [...meshes.values()].filter(
          (m) =>
            m.visible &&
            (inner
              ? m.name === "bronchi" || m.name === "diaphragm"
              : m.name === "lungs" || m.name === "airway"),
        );
        const margin =
          ((e.pointerType === "touch" ? 6 : 4) * 2 * Math.tan((camera.fov * Math.PI) / 360)) / b.height;
        const h = respiratoryHits(ray, items, inner ? margin : 0)[0];
        // The gaps between branches still belong to a visible lobe.
        // Re-select the supplying group instead of leaving the chest.
        if (inner && !h) {
          const shell = meshes.get("lungs");
          const hit = shell && respiratoryHits(ray, [shell])[0];
          if (hit) {
            const lobe = shell && picked(shell.geometry, hit.faceIndex ?? -1);
            const family = lobe?.site?.action?.[1];
            if (family) return path(title(lobe), breathingView(family));
            return;
          }
        }
        if (h) {
          const piece = picked((h.object as T.Mesh).geometry, h.faceIndex ?? -1);
          if (h.object.name === "diaphragm") {
            return path("Diaphragm", breathingView(isolated === "diaphragm" ? "" : "diaphragm"));
          }
          if (piece) {
            const clear =
              selection?.id === piece.id || (!selection?.site && selection?.pieces?.includes(piece));
            const next = clear ? "" : piece.id;
            return path(title(piece), inner ? breathingView(next) : next);
          }
        }
      }
      if (
        !focus &&
        stage < 0 &&
        live.current.id === "heat" &&
        zone !== "adh" &&
        (!live.current.preview || live.current.preview === "skin") &&
        effects?.drops.visible
      ) {
        const coat = meshes.get("skin");
        const depth = coat && ray.intersectObject(coat)[0]?.distance;
        const event = effects.water.pick(
          ray.ray,
          camera,
          b.height,
          e.pointerType === "touch" ? 4 : 1.9,
          depth,
        );
        if (event) {
          return choice(event.kind + " · " + skinName(event.point), () => {
            live.current.moving = false;
            live.current.freeze();
            skinAt.current = event.age;
            live.current.skinPreview(atEmission(event.point, event.source));
          });
        }
      }
      if (focus === "skin" && lens !== "Inside") {
        const skin = meshes.get("skin");
        if (skin) {
          const p = ray.intersectObject(skin)[0]?.point;
          const patch = chosenSkin(live.current.view);
          if (patch?.anchor && p) {
            const i = effects?.near.pick(p, e.pointerType === "touch" ? 2.9 : 1.4);
            if (i !== undefined)
              return choice("Sweat bead", () => {
                if (patch.bead !== i) {
                  live.current.moving = false;
                  live.current.freeze();
                }
                live.current.study(studyBead(live.current.view, patch.bead === i ? undefined : i));
              });
          }
          return path(p ? skinName(p) : "", pickSkin(live.current.view, p));
        }
        return;
      }
      if (
        focus &&
        (lens === "Surface" || (lens === "Activity" && activeExterior(focus))) &&
        !isLayer(focus)
      ) {
        const items = [...meshes.values()].filter(
          (m) =>
            (zone === "close" ? m.name === selection?.key : m.visible) &&
            detailsFor(m.geometry).some((a) => exteriorMember(a, focus)),
        );
        const hits =
          focus === "heart" && items.length
            ? heartHit(ray, items[0])
            : focus === "lungs"
              ? respiratoryHits(ray, items)
              : ray.intersectObjects(items);
        if (focus === "brain" && skullBase?.group.visible) {
          const limit = hits.find(
            (h) => h.point.z <= (meshes.get("brain")?.material.uniforms.brainClip.value ?? 200),
          )?.distance;
          const name = skullBase.hit(ray, limit);
          if (name) {
            const active = lens === "Activity";
            const id = exteriorId(name, active);
            return path(
              name.includes("carotid") ? "Internal carotid" : "Vertebral artery",
              selection?.id === id ? exteriorId("", active) : id,
            );
          }
        }
        if (focus === "brain" && csf?.group.visible && (live.current.cast || zone === "close")) {
          const part = csf.hit(ray);
          if (part) return path(title(part), selection?.id === part.id ? "" : part.id);
          if (selection) return path("Clear", "");
          return;
        }
        if (
          focus === "brain" &&
          live.current.brainPanel &&
          live.current.reveal > 0 &&
          coronal?.mesh.visible
        ) {
          const part = coronal.hit(ray, hits);
          if (part) return path(title(part), selection?.id === part.id ? "" : part.id);
          if (selection) return path("Clear", "");
          return;
        }
        if (focus === "kidneys") {
          if (live.current.renalPanel && live.current.reveal > 0 && renalFace?.group.visible) {
            const item = renalFace.pick(ray, hits, renalPlanes, zone === "close" ? selection : null);
            if (item)
              return path(
                item.key === "ureters"
                  ? (item.id.endsWith("left") ? "Left" : "Right") + " collecting system"
                  : title(item),
                selection?.id === item.id ? "" : item.id,
              );
            if (selection) return path("Clear", "");
            return;
          }
          const visible = hits.filter(
            (h) => !renalWall(h.object.name as Piece) || (h.point.y > 1044 && h.point.y < 1164),
          );
          hits.splice(0, hits.length, ...visible);
          if (lens === "Activity" && live.current.reveal > 26)
            hits.sort(
              (a, b) => Number(renalWall(b.object.name as Piece)) - Number(renalWall(a.object.name as Piece)),
            );
        }
        if (focus === "liver" && lens === "Activity" && live.current.reveal > 26) {
          const weight = (k: Piece) => (onTree(k, liverMode(live.current.view)) ? 2 : k === "liver" ? 1 : 0);
          hits.sort((a, b) => weight(b.object.name as Piece) - weight(a.object.name as Piece));
        }
        if (focus === "pancreas" || focus === "liver") {
          // This wall contracts and includes the pylorus just above the
          // static duodenum. Test the fitted wall itself where visible.
          if (pancreaticOutlet?.group.visible) {
            const wall = ray.intersectObjects(
              pancreaticOutlet.group.children.filter((m) => m.visible),
              false,
            )[0];
            const found = hits[0];
            if (wall && (!found || wall.distance < found.distance)) {
              return path(
                "Duodenum",
                selection?.key === "pancreaticBend"
                  ? focus === "liver"
                    ? "secreting~activity"
                    : "activity"
                  : "surface~pancreaticBend~activity",
              );
            }
          }
          const priority = (key: string) => {
            if (key === "pancreaticBend" || key === "pancreaticPouch") return 0;
            if (lens !== "Activity" || live.current.reveal < 24) return 1;
            return key === "pancreaticDuct" || key === "pancreaticBile" ? 2 : 1;
          };
          if (focus === "pancreas") hits.sort((a, b) => priority(b.object.name) - priority(a.object.name));
        }
        if (focus === "brain" && lens === "Activity" && live.current.reveal > 26) {
          hits.sort((a, b) => Number(b.object.name === "cerebral") - Number(a.object.name === "cerebral"));
          // Branches taper below a CSS pixel at phone width. In the
          // faded view, test a small ring around the pointer as well.
          const tree = meshes.get("cerebral");
          if (tree?.visible && hits[0]?.object !== tree) {
            const center = new T.Vector2(
              (2 * (e.clientX - b.left)) / b.width - 1,
              1 - (2 * (e.clientY - b.top)) / b.height,
            );
            scan: for (const radius of e.pointerType === "touch" ? [2, 5, 9] : [2, 4])
              for (let j = 0; j < 8; j++) {
                const t = (j * Math.PI) / 4;
                ray.setFromCamera(
                  new T.Vector2(
                    center.x + (2 * Math.cos(t) * radius) / b.width,
                    center.y + (2 * Math.sin(t) * radius) / b.height,
                  ),
                  camera,
                );
                const found = ray.intersectObject(tree)[0];
                if (found) {
                  hits.unshift(found);
                  break scan;
                }
              }
          }
        }
        for (const h of hits) {
          const item = picked((h.object as T.Mesh).geometry, h.faceIndex ?? -1);
          if (!item?.site || (zone === "close" && exteriorId(item.id, lens === "Activity") !== selection?.id))
            continue;
          if (isLandmark(focus) || focus === "face") {
            if (focus === "face" && beneathFace(live.current.view)) {
              const id = beneathView(item.id);
              return path(title(item), id === selection?.id ? "beneath" : id);
            }
            const alone = isolatedGland(live.current.view);
            const id = glandView(item.id, alone);
            return path(title(item), id === selection?.id ? glandView("", alone) : id);
          }
          const id = exteriorId(item.id, lens === "Activity");
          return path(
            title(item),
            selection?.id === id
              ? focus === "liver" && lens === "Activity"
                ? liverAddress(liverMode(id))
                : exteriorId("", lens === "Activity")
              : id,
          );
        }
        if (selection?.site)
          return path(
            "",
            isLandmark(focus) || focus === "face"
              ? beneathFace(live.current.view)
                ? "beneath"
                : glandView("", isolatedGland(live.current.view))
              : exteriorId("", lens === "Activity"),
          );
        return;
      }
      if (focus && lens !== "Inside" && !isLayer(focus) && zone !== "breath") return;
      const working = !focus && live.current.id === "run" && stage < 0 && zone !== "oxygen";
      const reserve =
        !focus &&
        stage < 0 &&
        live.current.id === "meal" &&
        zone !== "insulin" &&
        (!live.current.preview || live.current.preview === "muscle")
          ? mealLocation(live.current.visits.here.wholeMetric ?? undefined)
          : undefined;
      const storing = reserve === "glycogen" || reserve === "proteinStore";
      const muscleSample =
        !!live.current.sugarSite ||
        (live.current.preview === "muscle" &&
          live.current.series.trial === "sensitivity" &&
          zone !== "insulin");
      // An organ preview dims the limbs but leaves them available for
      // the next pick. Keep the chest wall from intercepting the organs.
      const headSkin =
        zone === "surface" && meshes.get("face")?.material.uniforms.showPortrait.value
          ? meshes.get("face")
          : undefined;
      const nearHead =
        headSkin && ray.ray.distanceSqToPoint(headSkin.localToWorld(new T.Vector3(0, 1586, -12))) < 151 * 151;
      const limbsOnly = working && !!live.current.preview && live.current.preview !== "muscle";
      const candidates = [...meshes.values()].filter((m) => {
        if (!m.visible) return false;
        const key = m.name as Piece;
        if (key === "skin" && nearHead) return true;
        if (isLayer(focus)) return region(key) === focus;
        if (storing)
          return (
            key === "muscle" ||
            (reserve === "glycogen" && (key === "liver" || (key === "pancreas" && !live.current.preview)))
          );
        if ((muscleSample || working || zone === "insulin" || zone === "oxygen") && key === "muscle")
          return true;
        if (focus) return key in interior && region(key) === focus;
        if (
          live.current.id === "drink" &&
          live.current.detail &&
          !live.current.preview &&
          stage < 0 &&
          zone !== "adh" &&
          (key === "ureters" || renalWall(key))
        )
          return true;
        return (
          !["bones", "muscle", "skin", "veins", "vessels", "airway", "ureters"].includes(key) &&
          !(key in interior)
        );
      });
      const contacts = focus === "lungs" ? [] : ray.intersectObjects(candidates);
      const physical = live.current.sugarSite
        ? contacts.filter(
            (h) => h.object.name !== "muscle" || h.point.distanceTo(muscleSite) < sampleRadius * 0.86,
          )
        : contacts;
      const hits =
        focus === "lungs"
          ? respiratoryHits(
              ray,
              candidates,
              ((e.pointerType === "touch" ? 8 : 3) * 2 * Math.tan((camera.fov * Math.PI) / 360)) / b.height,
            )
          : physical
              .filter((h) => {
                if (!headSkin) return true;
                // Use the bind coordinates. The skin and the overlying
                // muscle can have different weights through the neck.
                if (h.object.name === "muscle" && h.face)
                  return (h.object as T.Mesh).geometry.getAttribute("position").getY(h.face.a) < 1440;
                return (
                  h.object.name !== "skin" ||
                  (h.face && (h.object as T.Mesh).geometry.getAttribute("position").getY(h.face.a) > 1480)
                );
              })
              .filter(
                (h) =>
                  reserve !== "glycogen" ||
                  !!live.current.preview ||
                  h.object.name !== "muscle" ||
                  !hiddenOverLiver(h.object.worldToLocal(h.point.clone())),
              )
              .filter(
                (h) =>
                  !limbsOnly || h.object.name !== "muscle" || h.point.y < 887 || Math.abs(h.point.x) > 183,
              )
              .filter(
                (h) =>
                  !renalWall(h.object.name as Piece) ||
                  (h.point.y > 1044 && h.point.y < 1164) ||
                  !!focus ||
                  !live.current.detail ||
                  live.current.id !== "drink",
              );
      // The transverse colon is faded over the pancreas. A tap on the
      // exposed tissue should reach it through that layer. In Water the
      // intestinal wall also recedes to show the kidneys and bladder.
      const through =
        !focus &&
        (zone === "oxygen" || zone === "insulin" || zone === "adh" || !live.current.preview) &&
        lens === "Activity"
          ? hits.find((h) => {
              if (zone === "adh") return ["pituitary", "kidneys", "bladder"].includes(h.object.name);
              if (working && h.object.name === "muscle") return exposedInExercise(h.uv);
              if ((zone === "insulin" || zone === "oxygen") && h.object.name === "muscle")
                return h.point.y < 887 || Math.abs(h.point.x) > 183;
              if (live.current.id === "drink" && h.object.name === "liver" && live.current.detail)
                return false;
              if (h.object.name !== "gut") return true;
              if (zone === "insulin" && h.object.name === "gut") return false;
              if (live.current.id === "drink") return false;
              if (live.current.id !== "meal" || !h.face) return true;
              const region = (h.object as T.Mesh).geometry.getAttribute("kind")?.getX(h.face.a);
              return !(region === 17 && h.point.y > 1074 && Math.abs(h.point.x - 10) < 90);
            })
          : undefined;
      const following = focus === "vessels" && live.current.view.split("~")[0] === "activity";
      const lit =
        following && lens === "Activity"
          ? hits.find(
              (h) =>
                h.face && ((h.object as T.Mesh).geometry.getAttribute("traffic")?.getX(h.face.a) ?? 0) > 0,
            )
          : undefined;
      if (following && lens === "Activity" && !lit) {
        const radius = e.pointerType === "touch" ? 9 : 4;
        const near = flow?.near(ray.ray, (2 * radius * Math.tan((camera.fov * Math.PI) / 360)) / b.height);
        if (near) {
          return path(
            candidates.flatMap((m) => detailsFor(m.geometry)).find((part) => part.id === near)?.name ??
              "Vessel",
            flowView(traceRegion(live.current.view), near, zone.startsWith("route:")),
          );
        }
      }
      const hit =
        lit ??
        through ??
        (isolated === "bronchi" ? hits.find((h) => h.object.name === "bronchi") : undefined) ??
        hits[0];
      // A foreground organ can cover part of this turn. Only take a
      // direct pick here if it is visible, or in place of the atlas wall
      // removed by the bowel shader at the duodenum.
      if (firstBend?.group.visible && !live.current.preview) {
        const inlet = ray.intersectObjects(
          firstBend.group.children.filter((m) => m.visible),
          false,
        )[0];
        const original =
          hit?.object.name === "gut" &&
          hit.face &&
          (hit.object as T.Mesh).geometry.getAttribute("kind")?.getX(hit.face.a) === 14;
        if (inlet && (!hit || inlet.distance <= hit.distance || original))
          return choice("Duodenum", () => live.current.inspect("gut", "surface~duodenum~activity"));
      }
      // In Water the two tubes are drawn over the collecting twigs.
      // Their moving wall is narrow enough to miss on the atlas at rest.
      if (
        !focus &&
        !live.current.preview &&
        live.current.id === "drink" &&
        hit?.object.name === "ureters" &&
        !drinkIntake(live.current.metric)
      ) {
        const part = picked((hit.object as T.Mesh).geometry, hit.faceIndex ?? -1);
        if (part?.site)
          return choice(title(part), () => {
            live.current.moving = false;
            live.current.freeze();
            live.current.inspect("kidneys", part.id);
          });
      }
      const aim = live.current.routeActive ? (e.pointerType === "touch" ? 7 : 3) : 0;
      const collecting =
        !focus &&
        mealField?.pick(ray, hit?.distance, (2 * aim * Math.tan((camera.fov * Math.PI) / 360)) / b.height);
      if (collecting) {
        return choice(
          mealRoute(
            live.current.id === "drink" ? "Water" : live.current.nutrient,
            collecting === true ? undefined : collecting,
          ).pin,
          () => {
            live.current.inspectRoute(collecting === true ? undefined : collecting);
          },
        );
      }
      if (
        !focus &&
        live.current.id === "heat" &&
        zone !== "adh" &&
        (!hit || live.current.preview === "skin")
      ) {
        const skin = meshes.get("skin"),
          tap = skin && ray.intersectObject(skin)[0];
        if (tap) {
          return choice(skinName(tap.point), () => {
            live.current.skinPreview(
              pickSkin(live.current.preview === "skin" ? live.current.view : "", tap.point),
            );
          });
        }
      }
      if (!hit) return;
      const key = hit.object.name as Piece;
      if (headSkin && key === "skin") {
        // The outer coat hides expression muscles. At the forehead the
        // same muscle should respond before and after selecting a limb.
        // A ray from the back can also cross it, far beyond the first skin.
        const brow = contacts.find(
          (h) => h.object.name === "muscle" && Math.abs(h.distance - hit.distance) < 12,
        );
        const muscle = brow && picked((brow.object as T.Mesh).geometry, brow.faceIndex ?? -1);
        if (muscle?.id.endsWith("-frontalis"))
          return choice(title(muscle), () => live.current.musclePreview(muscle.id));
        const p = headSkin.worldToLocal(hit.point.clone());
        if (p.y > 1622 || (p.z < -25 && p.y > 1550))
          return choice("Brain", () => live.current.inspect("brain"));
        if (Math.abs(p.x) < 15 && p.y > 1550 && p.y < 1589 && p.z > 58)
          return choice("Nose", () => live.current.inspect("face", "surface~face-nose"));
        return choice("Face", () => live.current.inspect("face"));
      }
      if ((muscleSample || working || storing) && key === "muscle") {
        const part = picked((hit.object as T.Mesh).geometry, hit.faceIndex ?? -1);
        if (part) {
          return choice(title(part), () => {
            live.current.musclePreview(selection?.id === part.id ? "" : part.id);
          });
        }
      }
      if (!focus) {
        const site =
          key === "face" ? picked((hit.object as T.Mesh).geometry, hit.faceIndex ?? -1) : undefined;
        return choice(title(site) || place(key), () => live.current.inspect(region(key), site?.id));
      }
      if (zone === "breath") {
        const item = picked((hit.object as T.Mesh).geometry, hit.faceIndex ?? -1);
        const next = item
          ? !selection?.site && selection?.pieces?.includes(item)
            ? ""
            : item.id
          : isolated === key
            ? ""
            : key;
        return path(title(item) || place(key), breathingView(next));
      }
      if (isLayer(focus) || key === "bronchi") {
        const item = picked((hit.object as T.Mesh).geometry, hit.faceIndex ?? -1);
        if (item && following) {
          return path(
            title(item),
            flowView(
              traceRegion(live.current.view),
              item.id === selection?.id ? "" : item.id,
              zone.startsWith("route:"),
            ),
          );
        } else if (item)
          return path(
            title(item),
            item.id === selection?.id || (!selection?.site && selection?.pieces?.includes(item))
              ? key === "bronchi"
                ? "bronchi"
                : "inside"
              : item.id,
          );
      } else if (focus !== "skin") return path(place(key), key === isolated ? "inside" : key);
    }
    pointAtBody(
      canvas,
      nameTag.current!,
      identify,
      (down) => {
        pressing = down;
      },
      ctl.signal,
    );
    const fail = () => {
      if (!ctl.signal.aborted) setContext("error");
    };
    canvas.addEventListener("webglcontextlost", fail, { signal: ctl.signal });
    function responseSection(kind: StudyKind) {
      let q = details.get(kind);
      if (!q) {
        q = specimens[kind](meshes);
        if (vessels) q.connect?.(vessels);
        q.group.visible = false;
        scene.add(q.group);
        details.set(kind, q);
      }
      return q;
    }
    const packetSteps = betaSteps(false);
    const releaseCell = studyFor("pancreas", signalStops[0].inside.view, "meal")!;
    const exampleAirway = studyFor("lungs", "bronchiole~activity", "run")!;
    const inletCell = studyFor("pancreas", "islet~~~network", "meal")!;
    const inletStudy = studyFor("liver", signalStops[1].inside.view, "meal")!;
    let shown = -1;
    let releasePrograms: (() => void) | undefined;
    // Prepare one live lens between frames. Keep its still clickable
    // until the programs for that window have finished linking.
    warmSection.current = (i) => {
      const pair = live.current.together;
      if (
        !pair ||
        i >= 3 ||
        (i === 2 && pair[0].kind !== "air-sac") ||
        ((live.current.branchExample || live.current.bloodTrial || live.current.sugarSite) && i < 2)
      )
        return;
      const k = i === 2 ? "chambers" : pair[i].kind;
      if (details.has(k) || !meshes.size) return;
      if (k === "chambers" && (!ridgesReady() || !live.current.runningLabels)) return;
      const detail = specimens[k](meshes);
      detail.group.visible = false;
      details.set(k, detail);
      scene.add(detail.group);
      loupes ??= mealWindows(renderer, canvas);
      return loupes.prepare(detail.group);
    };
    function requestAtlas() {
      requested = true;
      fetch("/models/vessel-graph.json", { signal: ctl.signal })
        .then((r) => r.json())
        .then((graph) => {
          if (!ctl.signal.aborted) {
            vessels = graph;
            mealField?.connect(graph);
            brainRoute?.connect(graph);
            for (const detail of details.values()) {
              detail.connect?.(graph);
              if (detail.branches) live.current.onBranches(detail.branches);
            }

            dirty = true;
          }
        })
        .catch(() => {
          board.dataset.flow = "unavailable";
        });
      loadBody(ctl.signal, progress)
        .then((data) => {
          if (ctl.signal.aborted) {
            data.releaseField();
            data.structures.forEach((g) => g.dispose());
            data.forEach((m) => {
              m.geometry.dispose();
              m.material.dispose();
            });
            return;
          }
          effects = transfers(data);
          handDrop.current = atEmission(effects.water.sites[handSite].point, handSite);
          scene.add(effects.root);
          meshes = data;
          dirty = true;
          for (const m of data.values()) scene.add(m);
          setAvailable(new Set(data.keys()));
          setLungSurface(data.get("lungs")?.geometry);
          setParts(
            [...data.values()]
              .flatMap((m) => detailsFor(m.geometry))
              .concat(brainInteriorParts(data.structures))
              .sort((a, b) => a.name.localeCompare(b.name)),
          );
          setAtlasState("ready");
        })
        .catch(() => {
          if (!ctl.signal.aborted) setAtlasState("error");
        });
    }
    if (live.current.requiresAtlas) {
      requestAtlas();
      const { focus, depth, preview, id, stage, lens } = live.current;
      if (!focus && !depth && !preview && stage < 0 && lens === "Activity") {
        // Resize now. Resizing after linking can wait for queued GPU work.
        measure();
        releasePrograms = startBodyPrograms(
          renderer,
          camera,
          id,
          live.current.stepping ? stridePieces : undefined,
        );
      }
    }
    setContext("ready");
    let previous: Frame | undefined,
      oldLens: Lens | undefined,
      oldReveal = -1,
      oldOpening = -1,
      oldThrough: ViewMark["through"],
      tubeOffset = inletTime(bladderPhase.current),
      oldStride = -1,
      oldRide = -1,
      oldDrop = -1,
      lastUse = -1,
      lastFilm = -1,
      lastBead = -1,
      lastAcross = -1,
      lastJunction = -1,
      lastFood: Study | null = null,
      lastFiltrate = -1,
      lastWave = -1,
      lastMix = -1,
      lastLowered = false,
      previousLanding = "",
      previousEdgeSite = "",
      oldMouthful = -1,
      fillingBody = false,
      oldBranch: Study["branch"],
      oldColon: Study["colon"],
      oldSound: Study["ear"],
      oldOptics: Study["optics"],
      oldLight: Study["light"],
      oldElbow: number | undefined,
      oldKnee: Study["knee"],
      oldDelay = false,
      watchedTurn: ReturnType<typeof inspectTurn>,
      oldSelection: Detail | null = null,
      oldZone = "",
      oldDepth: StudyKind | undefined,
      oldBeat = -1,
      oldCycle: typeof beatCycle.current = null,
      oldTarget = "",
      oldHand = "",
      oldSample = "",
      oldFlat = false,
      oldHeld = false,
      oldDrawnView = "",
      oldWallDetail = "",
      oldBlocked = false,
      oldPreview: Region | null = null,
      oldPortion: Portion | undefined,
      oldRouteActive = false,
      oldTerritory: Territory | undefined,
      oldIsolate: Interior | null = null;
    const p = new T.Vector3();
    let boardState = board.dataset.state;
    renderer.setAnimationLoop((now) => {
      const {
        frame: f,
        rest,
        focus,
        moving: animation,
        stage,
        id,
        detail,
        lens,
        reveal,
        isolated,
        selection,
        zone,
      } = live.current;
      const dt = last ? Math.min(0.1, (now - last) * 0.001) : 0;
      last = now;
      if (live.current.depth?.kind === "pelvis" && !pelvicReady()) return;
      if (live.current.needsRidges && !ridgesReady()) return;
      if (
        (live.current.depth?.kind === "glomerulus" || live.current.depth?.kind === "nephron") &&
        !glomerulusReady()
      )
        return;
      if (
        (live.current.depth?.kind === "kidney" || live.current.bodySection?.kind === "kidney") &&
        !renalReady()
      )
        return;
      if (
        (live.current.depth?.kind === "flavor" ||
          live.current.depth?.kind === "air-entry" ||
          live.current.depth?.kind === "smell-bulb") &&
        !noseReady()
      )
        return;
      if (live.current.depth?.airwayView === "inside" && !castReady()) return;
      if (
        (live.current.depth?.kind === "nerves" || live.current.depth?.kind === "taste-path") &&
        !nervesReady()
      )
        return;
      if (live.current.depth?.kind === "touch" && !touchReady()) return;
      if (!meshes.size && live.current.requiresAtlas) {
        if (!requested) requestAtlas();
        return;
      }
      // Until the first beat has arrived, a valve and the camera inside
      // its vessel have not been positioned. Never show the raw meshes.
      if (
        (live.current.depth?.kind === "oxygen-loop" ||
          usesHeartbeat(live.current.depth?.kind) ||
          live.current.depth?.kind === "rhythm" ||
          live.current.tracedRoom ||
          live.current.lungPanelStudy) &&
        !beatCycle.current
      )
        return;
      // The atlas can draw a paused bookmark before React mounts the
      // labels. Project them once when the ready controls arrive.
      if (
        board.dataset.state !== boardState ||
        (live.current.focus === "brain" &&
          !live.current.depth &&
          !skullBase &&
          touchReady() &&
          !live.current.cast &&
          live.current.zone !== "close") ||
        (guideHost.current ?? undefined) !== muscleNames?.host ||
        (lungHost.current ?? undefined) !== lungNames?.host ||
        (!!lungHost.current && !upperAir && noseReady())
      ) {
        boardState = board.dataset.state;
        dirty = true;
      }
      const { branch, selectedLayer, cellClock, lumenAt } = live.current;
      const showPair = !!branch || (zone === "insulin" && !!live.current.sensitivity?.both);
      const routeInsulin = zone === "insulin" && !showPair && !live.current.preview;
      const routeClock = zone === "insulin" && !showPair ? live.current.watch?.replay : undefined;
      const journeyAt = routeInsulin ? (live.current.signalReplay?.advance(dt) ?? -1) : -1;
      let beatOnRoute =
        routeClock?.chest && beatCycle.current
          ? signalBeat(beatCycle.current, routeClock.index, routeClock.clock.current)
          : undefined;
      const swallow = live.current.swallow;
      const { depth, bodySection: slice } = live.current;
      const specimenKind = slice?.kind;
      // Looking back through the outlet uses the very same moving
      // cusps, lining and ventricular chamber as the view from below.
      const mode =
        zone === "aortic-root"
          ? "chambers"
          : live.current.stomachSurface || isReceiving(zone)
            ? "cutaway"
            : depth?.kind;
      const showWall = !board.classList.contains("sceneOnly");
      const openingAt = showWall && !depth?.followPit ? wallPit(depth) : 0;
      const sampleSite = showWall && wetSample(depth);
      const wetSite = sampleSite && gastricState(f).amountVisible ? sampleSite : "";
      const wallDetail = openingAt ? "gland" : wetSite ? "gastric-fluid" : "";
      const showVentricle = mode === "aorta" && !!rootLook(zone);
      const uptakeWindowActive = zone === "insulin" && !showPair && !!live.current.watch?.effect;
      const ridingGlucose = mode === "uptake" ? trackedGlucose(zone) : undefined;
      const deliveryNow =
        mode === "uptake" || uptakeWindowActive || (showPair && !branch && live.current.metric === "action");
      const replay = live.current.clip;
      const moving = replay?.playing ?? animation;
      const foodPlace =
        id === "meal" && !focus && !mode && !live.current.preview && stage < 0 && zone !== "insulin"
          ? mealLocation(live.current.metric)
          : undefined;
      const drinkPlace =
        id === "drink" &&
        !focus &&
        !mode &&
        !live.current.preview &&
        stage < 0 &&
        zone !== "adh" &&
        drinkIntake(live.current.metric)
          ? live.current.metric
          : "";
      if ((canvas.dataset.drinkPlace ?? "") !== drinkPlace) dirty = true;
      const delivery = foodPlace === "portal" && (zone === "meal-route" || !detail);
      const foodAt = delivery ? live.current.trip.advance(dt) : -1;
      const pumpPass =
        foodAt >= 0 && live.current.trip.available && live.current.windows
          ? foodPassage(live.current.trip.clock.current)
          : undefined;
      if (pumpPass && beatCycle.current)
        beatOnRoute = throughValve(beatCycle.current, pumpPass.valve, pumpPass.fraction);
      if (
        pumpPass &&
        (oldCycle !== beatCycle.current || !board.querySelector('[data-loupe="food-pump"][data-rect]'))
      )
        dirty = true;
      const samples = mealSamples(foodPlace);
      if ((canvas.dataset.legWall ?? "") !== live.current.legSite) {
        if (live.current.legSite) canvas.dataset.legWall = live.current.legSite;
        else delete canvas.dataset.legWall;
        dirty = true;
      }
      const { tracedRoom, pumpStudy, isolateRoom, lungPanelStudy } = live.current;
      if (
        (tracedRoom || lungPanelStudy) &&
        (oldBeat !== beatPhase.current ||
          oldCycle !== beatCycle.current ||
          (tracedRoom && canvas.dataset.roomFocus !== String(isolateRoom)) ||
          !board.querySelector("[data-loupe=leg-tissue][data-rect]"))
      )
        dirty = true;
      if (tracedRoom) canvas.dataset.roomFocus = String(isolateRoom);
      else if (canvas.dataset.roomFocus) delete canvas.dataset.roomFocus;
      const legDetail = live.current.tissueAtLeg;
      if (legDetail) {
        const current =
          legDetail.kind === "iliac"
            ? legDetail.vein
              ? 1 - pelvicProgress.current
              : pelvicProgress.current
            : legDetail.kind === "fibres"
              ? localPassage(passage.current)
              : calfMoment(strideAt.current, legDetail.left);
        if (
          legBar.current?.dataset.at !== String(current) ||
          !board.querySelector("[data-loupe=leg-tissue][data-rect]")
        )
          dirty = true;
      }
      const traceName = live.current.legTrace ?? "";
      if ((canvas.dataset.legTrace ?? "") !== traceName) {
        if (traceName) canvas.dataset.legTrace = traceName;
        else delete canvas.dataset.legTrace;
        dirty = true;
      }
      const inset = live.current.inset;
      const sampleKey = inset ? inset.study.kind + "." + inset.study.target : "";
      if (
        (canvas.dataset.inset ?? "") !== sampleKey ||
        (inset && !board.querySelector("[data-loupe=section][data-rect]"))
      )
        dirty = true;
      const pair = live.current.together;
      if (shown !== live.current.sectionsShown) {
        shown = live.current.sectionsShown;
        dirty = true;
      }
      const overviewPump = live.current.overviewPump;
      const runningBody = live.current.runningLabels;
      if (runningBody && oldCycle !== beatCycle.current) dirty = true;
      if (
        overviewPump &&
        (oldBeat !== beatPhase.current ||
          oldCycle !== beatCycle.current ||
          !board.querySelector('[data-loupe="exercise-heart"]:is([data-rect],[data-shortcut])'))
      )
        dirty = true;
      const trialView = live.current.branchExample;
      const { sugarSite: glucoseSite, sugarPick: glucosePick } = live.current;
      const { bloodTrial: bloodView, returnedBlood: returned, selectedBlood: protein } = live.current;
      const exercisingPair = !trialView && !bloodView && pair?.[0].kind === "air-sac";
      const wet = mode === "sweat" || pair?.[0].kind === "sweat";
      const filtrate = mode === "nephron" || pair?.[0].key === "filter";
      const withLymph = pair?.[0].key === "junction";
      const atNeck = withLymph && live.current.selectedSection?.key === "junction";
      const pairMeal = !glucoseSite && pair?.[1].kind === "villus";
      const pairedUptake = pairMeal ? live.current.intakeStudy : null;
      const sectionKey = glucoseSite ? "sensitivity" : (trialView ?? bloodView ?? pair?.[0].key ?? "");
      if (
        (canvas.dataset.together ?? "") !== sectionKey ||
        (glucoseSite &&
          (replayEntry.current ||
            canvas.dataset.sugarPart !== glucosePick.part ||
            canvas.dataset.sugarSite !== glucoseSite.id)) ||
        (pair &&
          !board.querySelector(
            "[data-loupe=" +
              (glucoseSite
                ? "sugar-half"
                : trialView
                  ? "supply"
                  : bloodView
                    ? "oxygen-current"
                    : pair[1].key) +
              "][data-rect]",
          )) ||
        (bloodView &&
          (canvas.dataset.oxygenPart !== protein ||
            canvas.dataset.oxygenBlood !== (returned ? "return" : "out"))) ||
        (trialView &&
          (canvas.dataset.supplyPart !== (live.current.branchPart ?? "") || oldBeat !== beatPhase.current))
      )
        dirty = true;
      if ((canvas.dataset.mealPlace || undefined) !== foodPlace) dirty = true;
      const sweatMetric =
        id === "heat" && !focus && !mode && !live.current.preview && zone !== "adh"
          ? live.current.metric
          : undefined;
      const stepping = live.current.stepping;
      if (stepping && !walker) walker = exercisePose(meshes, scene);
      if (stepping !== !!walker?.active) dirty = true;
      const movedLeg = stepping && oldStride !== strideAt.current;
      if (movedLeg) dirty = true;
      if (activePull !== live.current.pullSite) {
        activePull = live.current.pullSite;
        dirty = true;
      }
      const atSurface = focus === "skin" && !mode && lens !== "Inside";
      if (
        !tracedVessels &&
        vessels &&
        meshes.has("portal") &&
        (focus === "liver" || focus === "kidneys" || (id === "drink" && !focus && detail && stage < 0))
      ) {
        traceOrganVessels(meshes, vessels);
        tracedVessels = true;
        dirty = true;
      }
      // Keep the interior route on the wall from which it was opened,
      // even when the cast finishes loading during a paused breath.
      const link =
        !mode &&
        zone !== "close" &&
        selection?.key === "bronchi" &&
        (focus === "lungs" || live.current.preview === "lungs") &&
        castReady()
          ? selection.id.replace(/^surface~/, "").split("~")[0]
          : "";
      if (link !== airLink && meshes.has("bronchi")) {
        followAirway(meshes.get("bronchi")!.geometry, link, bearings());
        served =
          link && meshes.has("lungs") ? suppliedLobe(meshes.get("lungs")!.geometry, selection) : undefined;
        if (served) canvas.dataset.airLobe = served.id;
        else delete canvas.dataset.airLobe;
        airLink = link;
        if (link) canvas.dataset.airLink = link;
        else delete canvas.dataset.airLink;
        dirty = true;
      }
      const inChest = live.current.pumpWindow;
      const pumping = zone === "pump" || inChest;
      const onHeart =
        (focus === "heart" && !mode && lens === "Surface") || (live.current.heartWindow && !pumping);
      const perfusing = live.current.preview === "brain" && !live.current.watch?.active && !mode && !focus;
      const chestPulse = onHeart || perfusing;
      const coronary = onHeart && selection?.key === "heart" && supplySelected(selection.id);
      if (coronary && vessels && !supply && meshes.has("heart")) {
        supply = connectSupply(meshes.get("heart")!.geometry, vessels);
        // The vascular graph and atlas load independently. Rebuild a
        // selection created before the graph so it receives path values.
        oldSelection = null;
        dirty = true;
      }
      const skin = atSurface || live.current.preview === "skin" ? chosenSkin(live.current.view) : undefined;
      const target =
        atSurface || skin || (lens === "Activity" && focus === "liver" && !mode)
          ? live.current.view
          : zone === "emptying"
            ? emptyingTarget(live.current.view)
            : isLandmark(focus) && !mode
              ? live.current.view
              : focus === "vessels" && !mode && lens === "Activity" && zone !== "delivery"
                ? traceRegion(live.current.view)
                : zone === "delivery"
                  ? (stationKey(live.current.view.split("~")[1]) ?? "")
                  : pumping
                    ? (pumpKey(live.current.view.split("~")[1]) ?? "")
                    : (depth?.target ?? "");
      const restart = experiment !== live.current.experiment;
      const changed =
        restart ||
        was !== focus ||
        oldStage !== stage ||
        oldCase !== id ||
        detail !== wasDetail ||
        oldSelection !== selection ||
        oldZone !== zone ||
        ((zone === "close" || selection?.key === "muscle") && stepping !== !!walker?.active) ||
        (canvas.dataset.section ?? "") !== (specimenKind ?? "") ||
        oldDepth !== mode ||
        (canvas.dataset.tissue ?? "") !== (depth?.kind ?? "");
      const resized = (resizeNeeded || changed) && measure();
      if (changed || resized || (movedLeg && zone === "close")) {
        const sameOrgan = !restart && focus === was && stage === oldStage && detail === wasDetail;
        const specimenSide = depth?.glandSide ?? depth?.ductArm;
        const fit = [
          stage,
          focus ?? "body",
          +detail,
          live.current.openOnSurface ? "outside" : (mode ?? "outside"),
          specimenSide ?? depth?.wallSample?.id ?? "",
          zone === "gut-contact-bend" ? "bend-tip" : zone,
          zone === "close"
            ? (stepping ? "stride:" : "") +
              (focus === "gut" ? selection?.id.replace(/~activity$/, "") : (selection?.id ?? ""))
            : zone === "skin-near"
              ? skin?.anchor?.toArray().join(",")
              : "",
        ].join("/");
        if (restart) {
          tubeOffset = -travel;
          inflowSeek.current = null;
          poses.clear();
          activeFit = "";
          experiment = live.current.experiment;
        }
        const reframe = fit !== activeFit;
        if (reframe && activeFit && distance > 0) poses.set(activeFit, pose());
        const mealReady = isReceiving(oldZone) && depth?.kind === "cutaway";
        // Filling and digestion can share either the section or the
        // seat opposite the inlet. Keep the outside pose for Back.
        if (mealReady && oldZone === "inside-filling" && depth?.facingInlet) {
          const section = poses.get(activeFit.replace("/inside-filling/", "/filling/"));
          if (section) poses.set(fit.replace("/gastric-cavity/", "/surface/"), section);
        }
        const back = mealReady ? pose() : reframe ? poses.get(fit) : undefined;
        if (mealReady) gastricTime.current = 0;
        activeFit = fit;
        const wasRoute = oldZone.startsWith("route:"),
          nowRoute = zone.startsWith("route:");
        const carryLens =
          oldZone !== "body-passage" &&
          oldZone !== "body-landing" &&
          zone !== "body-passage" &&
          zone !== "body-landing" &&
          sameOrgan &&
          !mode &&
          !oldDepth &&
          !nowRoute &&
          !wasRoute &&
          zone !== "close" &&
          zone !== "skin-near" &&
          zone !== "ventricles" &&
          oldZone !== "ventricles" &&
          oldZone !== "skin-near" &&
          oldZone !== "close";
        dirty = true;
        if (
          oldSelection !== selection ||
          oldZone !== zone ||
          (!!walker?.active !== stepping && selection?.key === "muscle")
        ) {
          pull?.dispose();
          pull = selection?.key === "muscle" && !mode ? musclePull(scene, meshes, selection.id) : undefined;
          lobar?.dispose();
          lobar = undefined;
          if (enlarged) {
            scene.remove(enlarged);
            enlarged.geometry.dispose();
            enlarged.material.dispose();
            enlarged = undefined;
            archMotion = undefined;
          }
          if (selection) {
            const source = meshes.get(selection.key)!;
            const material = source.material.clone();
            // A lens can outlive the experiment in which it was opened.
            delete material.defines.WALL_ONLY;
            material.uniforms.tissueCells = source.material.uniforms.tissueCells;
            if (selection.site) {
              for (const name of [
                "transfer",
                "vesselNow",
                ...(selection.key === "ureters" ? ["leftJoin", "rightJoin"] : []),
                "beat",
                "travel",
                "meal",
                "stomachWave",
                "fill",
                ...(selection.key === "gut" ? ["bowelMap", "bowelCut", "pocket"] : []),
                ...(selection.key === "kidneys" ? ["renalClip"] : []),
              ]) {
                material.uniforms[name] = source.material.uniforms[name];
              }
            }
            delete material.defines.CIRCULATION;
            material.blending = T.NormalBlending;
            material.transparent = false;
            material.depthWrite = true;
            material.depthTest = true;
            material.uniforms.ghost.value = 0;
            material.uniforms.shell.value = -1;
            material.uniforms.context.value =
              zone === "close" ? 0 : selection.site || zone === "breath" ? 0.06 : 0.48;
            material.uniforms.signal.value = 0;
            material.uniforms.workload.value = 0;
            // Opening the sampled muscle must reveal its entire outline.
            if (material.uniforms.mealPatch) material.uniforms.mealPatch.value.w = 0;
            const volume =
              selection.key === "brain"
                ? brainBlock(meshes.structures, selection.id.split("~")[1])
                : selection.key === "pancreas"
                  ? pancreaticBlock(source.geometry, selection.id)
                  : selection.key === "liver"
                    ? tissueBlock(meshes.structures, selection.id.split("~")[1])
                    : undefined;
            if (volume) material.side = T.DoubleSide;
            if (selection.key === "brain") material.uniforms.brainClip.value = 200;
            enlarged = new T.Mesh(
              volume ??
                closeUp(
                  source.geometry,
                  zone === "close" && selection.key === "heart"
                    ? forkView(source.geometry, selection)
                    : selection,
                  zone === "close" && !selection.site,
                ),
              material,
            );
            if (selection.key === "heart") {
              if (live.current.heartWindow) {
                material.stencilWrite = true;
                material.stencilRef = 1;
                material.stencilFunc = T.AlwaysStencilFunc;
                material.stencilZPass = T.ReplaceStencilOp;
                if (selection.id === "surface~aortic") archMotion = chestArch(enlarged);
              }
              // Contact darkening baked under the overlying vessels needs
              // to recede when those vessels are no longer opaque.
              const contact = enlarged.geometry.getAttribute("contact");
              for (let i = 0; i < contact.count; i++) contact.setX(i, contact.getX(i) * 0.37);
            }
            if (selection.key === "muscle") {
              // Draw after the faded layers. Otherwise stacked translucent
              // surfaces obscure a deep muscle, particularly in the neck.
              enlarged.renderOrder = 2;
              material.transparent = true;
            }
            scene.add(enlarged);
            const family = branchLens.current?.dataset.lobe ?? branchLens.current?.dataset.segment;
            if (family) {
              lobar = lobeWindow(meshes, family);
              // A single branch already has a selected atlas mesh. Only the
              // magnifier needs a separate wall around it.
              if (lobar && !lobar.segment) scene.add(lobar.group);
            }
            // The center of a curved branch's bounding box can be empty space.
            // Place the small-target cue on the nearest actual vertex.
            const middle = selection.bounds.getCenter(new T.Vector3());
            const positions = enlarged.geometry.getAttribute("position");
            let best = Infinity;
            for (let i = 0; i < positions.count; i++) {
              p.fromBufferAttribute(positions, i);
              const d = p.distanceToSquared(middle);
              if (d < best) {
                best = d;
                anchor.copy(p);
                anchorIndex = i;
              }
            }
          }
        }
        oldSelection = selection;
        oldZone = zone;
        oldCase = id;
        wasDetail = detail;
        // Registered labels, lenses and paired controls share canvas coordinates.
        // Scaling the canvas alone detaches them during a transition.
        if (
          showPair ||
          lungHost.current ||
          branchLens.current ||
          live.current.ringSection ||
          (live.current.watchingHome && live.current.together)
        ) {
          for (const effect of canvas.getAnimations()) effect.cancel();
        } else if (reframe && was !== undefined && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          canvas.animate([{ opacity: 0.18 }, { opacity: 1 }], { duration: 370, easing: "ease-out" });
        }
        if (mode && specimenSide && details.get(mode)?.group.userData.side !== specimenSide) {
          const previous = details.get(mode);
          if (previous) {
            scene.remove(previous.group);
            previous.dispose();
            details.delete(mode);
          }
        }
        const kind = mode ?? specimenKind;
        const required: (StudyKind | undefined | null)[] = showVentricle ? [kind, "chambers"] : [kind];
        for (const view of required) {
          if (!view || details.has(view)) continue;
          const specimen = specimens[view](meshes, specimenSide);
          specimen.group.userData.side = specimenSide;
          if (vessels) specimen.connect?.(vessels);
          if (specimen.branches) live.current.onBranches(specimen.branches);
          scene.add(specimen.group);
          details.set(view, specimen);
        }
        for (const [n, d] of details)
          d.group.visible = n === kind && (!specimenKind || !!inAtlas(specimenKind));
        scene.fog =
          mode === "iliac"
            ? new T.Fog(0x320713, 4, 46)
            : mode === "pleural-film"
              ? new T.Fog(0x144758, 1.25, 14.3)
              : mode === "flora"
                ? new T.Fog(0x281319, 0, 120)
                : inTrunk(zone)
                  ? new T.Fog(0x380814, 9, 49)
                  : atVeins(zone)
                    ? new T.Fog(0x390710, 4, 42)
                    : rootLook(zone) && zone !== "coronary-root"
                      ? new T.Fog(0x200409, 8, 20)
                      : zone === "coronary-root"
                        ? new T.Fog(0x330917, 25, 73)
                        : zone === "in-aorta"
                          ? new T.Fog(0x3f0910, 7, 43)
                          : zone === "with-bite"
                            ? new T.Fog(0x380907, 16, 118)
                            : muscleSeat(zone)
                              ? new T.Fog(0x260712, 0.7, 1.8)
                              : insideLoop(zone)
                                ? new T.Fog(0x3a2228, 2.4, 18)
                                : bladderSeat(zone)
                                  ? new T.Fog(0x713427, 14, 98)
                                  : zone === "air-inside"
                                    ? new T.Fog(0x2e070b, 9, 48)
                                    : zone === "under-folds"
                                      ? new T.Fog(0x46100e, 10, 29)
                                      : zone === "wall-current"
                                        ? new T.Fog(0x330710, 0.76, 2.8)
                                        : zone === "inside-sinusoid"
                                          ? new T.Fog(0x390513, 1.7, 8.3)
                                          : zone === "coronary-stream"
                                            ? new T.Fog(0x410510, 7, 44)
                                            : zone === "in-colon"
                                              ? new T.Fog(0x370b0e, 12, 85)
                                              : withinBend(zone)
                                                ? new T.Fog(0x421417, 6, 44)
                                                : zone === "meal-current"
                                                  ? new T.Fog(0x8d491e, 4, 56)
                                                  : mode === "antrum"
                                                    ? new T.Fog(0x391011, 48, 157)
                                                    : mode === "tunnel"
                                                      ? new T.Fog(0x260809, 34, 216)
                                                      : null;
        oldDepth = mode;

        oldStage = stage;
        canvas.dataset.stage = String(stage);
        if (reframe || resized || (movedLeg && zone === "close"))
          frame(focus, !reframe || (carryLens && !back));
        if (reframe && entryPoint?.pose && live.current.view === entryPoint.view)
          restore({
            position: new T.Vector3().fromArray(entryPoint.pose),
            target: new T.Vector3().fromArray(entryPoint.pose, 3),
          });
        else if (back) restore(back);
        else if (reframe && zone === "gut-passage" && depth?.washPosition)
          restore({ position: new T.Vector3().fromArray(depth.washPosition), target: new T.Vector3() });
        else if (reframe && mode === "antrum" && live.current.guidedPassage && approach.current)
          travelTo.current(78);
        if (reframe) entryPoint = depth?.kind === "brush" ? heldBrush(depth.parent) : undefined;
        // Shared views take precedence over a locally remembered pose.
        if (initialOrbit && (zone === "pump" || mode === "rhythm" || usesHeartbeat(mode))) {
          restore({
            position: new T.Vector3().fromArray(initialOrbit),
            target: new T.Vector3().fromArray(initialOrbit, 3),
          });
          initialOrbit = undefined;
        }
        if (initialView?.pose && initialView.zone === zone) {
          const v = initialView.pose;
          restore({ position: new T.Vector3().fromArray(v), target: new T.Vector3().fromArray(v, 3) });
          initialView = undefined;
        } else if (initialView && !["close", "urine-ride"].includes(initialView.zone))
          initialView = undefined;
        was = focus;
      }
      // Preserve the viewer's pan, zoom and angle as the focus travels.
      if ((zone === "follow" || zone === "at-wall") && swallow) {
        const shift = (
          zone === "at-wall"
            ? wallPoint(swallow.level ?? 130)
            : followSwallow(swallow.phase.place, live.current.id === "drink", swallow.phase.open)
        ).sub(center);
        center.add(shift);
        orbit.target.add(shift);
        camera.position.add(shift);
      }
      orbit.update();
      if (
        mode === "iliac" ||
        mode === "chambers" ||
        rootLook(zone) ||
        zone === "aortic-root" ||
        zone === "in-aorta" ||
        atVeins(zone) ||
        inTrunk(zone) ||
        bladderSeat(zone) ||
        !!muscleSeat(zone) ||
        insideLoop(zone) ||
        zone === "through-neck" ||
        zone === "wall-current" ||
        zone === "inside-sinusoid" ||
        zone === "coronary-stream" ||
        zone === "meal-current" ||
        zone === "in-colon" ||
        withinBend(zone) ||
        zone === "air-inside" ||
        zone === "bore" ||
        zone === "down-duct" ||
        zone === "under-folds" ||
        zone === "with-bite"
      ) {
        const seat =
          mode === "iliac" ||
          bladderSeat(zone) ||
          !!muscleSeat(zone) ||
          insideLoop(zone) ||
          zone === "through-neck" ||
          zone === "wall-current" ||
          zone === "inside-sinusoid" ||
          zone === "coronary-stream" ||
          zone === "meal-current" ||
          zone === "in-colon" ||
          withinBend(zone) ||
          zone === "in-aorta" ||
          atVeins(zone) ||
          inTrunk(zone) ||
          zone === "air-inside" ||
          zone === "bore" ||
          zone === "down-duct" ||
          zone === "under-folds" ||
          zone === "with-bite"
            ? passageEye
            : rootLook(zone)
              ? rootLook(zone)
              : zone === "aortic-root"
                ? rootEye
                : heartSeat(zone);
        if (seat) {
          // Vary magnification instead of pushing through a beating wall.
          const zoom = orbit.getDistance() / seat.radius;
          // Keep both main openings in reach in a portrait viewport.
          const spread =
            mode === "iliac"
              ? Math.max(1, Math.min(1.85, 0.88 / camera.aspect))
              : (zone === "lung-split" || zone === "in-aorta") && root.current?.classList.contains("immersed")
                ? Math.max(1, Math.min(1.86, 0.978 / camera.aspect))
                : zone === "pulmonary-root"
                  ? Math.max(1.12, Math.min(2.72, 1.36 / camera.aspect))
                  : zone === "aortic-root"
                    ? Math.max(1, Math.min(2.2, 1.07 / camera.aspect))
                    : mode === "chambers" && zone.startsWith("in-")
                      ? chamberSpread(zone, camera.aspect, seat.fov)
                      : zone.startsWith("cord-")
                        ? Math.max(1, Math.min(2, 1.15 / camera.aspect))
                        : muscleSeat(zone)
                          ? 1.5 * Math.max(1, Math.min(2.5, 0.96 / camera.aspect))
                          : zone === "bladder-floor"
                            ? Math.max(1, Math.min(2.2, 1.03 / camera.aspect))
                            : zone === "air-inside"
                              ? Math.max(1, Math.min(2.08, 1.05 / camera.aspect))
                              : zone === "down-duct"
                                ? Math.max(0.92, Math.min(1.45, 0.68 / camera.aspect))
                                : zone === "through-neck"
                                  ? 0.715 * Math.max(1, Math.min(1.61, 0.86 / camera.aspect))
                                  : zone === "wall-current"
                                    ? 0.82 * Math.max(1, Math.min(1.6, 0.8 / camera.aspect))
                                    : zone === "inside-sinusoid"
                                      ? Math.max(1, Math.min(1.46, 0.89 / camera.aspect))
                                      : zone === "bore"
                                        ? 0.73 * Math.max(1, Math.min(1.57, 0.74 / camera.aspect))
                                        : 1;
          const fov =
            (360 / Math.PI) * Math.atan(Math.tan((seat.fov * Math.PI) / 360) * zoom * zoom * spread);
          if (Math.abs(fov - camera.fov) > 0.001) {
            camera.fov = fov;
            camera.updateProjectionMatrix();
          }
        }
      }
      if (mode === "flora" && scene.fog instanceof T.Fog) {
        scene.fog.near = orbit.getDistance() - 14;
        scene.fog.far = scene.fog.near + 108;
      }
      if (
        !moving &&
        !dirty &&
        previous === f &&
        (canvas.dataset.bloodAt ?? "") === (foodAt < 0 ? "" : foodAt.toFixed(5)) &&
        (canvas.dataset.paired === "true") === showPair &&
        (canvas.dataset.cellComparison === "both") ===
          !!(depth?.cellPair && live.current.series.trial === "sensitivity") &&
        (!branch ||
          (canvas.dataset.highlight === (selectedLayer ?? "") &&
            board.querySelector("[data-branch-slot]") &&
            canvas.dataset.example === branch &&
            canvas.dataset.lumenAt === String(lumenAt ?? "") &&
            canvas.dataset.cellInterval === (cellClock ? String(cellClock.value) : ""))) &&
        (zone !== "insulin" ||
          (canvas.dataset.highlight === live.current.metric &&
            (!showPair || canvas.dataset.match === (live.current.sensitivity?.match?.key ?? "")) &&
            (!showPair || canvas.dataset.pairedSite === (live.current.sensitivity?.site ?? "")) &&
            (!routeClock?.chest || oldCycle === beatCycle.current) &&
            (canvas.dataset.signalWall ?? "") === (routeInsulin ? (routeClock?.wall?.id ?? "") : "") &&
            canvas.dataset.signalAt === String(journeyAt))) &&
        (!sweatMetric || branch || canvas.dataset.highlight === sweatMetric) &&
        inflowSeek.current === null &&
        ((!exercisingPair && !fibreLens.current) || lastUse === passage.current) &&
        (!wet || lastFilm === filmAt.current) &&
        ((!skin?.anchor && skin?.source === undefined) || lastBead === skinAt.current) &&
        (!filtrate || (lastFiltrate === waterAt.current && !!nephronBar.current?.title)) &&
        lastFood === pairedUptake &&
        (!pairedUptake || lastAcross === across.current) &&
        (!withLymph || lastJunction === atJunction.current) &&
        oldResp === airPhase.current &&
        oldNerve === nervePhase.current &&
        (!live.current.brainPanel || canvas.dataset.csf === String(fluidPhase.current)) &&
        (zone !== "urine-ride" ||
          (oldRide === ridePhase.current &&
            !!rideBar.current?.dataset.position &&
            canvas.dataset.tubeSite === live.current.tubeSite)) &&
        (mode !== "swallow" ||
          zone !== "route" ||
          !!board.querySelector("[data-loupe=travelling][data-rect]")) &&
        (mode !== "cutaway" ||
          !depth ||
          !biteId(depth.target) ||
          !!board.querySelector("[data-loupe=bite][data-read]")) &&
        wallDetail === oldWallDetail &&
        (!wallDetail || !!board.querySelector("[data-loupe=" + wallDetail + "][data-read]")) &&
        // A quick close and reopen can mount a new magnifier between two
        // renders at the same wall depth. Position it even when paused.
        (mode !== "cutaway" || !board.querySelector(".sampleGlass:not([data-rect],[hidden])")) &&
        (!samples || !!board.querySelector("[data-loupe=" + samples[1].key + "][data-rect]")) &&
        (zone !== "calf-view" || !!board.querySelector("[data-loupe=sinus][data-rect]")) &&
        (zone !== "delivery" || !!board.querySelector("[data-loupe=feed][data-rect]")) &&
        (!slice || !!board.querySelector("[data-loupe=section][data-rect]")) &&
        (!chestPulse || (oldBeat === beatPhase.current && oldCycle === beatCycle.current)) &&
        (!usesHeartbeat(mode) ||
          (oldBeat === beatPhase.current &&
            oldCycle === beatCycle.current &&
            (mode === "coronary-bed" || mode === "coronary-slice" || !!sectionBar.current?.dataset.phase))) &&
        (mode !== "rhythm" ||
          (oldBeat === beatPhase.current &&
            oldCycle === beatCycle.current &&
            oldHeld === !!depth?.held &&
            !!signalBar.current?.dataset.phase)) &&
        (!live.current.heartWindow ||
          (!!pumpBar.current?.dataset.phase && !!pump?.group.visible === pumping)) &&
        (!pumping ||
          (oldBeat === beatPhase.current &&
            oldCycle === beatCycle.current &&
            !!pump &&
            !!pumpBar.current?.dataset.phase)) &&
        lens === oldLens &&
        reveal === oldReveal &&
        live.current.opening === oldOpening &&
        live.current.through === oldThrough &&
        (!replay ||
          (replay.current === oldDrop && oldHeld === !!depth?.held && oldBlocked === !!depth?.blocked)) &&
        canvas.dataset.ring === String(live.current.ring ?? "") &&
        lastWave === gastricTime.current &&
        lastMix === mixAt.current &&
        lastLowered === live.current.lowered &&
        (mode !== "sarcomere" || contraction.current === oldDrop) &&
        (mode !== "fibres" || passage.current === oldDrop) &&
        (!depth?.pace ||
          (stepAt.current === oldDrop &&
            String(depth?.pace) === canvas.dataset.pace &&
            canvas.dataset.walk === (depth?.veins ? "veins" : "muscle"))) &&
        (mode !== "mixing" || dropAt.current === oldDrop) &&
        (mode !== "proteolysis" || peptideAt.current === oldDrop) &&
        (!deliveryNow || deliveryAt.current === oldDrop) &&
        (swallow?.frame ?? -1) === oldMouthful &&
        !!swallow?.filling === fillingBody &&
        (swallow?.late ?? false) === oldDelay &&
        (depth?.transfer ?? "") === (canvas.dataset.crossing ?? "") &&
        (depth?.crossingPart ?? "") === (canvas.dataset.crossingPart ?? "") &&
        (depth?.motion ?? "") === (canvas.dataset.motionCue ?? "") &&
        (depth?.outflow?.mode ?? "") === (canvas.dataset.outletMode ?? "") &&
        (depth?.refill ?? "") === (canvas.dataset.refill ?? "") &&
        (depth?.patch ?? "") === (canvas.dataset.patch ?? "") &&
        (depth?.duplex ?? "") === (canvas.dataset.duplex ?? "") &&
        (depth?.leak ? "gap" : "sealed") === (canvas.dataset.seal ?? "sealed") &&
        (depth?.patrol ?? "") === (canvas.dataset.patrol ?? "") &&
        (!atVeins(zone) || canvas.dataset.veinPosition === String(live.current.veinAt)) &&
        (!inTrunk(zone) || canvas.dataset.trunkPosition === String(live.current.trunkAt)) &&
        (zone !== "in-aorta" || canvas.dataset.archPosition === String(live.current.archAt)) &&
        (depth?.selection ?? "") === (canvas.dataset.selection ?? "") &&
        (depth?.evening ?? "") === (canvas.dataset.evening ?? "") &&
        (depth?.calcium ?? "") === (canvas.dataset.calcium ?? "") &&
        (depth?.thyroid ?? "") === (canvas.dataset.thyroid ?? "") &&
        (depth?.branch ?? live.current.airwayTip?.unit) === oldBranch &&
        depth?.colon === oldColon &&
        depth?.ear === oldSound &&
        depth?.optics === oldOptics &&
        depth?.light === oldLight &&
        (depth?.elbow?.turn ?? depth?.elbow?.bend) === oldElbow &&
        depth?.knee === oldKnee &&
        (depth?.turn ? turnMode(depth.turn) : "") === (canvas.dataset.turn ?? "") &&
        (depth?.earLeft === undefined ? "" : depth.earLeft ? "left" : "right") ===
          (canvas.dataset.earSide ?? "") &&
        oldPreview === live.current.preview &&
        oldRouteActive === live.current.routeActive &&
        oldTerritory === live.current.territory &&
        oldPortion === live.current.nutrient &&
        // Changing a replay variant can keep the same target, time and
        // camera. A paused view still needs its new scene drawn once.
        live.current.view === oldDrawnView &&
        target === oldTarget &&
        (depth?.esophagus?.kind ?? "") === (canvas.dataset.esophagus ?? "") &&
        !!depth?.noGradient === oldFlat &&
        (depth?.foot ?? depth?.hand ?? "") === oldHand &&
        (depth?.sample ?? "") === oldSample &&
        isolated === oldIsolate
      )
        return;
      if (target !== oldTarget && live.current.preview === "skin") dirty = true;
      oldDrawnView = live.current.view;
      oldWallDetail = wallDetail;
      oldTarget = target;
      oldHand = depth?.foot ?? depth?.hand ?? "";
      oldSample = depth?.sample ?? "";
      oldFlat = !!depth?.noGradient;
      oldHeld = !!depth?.held;
      oldBlocked = !!depth?.blocked;
      canvas.dataset.cleavage = mode === "thyrocyte" ? (oldBlocked ? "held" : "active") : "";
      canvas.dataset.crossing = depth?.transfer ?? "";
      canvas.dataset.crossingPart = depth?.crossingPart ?? "";
      canvas.dataset.motionCue = depth?.motion ?? "";
      canvas.dataset.outletMode = depth?.outflow?.mode ?? "";
      canvas.dataset.refill = depth?.refill ?? "";
      canvas.dataset.seal = depth?.leak ? "gap" : "sealed";
      canvas.dataset.patch = depth?.patch ?? "";
      if (depth?.duplex) canvas.dataset.duplex = depth.duplex;
      else if (canvas.dataset.duplex) delete canvas.dataset.duplex;
      canvas.dataset.patrol = depth?.patrol ?? "";
      canvas.dataset.selection = depth?.selection ?? "";
      canvas.dataset.evening = depth?.evening ?? "";
      canvas.dataset.calcium = depth?.calcium ?? "";
      canvas.dataset.thyroid = depth?.thyroid ?? "";
      canvas.dataset.earSide = depth?.earLeft === undefined ? "" : depth.earLeft ? "left" : "right";
      canvas.dataset.turn = depth?.turn ? turnMode(depth.turn) : "";
      canvas.dataset.secretion =
        mode === "chromaffin" || mode === "acid-gate" || mode === "parietal" || mode === "sweat-coil"
          ? oldBlocked
            ? "closed"
            : "ready"
          : "";
      canvas.dataset.principal = mode === "principal" ? (oldBlocked ? "stalled" : "ready") : "";
      canvas.dataset.peptide = mode === "pept1" ? (oldBlocked ? "held" : "free") : "";
      canvas.dataset.v2 = mode === "v2" ? (oldBlocked ? "off" : "on") : "";
      canvas.dataset.sodium = mode === "brush" ? (oldBlocked ? "off" : "on") : "";
      canvas.dataset.amylase =
        mode === "amylase" || mode === "pan-amylase" ? (oldBlocked ? "off" : "on") : "";
      canvas.dataset.export = mode === "iron-export" ? (oldBlocked ? "blocked" : "free") : "";
      canvas.dataset.flex = mode === "slit" ? (oldHeld ? "low" : "usual") : "";
      canvas.dataset.gradient =
        depth?.kind === "synthase" || depth?.kind === "pore" ? (oldFlat ? "off" : "on") : "";
      canvas.dataset.sample = oldSample;
      canvas.dataset.tissue = depth?.kind ?? "";
      canvas.dataset.esophagus = depth?.esophagus?.kind ?? "";
      canvas.dataset.target = target;
      oldLens = lens;
      oldReveal = reveal;
      oldOpening = live.current.opening;
      oldThrough = live.current.through;
      oldMouthful = swallow?.frame ?? -1;
      fillingBody = !!swallow?.filling;
      oldDelay = swallow?.late ?? false;
      oldBranch = depth?.branch ?? live.current.airwayTip?.unit;
      oldColon = depth?.colon;
      oldSound = depth?.ear;
      oldOptics = depth?.optics;
      oldLight = depth?.light;
      oldElbow = depth?.elbow?.turn ?? depth?.elbow?.bend;
      oldKnee = depth?.knee;
      oldIsolate = isolated;
      if (
        oldTerritory !== live.current.territory ||
        oldPortion !== live.current.nutrient ||
        oldRouteActive !== live.current.routeActive
      )
        dirty = true;
      oldTerritory = live.current.territory;
      oldPortion = live.current.nutrient;
      oldRouteActive = live.current.routeActive;
      if (oldPreview !== live.current.preview) dirty = true;
      oldPreview = live.current.preview;
      if (focus === "liver" && !mode && lens === "Activity")
        canvas.dataset.liver = liverMode(live.current.view);
      else if (canvas.dataset.liver) delete canvas.dataset.liver;
      canvas.dataset.lens = lens;
      if (specimenKind) canvas.dataset.section = specimenKind;
      else delete canvas.dataset.section;
      if (mode === "ovarian") canvas.dataset.surge = depth?.blocked ? "absent" : "surge";
      else delete canvas.dataset.surge;
      canvas.dataset.part =
        slice?.target ??
        (live.current.preview === "lungs" ? ribTarget(live.current.view) : undefined) ??
        selection?.id ??
        "";
      canvas.dataset.extent = zone;
      if (inTrunk(zone)) {
        canvas.dataset.trunkPosition = String(live.current.trunkAt);
        if (scene.fog instanceof T.Fog)
          scene.fog.far =
            zone === "lung-split"
              ? 52 - 22 * Math.abs(live.current.trunkAt - 0.5) * 2
              : 49 - 18 * live.current.trunkAt;
      }
      if (atVeins(zone)) {
        canvas.dataset.veinPosition = String(live.current.veinAt);
        if (scene.fog instanceof T.Fog)
          scene.fog.far =
            zone === "ra-wall"
              ? 55 - 31 * live.current.veinAt
              : zone === "ra-inlets"
                ? 82 - 51 * Math.abs(live.current.veinAt - 0.5) * 2
                : 42 - 23 * Math.abs(live.current.veinAt - 0.5) * 2;
      }
      if (zone === "in-aorta") canvas.dataset.archPosition = String(live.current.archAt);
      else if (canvas.dataset.archPosition) delete canvas.dataset.archPosition;
      canvas.dataset.preview = live.current.preview ?? "";
      canvas.dataset.together = sectionKey;
      if (inset) canvas.dataset.inset = sampleKey;
      else if (canvas.dataset.inset) delete canvas.dataset.inset;
      canvas.dataset.camera = [...camera.position, ...orbit.target].map((v) => v.toFixed(3)).join(",");
      const rider = mode === "air-sac" ? rideId(zone) : 0;
      const crossingLens = mode === "air-sac" && (zone === "cross-wall" || zone === "cross-sac");
      const gas: Gas | undefined =
        crossingLens && ((target === "oxygen" && f.uptake) || (target === "carbon" && f.clearance))
          ? (target as Gas)
          : undefined;
      const seatInBlood = mode === "fibres" ? muscleSeat(zone) : 0;
      const carrier = seatInBlood || (mode === "fibres" ? carrierId(target) : 0);
      const withCell = !!carrier && (zone === "along-wall" || zone === "along-fibre");
      // A transfer at the selected tip has a local clock. Hold the
      // macroscopic portion still as molecules arrive and depart.
      if (mode === "bend") {
        if (zone.startsWith("gut-contact") && replay) tipPhase.current = replay.current;
        else if (zone === "bend-tip") {
          if (moving) tipPhase.current = (tipPhase.current + dt / crossingSeconds) % 1;
        } else tipPhase.current = firstContact;
      }
      if (moving) {
        phase = (phase + (dt * f.heartRate) / 60) % 1;
        if (live.current.brainPanel) {
          const speed = live.current.cast && !live.current.normalPulse ? 0.25 : 1;
          fluidPhase.current = (fluidPhase.current + (dt * speed * f.heartRate) / 60) % 1;
        }
        travel += dt;
        if ((mode === "passage" || mode === "tunnel" || mode === "colon-path") && !depth?.transfer)
          mixAt.current += dt;
        if (onPortion(zone) && zone !== "bend-tip") {
          if (gastricTime.current >= portionSeconds) gastricTime.current = 0;
          gastricTime.current = Math.min(portionSeconds, gastricTime.current + dt);
          if (gastricTime.current >= portionSeconds) {
            live.current.moving = false;
            live.current.freeze();
          }
        } else if (depth?.followPit) {
          const next = nextRelease(depth.followPit, gastricTime.current / squeezeSeconds, dt);
          gastricTime.current = next.phase * squeezeSeconds;
          if (next.hold) {
            live.current.moving = false;
            live.current.freeze();
          }
        } else if (slowSplit.current && depth?.followCrust) {
          gastricTime.current = advanceSplit(gastricTime.current, dt);
          if (gastricTime.current >= endSplit) {
            slowSplit.current = false;
            live.current.moving = false;
            live.current.freeze();
          }
        } else if (mode !== "gastric-fluid" && zone !== "bend-tip" && !depth?.parent.includes("leaf-"))
          gastricTime.current += dt;
        if (rider || gas) {
          const transit = gas
            ? advanceGas(gas, airPhase.current, dt)
            : nextCellPhase(rider, airPhase.current, dt / 7);
          airPhase.current = transit.phase;
          if (transit.finished) {
            live.current.moving = false;
            live.current.freeze();
          }
        } else
          airPhase.current =
            (airPhase.current +
              (depth?.airPair ? breathDuringBeat(dt, f.breaths, f.heartRate) : (dt * f.breaths) / 60)) %
            1;
      }
      if (filtrate) {
        const loop = mode === "nephron" && loopView(zone);
        if (moving && loop && insideLoop(zone)) {
          // Keep the last view at the end of a ride. Starting again
          // goes back to the entry without changing the body clock.
          const last = loopFraction(waterAt.current);
          const at = (last >= 1 ? 0 : last) + dt / 15;
          waterAt.current = loopPhase(Math.min(1, at));
          if (at >= 1) {
            live.current.moving = false;
            live.current.freeze();
          }
        } else if (moving)
          waterAt.current = loop
            ? loopPhase(wrap(loopFraction(waterAt.current) + dt / 8))
            : wrap(waterAt.current + dt / filtrateSeconds);
        lastFiltrate = waterAt.current;
        showFiltrate(nephronBar.current, lastFiltrate, loop);
      }
      if (wet) {
        const i = depth?.skinBead;
        if (moving) filmAt.current = wrap(filmAt.current + dt / (i !== undefined ? 6 : wettingSeconds));
        if (i !== undefined) skinAt.current = skinClock(i, filmAt.current);
        lastFilm = filmAt.current;
        const delivery = glandTravel(lastFilm);
        const where = glandLabel(delivery);
        const input = glandTime.current;
        fieldProgress(input, delivery, where);
        const step = input?.nextElementSibling ?? input?.previousElementSibling;
        if (step && step.textContent !== where) step.textContent = where;
        const label =
          i === undefined
            ? wettingLabel(lastFilm)
            : !beadPresent(i, f.sweat, depth?.skinSource)
              ? "Bead absent"
              : beadStage(lastFilm, evaporates(i, f.efficiency, depth?.skinSource));
        fieldProgress(surfaceTime.current, lastFilm, label);
        const stage = surfaceTime.current?.nextElementSibling;
        if (stage && stage.textContent !== label) stage.textContent = label;
      }
      if (moving && mode === "islet") isletAt.current = (isletAt.current + dt / 9.2) % 1;
      if (moving && mode === "heat-path") nervePhase.current = (nervePhase.current + dt / 9.2) % 1;
      oldNerve = nervePhase.current;
      if (mode === "heat-path") heatRead(heatBar.current, oldNerve);
      lastWave = gastricTime.current;
      lastMix = mixAt.current;
      lastLowered = live.current.lowered;
      if (mixBar.current) {
        const part = (lastMix / mixSpan) % 1;
        fieldProgress(mixBar.current, part, Math.round(part * 100) + "% from one contraction to the next");
      }
      lastFood = pairedUptake;
      if (withLymph) {
        if (moving) atJunction.current = wrap(atJunction.current + dt / pulseAtVein.span);
        lastJunction = atJunction.current;
        fieldProgress(junctionBar.current, lastJunction, pulseAtVein.label(lastJunction));
      }
      if (mode === "lymph-valve" && depth?.parent === "fat-pair" && replay)
        atJunction.current = replay.current;
      if (pairMeal) {
        const u = (lastWave / squeezeSeconds) % 1;
        if (pairWave.current) {
          const action = outletAction(entryAt(f, lastWave));
          fieldProgress(pairWave.current, u, action);
          const caption = pairWave.current.previousElementSibling;
          if (caption && caption.textContent !== action) caption.textContent = action;
        }
        if (pairedUptake?.replay) {
          if (moving) across.current = wrap(across.current + dt / pairedUptake.replay.span);
          lastAcross = across.current;
          fieldProgress(pairAcross.current, lastAcross, pairedUptake.replay.label(lastAcross));
        }
      }
      if (bowelWave.current) {
        const t = (lastWave / squeezeSeconds) % 1;
        fieldProgress(bowelWave.current, t, Math.round(t * 100) + "% of one mixing cycle");
      }
      if (gastricBar.current) {
        if (onPortion(zone)) locatePortion(gastricBar.current, lastWave);
        else locateSqueeze(gastricBar.current, lastWave);
      }
      if (
        replay ||
        mode === "proteolysis" ||
        mode === "mixing" ||
        deliveryNow ||
        mode === "fibres" ||
        mode === "sarcomere"
      ) {
        const at =
          replay ??
          (mode === "fibres"
            ? passage
            : mode === "sarcomere"
              ? contraction
              : mode === "proteolysis"
                ? peptideAt
                : deliveryNow
                  ? deliveryAt
                  : dropAt);
        const span =
          depth?.replay?.span ??
          (mode === "fibres"
            ? passageSeconds(f.muscleFlow)
            : mode === "sarcomere"
              ? repeatSeconds
              : deliveryNow
                ? deliverySeconds
                : mixingSeconds);
        if (moving && !depth?.knee && !depth?.elbow) {
          const next = at.current + dt / span;
          if (deliveryNow && ((showPair && live.current.sensitivity?.site) || ridingGlucose)) {
            at.current = at.current >= 1 ? 0.76 : Math.min(1, at.current + dt / (span * 2.25));
            if (at.current >= 1) {
              live.current.moving = false;
              live.current.freeze();
            }
          } else if (mode === "mixing" && depth?.followFat) {
            // Keep the last dispersed drops in view when playing one cycle.
            at.current = at.current >= 0.92 ? 0.12 : Math.min(0.92, next);
            if (at.current >= 0.92) {
              live.current.moving = false;
              live.current.freeze();
            }
          } else if (seatInBlood) {
            const step = rideProgress(seatInBlood, at.current, dt, span);
            at.current = step.phase;
            if (step.end) {
              live.current.moving = false;
              live.current.freeze();
            }
          } else at.current = carrier ? next % 3 : replay ? Math.min(1, next) : next % 1;
        }
        oldDrop = at.current;
        if ((id === "meal" || id === "drink") && mode === "villus" && depth?.transfer)
          across.current = oldDrop;
        const scrub = carrier
          ? transitFraction(oldDrop, carrier - 1)
          : mode === "fibres"
            ? localPassage(oldDrop)
            : oldDrop;
        const label = depth?.replay
          ? depth.replay.label(oldDrop)
          : mode === "fibres"
            ? carrier
              ? cargoLabel(carrier, scrub, f)
              : passageLabel(scrub)
            : mode === "sarcomere"
              ? pullLabel(oldDrop)
              : deliveryNow
                ? uptakeWindowActive
                  ? windowStep(f, oldDrop)
                  : ridingGlucose
                    ? crossingStage(f, oldDrop, ridingGlucose)
                    : sampleStage(f, oldDrop, mode === "uptake" ? target : "")
                : mode === "proteolysis"
                  ? proteaseLabel(oldDrop, f)
                  : mixingLabel(oldDrop);
        if (dropBar.current) {
          dropBar.current.value = String(Math.round(scrub * 100));
          if (uptakeWindowActive) dropBar.current.style.setProperty("--phase", dropBar.current.value + "%");
          const site = showPair && deliveryNow && live.current.sensitivity?.site;
          const description = site
            ? "Usual: " +
              sampleStage(live.current.reference, oldDrop, site) +
              ". Half sensitivity: " +
              sampleStage(f, oldDrop, site)
            : label;
          if (site) {
            const parts = board.querySelectorAll<HTMLButtonElement>(".crossingStop");
            // Keep playback and keyboard scrubbing on the same event.
            let closest = 0;
            for (let j = 1; j < parts.length; j++)
              if (
                Math.abs(scrub * 100 - Number(parts[j].value)) <
                Math.abs(scrub * 100 - Number(parts[closest].value))
              )
                closest = j;
            parts.forEach((b, j) => {
              const flag = String(j === closest);
              if (b.getAttribute("aria-pressed") !== flag) b.setAttribute("aria-pressed", flag);
            });
          }
          if (dropBar.current.getAttribute("aria-valuetext") !== description)
            dropBar.current.setAttribute("aria-valuetext", description);
        }
        if (deliveryNow) {
          // Update React at the boundary. Changing disabled on the
          // DOM alone leaves React suppressing the first click.
          const arrived = ridingGlucose && label === "Inside cell" ? ridingGlucose.id : "";
          if (live.current.admittedSugar !== arrived) setAdmittedSugar(arrived);
        }
        if (dropLabel.current && dropLabel.current.textContent !== label)
          dropLabel.current.textContent = label;
      }
      if (depth?.kind === "touch") {
        const signal = touchSignal(oldDrop, depth.hand!, !!depth.blocked);
        const mark = signal.stopped ? "wrist" : (signal.cortex ?? (signal.crossed ? "crossed" : "travel"));
        if (canvas.dataset.touch !== mark) canvas.dataset.touch = mark;
      } else if (canvas.dataset.touch) delete canvas.dataset.touch;
      if (depth?.pace) {
        canvas.dataset.pace = String(depth.pace);
        canvas.dataset.walk = depth.veins ? "veins" : "muscle";
        if (moving && f.exercise > 0)
          stepAt.current = wrap(
            stepAt.current + (dt * (live.current.slowWalk ? 0.4 : 1)) / strideProfile(depth.pace).duration,
          );
        oldDrop = stepAt.current;
        if (depth.parent === "leg" && depth.kind === "calf-section")
          strideAt.current = calfMoment(
            oldDrop,
            legWall(live.current.savedTrace, live.current.savedWall)?.side === "left",
          );
        walkRead(stepBar.current, depth.pace, oldDrop, f.exercise > 0);
      } else if (canvas.dataset.pace) {
        delete canvas.dataset.pace;
        delete canvas.dataset.walk;
      }
      oldResp = airPhase.current;
      const cycle = breathAt(f, oldResp),
        breath = cycle.full;
      const local = depth?.branch ? regionAt(depth.branch, oldResp) : undefined;
      if (
        (mode === "air-entry" ||
          (local && mode === "bronchiole") ||
          mode === "air-sac" ||
          mode === "alveoli") &&
        strip.current
      ) {
        const el = strip.current;
        const inward = (local?.flow ?? cycle.flow) >= 0;
        const label = local
          ? Math.abs(local.flow) < 0.001
            ? "Still"
            : inward
              ? "Air in"
              : "Air out"
          : cycle.label;
        const dot = live.current.breathDot.current;
        if (dot && local) {
          dot.setAttribute("cx", String(oldResp * 240));
          dot.setAttribute("cy", String(55 - 50 * local.fill));
        }
        const fill = Math.round(oldResp * 100) + "%";
        const other = el.querySelector<HTMLElement>(".openFlow");
        const direction = local && Math.abs(local.flow) < 0.001 ? "turn" : inward ? "in" : "out";
        const open = Math.abs(cycle.flow) < 0.0001 ? "turn" : cycle.flow > 0 ? "in" : "out";
        if (other) {
          other.textContent = "Open · " + open;
          other.dataset.flow = open;
        }
        el.querySelector("strong")!.textContent = other ? "Here · " + direction : label;
        const range = el.querySelector("input")!;
        range.value = String(Math.round(oldResp * 100));
        range.setAttribute(
          "aria-valuetext",
          (other ? "Here " + label.toLowerCase() + ", open airway " + open : label) +
            " · " +
            Math.round(oldResp * 100) +
            "% of breath",
        );
        el.dataset.flow = inward ? "in" : "out";
        el.dataset.phase = String(oldResp);
        el.querySelector("output")!.textContent = mode === "air-entry" ? Math.round(cycle.air) + " mL" : fill;
        if (mode === "alveoli" && cellBar.current && pocketCell(target))
          showCarrier(cellBar.current, pocketCell(target), oldResp, f);
        if (gas && gasBar.current) {
          const progress = Math.round(gasProgress(gas, oldResp) * 100);
          range.value = String(progress);
          const sample = crossingAt(
            gas === "oxygen",
            gas === "oxygen" ? f.uptake > 0 : f.clearance < 0,
            oldResp,
          );
          gasBar.current.dataset.at = sample.point!.place;
          range.setAttribute("aria-valuetext", progress + "% of the crossing, in " + sample.point!.place);
          el.querySelector("strong")!.textContent = "Crossing";
          el.querySelector("output")!.textContent = progress + "%";
        }
        if (mode === "air-sac" && cellBar.current) {
          const id = rider || cellId(target);
          if (id) showCarrier(cellBar.current, id, oldResp, f);
          if (rider) {
            const step = Math.round(100 * progressOfCell(rider, oldResp));
            range.value = String(step);
            range.setAttribute("aria-valuetext", step + "% of the passage");
            el.querySelector("strong")!.textContent = "Passage";
            el.querySelector("output")!.textContent = step + "%";
          }
        }
      }
      if (respiratoryBar.current) updateBreath(respiratoryBar.current, cycle);
      let archLight: T.Vector4 | undefined;
      let beat = Math.sin(Math.PI * Math.min(1, phase / 0.5)) ** 2;

      if (pumping && vessels && beatCycle.current) {
        const c = beatCycle.current;
        if (!pump) {
          pump = heartReturn(meshes.structures, vessels);
          scene.add(pump.group);
        }
        if (moving) beatPhase.current = (beatPhase.current + dt / 4) % 1;
        const t = beatPhase.current;
        oldBeat = t;
        oldCycle = c;
        signalArrived.current = true;
        const key = pumpKey(live.current.view.split("~")[1]);
        pump.update(c, t, key);
        readBeat(pumpBar.current, c, t, key);
        const j = Math.min(c.samples - 1, Math.floor(t * c.samples));
        beat = (c.summary.endDiastolic.lv - c.volume.lv[j]) / Math.max(1, c.summary.strokeVolume);
      }
      if (!usesHeartbeat(mode) && canvas.dataset.wallOpening) delete canvas.dataset.wallOpening;
      if (usesHeartbeat(mode)) {
        oldCycle = beatCycle.current;
        const side =
          mode === "chambers"
            ? (rideRoom(zone) ?? (zone === "four-chambers" ? traceSide(target) : undefined))
            : undefined;
        if (moving && side && oldCycle) {
          const clock = rideClock(oldCycle, side);
          const was = clock.at(beatPhase.current).x;
          const x = Math.min(1, (was >= 1 - 1e-7 ? 0 : was) + dt / heartRideSeconds);
          beatPhase.current = clock.phase(x);
          if (x === 1) {
            live.current.moving = false;
            live.current.freeze();
          }
        } else if (moving && !side) beatPhase.current = (beatPhase.current + dt / 4) % 1;
        oldBeat = beatPhase.current;
        if (oldCycle)
          updateChamberControl(
            sectionBar.current,
            oldCycle,
            oldBeat,
            side ??
              (mode === "myocyte" || mode === "heart-band"
                ? depth?.parent.includes("right-coronary")
                  ? "rv"
                  : "lv"
                : mode === "caval-return" && target !== "rv"
                  ? "ra"
                  : mode === "chambers" && isHead(target)
                    ? heads[target].valve
                    : mode === "chambers" && !target
                      ? (heartSeat(zone)?.to ?? heartSeat(zone)?.from ?? target)
                      : mode === "chambers" &&
                          (target === "wall" || target === "ridges" || target === "supports")
                        ? (heartSeat(zone)?.from ?? target)
                        : target),
            depth?.airPair ? cycle : undefined,
          );
        canvas.dataset.wallOpening = String(live.current.opening);
        canvas.dataset.beat = String(oldBeat);
      } else if (chestPulse || tracedRoom || lungPanelStudy || runningBody || beatOnRoute !== undefined) {
        const c = beatCycle.current;
        if (beatOnRoute !== undefined) beatPhase.current = beatOnRoute;
        else if (moving)
          beatPhase.current =
            (beatPhase.current +
              (chestPulse || tracedRoom || lungPanelStudy || runningBody
                ? dt / 4
                : (dt * f.heartRate) / 60)) %
            1;
        if (c && live.current.heartWindow) {
          const key = surfaceReading(selection?.id);
          const arch = key === "aortic" ? outflowAt(c, beatPhase.current) : undefined;
          if (arch) archLight = archMotion?.(arch);
          readBeat(pumpBar.current, c, beatPhase.current, key, arch);
        }
        const t = beatPhase.current;
        oldCycle = c;
        oldBeat = t;
        if (c) {
          const j = Math.min(c.samples - 1, Math.floor(t * c.samples));
          beat = (c.summary.endDiastolic.lv - c.volume.lv[j]) / Math.max(1, c.summary.strokeVolume);
        }
        canvas.dataset.beat = String(t);
      } else if (pumping) canvas.dataset.beat = String(beatPhase.current);
      else if (canvas.dataset.beat) delete canvas.dataset.beat;
      if (mode === "rhythm" && beatCycle.current) {
        const c = beatCycle.current;
        if (!signalArrived.current && props.resumeBeat === undefined) {
          const rate = c.point.heartRate;
          beatPhase.current = pumpPhase(atEvent(0, rate), rate);
        }
        signalArrived.current = true;
        oldCycle = c;
        if (moving) beatPhase.current = (beatPhase.current + dt / 4) % 1;
        oldBeat = beatPhase.current;
        showRhythm(signalBar.current, c, oldBeat);
      }
      const beatRoom =
        tracedRoom ?? (lungPanelStudy ? (live.current.legTrace === "supply" ? "lv" : "ra") : undefined);
      const pairedFlow = runningBody && !beatRoom && beatCycle.current;
      const timing = pairedFlow
        ? routeBeat(pairedFlow, oldBeat, "lv")
        : beatRoom && beatCycle.current
          ? routeBeat(beatCycle.current, oldBeat, beatRoom)
          : undefined;
      const returnTiming = pairedFlow ? routeBeat(pairedFlow, oldBeat, "ra") : undefined;
      if (pump) pump.group.visible = !!(pumping && beatCycle.current);
      const carrying = zone === "delivery";
      const oxygenRoute = zone === "oxygen" && !live.current.preview;
      if ((carrying || oxygenRoute) && vessels) {
        if (!tracks) {
          tracks = legBlood(meshes.structures, vessels);
          scene.add(tracks.group);
        }
        tracks.update(f, moving ? dt : 0, beat, stationKey(target));
      }
      if (tracks) tracks.group.visible = carrying || oxygenRoute;
      // While watching the meal, use the very same moving section as
      // in the stomach inspection. Keep the other investigations clear.
      const onTract =
        live.current.tractOpen &&
        detail &&
        lens === "Activity" &&
        (id === "meal"
          ? !foodPlace || foodPlace === "digesting"
          : !drinkPlace || drinkPlace === "water" || drinkPlace === "intestinalWater");
      const besideStomach =
        onTract ||
        live.current.openInPlace ||
        (live.current.preview === "gut" &&
          selection?.id === "surface~duodenum~activity" &&
          !live.current.watch?.active);
      if (enlarged) enlarged.visible = !mode && !besideStomach;
      const trace = !mode && !carrying && focus === "vessels" && lens === "Activity";
      const overview =
        id !== "heat" &&
        !mode &&
        focus === null &&
        !live.current.preview &&
        !detail &&
        stage < 0 &&
        zone !== "oxygen" &&
        zone !== "insulin" &&
        zone !== "adh";
      const route = trace ? traceRegion(live.current.view) : "all";
      if (inflowSeek.current !== null) {
        tubeOffset = inletTime(inflowSeek.current) - travel;
        inflowSeek.current = null;
      }
      const kidneyFrame =
        mode === "v2" && zone === "adh-action" && replay ? signalFrame(replay.current) : undefined;
      if (mode) {
        meshes.forEach((obj) => (obj.visible = false));
        if (
          mode === "gastric-fluid" ||
          mode === "nerves" ||
          mode === "axon" ||
          mode === "lymph-valve" ||
          mode === "remodel" ||
          mode === "nephron"
        )
          details.get(mode)!.group.userData.zone = zone.split("~")[0];
        if (mode === "antrum" || mode === "bile-pouch" || mode === "vessel-wall")
          details.get(mode)!.group.userData.viewportAspect = camera.aspect;
        details.get(mode)!.update(
          f,
          moving ? dt : 0,
          local?.fill ?? breath,
          target,
          zone === "paired-filling"
            ? 1
            : zone === "from-vein"
              ? 0
              : crossingLens ||
                  zone === "amino-ride" ||
                  zone === "with-carbon" ||
                  zone === "ldl-pocket" ||
                  zone === "sieve-plate" ||
                  zone === "with-insulin" ||
                  zone === "with-solute" ||
                  zone === "renal-slit" ||
                  !!depth?.filterTrack ||
                  seatInBlood ||
                  zone === "fibre-wall" ||
                  withCell ||
                  zone === "red-cell-ride" ||
                  zone === "brain-entry"
                ? 1
                : live.current.opening / 100,
          isReceiving(zone)
            ? 0
            : depth?.pace
              ? stepAt.current
              : mode === "sweat" || mode === "nephron"
                ? mode === "nephron"
                  ? lastFiltrate
                  : filmAt.current
                : mode === "islet"
                  ? isletAt.current
                  : mode === "heat-path"
                    ? oldNerve
                    : mode === "rhythm" || usesHeartbeat(mode)
                      ? beatPhase.current
                      : replay || mode === "fibres" || mode === "sarcomere"
                        ? oldDrop
                        : mode === "cutaway" || mode === "bend" || mode === "antrum" || mode === "gland"
                          ? lastWave
                          : mode === "uptake"
                            ? oldDrop * deliverySeconds
                            : mode === "proteolysis" || mode === "mixing"
                              ? oldDrop * mixingSeconds
                              : swallow
                                ? swallow.frame / 30
                                : mode === "reservoir"
                                  ? travel + tubeOffset
                                  : travel,
          swallow?.late,
          ridingGlucose && depth
            ? { ...depth, ridingGlucose: ridingGlucose.id }
            : zone === "lobule-ride" && depth
              ? { ...depth, ridingLobule: true }
              : seatInBlood && depth
                ? { ...depth, muscleSeat: seatInBlood }
                : zone === "paired-filling" && depth
                  ? { ...depth, pairedFilling: true }
                  : gas && depth
                    ? { ...depth, gasPassage: true }
                    : rider && depth
                      ? { ...depth, carrier: rider }
                      : mode === "stride" && depth
                        ? { ...depth, calfLens: zone === "calf-view" }
                        : mode === "ovarian" && depth
                          ? { ...depth, cycleView: zone }
                          : (mode === "oxygen-loop" || mode === "rhythm" || usesHeartbeat(mode)) && depth
                            ? {
                                ...depth,
                                branchFrame:
                                  mode === "oxygen-loop" && zone.startsWith("vessel-")
                                    ? zone.slice(7)
                                    : undefined,
                                pulse: beatCycle.current ?? undefined,
                                airPair: depth.airPair ? { ...depth.airPair, cycle } : undefined,
                                outletView: inTrunk(zone)
                                  ? { side: zone, position: live.current.trunkAt }
                                  : undefined,
                                atrialView: atVeins(zone)
                                  ? { side: zone, position: live.current.veinAt }
                                  : undefined,
                                aboveCusps: rootLook(zone) ? zone : undefined,
                                archPosition: zone === "in-aorta" ? live.current.archAt : undefined,
                                withHeartCell: !!rideRoom(zone),
                                ventricularTip: zone === "in-lv-apex" || zone === "in-rv-apex",
                                inRoom:
                                  zone === "aortic-root"
                                    ? "lv"
                                    : mode === "chambers"
                                      ? heartSeat(zone)?.from
                                      : undefined,
                              }
                            : mode === "swallow" && depth
                              ? {
                                  ...depth,
                                  lumen: zone === "under-folds",
                                  swallowView: zone,
                                  wallLevel:
                                    zone === "at-wall" || depth.target === "tube"
                                      ? live.current.swallow?.level
                                      : undefined,
                                }
                              : mode === "antrum" && depth && zone.startsWith("at-bite-")
                                ? { ...depth, followBite: biteId(zone.slice(3)) }
                                : mode === "chew" && depth
                                  ? { ...depth, lumen: zone === "above-jaw" }
                                  : mode === "colon-path" && depth
                                    ? { ...depth, mixAt: lastMix }
                                    : (mode === "tunnel" || mode === "passage") && depth
                                      ? {
                                          ...depth,
                                          mixAt: lastMix,
                                          waterlineEye: lastLowered ? camera.position : undefined,
                                          tunnelDistance:
                                            zone === "gut-passage" ? orbit.getDistance() : undefined,
                                          atTip: depth.atTip || zone.startsWith("gut-tip-"),
                                        }
                                      : mode === "bend" && depth
                                        ? {
                                            ...depth,
                                            atOpening: zone === "face-ducts",
                                            wallSeat: wallSeat(zone),
                                            atPylorus: zone === "pylorus",
                                            tipPhase: tipPhase.current,
                                            followPortion: onPortion(zone) || zone.startsWith("gut-contact"),
                                            lumen:
                                              withinBend(zone) ||
                                              zone === "bend-tip" ||
                                              zone.startsWith("gut-contact"),
                                            atTip: zone === "bend-tip" || zone.startsWith("gut-contact"),
                                          }
                                        : mode === "bile-route" && depth
                                          ? { ...depth, lumen: zone === "with-bile" }
                                          : mode === "juice-path" && depth
                                            ? { ...depth, lumen: zone === "with-juice" }
                                            : mode === "acid-gate" && depth
                                              ? { ...depth, lumen: zone === "potassium-site" }
                                              : mode === "reservoir" && depth && bladderSeat(zone)
                                                ? { ...depth, bladderSeat: bladderSeat(zone) }
                                                : mode === "reflux" && depth
                                                  ? { ...depth, lumen: zone === "down-inlet" }
                                                  : mode === "alveoli" && depth
                                                    ? {
                                                        ...depth,
                                                        lumen: zone === "down-duct",
                                                        pocket: pocketId(
                                                          zone.replace(/^at-rim-(?:end|side)-/, "pocket-"),
                                                        ),
                                                      }
                                                    : mode === "bronchiole" && depth
                                                      ? {
                                                          ...depth,
                                                          lumen: zone === "bore",
                                                          through: live.current.through,
                                                          atLining: zone === "lining" || !!fleckId(zone),
                                                          ridingDust: fleckId(zone),
                                                          filmAt: filmFleck(zone),
                                                        }
                                                      : (depth ?? undefined),
          cycle,
        );
        // Look back through the arch's moving cusps into the real
        // chamber scene. Both views sample the same beat.
        if (showVentricle && depth) {
          details.get("chambers")!.update(f, 0, breath, "", 1, beatPhase.current, false, {
            ...depth,
            aboveCusps: zone,
            inRoom: "lv",
            pulse: beatCycle.current ?? undefined,
          });
        }
        const follow = kidneyFrame
          ? kidneyAnchor.set(kidneyFrame.x, kidneyFrame.y, 0)
          : zone === "beside-gel" ||
              zone === "with-pair" ||
              zone === "with-butyrate" ||
              zone === "with-flake" ||
              !!depth?.filterTrack ||
              rider ||
              withCell ||
              zone === "one-portion" ||
              zone === "with-fat" ||
              zone === "lobule-ride" ||
              zone === "red-cell-ride" ||
              zone === "with-nutrient" ||
              zone === "ride-water" ||
              zone === "with-filtrate" ||
              zone.startsWith("gut-contact-track") ||
              zone.startsWith("at-bite-") ||
              zone === "with-current" ||
              zone === "with-insulin" ||
              zone === "with-solute" ||
              zone === "adh-release-ride" ||
              zone === "insulin-release-ride" ||
              zone === "amino-ride" ||
              zone === "with-carbon" ||
              zone === "ldl-pocket" ||
              zone === "follow-salt" ||
              zone === "glycogen-unit" ||
              ridingGlucose ||
              zone === "with-juice" ||
              zone === "with-bile" ||
              zone === "follow-receptor"
            ? details.get(mode)?.follow
            : undefined;
        if (follow) {
          anchor.copy(follow).sub(center);
          center.copy(follow);
          camera.position.add(anchor);
          orbit.target.add(anchor);
          camera.updateMatrixWorld();
          canvas.dataset.camera = [...camera.position, ...orbit.target].map((v) => v.toFixed(3)).join(",");
        }
      }
      let lensZoom = kidneyFrame?.zoom ?? 1;
      if (zone === "with-pair") lensZoom = pairWindow(live.current.opening / 100, camera.aspect).zoom;
      if (mode === "flora" && depth?.fuelStep && replay) {
        // Keep the brush and the base together when the cell opens.
        // Narrow views already fit the whole column at this point.
        const span = Math.max(20.8, 27.3 / camera.aspect);
        lensZoom = 1 - (1 - Math.min(1, span / 26.64)) * T.MathUtils.smoothstep(replay.current, 0.849, 0.975);
      }
      if ((mode === "tunnel" || mode === "bend") && zone.startsWith("gut-contact-track") && replay) {
        const t = replay.current;
        // A cell is much thinner than a villus. Narrow the field while
        // the tracer crosses its two faces. Orbit and pan stay independent.
        const entering = T.MathUtils.smoothstep(t, 0.074, 0.258);
        const leaving = T.MathUtils.smoothstep(t, 0.405, 0.679);
        // Leave both ends of the column in frame half way across it.
        // A wide camera already starts closer than a tall one.
        const wide = T.MathUtils.smoothstep(camera.aspect, 0.57, 1.12);
        const gain =
          mode === "bend"
            ? // The smaller bend specimen already fits by width in portrait.
              // A second increase would put the brush outside the screen.
              1.375
            : depth?.transfer === "fat"
              ? 1.92
              : depth?.transfer === "water"
                ? 3.1 - 0.65 * wide
                : 4.2 - 1.68 * wide;
        const vessel = mode === "bend" ? 0.31 : 0.87;
        const draining = T.MathUtils.smoothstep(t, 0.704, 0.94);
        const out = mode === "bend" ? 0.87 : 1;
        lensZoom = 1 + gain * entering - (gain - vessel) * leaving - (1 + vessel - out) * draining;
      }
      if (camera.zoom !== lensZoom) {
        camera.zoom = lensZoom;
        camera.updateProjectionMatrix();
      }
      if (!showPair && (!mode || (live.current.openOnSurface && mode !== "chambers")))
        paint(
          meshes,
          focus,
          f,
          rest,
          beat,
          breath,
          carrying ? 3 : stage,
          id,
          detail,
          lens,
          reveal,
          isolated,
          selection,
          travel,
          zone === "close",
          atNeck ? null : live.current.preview,
          zone === "insulin",
          cycle,
          trace ? route : undefined,
          isolatedGland(live.current.view),
          zone === "adh",
          zone === "oxygen",
          lastWave,
          zone === "emptying" ? target : besideStomach ? "body" : undefined,
          skin,
          (id === "meal" || id === "drink") &&
            !focus &&
            stage < 0 &&
            zone !== "insulin" &&
            zone !== "adh" &&
            (!live.current.preview || live.current.routeActive || atNeck)
            ? id === "drink"
              ? "Water"
              : live.current.nutrient
            : undefined,
          live.current.territory,
          inChest,
          perfusing ? beatPhase.current : phase,
          focus === "liver" ? liverMode(live.current.view) : "activity",
          atNeck ? "lymphFat" : live.current.metric,
          journeyAt,
          live.current.preview === "lungs" ? ribTarget(live.current.view) : undefined,
          delivery,
          foodAt,
          routeInsulin ? routeClock?.source : undefined,
          glucoseSite ? musclePatch : undefined,
        );
      if (joins) joins.group.visible = false;
      if (
        live.current.heartWindow &&
        !pumping &&
        !mode &&
        meshes.has("heart") &&
        meshes.has("veins") &&
        meshes.has("vessels")
      ) {
        if (!joins) {
          joins = heartLinks(meshes);
          scene.add(joins.group);
        }
        joins.group.visible = true;
        joins.update(beat, selection?.id, archLight);
      }
      if (live.current.openOnSurface && focus && meshes.has(focus)) meshes.get(focus)!.visible = false;
      const brain = meshes.get("brain"),
        cranialVessels = meshes.get("cerebral");
      if (brain) {
        let clip = 200;
        if (live.current.brainPanel) {
          canvas.dataset.csf = String(fluidPhase.current);
          fieldProgress(
            brainWave.current,
            fluidPhase.current,
            Math.round(100 * fluidPhase.current) + "% of one pulse",
          );
        } else if (canvas.dataset.csf) delete canvas.dataset.csf;
        const allSpaces = live.current.cast;
        const selectedSpace = live.current.brainPanel && selection && fluidSite(selection.id);
        if (allSpaces || selectedSpace) {
          if (!csf) {
            csf = ventricularCast(meshes.structures);
            scene.add(csf.group);
          }
          csf.group.visible = true;
          const beat = csf.update(fluidPhase.current, selection, allSpaces, zone === "close");
          const output = directionLabel.current;
          const label = live.current.normalPulse && live.current.moving ? "Heart rate" : beat.direction;
          if (output && output.value !== label) output.value = label;
          if (selectedSpace && enlarged) enlarged.visible = false;
          if (allSpaces) {
            brain.visible = false;
            if (cranialVessels) cranialVessels.visible = false;
          }
        } else if (csf) csf.group.visible = false;
        if (live.current.brainPanel && reveal > 0 && !allSpaces) {
          if (!coronal) {
            coronal = brainSection(brain.geometry, meshes.structures);
            scene.add(coronal.mesh);
          }
          clip = coronal.update(reveal, fluidPhase.current, selection, zone === "close");
        } else if (coronal) coronal.mesh.visible = false;
        brain.material.uniforms.brainClip.value = clip;
        if (cranialVessels) {
          cranialVessels.material.uniforms.brainClip.value = clip;
          if (selection?.key === "cerebral" && enlarged) {
            const u = enlarged.material.uniforms;
            u.transfer.value.copy(cranialVessels.material.uniforms.transfer.value);
            u.brainClip.value = zone === "close" ? 200 : clip;
          }
        }
        if (
          focus === "brain" &&
          !mode &&
          !showPair &&
          !allSpaces &&
          zone !== "close" &&
          cranialVessels?.visible &&
          touchReady()
        ) {
          if (!skullBase) {
            skullBase = cranialBase(meshes);
            scene.add(skullBase.group);
          }
          skullBase.update(clip, selection?.id ?? "");
          canvas.dataset.skullBase = String(clip);
        } else if (skullBase) {
          skullBase.group.visible = false;
          delete canvas.dataset.skullBase;
        }
      }
      const kidney = meshes.get("kidneys"),
        tubes = meshes.get("ureters");
      if (kidney && tubes) {
        const u = kidney.material.uniforms;
        u.renalClip.value.set(200, 200);
        if (live.current.renalPanel && reveal > 0) {
          if (!renalFace) {
            renalFace = openKidneys(kidney.geometry, tubes.geometry);
            scene.add(renalFace.group);
          }
          renalPlanes = renalFace.update(reveal, travel + tubeOffset, f.urine, selection, zone === "close");
          u.renalClip.value.copy(renalPlanes);
          if (selection?.key === "ureters" && enlarged) enlarged.visible = false;
          for (const key of ["renalA", "renalV"] as const) {
            const vessel = meshes.get(key);
            if (vessel?.geometry.userData.traced) vessel.material.uniforms.vesselNow.value.x = 2;
          }
        } else if (renalFace) renalFace.group.visible = false;
      }
      const lungSurface = meshes.get("lungs");
      if (lungSurface) {
        const u = lungSurface.material.uniforms;
        u.servedLobe.value = served?.code ?? 0;
        u.lungCut.value = 200;
        if (live.current.lungWall) {
          if (!lungFace) {
            lungFace = lungSection(lungSurface.geometry);
            scene.add(lungFace.group);
          }
          lungFace.update(reveal, u.breath.value, !!selection, served?.id);
          if (meshes.has("diaphragm")) meshes.get("diaphragm")!.visible = false;
          u.lungCut.value = lungPlane(reveal);
          if (!selection) {
            const m = lungSurface.material;
            m.depthWrite = u.lungCut.value > -50;
            m.transparent = !m.depthWrite;
            u.ghost.value = 0;
            u.shell.value = -1;
            u.air.value.x = 0;
            u.signal.value = 0;
          }
        } else if (lungFace) lungFace.group.visible = false;
      }
      const face = meshes.get("face");
      if (face && !mode && !showPair && (face.visible || selection?.key === "face")) {
        const covered = face.material.uniforms.showPortrait.value;
        showFaceLayer(face.geometry, focus === "face" && beneathFace(live.current.view), covered);
        const blink = headBlink(travel);
        const amount = covered ? 0.18 + 0.82 * blink : blink;
        moveLids(face.geometry, amount);
        if (selection?.key === "face" && enlarged && selection.id.includes("-lid"))
          moveLids(enlarged.geometry, amount);
      }
      const pathTime = meshes.get("heart")?.material.uniforms.vesselNow.value;
      if (pathTime) {
        if (coronary && oldCycle)
          pathTime.set(
            selection?.id === "surface~coronary" ? 1 : 2,
            coronaryMotion(oldCycle, 0, oldBeat),
            coronaryMotion(oldCycle, 1, oldBeat),
            zone === "close" ? 1 : 0,
          );
        else pathTime.x = 0;
      }
      if (arrival) arrival.group.visible = false;
      if (tubeWall) tubeWall.group.visible = false;
      const openWall = zone === "urine-ride" && selection?.key === "ureters";
      const tubeMesh = meshes.get("ureters");
      if (tubeMesh) tubeMesh.material.uniforms.openShaft.value = openWall;
      if (enlarged?.material.uniforms.openShaft) enlarged.material.uniforms.openShaft.value = openWall;
      if (!openWall && canvas.dataset.tubeCut) {
        delete canvas.dataset.tubeCut;
        delete canvas.dataset.tubeSite;
      }
      if (zone === "urine-ride" && selection?.key === "ureters") {
        if (moving) {
          if (ridePhase.current >= 1) ridePhase.current = 0;
          ridePhase.current = Math.min(1, ridePhase.current + dt / transitSeconds);
          if (ridePhase.current >= 1) {
            live.current.moving = false;
            live.current.freeze();
          }
        }
        oldRide = ridePhase.current;
        const tube = meshes.get("ureters")!,
          side = selection.id.includes("right") ? "right" : "left";
        const path = tube.geometry.userData.tubes[side] as T.CatmullRomCurve3;
        const u = tube.material.uniforms;
        tubeOffset = timeForWave(oldRide, side) - travel;
        if (openWall) {
          if (!tubeWall) {
            tubeWall = livingUreter(tube.geometry);
            scene.add(tubeWall.group);
          }
          tubeWall.group.visible = true;
          tubeWall.update(side, oldRide, f.urine, f.bladder, live.current.opening / 100);
          canvas.dataset.tubeCut = String(live.current.opening);
          tubeWall.focus(live.current.tubeSite);
          canvas.dataset.tubeSite = live.current.tubeSite;
        }
        const bladder = meshes.get("bladder");
        if (bladder && oldRide > 0.7) {
          if (!arrival) {
            arrival = urinaryArrival(bladder.geometry, tube.geometry);
            scene.add(arrival.group);
          }
          arrival.update(side, oldRide, f);
        }
        path.getPointAt(oldRide, anchor);
        anchor.addScaledVector(u[side + "Join"].value, T.MathUtils.smoothstep(oldRide, 0.84, 1));
        anchor.sub(center);
        center.add(anchor);
        camera.position.add(anchor);
        orbit.target.add(anchor);
        camera.updateMatrixWorld();
        canvas.dataset.camera = [...camera.position, ...orbit.target].map((v) => v.toFixed(3)).join(",");
        const bar = rideBar.current;
        if (bar) {
          const pct = Math.round(100 * oldRide);
          bar.dataset.position = String(pct);
          bar.value = String(pct);
          bar.setAttribute("aria-valuetext", pct + "% of the way to the " + side + " inlet");
        }
      }
      if (!mode && tubeOffset) {
        for (const key of ["ureters", "inflow", "drainage"] as const) {
          const pulse = meshes.get(key)?.material.uniforms.transfer.value;
          if (pulse && (pulse.x === 7 || (key === "ureters" && zone === "urine-ride")))
            setTransit(pulse, f.urine, travel + tubeOffset);
        }
      }
      bladderPhase.current = inletPhase(travel + tubeOffset);
      if (bodyWave.current && selection?.key === "ureters") {
        const side = selection.id.includes("-right") ? "right" : "left",
          at = rideFromInletPhase(bladderPhase.current, side);
        fieldProgress(bodyWave.current, at, Math.round(at * 100) + "% of the way to the " + side + " inlet");
      }
      fieldProgress(
        renalWave.current,
        bladderPhase.current,
        Math.round(bladderPhase.current * 100) + "% of one drainage cycle",
      );
      if (zone === "inlet-view" || bladderSeat(zone)) showInletPhase(inletBar.current, bladderPhase.current);
      if (pair?.[1].kind === "reservoir") {
        const jet = pairJet.current,
          t = bladderPhase.current;
        showInletPhase(jet, t);
        if (jet) {
          jet.style.setProperty("--at", Math.round(t * 100) + "%");
          const side = Math.abs(t - 0.25) < 0.064 ? "right" : Math.abs(t - 0.75) < 0.064 ? "left" : "";
          if (jet.parentElement && jet.parentElement.dataset.flow !== side)
            jet.parentElement.dataset.flow = side;
        }
      }
      if (mode === "reservoir" || slice?.kind === "reservoir" || pair?.[1].kind === "reservoir")
        canvas.dataset.inlet = bladderPhase.current.toFixed(4);
      else if (canvas.dataset.inlet) delete canvas.dataset.inlet;
      const onRoute = live.current.routeActive;
      const tracking =
        !mode &&
        !focus &&
        stage < 0 &&
        (id === "meal" || id === "drink") &&
        zone !== "insulin" &&
        zone !== "adh" &&
        (!live.current.preview || onRoute || atNeck);
      const intake = id === "drink" ? "Water" : live.current.nutrient;
      if (tracking && !mealField && meshes.size) {
        mealField = absorptionField(meshes);
        scene.add(mealField.group);
        if (vessels) mealField.connect(vessels);
      }
      mealField?.update(
        f,
        tracking ? intake : undefined,
        onRoute || atNeck || foodPlace === "portal" || foodPlace === "lymph" || drinkPlace === "absorbed",
        !detail,
        travel,
        moving ? dt : 0,
        live.current.territory,
        foodPlace === "digesting" ||
          !!samples ||
          foodPlace === "used" ||
          drinkPlace === "water" ||
          drinkPlace === "intestinalWater",
        foodAt,
      );
      if (drinkPlace) canvas.dataset.drinkPlace = drinkPlace;
      else if (canvas.dataset.drinkPlace) delete canvas.dataset.drinkPlace;
      if (foodPlace) canvas.dataset.mealPlace = foodPlace;
      else if (canvas.dataset.mealPlace) delete canvas.dataset.mealPlace;
      if (tracking && live.current.territory) canvas.dataset.territory = live.current.territory;
      else delete canvas.dataset.territory;
      if (tracking) {
        canvas.dataset.nutrient = intake;
        canvas.dataset.absorption = onRoute ? "selected" : "body";
        const vein = meshes.get("portal"),
          gut = meshes.get("mesenteric");
        if (vein && gut && (vessels || live.current.nutrient === "Fat")) vein.visible = gut.visible = false;
      } else {
        delete canvas.dataset.nutrient;
        delete canvas.dataset.absorption;
      }
      if (slice && live.current.preview) {
        // Only registered sections replace the outer organ. A teaching
        // example is shown in the adjacent lens, in its own coordinates.
        const covered = inAtlas(slice.kind);
        if (covered) meshes.get(covered)!.visible = false;
        details
          .get(slice.kind)!
          .update(
            f,
            moving ? dt : 0,
            breath,
            slice.target,
            live.current.opening / 100,
            slice.kind === "reservoir" ? travel + tubeOffset : undefined,
            undefined,
            slice,
          );
      }
      const seeTube =
        live.current.openInPlace || (tracking && !onRoute && !atNeck && !foodPlace && !drinkPlace);
      if (seeTube && meshes.has("stomach")) {
        if (!swallowTube) {
          swallowTube = bodyEsophagus(meshes.get("stomach")!.geometry);
          scene.add(swallowTube.group);
        }
        const tube = meshes.get("esophagus");
        if (tube) tube.visible = false;
        const sample = live.current.openInPlace && swallow;
        const cut = live.current.openInPlace || live.current.tractOpen ? reveal / 100 : 0;
        swallowTube.update(
          cut,
          sample ? sample.frame : null,
          id === "drink",
          sample ? sample.late : false,
          sample ? live.current.series.frames[0] : undefined,
          !!sample && sample.filling,
        );
        canvas.dataset.gullet = sample ? (sample.filling ? "fill-" : "") + String(sample.frame) : "wall";
        if (sample) {
          meshes.get("stomach")!.visible = false;
          for (const k of ["portal", "mesenteric", "pancreas", "liver", "gut"] as const) {
            const m = meshes.get(k);
            if (m) m.material.uniforms.nearby.value = k === "portal" || k === "mesenteric" ? 0.043 : 0.109;
          }
        }
      } else if (swallowTube) {
        swallowTube.group.visible = false;
        delete canvas.dataset.gullet;
      }
      if (pancreaticOutlet) pancreaticOutlet.group.visible = false;
      const connecting =
        (focus === "pancreas" || (focus === "liver" && liverMode(live.current.view) === "secreting")) &&
        !mode &&
        lens === "Activity" &&
        (!selection || selection.key === "pancreaticBend") &&
        stage < 0;
      if (connecting && selection?.key === "pancreaticBend" && enlarged) enlarged.visible = false;
      if (firstBend) firstBend.group.visible = false;
      if (besideStomach && !(live.current.openInPlace && swallow)) {
        if (!firstBend) {
          firstBend = bodyBend();
          scene.add(firstBend.group);
        }
        firstBend.group.visible = true;
        firstBend.update(f, moving ? dt : 0, breath, "", Math.min(1, reveal / 35), lastWave);
      }
      if (connecting && meshes.has("pancreaticBend")) {
        // Only add the local wall and its two terminal tubes. The
        // connected atlas above already supplies the gland and ducts.
        if (!pancreaticOutlet) {
          pancreaticOutlet = specimens.bend();
          scene.add(pancreaticOutlet.group);
        }
        pancreaticOutlet.group.visible = true;
        meshes.get("pancreaticBend")!.visible = false;
        pancreaticOutlet.update(f, moving ? dt : 0, breath, "", 0.95, lastWave);
      }
      if (zone === "emptying") {
        for (const { kind } of emptyingWindows) {
          let q = details.get(kind);
          if (!q) {
            q = specimens[kind](meshes);
            scene.add(q.group);
            details.set(kind, q);
          }
          q.group.visible = kind === "bend";
          q.update(
            f,
            moving ? dt : 0,
            breath,
            kind === "bend" && target === "antrum" ? "context" : "",
            1,
            lastWave,
          );
        }
      }
      if ((skin?.anchor || skin?.source !== undefined) && moving)
        skinAt.current = wrap(skinAt.current + dt / 6);
      lastBead = skinAt.current;
      effects?.update(
        id,
        focus,
        f,
        moving ? dt : 0,
        focus === "skin" ? atSurface : lens === "Activity",
        skin?.point,
        skin?.anchor,
        sweatMetric,
        skinAt.current,
        skin?.bead,
        skin?.source,
      );
      if (skin?.source !== undefined && effects) {
        const present = beadPresent(0, f.sweat, skin.source),
          vapor = evaporates(0, f.efficiency, skin.source);
        canvas.dataset.emission = skin.source + "-" + (!present ? "absent" : vapor ? "mist" : "runoff");
        if (!skin.anchor && beadMarker.current) {
          const pin = beadMarker.current;
          const site = effects.water.sites[skin.source];
          const back = anchor.subVectors(camera.position, site.point).dot(site.normal) <= 0;
          const point = anchor.copy(effects.water.marker).project(camera);
          pin.hidden =
            !present ||
            !effects.drops.visible ||
            back ||
            Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) > 1;
          pin.style.left = canvas.offsetLeft + ((point.x + 1) * canvas.clientWidth) / 2 + "px";
          pin.style.top = canvas.offsetTop + ((1 - point.y) * canvas.clientHeight) / 2 + "px";
          const name = present ? beadStage(skinAt.current, vapor) : "Bead absent";
          if (dropStage.current && dropStage.current.textContent !== name)
            dropStage.current.textContent = name;
          fieldProgress(beadBar.current, skinAt.current, name);
        }
      } else if (canvas.dataset.emission) delete canvas.dataset.emission;
      if (skin?.bead !== undefined && effects && beadMarker.current) {
        const near = effects.near;
        const pin = beadMarker.current;
        const i = skin.bead;
        const age = beadAge(i, skinAt.current);
        const label = beadStage(age, evaporates(i, f.efficiency, skin.source));
        const input = beadBar.current;
        fieldProgress(input, age, label);
        if (input?.nextElementSibling && input.nextElementSibling.textContent !== label)
          input.nextElementSibling.textContent = label;
        const back = anchor.subVectors(camera.position, near.marker).dot(near.outward) <= 0;
        const point = anchor.copy(near.marker).project(camera);
        pin.hidden =
          !near.group.visible ||
          !beadPresent(i, f.sweat, skin.source) ||
          back ||
          Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) > 1;
        pin.style.left = canvas.offsetLeft + ((point.x + 1) * canvas.clientWidth) / 2 + "px";
        pin.style.top = canvas.offsetTop + ((1 - point.y) * canvas.clientHeight) / 2 + "px";
      }
      if (effects && (atSurface || (id === "heat" && (!focus || focus === "skin"))))
        canvas.dataset.droplets = String(
          effects.near.group.visible
            ? effects.near.water.count
            : effects.drops.visible
              ? effects.drops.count
              : 0,
        );
      else if (canvas.dataset.droplets) delete canvas.dataset.droplets;
      if ((trace || overview || routeInsulin || delivery) && vessels && !flow)
        flow = flowLayer(vessels, meshes);
      // One displayed contact supplies both scales, including after a
      // saved replay loads without a previous visit to the gland.
      let outlet;
      if (routeInsulin && routeClock?.source && journeyAt >= 0) {
        const q = responseSection("pancreas-cut"),
          sample = routeClock.source.id;
        if (routeClock.stage.metric === "portalInsulin") q.update(f, 0, breath, sample, 1);
        outlet = q.traceIslet?.(sample, journeyAt);
      }
      if (flow)
        board.dataset.flow = String(
          flow.draw(
            f,
            moving ? dt : 0,
            Math.sin(Math.PI * Math.min(1, phase / 0.5)) ** 2,
            delivery ? 4 : trace ? 2 : overview ? 1 : routeInsulin ? 3 : 0,
            route,
            live.current.metric,
            delivery ? foodAt : journeyAt,
            live.current.legTrace,
            routeInsulin ? routeClock?.wall?.id : live.current.legSite,
            timing,
            returnTiming,
            outlet,
          ),
        );
      if (enlarged && selection?.key === "pancreaticPouch") {
        const pouch = meshes.get("pancreaticPouch")!;
        enlarged.scale.copy(pouch.scale);
        enlarged.position.copy(pouch.position);
      }
      if (enlarged) {
        if (selection?.key === "muscle") {
          // A cloned material would otherwise keep the meal clock from
          // the frame at which it was selected, even in a new tissue.
          const transfer = enlarged.material.uniforms.transfer.value;
          const stored = live.current.visits.here.wholeMetric;
          if (
            id === "meal" &&
            live.current.preview === "muscle" &&
            zone !== "insulin" &&
            (stored === "mealStored" || stored === "proteinStored")
          )
            muscleDeposit(transfer, f, stored === "mealStored", true);
          else transfer.set(0, 0, 0, 0);
        }
        enlarged.material.uniforms.breath.value = breath * Math.min(2, f.tidal / 500);
        enlarged.material.uniforms.air.value.set(
          branchLens.current && selection?.key === "bronchi"
            ? 2
            : zone === "breath" ||
                live.current.lungWall ||
                (live.current.preview === "lungs" &&
                  (selection?.key === "bronchi" || selection?.key === "airway"))
              ? 1
              : 0,
          breath,
          cycle.flow,
        );
      }
      renderer.localClippingEnabled =
        mode === "joint" ||
        !!slice ||
        mode === "gland" ||
        mode === "taste-path" ||
        mode === "swallow" ||
        mode === "sinusoid-wall" ||
        mode === "filter-wall" ||
        mode === "flora" ||
        mode === "kidney" ||
        mode === "voiding" ||
        zone === "adh" ||
        mode === "v2" ||
        mode === "pore" ||
        mode === "water-crossing" ||
        mode === "collecting" ||
        mode === "distal" ||
        mode === "liver-cut" ||
        mode === "pancreas-cut" ||
        mode === "acid-gate" ||
        mode === "principal" ||
        mode === "pept1" ||
        mode === "brush" ||
        mode === "thyroid" ||
        mode === "follicle" ||
        mode === "thyrocyte" ||
        mode === "thyroid-axis" ||
        mode === "collector" ||
        mode === "drainage" ||
        mode === "node" ||
        mode === "thymus" ||
        mode === "pineal" ||
        mode === "parathyroid" ||
        mode === "adrenal" ||
        mode === "pituitary" ||
        mode === "marrow" ||
        mode === "splenic" ||
        mode === "gas-cell" ||
        mode === "bsep" ||
        mode === "iron-export";
      canvas.dataset.paired = String(showPair);
      if (!depth?.cellPair && canvas.dataset.cellComparison) delete canvas.dataset.cellComparison;
      canvas.dataset.match = showPair && !branch ? (live.current.sensitivity?.match?.key ?? "") : "";
      canvas.dataset.pairedSite = showPair && !branch ? (live.current.sensitivity?.site ?? "") : "";
      canvas.dataset.highlight = branch
        ? (selectedLayer ?? "")
        : zone === "insulin"
          ? live.current.metric
          : (sweatMetric ?? "");
      if (canvas.dataset.foodValve && !pumpPass) delete canvas.dataset.foodValve;
      if (foodAt >= 0) canvas.dataset.bloodAt = foodAt.toFixed(5);
      else if (canvas.dataset.bloodAt) delete canvas.dataset.bloodAt;
      if (routeClock) routeClock.nearest.current = routeInsulin && flow ? nearestSignal : null;
      // A shared link can identify only a wall still on this part of
      // the solved route. Resolve its label from the loaded atlas.
      if (routeInsulin && flow && routeClock?.restore.current) {
        const saved = flow.pickSignal(undefined, 0, { id: routeClock.restore.current });
        routeClock.restore.current = "";
        if (saved) routeClock.chooseWall(saved);
      }
      if (routeInsulin && routeClock?.wall) canvas.dataset.signalWall = routeClock.wall.id;
      else if (canvas.dataset.signalWall) delete canvas.dataset.signalWall;
      if (zone === "insulin") canvas.dataset.signalAt = String(journeyAt);
      else if (canvas.dataset.signalAt) delete canvas.dataset.signalAt;
      canvas.dataset.example = branch || "";
      canvas.dataset.lumenAt = String(lumenAt ?? "");
      canvas.dataset.cellInterval = cellClock ? String(cellClock.value) : "";
      if (walker) {
        if (
          stepping &&
          moving &&
          !pressing &&
          !selection &&
          !live.current.legSite &&
          !live.current.preview &&
          !focus
        )
          strideAt.current = wrap(strideAt.current + dt / strideProfile(4).duration);
        walker.show(stepping, strideAt.current, enlarged, selection?.key, selection ?? undefined);
        oldStride = strideAt.current;
        if (stepping) canvas.dataset.stride = String(strideAt.current);
        else if (canvas.dataset.stride) delete canvas.dataset.stride;
      }
      if (perfusing && meshes.has("heart") && meshes.has("brain") && meshes.has("cerebral")) {
        if (!brainRoute) {
          brainRoute = brainInPlace(meshes);
          scene.add(brainRoute.group);
          if (vessels) brainRoute.connect(vessels);
        }
        brainRoute.update(beatCycle.current, beatPhase.current, f.brainDelivery, selection?.id ?? "");
        canvas.dataset.brainSupply = fromBrainInlet(selection?.id ?? "") ?? (selection ? "quiet" : "both");
      } else if (brainRoute) {
        brainRoute.group.visible = false;
        delete canvas.dataset.brainSupply;
      }
      if (
        live.current.preview === "lungs" &&
        !live.current.watch?.active &&
        !mode &&
        !showPair &&
        !pair &&
        ribTarget(live.current.view) === undefined &&
        noseReady()
      ) {
        if (!upperAir) {
          upperAir = upperBreath(meshes);
          scene.add(upperAir.group);
        }
        upperAir.update(cycle, !!selection && selection.key !== "airway" && selection.key !== "bronchi");
        canvas.dataset.upperAir = cycle.label;
      } else if (upperAir) {
        upperAir.group.visible = false;
        delete canvas.dataset.upperAir;
      }
      if (sliceWindow) sliceWindow.mesh.visible = false;
      const ring = live.current.ring;
      if (canvas.dataset.ring !== String(ring ?? "")) canvas.dataset.ring = String(ring ?? "");
      if (enlarged && selection?.key === "gut" && enlarged.material.uniforms.ringAt) {
        if (watchedTurn?.id !== ring) watchedTurn = ring ? inspectTurn(enlarged.geometry, ring) : undefined;
        const sheet = enlarged.material,
          u = sheet.uniforms;
        u.ringAt.value = watchedTurn?.id ?? 0;
        sheet.transparent = !!watchedTurn;
        if (watchedTurn && ringCard.current && enlarged.visible) {
          if (!sliceWindow) {
            sliceWindow = ringWindow();
            scene.add(sliceWindow.mesh);
          }
          drawRing(
            ringCard.current,
            watchedTurn,
            lastWave,
            u.transfer.value.y,
            camera,
            sliceWindow,
            canvas,
            u,
          );
        }
      }
      if (lobar && enlarged) {
        lobar.group.visible = !!branchLens.current && enlarged.visible;
        if (lobar.group.visible) {
          // Keep both views in the selected lobe's frame during a stride.
          enlarged.updateMatrixWorld();
          lobar.update(enlarged.matrixWorld, breath * Math.min(2, f.tidal / 500), breath, cycle.flow);
          if (!lobar.segment) enlarged.visible = false;
        }
      }
      if (pull && enlarged) {
        pull.draw(activePull, walker?.project);
        const m = enlarged.material;
        m.transparent = true;
        m.depthWrite = !activePull;
        m.uniforms.signalCue.value.x = activePull ? 0.24 : 1;
        alignPull(pullLabels.current, pull, camera, canvas);
      }
      if (depth?.cellPair && live.current.series.trial === "sensitivity" && details.has("lobule")) {
        drawStoragePair(
          renderer,
          canvas,
          scene,
          details.get("lobule")!,
          camera,
          oilLens,
          depth,
          live.current.reference,
          f,
        );
        canvas.dataset.cellComparison = "both";
      } else if (zone === "paired-filling" && depth?.branch && details.has("air-sac")) {
        drawFilling(renderer, canvas, scene, details.get("air-sac")!, camera, oilLens, depth, f, oldResp);
      } else if (zone === "paired-drops" && depth && details.has("mixing")) {
        drawDrops(
          renderer,
          canvas,
          scene,
          details.get("mixing")!,
          camera,
          oilLens,
          depth,
          live.current.reference,
          f,
          oldDrop,
        );
      } else if (!showPair) renderer.render(scene, camera);
      if (
        depth?.targetGroup === "villi" &&
        (mode === "passage" || (mode === "tunnel" && (zone === "gut-lining" || zone === "gut-passage")))
      ) {
        // Keep the actions opposite the moving site, including after an orbit.
        // The middle band holds its side while a contraction passes.
        const p = anchor.copy(details.get(mode)!.follow!).project(camera);
        if (contactPin.current) {
          const pin = contactPin.current;
          pin.hidden =
            (mode === "passage"
              ? !details.get(mode)!.group.userData.siteVisible
              : !details.get(mode)!.group.userData.visibleContact) ||
            Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) > 1;
          pin.style.left = canvas.offsetLeft + ((p.x + 1) * canvas.clientWidth) / 2 + "px";
          pin.style.top = canvas.offsetTop + ((1 - p.y) * canvas.clientHeight) / 2 + "px";
        }
        const dock =
          Math.abs(p.y) < 0.12 && canvas.dataset.villusDock
            ? canvas.dataset.villusDock
            : p.y >= 0
              ? "below"
              : "above";
        if (canvas.dataset.villusDock !== dock) canvas.dataset.villusDock = dock;
        if (canvas.dataset.villusSide !== (p.x < 0 ? "right" : "left"))
          canvas.dataset.villusSide = p.x < 0 ? "right" : "left";
      } else if (canvas.dataset.villusDock) {
        delete canvas.dataset.villusDock;
        delete canvas.dataset.villusSide;
      }
      if (releasePrograms && meshes.size) {
        releasePrograms();
        releasePrograms = undefined;
      }
      if (inset) {
        const { study: part, lens } = inset;
        let drawing = details.get(part.kind);
        if (!drawing) {
          drawing = specimens[part.kind](meshes);
          drawing.group.visible = false;
          details.set(part.kind, drawing);
          scene.add(drawing.group);
        }
        const heart = part.kind === "chambers";
        drawing.update(
          f,
          moving ? dt : 0,
          breath,
          part.target,
          heart ? 0.93 : 1,
          heart ? oldBeat : undefined,
          false,
          heart && beatCycle.current ? { ...part, pulse: beatCycle.current } : part,
        );
        drawing.group.visible = false;
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(camera, board, f, 0, null, [lens], () => drawing!);
      }
      if (slice) {
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(
          camera,
          board,
          f,
          0,
          null,
          [sectionLens(slice, details.get(slice.kind), selection)],
          (kind) => details.get(kind)!,
        );
      }
      if (selection && zone !== "close" && !mode && (selection.key === "kidneys" || renalWall(selection.key)))
        alignHead(board, canvas, camera, renalLinks(selection.id, camera.matrixWorldInverse.elements[0] < 0));
      if (zone === "head-supply") alignHead(board, canvas, camera);
      if (mode === "lung-outlet")
        alignHead(
          board,
          canvas,
          camera,
          trunkMarks(zone === "pulmonary-root", details.get(mode)!.group.getObjectByName("Pulmonary outlet")),
        );
      if (mode === "vein-mouths" || mode === "caval-mouths")
        alignHead(
          board,
          canvas,
          camera,
          inletMarks(
            details.get(mode)!.group.getObjectByName("Atrial openings"),
            mode === "caval-mouths",
            zone === "ra-wall",
          ),
        );
      if (mode === "lung-loop") {
        canvas.dataset.pulmonary = vessels ? "ready" : "loading";
        alignHead(board, canvas, camera, zone === "lung-veins" ? venousMarks : arteryMarks);
      } else if (canvas.dataset.pulmonary) delete canvas.dataset.pulmonary;
      if (
        ((onHeart && !live.current.heartWindow) || mode === "coronary-bed" || mode === "coronary-slice") &&
        oldCycle
      )
        alignSupply(
          board,
          canvas,
          camera,
          onHeart && !coronary ? [] : (supply ?? []),
          beat,
          oldCycle,
          oldBeat,
        );
      if ((zone === "in-aorta" || zone === "coronary-root") && oldCycle)
        alignArch(board, canvas, camera, details.get("aorta")!.group, oldCycle, oldBeat);
      if (mode === "chambers" && oldCycle)
        alignChambers(
          board,
          canvas,
          camera,
          oldCycle,
          oldBeat,
          live.current.opening,
          live.current.openOnSurface ? heartOrigin : undefined,
        );
      if (mode === "reserve") alignFibreSite(board, canvas, camera, details.get(mode)!.group);
      if (mode === "capacity") alignSamples(board, canvas, camera);
      if ((mode === "touch" || mode === "nerves" || mode === "axon") && depth)
        alignTouch(board, canvas, camera, depth, zone, oldDrop);
      if (mode === "heat-path" && zone === "thermal") signalSites(board, canvas, camera, oldNerve);
      if (
        (mode === "collector" && zone === "lymph-pump") ||
        (mode === "drainage" && (zone === "leg-map" || zone === "return-map")) ||
        (mode === "thymus" && zone === "lobes") ||
        (mode === "thyroid-axis" && zone === "head-neck") ||
        (mode === "night" && zone === "clock-path")
      ) {
        for (const tag of board.querySelectorAll<HTMLElement>(".axisSource")) {
          const id = tag.dataset.site,
            first = id === "signal" || id === "retina",
            blood =
              id === "green" || mode === "drainage" || id === "artery" || id === "gland" || id === "cell";
          const cell =
            mode === "collector"
              ? details.get("collector")?.group.children.find((m) => m.userData.anchor === id)
              : mode === "drainage"
                ? details.get("drainage")?.group.getObjectByName("route")
                : mode === "thymus"
                  ? details.get("thymus")?.group.getObjectByName("cell")
                  : undefined;
          if (cell) {
            const site = cell.userData.site;
            if (mode === "drainage") tag.dataset.segment = site;
            const label = tag.querySelector("b")!;
            const status =
              mode === "collector" || mode === "drainage"
                ? cell.userData.route
                : site === "entry"
                  ? "Arrival"
                  : site === "blood"
                    ? "In blood"
                    : site === "cleared"
                      ? "Cleared"
                      : site === "removal"
                        ? "Removal"
                        : site === "exit"
                          ? "Leaving"
                          : site === "cortex"
                            ? "Cortex"
                            : "Medulla";
            if (label.textContent !== status) label.textContent = status;
          }
          const anchor = (
            cell
              ? cell.position.clone()
              : mode === "night"
                ? first
                  ? new T.Vector3(-30, 56, 51)
                  : blood
                    ? new T.Vector3(-0.6, 82, -35)
                    : new T.Vector3(-26, -18, -8)
                : first
                  ? new T.Vector3(-5, -9.5, 0.22)
                  : blood
                    ? new T.Vector3(-5, -78, -30)
                    : new T.Vector3(-3, -141, 12)
          ).project(camera);
          const w = canvas.clientWidth,
            h = canvas.clientHeight;
          const x = ((1 + anchor.x) * w) / 2,
            y = ((1 - anchor.y) * h) / 2;
          tag.hidden =
            (mode === "collector" &&
              (live.current.opening < 39 ||
                h < 172 ||
                Math.abs(camera.matrixWorld.elements[10]) < 0.74 ||
                camera.matrixWorld.elements[10] < 0)) ||
            (mode === "thymus" && cell && !cell.userData.exposed) ||
            Math.abs(anchor.x) > 0.9 ||
            Math.abs(anchor.y) > 0.96 ||
            Math.abs(anchor.z) > 1;
          if (tag.hidden) continue;
          const row =
            mode === "collector"
              ? blood
                ? 0.179
                : 0.821
              : mode === "drainage"
                ? 0.46
                : cell
                  ? 0.37
                  : mode === "night"
                    ? first
                      ? 0.283
                      : blood
                        ? 0.212
                        : 0.648
                    : blood
                      ? 0.581
                      : first
                        ? 0.271
                        : 0.775;
          const top = row * h;
          const left =
            mode === "collector"
              ? blood
                ? Math.max(6, 0.23 * w - tag.offsetWidth)
                : Math.min(w - tag.offsetWidth - 6, w * 0.76)
              : cell
                ? Math.max(4, 0.5 * w - 0.344 * h - tag.offsetWidth)
                : mode === "night"
                  ? blood
                    ? Math.max(6, 0.5 * w - 0.413 * h - tag.offsetWidth)
                    : Math.min(w - tag.offsetWidth - 5, 0.5 * w + 0.346 * h)
                  : blood
                    ? Math.max(4, w * 0.5 - Math.min(w * 0.462, h * 0.735))
                    : Math.min(w - tag.offsetWidth - 4, w * 0.5 + Math.min(w * 0.244, h * 0.36));
          tag.style.left = canvas.offsetLeft + left + "px";
          tag.style.top = canvas.offsetTop + top + "px";
          const start = left + (blood ? tag.offsetWidth : 0);
          const line = tag.firstElementChild as HTMLElement;
          line.style.left = blood ? "100%" : "0";
          line.style.width = Math.hypot(x - start, y - top) + "px";
          line.style.transform = "rotate(" + Math.atan2(y - top, x - start) + "rad)";
        }
      }
      if (mode === "knee" && depth?.knee?.cuff) trackCuff(board, canvas, camera, depth.knee);
      if (mode === "duplex") {
        for (const pin of board.querySelectorAll<HTMLElement>("[data-vein]")) {
          const x = zone === "one-valve" ? 0 : pin.dataset.vein === "a" ? -7.29 : 7.29;
          const gap = pin.dataset.vein === "gap";
          const h = new T.Vector3(x, gap ? 0 : 12.42, 0).project(camera);
          pin.hidden =
            (gap && oldDrop * traceSeconds <= releaseAt) ||
            Math.abs(h.x) > 1 ||
            Math.abs(h.y) > 1 ||
            Math.abs(h.z) > 1;
          pin.style.left = canvas.offsetLeft + ((h.x + 1) * canvas.clientWidth) / 2 + "px";
          pin.style.top = canvas.offsetTop + ((1 - h.y) * canvas.clientHeight) / 2 + "px";
        }
      }
      if (mode === "sinusoid-wall" && zone === "blood-channel")
        trackInsulin(board, canvas, camera, details.get(mode)?.follow);
      if (mode === "sinusoids" && depth?.lobularCell && !depth.lumen && zone !== "lobule-ride")
        trackLiverCell(board, canvas, camera, details.get(mode)?.follow);
      else if (mode === "sinusoids" && zone.startsWith("portal-tract"))
        trackTract(board, canvas, camera, tractNumber(zone));
      else if (mode === "sinusoids" && zone === "lobule-map" && depth?.portalCargo)
        trackLobuleSamples(board, canvas, camera);
      if (mode === "acid-gate") trackIons(board, canvas, details.get("acid-gate")?.group, camera);
      if (mode === "principal" && zone === "principal-cell") {
        for (const tag of board.querySelectorAll<HTMLElement>("[data-principal-side]")) {
          const p = new T.Vector3(Number(tag.dataset.principalSide), -6.39, 0.5).project(camera);
          tag.hidden =
            Math.abs(p.x) > 0.84 ||
            Math.abs(p.y) > 0.91 ||
            Math.abs(p.z) > 1 ||
            Math.abs(camera.matrixWorld.elements[10]) < 0.78;
          tag.style.left = canvas.offsetLeft + ((p.x + 1) * canvas.clientWidth) / 2 + "px";
          tag.style.top = canvas.offsetTop + ((1 - p.y) * canvas.clientHeight) / 2 + "px";
        }
      }
      // At the end of the ride, offer a real contact only when it is
      // visible in the visitor's current view. The free Villi selection
      // still works anywhere, including above the liquid.
      const landing =
        mode === "bend" &&
        zone === "in-bend" &&
        lastWave >= portionSeconds - 0.0001 &&
        (!target || target === "flake" || target === "portion")
          ? (details.get(mode)?.atLiquid?.(camera) ?? "")
          : "";
      const activeEdge =
        mode === "tunnel" &&
        depth?.washAt !== undefined &&
        !depth.transfer &&
        details.get(mode)?.group.userData.visibleContact
          ? depth.target
          : "";
      if (previousEdgeSite !== activeEdge) {
        previousEdgeSite = activeEdge;
        markEdgeSite(activeEdge);
      }
      if (landing !== previousLanding) {
        previousLanding = landing;
        offerLanding(landing);
      }
      if (mode === "bend" && wallSeat(zone) !== undefined && depth?.targetGroup === "villi") {
        const label = board.querySelector<HTMLElement>("[data-liquid-line]");
        const state = details.get(mode)?.group.userData.contact;
        if (label && label.dataset.liquidLine !== state) {
          label.dataset.liquidLine = state ?? "";
          label.textContent =
            state === "edge"
              ? "Touching liquid"
              : state === "above"
                ? "Above liquid"
                : state === "below"
                  ? "Under liquid"
                  : "Villus";
        }
      }
      if (mode === "bend" && withinBend(zone) && depth?.targetGroup === "villi") {
        const tag = board.querySelector<HTMLElement>("[data-loupe=villus]");
        if (tag) {
          const bend = details.get(mode)!;
          const lens = villusWindow(bend.group, camera);
          tag.hidden = !lens;
          if (lens) {
            loupes ??= mealWindows(renderer, canvas);
            loupes.draw(camera, board, f, 0, null, [lens], () => bend);
          }
        }
      }
      if (mode === "cutaway" && depth && (!depth.lumen || depth.targetGroup === "meal")) {
        const bite = biteId(depth.target);
        const tag = board.querySelector<HTMLElement>(bite ? "[data-loupe=bite]" : "[data-loupe=pylorus]");
        if (tag) {
          const stomach = details.get(mode)!;
          const lens = bite ? biteWindow(stomach.group) : outletWindow(stomach.group, depth.target);
          tag.dataset.read = depth.target;
          tag.hidden = !lens;
          if (lens) {
            loupes ??= mealWindows(renderer, canvas);
            loupes.draw(camera, board, f, 0, null, [lens], () => stomach);
          }
        }
      }
      if (mode === "gland" && zone === "food-level" && portionNumber(target)) {
        const compare = live.current.series.trial === "acidity";
        const offsets = sampleLens(lastWave, portionNumber(target), details.get("gland")!.group, compare);
        oneCoil ??= isolatedCoil();
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(camera, board, f, 0, null, offsets, (kind) => {
          const sample = compare && kind === "coil2" ? live.current.reference : f;
          oneCoil!.update(sample, 0, 0, target, 1, lastWave);
          return oneCoil!;
        });
      }
      if (
        mode === "gastric-fluid" &&
        replay &&
        currentFrom.current &&
        currentFrom.current.view === depth?.parent
      ) {
        patchTimes.current[currentFrom.current.site] = replay.current;
      }
      if (wallDetail && mode && depth) {
        const tag = board.querySelector<HTMLElement>("[data-loupe=" + wallDetail + "]");
        if (tag) {
          if (wetSite && moving)
            patchTimes.current[wetSite] = wrap(patchTimes.current[wetSite] + dt / currentSpan);
          const t = wetSite ? patchTimes.current[wetSite] : 0;
          const stomach = details.get(mode)!.group;
          const lens = wetSite ? currentWindow(stomach, wetSite, t) : glandWindow(stomach, openingAt);
          tag.dataset.read = depth.target;
          tag.hidden = !lens;
          if (lens) {
            let sample = details.get(wallDetail);
            if (!sample) {
              sample = specimens[wallDetail](meshes);
              sample.group.visible = false;
              details.set(wallDetail, sample);
              scene.add(sample.group);
            }
            if (wetSite) sample.update(f, 0, 0, "", wetSite === "lining" ? 1 : 0, t);
            else sample.update(f, 0, 0, "", 1, lastWave, false, { ...depth, gastricPit: openingAt });
            loupes ??= mealWindows(renderer, canvas);
            const source =
              mode === "cutaway" && board.querySelector("[data-loupe=release]")
                ? releaseWindow(stomach)
                : undefined;
            if (source)
              loupes.draw(camera, board, f, 0, null, [source, lens], (kind) =>
                kind === "cutaway" ? details.get("cutaway")! : sample!,
              );
            else
              loupes.draw(
                camera,
                board,
                f,
                0,
                null,
                [{ ...lens, atPits: zone === "gastric-pits" }],
                () => sample!,
              );
          }
        }
      }
      if (mode === "gland" && depth?.gastricPit && zone !== "food-level") {
        let stomach = details.get("antrum");
        if (!stomach) {
          stomach = specimens.antrum(meshes);
          stomach.group.visible = false;
          details.set("antrum", stomach);
          scene.add(stomach.group);
        }
        const key = "pit-" + depth.gastricPit;
        stomach.update(f, 0, 0, key, 1, lastWave);
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(
          camera,
          board,
          f,
          0,
          null,
          pitWindow(stomach.group, depth.gastricPit, details.get("gland")!.group),
          () => stomach!,
        );
      }
      if (mode === "stride" && zone === "calf-view" && depth) {
        let section = details.get("calf-section");
        if (!section) {
          section = specimens["calf-section"](meshes);
          section.group.visible = false;
          details.set("calf-section", section);
          scene.add(section.group);
        }
        section.update(f, 0, 0, "", 1, stepAt.current, false, depth);
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(camera, board, f, 0, null, sinusWindow, () => section!);
      }
      if (mode === "swallow" && zone === "route" && swallow) {
        const current = details.get("swallow");
        if (current) {
          loupes ??= mealWindows(renderer, canvas);
          loupes.draw(
            camera,
            board,
            f,
            0,
            null,
            swallowWindows(swallow.phase.place, live.current.id === "drink", swallow.phase.open),
            () => current,
          );
        }
      }
      if (mode === "oxygen-loop" && !zone.startsWith("vessel-")) {
        const here = details.get(mode)!.follow;
        if (here) {
          carrierLens ??= circuitCell();
          carrierLens.update(f, 0, 0, "", 1, oldDrop, false, depth ?? undefined);
          loupes ??= mealWindows(renderer, canvas);
          loupes.draw(
            camera,
            board,
            f,
            0,
            null,
            [
              {
                key: "carrier",
                kind: "carrier",
                point: here.toArray(),
                scale: 1.52,
                companion: true,
                posed: true,
              },
            ],
            () => carrierLens!,
          );
        }
      }
      if (carrying) {
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(
          camera,
          board,
          f,
          moving ? dt : 0,
          target || null,
          bloodWindows,
          (k) => (k === "before" ? (inlet ??= bloodSample(false)) : (outlet ??= bloodSample(true))),
          true,
        );
      }
      if (zone === "emptying") {
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(camera, board, f, 0, target || null, emptyingWindows, (kind) => details.get(kind)!);
      }
      if (overviewPump && beatCycle.current) {
        // This small window has its own colour buffer. Reproject the line
        // on every step but sample the four-second beat at ~20 fps.
        const cycle = beatCycle.current;
        pumpLens ??= mealWindows(renderer, canvas);
        pumpLens.draw(
          camera,
          board,
          f,
          0,
          null,
          [
            {
              key: "exercise-heart",
              kind: "chambers",
              region: "heart",
              point: [20, 1332, 22],
              scale: 159,
              offset: [-3, -15, -1],
              direction: [0.37, 0.88, 0.39],
              posed: true,
              reuse: moving && now - pumpAt < 45,
            },
          ],
          () => {
            let q = details.get("chambers");
            if (!q) {
              q = specimens.chambers(meshes);
              details.set("chambers", q);
              scene.add(q.group);
            }
            q.update(f, 0, breath, "", 0.93, oldBeat, false, { ...overviewPump, pulse: cycle });
            q.group.visible = false;
            pumpAt = now;
            return q;
          },
          false,
          breath,
          undefined,
          stepping ? (p, key) => walker?.project(p, key) : null,
        );
      } else pumpAt = -Infinity;
      if (lungPanelStudy && beatCycle.current && vessels) {
        const id = live.current.legSite,
          returning = live.current.legTrace === "supply";
        if (chestGlass?.id !== id) chestGlass = { id, item: chestLens(meshes.structures, id, returning) };
        let q = details.get("lung-loop");
        if (!q) {
          q = specimens["lung-loop"](meshes);
          q.connect?.(vessels);
          details.set("lung-loop", q);
          scene.add(q.group);
        }
        q.update(f, 0, breath, lungPanelStudy.target, 1, oldBeat, false, {
          ...lungPanelStudy,
          pulse: beatCycle.current,
        });
        q.group.visible = false;
        showLungWindow(heartBar.current, oldBeat, lungFlowAt(beatCycle.current, oldBeat).lungs.flux);
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(camera, board, f, 0, null, [chestGlass.item], () => q!);
      }
      if (tracedRoom && pumpStudy && timing && beatCycle.current) {
        let q = details.get("chambers");
        if (!q) {
          q = specimens.chambers(meshes);
          details.set("chambers", q);
          scene.add(q.group);
        }
        q.update(f, 0, breath, isolateRoom ? tracedRoom : "", 0.93, oldBeat, false, {
          ...pumpStudy,
          pulse: beatCycle.current,
        });
        q.group.visible = false;
        showPumpWindow(heartBar.current, oldBeat, timing, tracedRoom === "lv");
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(
          camera,
          board,
          f,
          0,
          null,
          [
            {
              key: "leg-tissue",
              kind: "chambers",
              point: tracedRoom === "lv" ? [43, 1293, 20] : [-17, 1312, 17],
              scale: 159,
              offset: [-3, -15, -1],
              direction: [0.37, 0.88, 0.39],
              posed: true,
            },
          ],
          () => q!,
        );
      }
      if (legDetail) {
        const { kind, left, point } = legDetail,
          pump = kind === "calf-section";
        let specimen = details.get(kind);
        if (!specimen) {
          specimen = specimens[kind](meshes);
          specimen.group.visible = false;
          scene.add(specimen.group);
          details.set(kind, specimen);
        }
        const fork = legDetail.kind === "iliac" ? legDetail : null;
        if (fork && moving)
          pelvicProgress.current = wrap(
            pelvicProgress.current + (fork.vein ? -dt : dt) / fork.study.replay!.span,
          );
        if (!pump && !fork && moving)
          passage.current = wrap(passage.current + dt / passageSeconds(f.muscleFlow));
        const t = fork
          ? fork.vein
            ? 1 - pelvicProgress.current
            : pelvicProgress.current
          : pump
            ? calfMoment(strideAt.current, left)
            : localPassage(passage.current);
        specimen.update(f, 0, breath, "", 1, t, false, fork?.study);
        if (legBar.current) {
          legBar.current.value = String(Math.round(100 * t));
          legBar.current.dataset.at = String(t);
          const label = fork
            ? fork.study.replay!.label(t)
            : pump
              ? calfPhase(4, t, true).title
              : passageLabel(t);
          legBar.current.style.setProperty("--at", legBar.current.value + "%");
          if (legBar.current.getAttribute("aria-valuetext") !== label) {
            legBar.current.setAttribute("aria-valuetext", label);
            const out = legBar.current.nextElementSibling;
            if (out) out.textContent = label;
          }
        }
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(
          camera,
          board,
          f,
          0,
          null,
          [
            {
              key: "leg-tissue",
              kind,
              point,
              posed: true,
              scale: fork
                ? 2 * passageEye.radius * Math.tan((passageEye.fov * Math.PI) / 360)
                : pump
                  ? sinusWindow[0].scale
                  : 6.96,
              offset: pump || fork ? undefined : [0, 0.29, 0],
              fov: fork ? passageEye.fov : undefined,
            },
          ],
          () => specimen!,
          false,
          breath,
          undefined,
          stepping ? (p, key) => walker?.project(p, key) : null,
        );
      }
      if (glucoseSite) {
        const sample = (sugarOverview.current ??= sugarLenses());
        canvas.dataset.sugarPart = glucosePick.part;
        canvas.dataset.sugarSite = glucoseSite.id;
        if (replayEntry.current || moving) {
          const t = sugarAt.current >= 1 && !replayEntry.current ? 0.76 : sugarAt.current;
          sugarAt.current = Math.min(1, t + dt / (deliverySeconds * 1.38));
          if (sugarAt.current >= 1) replayEntry.current = false;
        }
        const ring = sampleAtSite(glucosePick.part) ?? glucoseSite;
        const reference = live.current.reference;
        const phase = sugarAt.current;
        canvas.dataset.sugarPhase = String(Math.round(phase * 100));
        for (const element of board.querySelectorAll<HTMLElement>("[data-sugar-stage]")) {
          const next = sugarPosition(element.dataset.sugarStage === "half" ? f : reference, phase, ring.id);
          if (element.textContent !== next) element.textContent = next;
        }
        const lens = sample.pose(
          responseSection("uptake"),
          reference,
          f,
          glucoseSite,
          glucosePick.part,
          phase,
        );
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(
          camera,
          board,
          f,
          0,
          null,
          lens.views,
          lens.get,
          false,
          breath,
          undefined,
          stepping ? (p, k) => walker?.project(p, k) : null,
        );
      } else if (bloodView) {
        const sample = (bloodOverview.current ??= bloodLenses());
        canvas.dataset.oxygenPart = protein;
        canvas.dataset.oxygenBlood = returned ? "return" : "out";
        loupes ??= mealWindows(renderer, canvas);
        sample.pose(f, live.current.reference, protein, returned, moving ? dt : 0);
        loupes.draw(
          camera,
          board,
          f,
          0,
          null,
          sample.views(returned),
          sample.get,
          false,
          breath,
          undefined,
          stepping ? (p, k) => walker?.project(p, k) : null,
        );
      } else if (trialView) {
        const sample = (branchOverview.current ??= coronaryWindows());
        const part = live.current.branchPart;
        canvas.dataset.supplyPart = part ?? "";
        loupes ??= mealWindows(renderer, canvas);
        sample.pose(f, trialView, part, Math.max(0, oldBeat), moving ? dt : 0, beatCycle.current ?? null);
        loupes.draw(
          camera,
          board,
          f,
          0,
          null,
          sample.views,
          sample.get,
          false,
          breath,
          undefined,
          stepping ? (p, k) => walker?.project(p, k) : null,
        );
      } else if (pair && shown > 0) {
        if (exercisingPair) {
          if (moving) passage.current = wrap(passage.current + dt / passageSeconds(f.muscleFlow));
          lastUse = passage.current;
          const t = localPassage(lastUse);
          fieldProgress(pairAir.current, oldResp, cycle.label);
          fieldProgress(pairUse.current, t, passageLabel(t));
        }
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw<LiveSection["kind"]>(
          camera,
          board,
          f,
          moving ? dt : 0,
          live.current.preview,
          shown === 1 ? pair.slice(0, 1) : pair,
          (kind) => {
            let q = details.get(kind);
            if (!q) {
              q = specimens[kind](meshes);
              q.group.visible = false;
              details.set(kind, q);
              scene.add(q.group);
            }
            if (kind === "nephron") q.group.userData.zone = "tracking";
            q.update(
              f,
              moving ? dt : 0,
              breath,
              kind === "sinusoids" && live.current.nutrient === "Protein" ? "portal-amino" : "",
              1,
              kind === "lymph-valve"
                ? lastJunction
                : kind === "villus" && pairedUptake
                  ? lastAcross
                  : kind === "cutaway"
                    ? lastWave
                    : kind === "reservoir"
                      ? travel + tubeOffset
                      : kind === "fibres"
                        ? passage.current
                        : kind === "sweat" || kind === "nephron"
                          ? kind === "nephron"
                            ? lastFiltrate
                            : filmAt.current
                          : undefined,
              false,
              kind === "reservoir"
                ? floorSample
                : kind === "villus"
                  ? (pairedUptake ?? undefined)
                  : undefined,
              cycle,
            );
            return q;
          },
          false,
          breath,
          undefined,
          stepping ? (p, key) => walker?.project(p, key) : null,
        );
      }
      if (samples) {
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw<(typeof samples)[number]["kind"]>(
          camera,
          board,
          f,
          moving ? dt : 0,
          null,
          samples,
          (kind) => {
            let q = details.get(kind);
            if (!q) {
              q = specimens[kind](meshes);
              q.group.visible = false;
              scene.add(q.group);
              details.set(kind, q);
            }
            return q;
          },
        );
      }
      if (branch) {
        arteries.current ??= branchPanels();
        arteries.current.draw(
          renderer,
          canvas,
          board,
          f,
          branch,
          selectedLayer,
          moving ? dt : 0,
          phase,
          cellClock?.value,
          lumenAt,
        );
      } else if (
        pumpPass &&
        beatCycle.current &&
        beatOnRoute !== undefined &&
        ridgesReady() &&
        board.querySelector('[data-loupe="food-pump"]')
      ) {
        const q = responseSection("chambers");
        const { valve, chamber } = pumpPass;
        const view = studyFor("heart", address("chambers", "", valve), "meal")!;
        q.update(f, 0, breath, "", 1 - viewForValve(valve) / 100, beatPhase.current, false, {
          ...view,
          pulse: beatCycle.current,
          bloodNutrient: live.current.nutrient === "Protein" ? "aminoAcids" : "glucose",
        });
        q.group.visible = false;
        loupes ??= mealWindows(renderer, canvas);
        loupes.draw(camera, board, f, 0, null, [mealHeartWindow(chamber)], () => q);
        canvas.dataset.foodValve = valve;
        const amount = board.querySelector("[data-food-volume]");
        if (amount) {
          const volume = localHeartReading(beatCycle.current, beatPhase.current, chamber).amount;
          if (amount.textContent !== volume) amount.textContent = volume;
        }
      } else if (zone === "insulin" || zone === "adh" || zone === "oxygen") {
        const obtain = (
          kind:
            | "islet"
            | "pancreas-cut"
            | "beta-release"
            | "uptake"
            | "insulin-capture"
            | "branch-tip"
            | "sinusoids"
            | "reserve"
            | "pituitary"
            | "collecting"
            | "air-sac"
            | "fibres"
            | "chambers"
            | "lung-loop"
            | "caval-return",
        ) => {
          const q = responseSection(kind);
          if (routeClock?.stage.metric === "portalInsulin" && (kind === "sinusoids" || kind === "islet")) {
            const u = signalProgress(routeClock.index, routeClock.clock.current);
            if (kind === "sinusoids") q.update(f, 0, breath, "", 1, u, false, inletStudy);
            else q.update(f, 0, breath, "", 1, u, false, inletCell);
          } else if (
            routeClock &&
            (kind === "uptake" ||
              kind === "branch-tip" ||
              kind === "insulin-capture" ||
              ((kind === "islet" || kind === "beta-release") && routeClock.stage.metric === "release"))
          ) {
            const u = signalProgress(routeClock.index, routeClock.clock.current);
            if (kind === "islet") q.update(f, 0, breath, releaseCell.target, 1, u, false, releaseCell);
            else q.update(f, 0, breath, "", 1, kind === "uptake" ? u * deliverySeconds : u);
            if (kind === "insulin-capture") {
              const label = board.querySelector("[data-capture-step]");
              const step = captureMoments.findLast((s) => s.start <= u)!.name;
              if (label && label.textContent !== step) label.textContent = step;
            }
            if (kind === "beta-release") {
              const label = board.querySelector("[data-packet-step]");
              const at = packetSteps.findLast((step) => step.start <= u)!.name;
              if (label && label.textContent !== at) label.textContent = at;
            }
            if (kind === "branch-tip") {
              const label = board.querySelector("[data-sugar-join]");
              const state =
                u < 0.18
                  ? "Sugar + UDP"
                  : u < 0.435
                    ? "Approaching"
                    : u < 0.6
                      ? "Link forming"
                      : u < 0.934
                        ? "UDP leaves"
                        : "Sugar added";
              if (label && label.textContent !== state) label.textContent = state;
            }
          }
          if (kind === "uptake" && uptakeWindowActive)
            q.update(f, 0, breath, "", 1, deliveryAt.current * deliverySeconds);
          if (routeClock?.chest && (kind === "chambers" || kind === "lung-loop" || kind === "caval-return")) {
            const target = signalPart(
              routeClock.chest,
              kind === "chambers" ? "heart" : kind === "lung-loop" ? "lungs" : "liver",
            );
            const view = studyFor(
              kind === "caval-return" ? "liver" : "heart",
              address(kind, "", target),
              "meal",
            )!;
            q.update(
              f,
              0,
              breath,
              kind === "chambers" ? "" : target,
              kind === "chambers" ? 1 - viewForValve(routeClock.chest) / 100 : 1,
              beatPhase.current,
              false,
              {
                insulinBlood: kind === "chambers",
                ...view,
                pulse: beatCycle.current ?? undefined,
              },
            );
            q.group.visible = false;
            if (kind === "chambers" && beatCycle.current) {
              const value = board.querySelector("[data-ventricle]");
              if (value) {
                const volume = " · " + localHeartReading(beatCycle.current, beatPhase.current, target).amount;
                if (value.textContent !== volume) value.textContent = volume;
              }
            }
          }
          return q;
        };
        if (showPair)
          sampleAt.current = drawPairedMeal(
            renderer,
            canvas,
            board,
            comparisonLens,
            live.current.reference,
            f,
            moving ? dt : 0,
            live.current.metric,
            obtain,
            deliveryAt.current,
            live.current.sensitivity?.match,
            live.current.sensitivity?.site,
          );
        else {
          loupes ??= mealWindows(renderer, canvas);
          loupes.draw(
            camera,
            board,
            f,
            moving ? dt : 0,
            live.current.preview,
            zone === "oxygen"
              ? oxygenWindows
              : zone === "adh"
                ? waterWindows
                : insulinWindows(
                    live.current.watch?.liver,
                    routeClock?.chest,
                    uptakeWindowActive ? "action" : routeClock?.stage.metric,
                    f,
                    routeClock?.source,
                  ),
            obtain,
            false,
            breath,
            routeInsulin ? live.current.metric : undefined,
          );
        }
      }
      if (branchLens.current && enlarged && selection && (lobar || selection.key === "bronchi") && !mode) {
        const strength = breath * Math.min(2, f.tidal / 500);
        const example = live.current.airwayTip?.unit;
        const flow = example ? regionAt(example, oldResp).flow : cycle.flow;
        const direction = Math.abs(flow) < 0.001 ? "Still" : flow > 0 ? "Air in" : "Air out";
        let small;
        if (example) {
          small = responseSection("bronchiole");
          exampleAirway.branch = example;
          small.update(f, 0, breath, "", 1, 0, false, exampleAirway, cycle);
        }
        if (branchLens.current.dataset.flow !== direction) {
          branchLens.current.dataset.flow = direction;
          branchLens.current.querySelector("small")!.textContent = direction;
        }

        lensBounds.copy(lobar?.bounds ?? selection.bounds);
        respiratoryPose(lensBounds.min, strength);
        respiratoryPose(lensBounds.max, strength);
        // Outside the chest frame the breathing point also rides
        // the trunk transform of the current step.
        lensBounds.applyMatrix4(enlarged.matrixWorld);
        loupes ??= mealWindows(renderer, canvas);
        const local = branchLens.current.dataset.local;
        if (local) {
          p.fromBufferAttribute(enlarged.geometry.getAttribute("position"), anchorIndex);
          respiratoryPose(p, strength);
          p.applyMatrix4(enlarged.matrixWorld);
        }
        loupes.part(
          camera,
          branchLens.current,
          lobar?.group ?? enlarged,
          lensBounds,
          // A named study follows the centre but holds magnification.
          // Resizing the lens every frame cancels part of the expansion.
          lobar?.segment
            ? lobar.bounds.getSize(lensSpan).length() * 0.96
            : lensBounds.getSize(lensSpan).length() * (lobar ? 0.695 : 0.79),
          true,
          local ? p : undefined,
          small,
        );
      }
      const partLens = fibreLens.current ?? muscleLens.current;
      if (partLens && enlarged && selection?.key === "muscle" && !mode && zone !== "close") {
        let fibres;
        if (fibreLens.current) {
          if (moving) passage.current = wrap(passage.current + dt / passageSeconds(f.muscleFlow));
          lastUse = passage.current;
          const at = localPassage(lastUse);
          fieldProgress(fibreBar.current, at, passageLabel(at));
          const label = fibreBar.current?.previousElementSibling;
          if (label) {
            const activity = "O₂ · " + passageLabel(at);
            if (label.textContent !== activity) label.textContent = activity;
          }
          fibres = details.get("fibres");
          if (!fibres) {
            fibres = specimens.fibres(meshes);
            fibres.group.visible = false;
            details.set("fibres", fibres);
            scene.add(fibres.group);
          }
          fibres.update(f, 0, breath, "", 1, passage.current, false);
        }
        if (stepping && walker) walker.fitMuscle(selection, strideAt.current, lensBounds);
        else lensBounds.copy(selection.bounds);
        loupes ??= mealWindows(renderer, canvas);
        loupes.part(
          camera,
          partLens,
          enlarged,
          lensBounds,
          selection.bounds.getSize(lensSpan).length(),
          false,
          undefined,
          fibres,
        );
      }
      const where = live.current.preview;
      const reference = where ? meshes.get(where) : undefined;
      // If a menu selection is outside the current picture, point towards
      // the atlas location. Only the user's button moves the camera.
      if (beyond.current && reference) {
        const cue = beyond.current;
        if (!reference.geometry.boundingBox) reference.geometry.computeBoundingBox();
        // The atlas centre can still be on screen when the upper
        // half of the heart is cropped by the abdominal view.
        organProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        organBounds.copy(reference.geometry.boundingBox!).applyMatrix4(organProjection);
        organBounds.getCenter(p);
        const { min, max } = organBounds;
        const xMargin = Math.min(0.12, 0.12 * (max.x - min.x)),
          yMargin = Math.min(0.12, 0.12 * (max.y - min.y));
        cue.hidden =
          min.x >= -1 - xMargin &&
          max.x <= 1 + xMargin &&
          min.y >= -1 - yMargin &&
          max.y <= 1 + yMargin &&
          p.z <= 1;
        if (!cue.hidden) {
          const cropped = Math.abs(p.y) < 1.12;
          const top = p.y > 0 && cropped ? Math.min(0.4, 0.5 * (1 - min.y) + 0.09) : 0.17;
          cue.style.top = canvas.offsetTop + Math.max(40, canvas.clientHeight * top) + "px";
          cue.style.setProperty("--toward", Math.atan2(p.x * camera.aspect, p.y) + "rad");
        }
      }
      if (marker.current && (selection || reference) && zone !== "close") {
        if (reference && where && !selection) {
          p.copy(reference.geometry.boundingSphere!.center);
          if (where === "adrenals") p.set(51, 1165, -26);
          if (where === "parathyroids") p.set(16, 1486, 2);
          if (where === "kidneys") p.set(-62, 1104, -24);
          if (where === "lungs") p.x = -70;
          if (where === "skin" && skin?.point) p.copy(skin.point);
        } else p.copy(anchor);
        if (selection?.key === "bronchi") respiratoryPose(p, breath * Math.min(2, f.tidal / 500));
        if (stepping) walker?.project(p, selection?.key ?? where!, enlarged, anchorIndex);
        p.project(camera);
        marker.current.hidden = Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) > 1;
        marker.current.style.left = canvas.offsetLeft + ((p.x + 1) * canvas.clientWidth) / 2 + "px";
        marker.current.style.top = canvas.offsetTop + ((1 - p.y) * canvas.clientHeight) / 2 + "px";
      }
      if (dirty && trace) projectFlow(board, canvas, camera);
      const lungPins = lungHost.current,
        lungShell = meshes.get("lungs"),
        windpipe = meshes.get("airway"),
        treeMesh = meshes.get("bronchi");
      if (lungPins && lungShell && windpipe && treeMesh) {
        if (lungNames?.host !== lungPins || lungNames.shell !== lungShell)
          lungNames = lungGuide(lungPins, lungShell, windpipe, treeMesh);
        lungNames.align(camera, canvas, zone === "chest");
      } else lungNames = undefined;
      if (dirty || stepping) {
        const host = guideHost.current,
          muscle = meshes.get("muscle");
        if (host && muscle) {
          if (muscleNames?.host !== host || muscleNames.mesh !== muscle)
            muscleNames = muscleGuide(host, muscle);
          muscleNames.align(camera, canvas);
        } else muscleNames = undefined;
        arr.forEach((button, i) => {
          const [k, side, baseY] = pins[i],
            using = foodPlace === "used",
            dir = using && k === "brain" ? -1 : side,
            y = delivery
              ? detail
                ? deliveryPins[k]?.y
                : deliveryPins[k]?.wideY
              : using
                ? live.current.metric === "proteinUsed"
                  ? k === "liver"
                    ? 30
                    : undefined
                  : fuelPins[k]
                : zone === "duct-route"
                  ? (
                      { vessels: 18, liver: 51, pancreas: 65, stomach: 48, gut: 68 } as Partial<
                        Record<Region, number>
                      >
                    )[k]
                  : detail || id === "heat"
                    ? placement[id]?.[k]
                    : id === "meal"
                      ? (live.current.nutrient === "Fat" ? lymphPins : mealPins)[k]
                      : id === "run"
                        ? tracedRoom && k === "heart"
                          ? canvas.clientHeight < 310
                            ? undefined
                            : 13
                          : runPins[k]
                        : i < 9 || k === "face"
                          ? baseY
                          : undefined,
            mesh = meshes!.get(k);
          button.hidden =
            !!(live.current.openInPlace && swallow) ||
            !!host ||
            live.current.preview === "lungs" ||
            (live.current.preview === "muscle" && !!pair) ||
            !!samples ||
            (k === "heart" &&
              !!overviewPump &&
              !!board.querySelector('[data-loupe="exercise-heart"]:is([data-rect],[data-shortcut])')) ||
            (!!pair && (canvas.clientWidth < 730 || pair.some(({ region }) => k === region))) ||
            ((!!slice || (!!inset && canvas.clientWidth < 940)) && dir > 0) ||
            (selection?.key === "muscle" && (live.current.preview === "muscle" || k === "muscle")) ||
            !!branch ||
            zone === "oxygen" ||
            zone === "insulin" ||
            zone === "adh" ||
            isLandmark(live.current.preview) ||
            zone === "chest" ||
            !!live.current.survey ||
            y === undefined ||
            !!focus ||
            !mesh ||
            camera.position.z < distance * 0.82 ||
            orbit.getDistance() > distance * 1.1;
          if (button.hidden || !mesh || y === undefined) return;
          p.copy(mesh.geometry.boundingSphere!.center);
          if (k === "skin") {
            if (skin?.point) p.copy(skin.point);
            else p.set(112, 719, 51);
          }
          if (k === "vessels") {
            if (live.current.nutrient === "Fat")
              detail && zone !== "duct-route" ? p.set(-7, 1105, 19) : p.set(24, 1421, 16);
            else p.set(-10, 1144, 24);
          }
          if (k === "face") p.set(-43, 1546, 45);
          if (k === "brain" && meshes!.get("skin")?.material.uniforms.showPortrait.value) p.set(34, 1652, 24);
          if (k === "pancreas") p.set(-25, 1111, 22);
          if (k === "stomach" && detail) p.set(96, 1186, 43);
          if (k === "lungs") p.x = -70;
          if (k === "liver") p.x = -71;
          if (k === "kidneys") p.x = -62;
          if (k === "muscle") {
            if (delivery) p.set(86.72, 822.33, 34.87);
            else if (using && detail) p.set(101.1, 981.3, 67.9);
            else p.set(75, 665, 34);
          }
          if (delivery && k === "liver") p.set(-21.36, 1229.5, 22.76);
          if (delivery && k === "heart") p.set(-8.64, 1310.64, 38.82);
          if (stepping) walker?.project(p, k);
          p.project(camera);
          const w = canvas.clientWidth,
            h = canvas.clientHeight,
            x = ((1 + p.x) * w) / 2,
            top = ((1 - p.y) * h) / 2;
          pinEnds[i].set(x, top);
          const outsideFuel = using && (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z > 1);
          if (outsideFuel)
            button.dataset.beyond = p.y > 1 ? "up" : p.y < -1 ? "down" : p.x < 0 ? "left" : "right";
          else if (button.dataset.beyond) delete button.dataset.beyond;
          // Long labels such as Face & throat can otherwise run past the
          // edge of a tall phone. The line still ends on the same tissue.
          const margin = Math.max(0, w / 2 - button.offsetWidth - 3);
          const left = w / 2 + dir * Math.min(margin, w * 0.31, h * 0.265),
            // Leave the space below the heart reading for the leg sample.
            ty =
              delivery && h < 495 && k === "heart"
                ? Math.max(22, h * (h < 244 ? 0.118 : 0.15))
                : delivery && h < 495 && k === "muscle"
                  ? h * (h < 244 ? 0.68 : 0.76)
                  : k === "heart" && legDetail && h < 312
                    ? Math.max(29, h * 0.135)
                    : (y * h) / 100;
          // Keep labels inside the new viewport during the frame between
          // a phone rotation and the next projection of the anatomy.
          button.style.left = (100 * left) / Math.max(1, w) + "%";
          button.style.top = ty + canvas.offsetTop + "px";
          const line = button.firstElementChild as HTMLElement;
          line.style.width = Math.hypot(x - left, top - ty) + "px";
          line.style.transform = "rotate(" + Math.atan2(top - ty, x - left) + "rad)";
        });
      }
      dirty = false;
      previous = f;
    });
    return () => {
      props.bookmark.current = null;
      ctl.abort();
      renderer.setAnimationLoop(null);
      warmSection.current = null;
      releasePrograms?.();
      observer.disconnect();
      orbit.dispose();
      walker?.dispose();
      pull?.dispose();
      lobar?.dispose();
      sliceWindow?.dispose();
      enlarged?.geometry.dispose();
      enlarged?.material.dispose();
      pump?.dispose();
      joins?.dispose();
      pancreaticOutlet?.dispose();
      arrival?.dispose();
      tubeWall?.dispose();
      skullBase?.dispose();
      brainRoute?.dispose();
      coronal?.dispose();
      csf?.dispose();
      renalFace?.dispose();
      upperAir?.dispose();
      lungFace?.dispose();
      firstBend?.dispose();
      swallowTube?.dispose();

      tracks?.dispose();
      carrierLens?.dispose();
      inlet?.dispose();
      outlet?.dispose();
      effects?.dispose();
      mealField?.dispose();
      pumpLens?.dispose();
      branchOverview.current?.dispose();
      branchOverview.current = null;
      bloodOverview.current?.dispose();
      bloodOverview.current = null;
      sugarOverview.current = null;
      loupes?.dispose();
      oneCoil?.dispose();
      arteries.current?.dispose();
      arteries.current = null;
      details.forEach((d) => d.dispose());
      meshes.releaseField();
      meshes?.structures.forEach((g) => g.dispose());
      meshes?.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      releasePigment(renderer);
      renderer.dispose();
    };
  }, []);
  return (
    <div
      className={
        "bodyScene" +
        (depth?.kind === "pancreas-cut" ? " pancreaticCut" : "") +
        (depth?.kind === "oxygen-loop" ? " circuitRoom" : "") +
        (showSurface ? " outerInspection" : "") +
        (lungPanel ? " dissection lungWall fittedRows" : "") +
        (bowelPanel || renalPanel || brainPanel ? " dissection cycleWall" : "") +
        (depth?.kind === "reservoir" ? " bladderRoom" : "") +
        (depth?.kind === "capacity"
          ? " capacityRoom fittedRows"
          : depth?.kind === "hemoglobin"
            ? " fittedRows"
            : "") +
        (organ === "skin" && !depth && lens !== "Inside" ? " skinField" : "") +
        (maximized && (state === "ready" || openingHome || openingRoute || openingAirway)
          ? " maximized"
          : "") +
        (immersed ? " immersed" + (quietRoom ? " sceneOnly" : "") : "") +
        (depth?.patrol || depth?.kind === "collector" ? " nodeControls" : "") +
        (depth?.pace ? " walking" : "") +
        (depth?.veins ? " legVeins" : "") +
        (depth?.kind === "calf-section" ? " inSinus" : "") +
        (depth?.duplex ? " duplexStudy" : "") +
        (tissueRoom ? " tissueRoom" : "") +
        (cardiac && !onSection ? " cardiacWindow" : "") +
        (inMyocyte ? " myocyteView" : inBand ? " bandView" : "") +
        (insideArch || (outlet && !valveView) ? " insideArtery" : "") +
        (depth?.kind === "fibres" ? " fibreRoom" : "") +
        (band
          ? " bands"
          : depth?.kind === "fibres" || props.knee || depth?.elbow || depth?.kind === "synthase"
            ? " bandLinks"
            : "") +
        (organ || depth ? " study" : "") +
        (wallKind === "chambers" || (depth?.kind === "chambers" && !heartVisit) ? " heartStudy" : "") +
        (wallKind ? " dissection" + (wallKind === "chambers" ? " heartWall fittedRows" : "") : "") +
        (emptying ? " emptying" : stomachSurface ? " cavity" : "") +
        (gastricPanel || (passagePanel && !immersed)
          ? " gastricPanel fittedRows" + (inStomach ? " gastricInside" : "")
          : !depth && (organ === "liver" || organ === "pancreas" || organ === "brain")
            ? " organPanel fittedRows"
            : onBed ||
                showSurface ||
                swallowing ||
                (props.clip && depth) ||
                depth?.kind === "villus" ||
                (depth?.kind === "tunnel" && (depth.targetGroup === "villi" || depth.target === "uptake")) ||
                depth?.kind === "pelvis" ||
                !!props.lensControl ||
                depth?.kind === "reservoir" ||
                depth?.kind === "gland" ||
                depth?.kind === "liver-cut" ||
                depth?.kind === "pancreas-cut" ||
                depth?.kind === "islet" ||
                depth?.kind === "sinusoids" ||
                depth?.kind === "lobule"
              ? " fittedRows"
              : "") +
        (props.sound
          ? " spinalView soundView fittedRows cavity" + (props.sound.micro ? " hairView" : "")
          : props.lensControl
            ? " spinalView lightStudy optical"
            : props.light
              ? " spinalView lightStudy"
              : depth?.kind === "spinal"
                ? " spinalView"
                : depth?.kind === "colon-wall"
                  ? " colView absorbingWall"
                  : depth?.kind === "flora"
                    ? " floraView"
                    : depth?.kind === "colon" || depth?.kind === "colon-path"
                      ? depth.kind === "colon-path"
                        ? " colView colonAtlas" + (inColon ? " ridingColon" : "")
                        : " colView openSample"
                      : depth?.kind === "antrum"
                        ? " inPassage inStomach"
                        : depth?.kind === "tunnel"
                          ? " inPassage"
                          : depth?.kind === "villus"
                            ? " villous"
                            : depth?.kind === "muscle-amino"
                              ? " cellular"
                              : depth?.kind === "adipose"
                                ? " cellular fatCells"
                                : sugarRide
                                  ? " cellular sugarRide"
                                  : cellular
                                    ? " cellular"
                                    : "") +
        (depth
          ? " depthStudy" +
            (onBed ||
            airway ||
            delivery ||
            pulling ||
            depth.kind === "rhythm" ||
            depth.kind === "pepsin" ||
            depth.kind === "juice-path" ||
            depth.kind === "bile-route" ||
            depth.kind === "trypsin-start" ||
            depth.kind === "lipase-cut" ||
            depth.turn ||
            inlets ||
            outlet ||
            depth.opening ||
            depth.kind === "cone-signal" ||
            depth.gastricPit ||
            (depth.kind === "antrum" && !atPits && !withBite) ||
            (depth.kind === "tunnel" && !atContact) ||
            protein ||
            depth.kind === "mixing"
              ? " cavity"
              : "") +
            (crossing ? " crossing" : "") +
            (swallowing
              ? " swallow"
              : protein || depth.kind === "biliary" || depth.kind === "mixing"
                ? " bileView"
                : "")
          : inside || layer
            ? " opened"
            : "") +
        (depth?.kind === "pore" || depth?.kind === "v2" ? " waterPore" : "") +
        (organ === "lungs" && inside && !depth ? " airways" : "") +
        (layer ? " layer" : "") +
        (isolated === "bronchi" ? " branches" : "") +
        (showBar && state !== "error" ? " accounting" : "") +
        (props.watch && !organ ? " mealStage" : "") +
        (oxygenResponse && !organ && !monitoring ? " exerciseWide" : "") +
        (depth?.kind === "foam-cell" ? " foamSection" : "") +
        (coilStudy ? " coilCells cellular" : "") +
        (depth?.patch ? " saltPatch cellular" : "") +
        (depth?.kind === "sweat" ? " sweatTools" : "") +
        (heatRoute ? " heatSteps cellular cavity" : "") +
        (nasal || airway || atSac || airDuct ? " airwayPatch cellular" : "") +
        (nasal ? " nasalView" : atSac || airDuct ? " airSpace" : "") +
        (depth?.airwayView === "profile" ? " nasalProfile" : "") +
        (airway || airDuct ? " ductBranch" : "") +
        (fillingPair ? " fillingPair" : "") +
        (carrying ? " carrying" : "") +
        (breathing ? " breathView" : pumping ? " breathView pumpView" : "") +
        (monitoring ? " compareInsulin" : "") +
        (branch ? " pairedInsulin coronaryPair" : paired ? " pairedInsulin" : "")
      }
      ref={root}
      data-state={state}
    >
      {depth?.kind === "tunnel" && depth.washAt !== undefined && !onTip && !atContact && (
        <div ref={contactPin} className="locator glandPin" aria-hidden="true" data-contact-pin="" hidden />
      )}
      {selectedInSection && (
        <div ref={contactPin} className="locator glandPin" aria-hidden="true" data-villus-pin="" hidden />
      )}
      {selectedInPassage && state === "ready" && (
        <section className="villusPick" aria-label="Selected villus">
          <strong>{edgeSite && depth.target === edgeSite ? "Villus at the liquid edge" : depth.title}</strong>
          <button
            className="clearVillus"
            type="button"
            aria-label="Clear villus selection"
            onClick={() => study(targetAddress(depth, "villi"))}
          >
            ×
          </button>
          <p>
            {depth.washAt !== undefined && tipNutrients.length
              ? edgeSite && depth.target === edgeSite
                ? "The ring marks where liquid touches a cell on this villus."
                : "The liquid moved away. The replay uses a thin film on this villus."
              : depth.note}
            {tipNutrients.length > 0 && (
              <span className="uptakeHere">
                <b>
                  {uptakeKinds[tipNutrients[0]].name} → {tipNutrients[0] === "fat" ? "lymph" : "blood"}
                </b>
                <span>Whole intestine · {gutUptake(props.frame, tipNutrients[0])}</span>
              </span>
            )}
          </p>
          <div>
            <button type="button" className="enterPicked" onClick={() => lookInTip(true)}>
              Inside this villus <ChevronRight size={15} aria-hidden />
            </button>
            {tipNutrients.length > 0 && (
              <button type="button" onClick={() => followNutrient(tipNutrients[0])}>
                Follow uptake
              </button>
            )}
          </div>
        </section>
      )}
      {maximized && (state === "ready" || openingRoute) && (
        <div className="spot">
          {props.stage < 0 && (
            <select
              aria-label="Change anatomy"
              value={actualPlace ? "location" : (props.preview ?? props.focus ?? "")}
              onChange={(e) => {
                if (e.target.value.startsWith("ureter-")) {
                  live.current.moving = false;
                  props.freeze();
                  live.current.inspect("kidneys", "surface~" + e.target.value);
                  return;
                }
                if (e.target.value === "swallow") {
                  live.current.inspect("stomach", "surface~esophagus");
                  return;
                }
                if (e.target.value === "sweat-bead") {
                  live.current.moving = false;
                  props.freeze();
                  skinAt.current = 0.66;
                  props.skinPreview(handDrop.current);
                  return;
                }
                const next = (e.target.value as Region) || null;
                if (!next || (isLayer(next) && !(next === "muscle" && props.id === "run")))
                  props.select(next);
                else props.locate(next);
              }}
            >
              <option value="">
                {offerPair && !props.preview ? "Pick a part" : atStores ? "Body" : "Whole body"}
              </option>
              {props.id === "heat" &&
                !organ &&
                !depth &&
                !props.watch?.active &&
                beadPresent(0, props.frame.sweat, handSite) && <option value="sweat-bead">Sweat bead</option>}
              {!organ &&
                !depth &&
                !props.watch?.active &&
                !props.routeActive &&
                (props.id === "meal" || props.id === "drink") && <option value="swallow">Swallowing</option>}
              {props.id === "drink" && !organ && !depth && !props.watch?.active && !props.routeActive && (
                <>
                  <option value="ureter-right">Right ureter</option>
                  <option value="ureter-left">Left ureter</option>
                </>
              )}
              {actualPlace && (
                <option value="location" disabled>
                  {actualPlace}
                </option>
              )}
              {regions.map((r) => (
                <option key={r} value={r}>
                  {organs[r][0]}
                </option>
              ))}
            </select>
          )}
          {props.selectionInfo ? (
            <details
              key={
                (props.preview ?? props.focus ?? "") + "~" + props.view + (props.selectedSection?.key ?? "")
              }
              className="spotInfo"
              open={
                showContext ||
                (immersed
                  ? !cellAtWork &&
                    !!depth?.target &&
                    !depth.insulinInflow &&
                    window.matchMedia(
                      bendTip ||
                        (depth.kind === "tunnel" &&
                          (atContact || (onTip && !depth.tipCell && !depth.tipFlow)))
                        ? "(min-width: 900px) and (min-height:560px)"
                        : submerged ||
                            inColon ||
                            downTube ||
                            airDuct ||
                            (withinBend(zone) && (depth?.target === "flake" || besideLeaf))
                          ? "(min-width:741px)"
                          : "(min-width:741px), (min-height:740px)",
                    ).matches
                  : !!tissueRoom && window.matchMedia("(min-width:1120px) and (min-height:740px)").matches)
              }
            >
              <summary
                aria-label={"About " + props.selectionInfo.title}
                className={
                  exchange ? "oxygenTitle" : actionCue ? "muscleTitle" : regionCue ? "branchTitle" : undefined
                }
              >
                {exchange ? (
                  <>
                    <b>
                      {depth?.target
                        ? props.selectionInfo.title
                        : muscleExchange
                          ? "Muscle fibre"
                          : "Air sac"}
                    </b>
                    <HemoglobinTag choice={exchange} />
                  </>
                ) : regionCue ? (
                  <b>{regionCue.name}</b>
                ) : actionCue ? (
                  <>
                    <b className="longMuscle">{props.selectionInfo.title}</b>
                    <b className="shortMuscle">{actionCue.name}</b>
                  </>
                ) : wallVillus ? (
                  <b data-liquid-line="">Villus</b>
                ) : props.preview &&
                  (props.selectedSection || props.selectionInfo.title === organs[props.preview][0]) ? (
                  props.selectionViews ? (
                    <>
                      <em className="aboutViews">Views</em>
                      <em className="aboutWord">About</em>
                    </>
                  ) : (
                    "About"
                  )
                ) : (
                  props.selectionInfo.title
                )}
                <span aria-hidden="true">ⓘ</span>
                {!exchange && actionCue && <small className="whatMuscleDoes">{actionCue.action}</small>}
                {regionCue && <small>{regionCue.region}</small>}
              </summary>
              <section>
                <strong>{props.selectionInfo.title}</strong>
                {exchange && <TissueOxygen choice={exchange} frame={props.frame} muscle={muscleExchange} />}
                <p>
                  {wallVillus && !depth.tipFlow
                    ? "Drag toward Vessels to see blood and lymph under the lining. A bright rim shows where the passing liquid touches this villus. Open it to inspect individual cells."
                    : props.selectionInfo.protein !== undefined
                      ? props.frame.emptying > 0
                        ? "Small flakes pass. Larger pieces turn back."
                        : "The stomach mixes the meal first."
                      : props.selectionInfo.note}
                </p>
                {props.selectionInfo.protein !== undefined ? (
                  <small>Protein in stomach · {display(props.frame, "stomachProtein")} g</small>
                ) : (
                  props.selectionInfo.scope && <small>{props.selectionInfo.scope}</small>
                )}
                {props.selectionInfo.protein !== undefined ? (
                  <ChainShare long={props.selectionInfo.protein} />
                ) : depth?.colon ? (
                  <div>{sampleReading(depth, depth.colon)}</div>
                ) : (depth?.replay && props.clip) || depth?.canal !== undefined ? (
                  <div>{depth.reading(props.frame, props.metric)}</div>
                ) : (
                  <div>
                    {depth?.kind === "bend" && props.metric === "absorption"
                      ? "Carb uptake"
                      : readings[props.metric][0]}{" "}
                    <LiveReading
                      frame={props.frame}
                      metric={props.metric}
                      reference={props.reference}
                      choice={
                        props.selectedSection
                          ? lowFilter && !drinking
                            ? capacityChoice
                            : pairChoice
                          : undefined
                      }
                    />
                    {props.selectedSection && pairChoice && props.changeCondition && (
                      <CompareSections
                        within
                        choice={pairChoice}
                        pending={props.digestion.pending}
                        change={props.changeCondition}
                      />
                    )}
                  </div>
                )}
                {!slimContext && nextTissue}
                {props.selectionViews}
                {props.preview && props.siteAction && (
                  <button className="toBody" onClick={props.enter}>
                    Enter {organs[props.preview][0].toLowerCase()} <ChevronRight size={14} />
                  </button>
                )}
              </section>
            </details>
          ) : paired ? (
            <span className="compareHeading">
              <b>
                {pairedDelivery &&
                props.frame.insulin > props.reference.insulin &&
                recruitment(props.frame, 1).recruited < recruitment(props.reference, 1).recruited
                  ? "More insulin, fewer carriers"
                  : "Same meal, same minute"}
              </b>
              {pairedDelivery ? "Illustrative carrier counts" : "Illustrated samples"}
            </span>
          ) : finding ? (
            <FindingLink
              finding={finding}
              frame={props.frame}
              reference={props.reference}
              pending={props.digestion.pending}
              artery={openArtery}
            />
          ) : monitoring && props.watch?.blood ? (
            <HemoglobinChoice choice={props.watch.blood} />
          ) : pairChoice && props.changeCondition ? (
            <CompareSections
              choice={pairChoice}
              pending={props.digestion.pending}
              change={props.changeCondition}
            />
          ) : (
            <span>
              {readings[props.metric][0]}{" "}
              <b>
                {display(props.frame, props.metric)} {readings[props.metric][1]}
              </b>
            </span>
          )}
          {props.returnSignal && !props.preview && !props.returnToBody && (
            <button
              className="toBody signalHome"
              aria-label={
                oxygenResponse
                  ? "Back to oxygen transfer"
                  : waterResponse
                    ? "Back to ADH response"
                    : "Back to insulin route"
              }
              onClick={props.returnSignal}
            >
              <ArrowLeft size={14} /> {oxygenResponse ? "Oxygen" : waterResponse ? "ADH" : "Insulin"}
            </button>
          )}
          {props.returnToBody && !(depth?.kind === "oxygen-loop" && depth.parent === "exercise") && (
            <button className="toBody" aria-label="Back to body" onClick={props.returnToBody}>
              <ArrowLeft size={14} /> Body
            </button>
          )}
          {props.preview && (
            <button
              className="enterOrgan"
              onClick={sampledMuscle ? approachMuscle : (props.siteAction?.open ?? props.enter)}
              aria-label={
                sampledMuscle
                  ? "Close-up of " + selection.name
                  : (props.siteAction?.label ??
                    (props.routeActive ? routePin.action : "Enter " + organs[props.preview][0].toLowerCase()))
              }
            >
              {sampledMuscle
                ? "Closer"
                : (props.siteAction?.label ??
                  (props.routeActive ? (
                    routePin.action
                  ) : (
                    <>
                      Enter<span> {organs[props.preview][0].toLowerCase()}</span>
                    </>
                  )))}
              <ChevronRight size={14} />
            </button>
          )}
        </div>
      )}
      {state === "ready" &&
        (inspectingMuscle || (muscleParts && !filter.trim())) &&
        !selection &&
        !together &&
        options.length > 0 && (
          <MuscleGuide host={guideHost} parts={options} choose={muscleParts ? study : props.musclePreview} />
        )}
      {state === "ready" && inspectingMuscle && (
        <div className="mealSwitch muscleChoice" role="group" aria-label="Inspect a muscle in place">
          <select
            aria-label="Choose a muscle"
            value={selection?.id ?? ""}
            onChange={(e) => props.musclePreview(e.target.value)}
          >
            <option value="">All muscles</option>
            {options.map((part) => (
              <option key={part.id} value={part.id}>
                {part.name}
              </option>
            ))}
          </select>
          {selection ? (
            <button onClick={() => props.musclePreview("")}>Show all</button>
          ) : (
            !together && (
              <button aria-label="Turn body around" onClick={() => turn.current()}>
                Turn around
              </button>
            )
          )}
          <button onClick={() => props.inspect("muscle")}>Full body</button>
        </div>
      )}
      {state === "ready" && props.routeActive && (
        <div className="mealPeek tributaries" role="group" aria-label="Drainage from small intestine">
          {props.uptakeJump && (
            <button className="toUptake" onClick={props.uptakeJump.open}>
              {props.uptakeJump.returning ? "Back to uptake" : "See uptake"}
            </button>
          )}
          <button
            aria-pressed={!props.territory}
            onClick={() => {
              if (props.territory) props.inspectRoute();
            }}
          >
            All branches
          </button>
          {regionsOfBowel.map((key) => (
            <button key={key} aria-pressed={props.territory === key} onClick={() => props.inspectRoute(key)}>
              {sectionName[key]}
            </button>
          ))}
        </div>
      )}
      {state === "ready" && selectedPlace === "portal" && (
        <div className="mealPeek tributaries" role="group" aria-label="Follow nutrients in blood">
          {trip.active ? (
            <FoodStop
              trip={trip}
              lobule={
                fromLobule
                  ? () => {
                      trip.close();
                      showAll(null);
                      study(fromLobule);
                    }
                  : undefined
              }
              muscle={() => {
                trip.pause();
                study(portion === "Protein" ? "muscle-amino~blood-trip" : "reserve~blood-trip");
              }}
              inspect={props.inspect}
              portal={() => {
                trip.close();
                showAll(null);
                props.inspectRoute();
              }}
            />
          ) : (
            <>
              <button type="button" aria-pressed={!bloodMap} onClick={() => showAll(null)}>
                Into liver
              </button>
              <button type="button" aria-pressed={bloodMap} onClick={() => showAll("meal-route")}>
                Beyond the liver
              </button>
            </>
          )}
        </div>
      )}
      {state === "ready" && bodyTube && (
        <div
          className="mealPeek digestivePeek"
          role="group"
          aria-label={"Urine in the " + bodyTube + " ureter"}
        >
          <button type="button" onClick={() => seekUrine(0)}>
            Kidney
          </button>
          <input
            ref={bodyWave}
            type="range"
            min={0}
            max={100}
            defaultValue={Math.round(100 * rideFromInletPhase(bladderPhase.current, bodyTube))}
            aria-label="Move urine in the body"
            onInput={(e) => seekUrine(+e.currentTarget.value / 100)}
          />
          <button type="button" onClick={() => seekUrine(1)}>
            Bladder
          </button>
        </div>
      )}
      {!bodyTube &&
        (state === "ready" || survey === "passage") &&
        (tractOpen || openInPlace || bowelOpen || bowelPanel || sectionKind) &&
        selectedPlace !== "portal" &&
        !samplesHere &&
        !fuel &&
        (!(bowelPanel || bowelOpen) || !selection?.id.includes("~large")) && (
          <div
            // Measure the transport controls before restoring a shared view.
            style={state === "ready" ? undefined : { visibility: "hidden" }}
            role="group"
            aria-label={
              sectionKind === "reservoir"
                ? "Illustrated bladder wall"
                : sectionKind === "kidney"
                  ? "Separate kidney reference"
                  : "Digestive wall"
            }
            className={
              bowelPanel
                ? "opening surfaceWall"
                : "mealPeek digestivePeek" + (bowelOpen && showSurface ? " deeperPeek" : "")
            }
          >
            {tractOpen && props.watchingHome && !selectedPlace && !rateSplit && !monitoring && (
              <button
                className="firstReplay"
                type="button"
                onClick={() => {
                  setMealCut(100);
                  setFrame("passage");
                  props.firstMouthful();
                }}
              >
                <Play size={13} aria-hidden />
                {props.id === "drink" ? "First sip" : "First bite"}
              </button>
            )}
            {openInPlace && props.swallow && !props.swallow.sequence && (
              <BodySwallow s={props.swallow} water={props.id === "drink"} />
            )}
            <button
              type="button"
              aria-label="Show outer wall"
              aria-pressed={wallAmount === 0}
              onClick={() => openDigestiveWall(0)}
            >
              {sectionKind ? "Surface" : tractOpen ? "Walls" : "Wall"}
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={wallAmount}
              aria-label={
                sectionKind
                  ? sectionKind === "reservoir"
                    ? "Open illustrated bladder"
                    : sectionKind === "kidney"
                      ? "Open kidney reference"
                      : "Open " + props.preview + " in place"
                  : tractOpen
                    ? "Open stomach and intestine together"
                    : bowelOpen || bowelPanel
                      ? "Open intestine in place"
                      : "Open stomach in place"
              }
              aria-valuetext={
                wallAmount === 0 ? "Closed" : wallAmount === 100 ? "Fully open" : wallAmount + "% open"
              }
              onChange={(e) => openDigestiveWall(+e.target.value)}
            />
            <button
              type="button"
              aria-label={
                sectionKind === "kidney"
                  ? "Show kidney reference"
                  : sectionKind
                    ? "Open " + props.preview + " section"
                    : "Show contents"
              }
              aria-pressed={wallAmount === 100}
              onClick={() => openDigestiveWall(100)}
            >
              {sectionKind === "kidney"
                ? "Reference"
                : sectionKind === "reservoir"
                  ? "Inside"
                  : sectionKind
                    ? "Section"
                    : "Contents"}
            </button>
          </div>
        )}
      {state === "ready" && depth && (
        <>
          {alongBranch && <BronchialMap id={alongBranch} progress={opening / 100} lung={lungSurface} />}
          <div
            className={
              "depthTop" +
              (depth.kind === "chew" && !depth.papilla ? " chewingTools" : "") +
              (nasal ||
              depth.kind === "chew" ||
              depth.kind === "taste-path" ||
              depth.kind === "smell-contact" ||
              depth.kind === "smell-relay" ||
              depth.kind === "smell-bulb" ||
              depth.kind === "smell-cells" ||
              depth.kind === "taste-bud" ||
              depth.kind === "flavor"
                ? " jawTools"
                : "") +
              (depth.turn
                ? " turnTools"
                : depth.kind === "thyroid" ||
                    depth.kind === "acid-gate" ||
                    depth.kind === "barrier" ||
                    depth.duplex ||
                    depth.kind === "parietal" ||
                    depth.kind === "collector" ||
                    depth.patrol ||
                    depth.selection ||
                    depth.evening ||
                    depth.kind === "parathyroid"
                  ? " axisTools"
                  : "")
            }
          >
            {!depth.bladderView &&
              !(
                maximized &&
                props.returnToBody &&
                props.visits.here.entered === "body" &&
                depth.parent === "body" &&
                (depth.kind === "swallow" || depth.kind === "chew")
              ) &&
              (props.stage < 0 || (depth.kind !== "fibres" && depth.kind !== "air-sac")) &&
              (heldCircuit(depth.parent) ? (
                <button
                  className="depthBack"
                  aria-label={
                    depth.kind === "vessel-wall"
                      ? "Back to vessel"
                      : depth.kind === "gas-cell"
                        ? "Back to CO₂ trip"
                        : "Back to oxygen trip"
                  }
                  onClick={() => study(depth.parent)}
                >
                  {depth.kind === "vessel-wall" ? "‹ Back to vessel" : "‹ Trip"}
                </button>
              ) : fromCell ? (
                <button
                  className="depthBack"
                  aria-label="Back to red cell ride"
                  onClick={() => {
                    setHeartTime(fromCell.phase);
                    goInHeart(fromCell.zone);
                    study(fromCell.view);
                  }}
                >
                  ‹ Cell
                </button>
              ) : insideArch ? (
                <button className="depthBack" aria-label="Back to arch" onClick={() => travelArch(undefined)}>
                  ‹ Arch
                </button>
              ) : heartVisit && depth.parent.startsWith("lung-outlet") ? (
                <button className="depthBack" aria-label="Back to pulmonary outlet" onClick={backToOutlet}>
                  ‹ Outlet
                </button>
              ) : heartVisit &&
                (depth.parent.startsWith("vein-mouths") || depth.parent.startsWith("caval-mouths")) ? (
                <button
                  className="depthBack"
                  aria-label="Back to inlets"
                  onClick={() => {
                    goInHeart("");
                    study(depth.parent);
                  }}
                >
                  ‹ Inlets
                </button>
              ) : heartVisit ? (
                <button
                  className="depthBack"
                  aria-label="Back to section"
                  onClick={() => {
                    if (
                      riding &&
                      !depth.surfaceWall &&
                      (beforeCell.current === "section" || !beforeCell.current)
                    ) {
                      setHeartTime(beatPhase.current);
                      goInHeart("");
                      study(variant(depth, "", riding + "-cell"));
                      return;
                    }
                    goInHeart("");
                    const parent =
                      leafletGroup(depth.target) ?? bloodRoom(depth.target) ?? arteryRoom(depth.target);
                    if (parent) study(variant(depth, depth.surfaceWall ? "wall" : "", parent));
                  }}
                >
                  ‹ Section
                </button>
              ) : depth.insulinInflow && props.returnSignal ? null : (
                <button
                  aria-label={fromFace(depth.parent) ? "Back to face" : depth.back}
                  className="depthBack"
                  onClick={() => {
                    if (previousSide) {
                      restoreChamber();
                      return;
                    }
                    if (inlets && !systemic) turnChest(true);
                    if (outlet) turnChest(false);
                    study(depth.parent);
                  }}
                >
                  ‹{" "}
                  {depth.parent === "blood-trip"
                    ? "Blood map"
                    : depth.kind === "chambers" && depth.parent === "exercise"
                      ? "Exercise"
                      : (depth.kind === "chambers" || depth.iliac) && depth.parent === "leg"
                        ? "Blood route"
                        : fromFace(depth.parent)
                          ? "Face"
                          : systemic
                            ? depth.parent.startsWith("caval-return")
                              ? "Route"
                              : "Heart"
                            : inlets
                              ? "Veins"
                              : lungLoop
                                ? depth.parent === "leg"
                                  ? "Blood route"
                                  : fromBronchus(depth.parent)
                                    ? "Branch"
                                    : "Heart"
                                : depth.parent.startsWith("lung-outlet")
                                  ? "Split"
                                  : depth.parent.startsWith("lung-loop")
                                    ? airway
                                      ? "Air + blood"
                                      : depth.kind === "air-sac"
                                        ? "Circulation"
                                        : "Lungs"
                                    : branchMap
                                      ? fromBrainInlet(depth.parent)
                                        ? "Brain"
                                        : "Arch"
                                      : depth.kind === "aorta"
                                        ? "Heart"
                                        : depth.storeRing
                                          ? "Membrane"
                                          : depth.glycogen
                                            ? "Storage"
                                            : depth.kind === "bile-route"
                                              ? depth.parent.startsWith("bile-pouch~bile-pouch")
                                                ? "Neck"
                                                : depth.parent.startsWith("bile-pouch")
                                                  ? "Pouch"
                                                  : "Ducts"
                                              : depth.kind === "bend" && depth.parent.startsWith("bile-route")
                                                ? "Bile"
                                                : depth.kind === "bile-pouch"
                                                  ? depth.lumen
                                                    ? "Pouch"
                                                    : depth.parent === "surface"
                                                      ? "Gallbladder"
                                                      : "Ducts"
                                                  : depth.kind === "bsep"
                                                    ? "Groove"
                                                    : depth.kind === "canaliculus"
                                                      ? "Channel"
                                                      : depth.kind === "foam-cell"
                                                        ? depth.parent.startsWith("artery-pair")
                                                          ? "Comparison"
                                                          : "Branch"
                                                        : depth.kind === "v2" &&
                                                            depth.parent.startsWith("adh-release~")
                                                          ? "Ending"
                                                          : depth.kind === "pituitary"
                                                            ? "Gland"
                                                            : depth.kind === "water-crossing" ||
                                                                depth.kind === "adh-release" ||
                                                                depth.kind === "beta-release" ||
                                                                depth.kind === "islet" ||
                                                                depth.kind === "fibres" ||
                                                                depth.kind === "reservoir" ||
                                                                depth.kind === "fingertip" ||
                                                                depth.kind === "axon" ||
                                                                depth.kind === "nerves" ||
                                                                depth.kind === "touch" ||
                                                                depth.kind === "ureter" ||
                                                                depth.parent.startsWith("ureter~") ||
                                                                depth.kind === "kidney" ||
                                                                depth.patch
                                                              ? depth.back.replace("Back to ", "")
                                                              : poreArrival
                                                                ? "Duct"
                                                                : coilStudy
                                                                  ? "Gland"
                                                                  : depth.kind === "sweat"
                                                                    ? depth.parent.startsWith("heat-path")
                                                                      ? "Signal"
                                                                      : "Skin"
                                                                    : depth.pace ||
                                                                        depth.duplex ||
                                                                        depth.motion ||
                                                                        depth.kind === "voiding" ||
                                                                        depth.kind === "ovarian" ||
                                                                        depth.kind === "pelvis" ||
                                                                        depth.kind === "liver-cut" ||
                                                                        depth.parent.startsWith(
                                                                          "liver-cut",
                                                                        ) ||
                                                                        depth.kind === "pancreas-cut" ||
                                                                        depth.parent.startsWith(
                                                                          "pancreas-cut",
                                                                        ) ||
                                                                        depth.kind === "acinus" ||
                                                                        depth.parent.startsWith("acinus") ||
                                                                        depth.kind === "sinusoids" ||
                                                                        depth.parent.startsWith(
                                                                          "sinusoids",
                                                                        ) ||
                                                                        depth.parent.startsWith(
                                                                          "sinusoid-wall",
                                                                        ) ||
                                                                        depth.kind === "bend" ||
                                                                        depth.kind === "reflux" ||
                                                                        depth.kind === "rhythm" ||
                                                                        depth.turn ||
                                                                        depth.thyroid ||
                                                                        depth.refill ||
                                                                        depth.kind === "collector" ||
                                                                        depth.patrol ||
                                                                        depth.selection ||
                                                                        depth.evening ||
                                                                        depth.calcium ||
                                                                        depth.kind === "thyrocyte" ||
                                                                        depth.kind === "chromaffin" ||
                                                                        depth.kind === "principal" ||
                                                                        depth.kind === "pept1" ||
                                                                        depth.kind === "brush" ||
                                                                        depth.kind === "taste-path" ||
                                                                        depth.kind === "smell-contact" ||
                                                                        depth.kind === "smell-relay" ||
                                                                        depth.kind === "smell-bulb" ||
                                                                        depth.kind === "smell-cells" ||
                                                                        depth.kind === "taste-bud" ||
                                                                        nasal ||
                                                                        depth.kind === "tears" ||
                                                                        depth.kind === "flavor" ||
                                                                        depth.kind === "v2" ||
                                                                        depth.kind === "collecting"
                                                                      ? depth.kind === "flavor"
                                                                        ? "Chewing"
                                                                        : depth.kind === "taste-bud" ||
                                                                            depth.kind === "smell-cells"
                                                                          ? "Flavor"
                                                                          : depth.back.replace("Back to ", "")
                                                                      : depth.kind === "iron-export"
                                                                        ? "Cell"
                                                                        : crossing
                                                                          ? "Section"
                                                                          : airDuct
                                                                            ? "Airway"
                                                                            : airway
                                                                              ? depth.parent.startsWith(
                                                                                  "air-entry~",
                                                                                )
                                                                                ? "Branch"
                                                                                : "Lungs"
                                                                              : props.sound
                                                                                ? depth.kind === "hair" &&
                                                                                  depth.parent.startsWith(
                                                                                    "cochlear-duct",
                                                                                  )
                                                                                  ? "Section"
                                                                                  : depth.kind === "hair" ||
                                                                                      depth.kind ===
                                                                                        "cochlear-duct"
                                                                                    ? "Cochlea"
                                                                                    : depth.kind === "cochlea"
                                                                                      ? "Ear"
                                                                                      : "Brain"
                                                                                : props.lensControl
                                                                                  ? depth.back.replace(
                                                                                      "Back to ",
                                                                                      "",
                                                                                    )
                                                                                  : props.light
                                                                                    ? "Brain"
                                                                                    : props.reflex
                                                                                      ? "Knee"
                                                                                      : props.knee ||
                                                                                          depth.elbow
                                                                                        ? depth.back.replace(
                                                                                            "Back to ",
                                                                                            "",
                                                                                          )
                                                                                        : delivery
                                                                                          ? "Storage"
                                                                                          : depth.kind ===
                                                                                              "glomerulus"
                                                                                            ? "Nephron"
                                                                                            : depth.kind ===
                                                                                                "nephron"
                                                                                              ? "Section"
                                                                                              : depth.kind ===
                                                                                                    "reserve" &&
                                                                                                  depth.parent !==
                                                                                                    "body"
                                                                                                ? "Muscles"
                                                                                                : atContact
                                                                                                  ? depth.atTip
                                                                                                    ? "Villus"
                                                                                                    : "Folds"
                                                                                                  : depth.back}
                </button>
              ))}
            {depth.kind === "pleura" && (
              <button className="pleuralEntry" onClick={() => study(address("pleural-film", props.view))}>
                Inside film
              </button>
            )}
            {(depth.kind === "pleura" || depth.kind === "pleural-film") && (
              <div className="lungPhase pleuralBreath" ref={respiratoryBar}>
                <BreathRange onInput={scrubBreath} />
              </div>
            )}
            {depth.kind === "axon" && (
              <AxonTools
                d={depth}
                zone={axonView}
                move={(z) => {
                  if (
                    z !== "axon" &&
                    (depth.target === "outer" || (z !== "axon-bundle" && depth.target === "bundle"))
                  )
                    study(targetAddress(depth, depth.target));
                  seeAxon(z);
                }}
                visit={(next) => {
                  passed?.pause();
                  study(next);
                }}
              />
            )}
            {depth.kind === "nerves" && (
              <NerveTools
                d={depth}
                zone={nerveZone}
                move={setNerveZone}
                visit={(s) => {
                  passed?.pause();
                  study(s);
                }}
              />
            )}
            {depth.kind === "touch" && (
              <TouchControls
                d={depth}
                zone={touchZone}
                move={setTouchZone}
                visit={(s) => {
                  passed?.pause();
                  study(s);
                }}
              />
            )}
            {depth.kind === "fingertip" && (
              <>
                <select
                  className="microscope"
                  aria-label="Finger viewpoint"
                  value={fingerView}
                  onChange={(e) => seeEnding(e.target.value)}
                >
                  <option value="pad-whole">Full patch</option>
                  <option value="pad-both">Both endings</option>
                  <option value="pad-gold">Meissner</option>
                  <option value="pad-blue">Merkel cells</option>
                </select>
                <button className="depthBack" onClick={() => passed?.seek(0.225)}>
                  Press
                </button>
                <button className="depthBack" onClick={() => passed?.seek(0.51)}>
                  Hold
                </button>
                <button className="depthBack" onClick={() => passed?.seek(0.81)}>
                  Release
                </button>
              </>
            )}
            {depth.kind === "ureter" && (
              <>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "held", depth.target));
                  }}
                >
                  {depth.blocked ? "Restore wave" : "Hold muscle"}
                </button>
                <button className="depthBack" onClick={() => lookIn(!atInlet)}>
                  {atInlet ? "Along tube" : "End view"}
                </button>
              </>
            )}
            {depth.patch && (
              <>
                <select
                  aria-label="Forearm patch"
                  className="microscope"
                  value={depth.patch}
                  onChange={(e) => {
                    passed?.pause();
                    study(variant(depth, e.target.value === "a" ? "" : e.target.value, depth.target));
                  }}
                >
                  <option value="a">A · 0.10 mL</option>
                  <option value="b">B · 0.25 mL</option>
                  <option value="incomplete">B · missing Na</option>
                </select>
                <button
                  className="depthBack"
                  onClick={() => {
                    lookPatch(!nearPatch);
                    if (!nearPatch && opening < 65) cut(100);
                  }}
                >
                  {nearPatch ? "Full duct" : "At wall"}
                </button>
              </>
            )}
            {depth.duplex && (
              <>
                <select
                  aria-label="Velocity recordings"
                  className="microscope"
                  value={depth.duplex}
                  onChange={(e) => {
                    passed?.pause();
                    study(variant(depth, e.target.value === "paired" ? "" : e.target.value, depth.target));
                  }}
                >
                  <option value="paired">A and B</option>
                  <option value="a">A · brief</option>
                  <option value="b">B · longer</option>
                  <option value="missing">B · missing</option>
                </select>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.duplex === "missing" ? "" : "missing", depth.target));
                  }}
                >
                  {depth.duplex === "missing" ? "Restore B" : "Hide B data"}
                </button>
              </>
            )}
            {depth.pace && (
              <>
                {depth.parent === "leg" ? (
                  <span className="legSpeed">4 km/h</span>
                ) : (
                  <select
                    aria-label="Reference walking speed"
                    className="microscope"
                    value={depth.pace}
                    onChange={(e) =>
                      study(
                        variant(
                          depth,
                          depth.veins
                            ? "veins-" + e.target.value
                            : e.target.value === "4"
                              ? ""
                              : e.target.value,
                          depth.target,
                        ),
                      )
                    }
                  >
                    {[2, 3, 4].map((speed) => (
                      <option value={speed} key={speed}>
                        {speed} km/h
                      </option>
                    ))}
                  </select>
                )}
                {depth.kind !== "calf-section" && (
                  <>
                    <button
                      className="depthBack"
                      onClick={() => {
                        if (!depth.veins) lastChannel.current = depth.target;
                        magnifyCalf(false);
                        study(
                          variant(
                            depth,
                            depth.veins
                              ? depth.pace === 4
                                ? ""
                                : String(depth.pace)
                              : "veins-" + depth.pace,
                            depth.veins ? lastChannel.current : "",
                          ),
                        );
                      }}
                    >
                      {depth.veins ? "Signals" : "Veins"}
                    </button>
                    {depth.veins ? (
                      <button
                        className="depthBack"
                        aria-pressed={calfLens}
                        onClick={() => {
                          magnifyCalf(!calfLens);
                        }}
                      >
                        {calfLens ? "Route" : "Calf view"}
                      </button>
                    ) : (
                      <button className="depthBack" onClick={() => seeLegs(!walkingLegs)}>
                        {walkingLegs ? "Full stride" : "Legs"}
                      </button>
                    )}
                  </>
                )}
                {depth.kind === "stride" && depth.veins && !calfLens && (
                  <button
                    className="depthBack"
                    aria-label="Inspect vein valve"
                    onClick={() => study(address("duplex", props.view))}
                  >
                    Valve
                  </button>
                )}
                <button
                  className="depthBack"
                  aria-label="Slow walking playback"
                  aria-pressed={slowWalk}
                  onClick={() => setSlowWalk(!slowWalk)}
                >
                  {slowWalk ? "0.4×" : "1×"}
                </button>
              </>
            )}
            {depth.kind === "thyroid" && (
              <>
                <select
                  className="microscope"
                  aria-label="Thyroid angle"
                  value={thyroidView}
                  onChange={(e) => {
                    seeThyroid(e.target.value);
                    if (e.target.value === "thyroid-follicles") cut(100);
                  }}
                >
                  <option value="thyroid-front">Both lobes</option>
                  <option value="thyroid-left">Left section</option>
                  <option value="thyroid-right">Right section</option>
                  <option value="thyroid-back">Rear view</option>
                  <option value="thyroid-follicles">Follicle field</option>
                </select>
                {depth.target === "calcium" ? (
                  <button
                    className="depthBack"
                    onClick={() => {
                      passed?.pause();
                      study(address("parathyroid", props.view));
                    }}
                  >
                    Calcium
                  </button>
                ) : (
                  <button
                    className="depthBack"
                    onClick={() => {
                      passed?.pause();
                      study(
                        variant(
                          { ...depth, kind: "follicle", parent: props.view },
                          depth.thyroid === "steady" ? "steady" : "",
                          "",
                        ),
                      );
                    }}
                  >
                    One follicle
                  </button>
                )}
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(
                      variant(
                        { ...depth, kind: "thyroid-axis", parent: props.view },
                        depth.thyroid === "steady" ? "steady" : "",
                        "",
                      ),
                    );
                  }}
                >
                  TSH source
                </button>
              </>
            )}
            {depth.kind === "collector" && (
              <select
                className="microscope"
                aria-label="Lymph pump view"
                value={pumpView}
                onChange={(e) => {
                  if (e.target.value !== "lymph-pump") cut(100);
                  viewPump(e.target.value);
                }}
              >
                <option value="lymph-pump">Valve pair</option>
                <option value="pump-inlet">Inlet valve</option>
                <option value="pump-outlet">Outlet valve</option>
              </select>
            )}
            {depth.kind === "drainage" && (
              <button
                className="depthBack"
                aria-label="Open lymph pump"
                onClick={() => {
                  passed?.pause();
                  study(address("collector", props.view));
                }}
              >
                Leg pump
              </button>
            )}
            {depth.kind === "drainage" && (
              <select
                className="microscope"
                aria-label="Drainage view"
                value={routeView}
                onChange={(e) => viewRoute(e.target.value)}
              >
                <option value="return-map">Both routes</option>
                <option value="leg-map">Whole leg</option>
                <option value="groin">Groin nodes</option>
                <option value="neck-duct">Neck veins</option>
              </select>
            )}
            {depth.kind === "node" && (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  study(
                    variant(
                      { ...depth, kind: "drainage", parent: props.view },
                      depth.patrol === "pass" ? "pass" : "",
                      "",
                    ),
                  );
                }}
              >
                Body route
              </button>
            )}
            {depth.kind === "node" && (
              <select
                className="microscope"
                aria-label="Node view"
                value={nodeView}
                onChange={(e) => {
                  const where = e.target.value;
                  if (where !== "node-section") cut(100);
                  viewNode(where);
                }}
              >
                <option value="node-section">Whole node</option>
                <option value="node-wall">Blood wall</option>
                <option value="node-tissue">T cell zone</option>
                <option value="node-exit">Both exits</option>
              </select>
            )}
            {depth.motion && (
              <>
                <select
                  className="microscope"
                  aria-label="Motion to compare"
                  value={depth.motion}
                  onChange={(e) => {
                    passed?.pause();
                    study(variant(depth, e.target.value === "tilt" ? "" : e.target.value, depth.target));
                  }}
                >
                  <option value="tilt">Tilt left</option>
                  <option value="slide">Slide right</option>
                  <option value="lift">Elevator up</option>
                </select>
                <button className="depthBack" onClick={() => seeGel(!byGel)}>
                  {byGel ? "Whole patch" : "At the hairs"}
                </button>
              </>
            )}
            {depth.outflow && (
              <>
                <button
                  className="depthBack"
                  onClick={() => {
                    if (!atOutlet) cut(100);
                    viewOutlet(!atOutlet);
                  }}
                >
                  {atOutlet ? "Full bladder" : "At the neck"}
                </button>
                <select
                  className="microscope"
                  aria-label="Emptying example"
                  value={depth.outflow.mode}
                  onChange={(e) => {
                    passed?.pause();
                    study(variant(depth, e.target.value === "open" ? "" : e.target.value, depth.target));
                  }}
                >
                  <option value="open">Open outlet</option>
                  <option value="narrow">Narrow passage</option>
                  <option value="weak">Weak squeeze</option>
                </select>
              </>
            )}
            {depth.kind === "ovarian" && (
              <>
                <select
                  className="microscope"
                  aria-label="View cycle tissue"
                  value={cycleAngle}
                  onChange={(e) => {
                    const where = e.target.value;
                    setCycleAngle(where);
                    if (depth.target && !shownInCycle(where, depth.target))
                      study(targetAddress(depth, depth.target));
                  }}
                >
                  <option value="cycle-pair">Both sections</option>
                  <option value="ovary">Ovary</option>
                  <option value="endometrium">Uterine lining</option>
                </select>
                <select
                  className="microscope"
                  aria-label="Pituitary LH signal"
                  value={depth.blocked ? "absent" : "surge"}
                  onChange={(e) => {
                    passed?.pause();
                    study(variant(depth, e.target.value === "surge" ? "" : "absent", depth.target));
                  }}
                >
                  <option value="surge">LH surge</option>
                  <option value="absent">No surge</option>
                </select>
              </>
            )}
            {depth.kind === "pelvis" && (
              <>
                <button className="depthBack" onClick={() => study(address("ovarian", props.view))}>
                  Cycle
                </button>
                <select
                  className="microscope"
                  aria-label="Pelvic viewpoint"
                  value={pelvicAngle}
                  onChange={(e) => setPelvicAngle(e.target.value)}
                >
                  <option value="pelvic-front">Reproductive organs</option>
                  <option value="pelvic-ring">Pelvis</option>
                  <option value="pelvic-side">Side view</option>
                  <option value="pelvic-tube">Left tube</option>
                </select>
              </>
            )}
            {depth.kind === "thymus" && (
              <>
                <button
                  className="depthBack"
                  onClick={() => {
                    if (!closeThymus) cut(100);
                    followCell(!closeThymus);
                  }}
                >
                  {closeThymus ? "Both lobes" : "One lobule"}
                </button>
                <select
                  className="microscope"
                  aria-label="T cell example"
                  value={depth.selection}
                  onChange={(e) => {
                    passed?.pause();
                    study(variant(depth, e.target.value === "survives" ? "" : e.target.value, depth.target));
                  }}
                >
                  <option value="survives">Survives</option>
                  <option value="miss">No match</option>
                  <option value="strong">Strong</option>
                </select>
                {depth.selection === "survives" && (
                  <button
                    className="depthBack"
                    aria-label="Follow to lymph node"
                    onClick={() => {
                      passed?.pause();
                      study(address("node", props.view));
                    }}
                  >
                    To node
                  </button>
                )}
              </>
            )}
            {depth.kind === "night" && (
              <button
                className="depthBack"
                onClick={() =>
                  study(
                    variant(
                      { ...depth, kind: "pineal", parent: props.view },
                      depth.evening === "room" ? "room" : "",
                      "",
                    ),
                  )
                }
              >
                Open gland
              </button>
            )}
            {depth.kind === "pineal" && (
              <button
                className="depthBack"
                onClick={() => {
                  if (!closePineal) cut(100);
                  seeBed(!closePineal);
                }}
              >
                {closePineal ? "Whole gland" : "One vessel"}
              </button>
            )}
            {depth.kind === "night" && (
              <button
                className="depthBack"
                onClick={() => seeNight(nightAngle === "clock-head" ? "clock-path" : "clock-head")}
              >
                {nightAngle === "clock-head" ? "Whole path" : "Brain close-up"}
              </button>
            )}
            {depth.kind === "parathyroid" &&
              (parathyroid === "neck-back" ? (
                <button
                  className="depthBack"
                  onClick={() => {
                    const key = parathyroids.find(([id]) => id === depth.target)?.[0] ?? parathyroids[0][0];
                    if (depth.target === "thyroid") study(targetAddress(depth, depth.target));
                    lookGland(key);
                    cut(100);
                  }}
                >
                  One gland
                </button>
              ) : (
                <select
                  aria-label="Parathyroid view"
                  className="microscope"
                  value={parathyroid}
                  onChange={(e) => {
                    const next = e.target.value;
                    if (depth.target) study(targetAddress(depth, depth.target));
                    lookGland(next);
                  }}
                >
                  <option value="neck-back">All four</option>
                  {parathyroids.map(([id, title]) => (
                    <option value={id} key={id}>
                      {title}
                    </option>
                  ))}
                </select>
              ))}
            {depth.kind === "parathyroid" && (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  study(
                    variant(
                      { ...depth, kind: "distal", parent: props.view },
                      depth.calcium === "fixed" ? "fixed" : "",
                      "",
                    ),
                  );
                }}
              >
                At kidney
              </button>
            )}
            {depth.kind === "parathyroid" && (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  study(address("remodel", props.view));
                }}
              >
                Bone
              </button>
            )}
            {fromKnee && (
              <button
                className="depthBack"
                onClick={() => {
                  if (withinBone && ["struts", "fat"].includes(depth.target))
                    study(targetAddress(depth, depth.target));
                  boneZoom(false);
                  boneField(!withinBone);
                }}
              >
                {withinBone ? "One strut" : "Spongy bone"}
              </button>
            )}
            {depth.refill && ["pit", "clast", "builder", "osteoid"].includes(depth.target) && (
              <button
                className="depthBack"
                onClick={() => {
                  cut(100);
                  passed?.seek(["pit", "clast"].includes(depth.target) ? 0.206 : 0.72);
                }}
              >
                See it work
              </button>
            )}
            {depth.refill && (
              <button
                className="depthBack"
                onClick={() => {
                  if (withinBone && ["struts", "fat"].includes(depth.target))
                    study(targetAddress(depth, depth.target));
                  if (!closerBone || withinBone) cut(100);
                  boneField(false);
                  boneZoom(withinBone || !closerBone);
                }}
              >
                {closerBone && !withinBone ? "Whole beam" : "Cell surface"}
              </button>
            )}
            {depth.kind === "distal" && (
              <button
                className="depthBack"
                onClick={() => {
                  if (!crossDistal && opening < 66) cut(100);
                  setCrossDistal(!crossDistal);
                }}
              >
                {crossDistal ? "Whole tubule" : "Across the wall"}
              </button>
            )}
            {depth.kind === "distal" && depth.parent.startsWith("nephron") && (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  study(
                    variant(
                      { ...depth, kind: "parathyroid", parent: "" },
                      depth.calcium === "fixed" ? "fixed" : "",
                      "",
                    ),
                  );
                }}
              >
                At glands
              </button>
            )}
            {depth.kind === "thyroid-axis" &&
              (axisAngle === "head-neck" ? (
                <button
                  className="depthBack"
                  onClick={() => {
                    if (depth.target === "artery" || depth.target === "thyroid")
                      study(targetAddress(depth, depth.target));
                    cut(100);
                    seeAxis("portal-bed");
                  }}
                >
                  Pituitary section
                </button>
              ) : (
                <select
                  className="microscope"
                  aria-label="Feedback view"
                  value={axisAngle}
                  onChange={(e) => {
                    const next = e.target.value;
                    seeAxis(next);
                    if (next !== "head-neck") cut(100);
                    else if (["trh", "portal", "rear"].includes(depth.target))
                      study(targetAddress(depth, depth.target));
                  }}
                >
                  <option value="head-neck">Both glands</option>
                  <option value="portal-bed">Pituitary section</option>
                  <option value="tsh-cell">Front lobe</option>
                </select>
              ))}
            {depth.kind === "follicle" && (
              <>
                {" "}
                <button
                  className="depthBack"
                  onClick={() => {
                    if (!nearThyrocyte) cut(100);
                    seeThyrocyte(!nearThyrocyte);
                  }}
                >
                  {nearThyrocyte ? "Whole follicle" : "Cell edge"}
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(releaseAddress(props.view, passed?.current ?? 0.375));
                  }}
                >
                  One release
                </button>
              </>
            )}
            {depth.kind === "thyrocyte" && (
              <select
                className="microscope"
                aria-label="Thyroid cell view"
                value={releaseView}
                onChange={(e) => showRelease(e.target.value)}
              >
                <option value="full-cell">Entire cell</option>
                <option value="uptake-pocket">At the pocket</option>
                <option value="t4-carrier">At the carrier</option>
              </select>
            )}
            {bendTip && !atContact && (
              <>
                <button
                  type="button"
                  className="depthBack"
                  onClick={() => {
                    props.freeze();
                    const preserveFlow =
                      wallSeat(bendView) !== undefined && (openings["wall-villus"] ?? 0) > 0 && depth.tipFlow;
                    study(
                      address(
                        "bend",
                        depth.parent,
                        preserveFlow ? depth.target : villusPart(depth.target).key,
                      ),
                    );
                    if (wallSeat(bendView) === undefined) seeBend("in-bend");
                  }}
                >
                  Back to folds
                </button>
                {tipNutrients.length > 0 && (
                  <button className="depthBack membraneEntry" onClick={() => followNutrient(tipNutrients[0])}>
                    Follow uptake
                  </button>
                )}
              </>
            )}
            {depth.kind === "bend" && !bendTip && (
              <>
                {depth.targetGroup === "villi" ? (
                  <button
                    className="depthBack"
                    onClick={() => {
                      if (besideLeaf) {
                        live.current.moving = false;
                        props.freeze();
                      }
                      study(variant(depth, "open", depth.target));
                    }}
                  >
                    Open this villus
                  </button>
                ) : (
                  <select
                    className="microscope"
                    aria-label="Magnify duodenum"
                    value={bendSeat}
                    onChange={(e) => moveInBend(e.target.value)}
                  >
                    {besideLeaf && <option value={bendSeat}>At the wall</option>}
                    <option value="duodenum">Full bend</option>
                    {canFollowPortion && (
                      <>
                        <option value="one-portion">Follow {props.id === "drink" ? "water" : "food"}</option>
                        <option value="in-bend">Inside the bend</option>
                        {props.id === "meal" && props.digestion.mixed && (
                          <option value="face-ducts">Face the ducts</option>
                        )}
                      </>
                    )}
                    <option value="pylorus">Pylorus</option>
                    <option value="papilla">Papilla</option>
                  </select>
                )}
                {besideLeaf ? (
                  <button
                    type="button"
                    className="depthBack"
                    onClick={() => {
                      live.current.moving = false;
                      props.freeze();
                      leaveVillus();
                      seeBend("in-bend");
                    }}
                  >
                    Rejoin flow
                  </button>
                ) : depth.targetGroup === "villi" && withinBend(bendSeat) ? (
                  <button
                    type="button"
                    className="depthBack primaryVisit"
                    onClick={() => {
                      live.current.moving = false;
                      props.freeze();
                      seeBend("beside-" + villusPart(depth.target).key);
                    }}
                  >
                    Stay at wall
                  </button>
                ) : null}
                {!besideLeaf && canFollowPortion && onPortion(bendSeat) && (
                  <button
                    type="button"
                    className="depthBack"
                    onClick={() => moveInBend(bendSeat === "in-bend" ? "one-portion" : "in-bend")}
                  >
                    {bendSeat === "face-ducts"
                      ? "Follow food"
                      : bendSeat === "in-bend"
                        ? "Show section"
                        : "Step inside"}
                  </button>
                )}
                {canFollowPortion && !onPortion(bendSeat) && (
                  <button type="button" className="depthBack" onClick={() => moveInBend("one-portion")}>
                    Follow {props.id === "drink" ? "water" : "food"}
                  </button>
                )}
                {props.digestion.mixed &&
                  props.frame.gutFat > 0 &&
                  (bendSeat === "papilla" || ["papilla", "bile", "pancreas"].includes(depth.target)) && (
                    <button
                      type="button"
                      className="depthBack mixAtDuct"
                      onClick={() => study(address("mixing", props.view))}
                    >
                      Split fat
                    </button>
                  )}
                {wetLanding && bendSeat === "in-bend" && !inspectingBend ? (
                  <button
                    type="button"
                    className="depthBack primaryVisit"
                    title="Stay beside a villus where this wave touches the lining"
                    onClick={() => {
                      live.current.moving = false;
                      props.freeze();
                      study(targetAddress(depth, wetLanding));
                      seeBend("beside-" + wetLanding);
                    }}
                  >
                    Meet the lining
                  </button>
                ) : inspectingBend && tipNutrients.length > 0 ? (
                  <button className="depthBack membraneEntry" onClick={() => followNutrient(tipNutrients[0])}>
                    Follow uptake
                  </button>
                ) : (
                  !depth.parent.startsWith("biliary") &&
                  !depth.parent.startsWith("juice-path") &&
                  !depth.parent.startsWith("bile-route") && (
                    <button
                      className="depthBack"
                      onClick={() => study(address("biliary", props.view, "outlet"))}
                    >
                      Ducts
                    </button>
                  )
                )}
              </>
            )}
            {conduction && (
              <>
                <select
                  className="microscope"
                  aria-label="Magnify conduction"
                  value={signalFocus}
                  onChange={(e) => seeSignal(e.target.value)}
                >
                  <option value="conduction">Full heart</option>
                  <option value="sa-node">SA node</option>
                  <option value="his-bundle">Branches</option>
                </select>
                <button className="depthBack" onClick={() => study(cellAddress(depth, !depth.held))}>
                  {depth.held ? "See through" : "Show walls"}
                </button>
              </>
            )}
            {depth.turn && (
              <>
                <select
                  className="microscope"
                  aria-label="Turn head"
                  value={depth.turn.left ? "left" : "right"}
                  onChange={(e) => {
                    passed?.pause();
                    study(
                      turnAddress(depth, { left: e.target.value === "left", reduced: depth.turn!.reduced }),
                    );
                  }}
                >
                  <option value="left">Turn left</option>
                  <option value="right">Turn right</option>
                </select>
                {depth.kind === "balance" ? (
                  <>
                    <button
                      className="depthBack"
                      onClick={() => {
                        passed?.pause();
                        study(turnAddress(depth, { left: depth.turn!.left, reduced: !depth.turn!.reduced }));
                      }}
                    >
                      {depth.turn.reduced ? "Full response" : "Half response"}
                    </button>
                    <button className="depthBack" onClick={() => showFrontEyes((v) => !v)}>
                      {frontEyes ? "Full head" : "Face view"}
                    </button>
                    <button
                      className="depthBack"
                      onClick={() => {
                        passed?.pause();
                        study(address("canals", props.view));
                      }}
                    >
                      Canals
                    </button>
                  </>
                ) : (
                  <>
                    <select
                      aria-label="Inspect ear"
                      className="microscope"
                      value={depth.earLeft ? "left" : "right"}
                      onChange={(e) => {
                        passed?.pause();
                        study(turnAddress(depth, depth.turn!, e.target.value === "left"));
                      }}
                    >
                      <option value="left">Left ear</option>
                      <option value="right">Right ear</option>
                    </select>
                    {depth.kind === "canals" ? (
                      <>
                        <button
                          className="depthBack"
                          aria-label={canalButton}
                          onClick={() => {
                            if (canalZoom === "labyrinth") cut(100);
                            setCanalZoom(
                              canalZoom === "labyrinth" ? (atMacula ? "two-sacs" : "cupula") : "labyrinth",
                            );
                          }}
                        >
                          {canalButton === "All canals" ? (
                            canalButton
                          ) : (
                            <>
                              <span className="sensorPrefix">{canalButton}</span>
                              <span className="sensorShort">{atMacula ? "Sacs" : "Sensor"}</span>
                            </>
                          )}
                        </button>
                        <button
                          title="Open the horizontal canal’s hair cell"
                          className="depthBack"
                          onClick={() => {
                            passed?.pause();
                            study(address("ampulla", props.view));
                          }}
                        >
                          Hair cells
                        </button>
                        <button
                          className="depthBack"
                          onClick={() => {
                            passed?.pause();
                            study(
                              address("otolith", props.view) + (depth.target === "saccule" ? "~~lift" : ""),
                            );
                          }}
                        >
                          Gravity
                        </button>
                      </>
                    ) : (
                      <select
                        className="microscope"
                        aria-label="Magnify sensor"
                        value={sensorView}
                        onChange={(e) => seeSensor(e.target.value)}
                      >
                        <option value="sensor-cell">Full cell</option>
                        <option value="bundle-tip">Hair tips</option>
                        <option value="nerve-ending">Release</option>
                      </select>
                    )}
                  </>
                )}
              </>
            )}
            {(depth.kind === "antrum" ||
              (depth.kind === "barrier" && !depth.parent.startsWith("gastric-fluid"))) && (
              <button
                className={
                  depth.kind === "antrum" && patch ? "depthBack inJuice primaryVisit" : "depthBack inJuice"
                }
                onClick={
                  patch
                    ? openCurrent
                    : () => {
                        passed?.pause();
                        props.freeze();
                        withCurrent("");
                        study(address("gastric-fluid", props.view));
                      }
                }
              >
                {patch === "lining" ? "Acid in mucus" : "In the juice"}
              </button>
            )}
            {depth.kind === "sinusoid-wall" && (
              <>
                <button
                  className="depthBack"
                  onClick={() => seeWindow(sinusoidAngle === "sieve-plate" ? "blood-channel" : "sieve-plate")}
                >
                  {sinusoidAngle === "sieve-plate" ? "Full channel" : "At the pores"}
                </button>
                <button
                  className="depthBack"
                  disabled={!trackingCargo && depth.liverPass?.direction === 0}
                  onClick={() =>
                    seeWindow(
                      trackingCargo ? "blood-channel" : depth.liverPass ? "with-solute" : "with-insulin",
                    )
                  }
                >
                  {trackingCargo ? "Full channel" : "Follow " + hepaticLabel.toLowerCase()}
                </button>
                {depth.liverPass ? (
                  depth.liverPass.kind === "glucose" &&
                  depth.parent.split("~")[0] !== "lobule" && (
                    <button className="depthBack" onClick={() => study(address("lobule", props.view))}>
                      Storage
                    </button>
                  )
                ) : (
                  <button className="depthBack" onClick={() => study(address("insulin-capture", props.view))}>
                    Insulin uptake
                  </button>
                )}
              </>
            )}
            {depth.kind === "proximal" && (
              <button className="depthBack" onClick={() => seeCoil(!atCoil)}>
                {atCoil ? "Whole coil" : "Across one cell"}
              </button>
            )}
            {depth.carbonLoop && props.clip && (
              <button
                className="depthBack primaryVisit"
                onClick={() => {
                  const clip = props.clip;
                  if (!clip) return;
                  clip.pause();
                  const { at, lung } = exchangeSeat(clip.current);
                  study(address("gas-cell", holdCircuit(depth, clip.current)) + (lung ? "~~lung" : ""), at);
                }}
              >
                Inside red cell
              </button>
            )}
            {depth.kind === "gas-cell" && (
              <>
                <button
                  className="depthBack primaryVisit"
                  aria-pressed={byCarbon}
                  onClick={() => rideExchange(!byCarbon)}
                >
                  {byCarbon ? "Step back" : "Follow exchange"}
                </button>
                <div className="responseChoice heatChoice" role="group" aria-label="Exchange site">
                  {[false, true].map((air) => (
                    <button
                      key={String(air)}
                      aria-pressed={air === depth.gasToAir}
                      onClick={() => {
                        props.clip?.pause();
                        study(variant(depth, air ? "lung" : "", depth.target));
                      }}
                    >
                      {air ? "At lung" : "At muscle"}
                    </button>
                  ))}
                </div>
              </>
            )}
            {depth.carbonLoop && (
              <div className="responseChoice heatChoice" role="group" aria-label="Exercise time">
                {(
                  [
                    ["Effort", 48],
                    ["Recovery", 121],
                  ] as const
                ).map(([label, index]) => (
                  <button
                    key={label}
                    aria-pressed={props.frame.time === index * 10}
                    onClick={() => {
                      props.clip?.pause();
                      props.seekExperiment(index);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {maximized && depth.kind === "oxygen-loop" && (
              <button type="button" className="depthBack circuitEntry" onClick={props.follow}>
                {branchKey(depth.target)
                  ? "Clear branch"
                  : depth.target
                    ? "Enter " + stopName(depth.target)
                    : "Inspect this step"}
              </button>
            )}
            {depth.kind === "oxygen-loop" && depth.branches?.get(depth.target)?.section?.() && props.clip && (
              <button
                className="depthBack primaryVisit"
                onClick={() => study(address("vessel-wall", holdCircuit(depth, props.clip!.current)))}
              >
                Open wall
              </button>
            )}
            {depth.kind === "oxygen-loop" && (atBranch || depth.branches?.has(depth.target)) && (
              <>
                {atBranch && (
                  <button className="depthBack primaryVisit" onClick={() => frameBranch("")}>
                    Whole trip
                  </button>
                )}
                {depth.branches?.has(depth.target) && depth.target !== atBranch && (
                  <button
                    className="depthBack primaryVisit"
                    onClick={() => {
                      props.clip?.pause();
                      frameBranch(depth.target);
                    }}
                  >
                    Frame vessel
                  </button>
                )}
              </>
            )}
            {depth.kind === "oxygen-loop" &&
              !depth.carbonLoop &&
              !atBranch &&
              !branchKey(depth.target) &&
              props.clip && (
                <>
                  <button
                    className="depthBack primaryVisit"
                    onClick={() => {
                      const clip = props.clip;
                      if (!clip) return;
                      clip.pause();
                      props.freeze();
                      study(address("capacity", holdCircuit(depth, clip.current)));
                    }}
                  >
                    Inside blood
                  </button>
                  <button
                    className="depthBack"
                    onClick={() => {
                      const clip = props.clip;
                      if (!clip) return;
                      const origin = holdCircuit(depth, clip.current);
                      props.freeze();
                      study(address("oxygen-loop", origin));
                      if (matchMedia("(prefers-reduced-motion: reduce)").matches) clip.seek(0.071);
                      else clip.replay();
                    }}
                  >
                    CO₂ return
                  </button>
                </>
              )}
            {depth.kind === "filter-wall" && (
              <>
                <button
                  className="depthBack"
                  onClick={() => {
                    if (depth.filterTrack) {
                      props.clip?.pause();
                      seeSlit(true);
                      study(variant(depth, "", depth.target));
                    } else seeSlit(!atSlit);
                  }}
                >
                  {depth.filterTrack ? "Back to slit" : atSlit ? "Whole vessel" : "At the slit"}
                </button>
                {(["glucose", "albumin"] as const).map(
                  (substance) =>
                    substance !== depth.filterTrack && (
                      <button
                        key={substance}
                        className="depthBack"
                        onClick={() => {
                          props.clip?.pause();
                          study(variant(depth, substance, ""));
                        }}
                      >
                        Follow {substance}
                      </button>
                    ),
                )}
                <button className="depthBack" onClick={() => study(address("proximal", props.view))}>
                  Recover glucose
                </button>
              </>
            )}
            {depth.kind === "brain-barrier" && (
              <>
                <button className="depthBack" onClick={() => setCapillary(rideCell ? "" : "red-cell-ride")}>
                  {rideCell ? "Whole vessel" : "Ride with cell"}
                </button>
                <button className="depthBack" onClick={() => setCapillary(carrierSite ? "" : "brain-entry")}>
                  {carrierSite ? "Whole vessel" : "At GLUT1"}
                </button>
              </>
            )}
            {depth.kind === "gastric-fluid" &&
              (depth.byGel ? (
                <>
                  <button
                    className="depthBack"
                    onClick={() => {
                      props.clip?.pause();
                      study(variant(depth, depth.blocked ? "gel" : "gel-low", depth.target));
                    }}
                  >
                    {depth.blocked ? "Restore buffer" : "Less bicarbonate"}
                  </button>
                  <button
                    className="depthBack"
                    onClick={() => {
                      props.freeze();
                      study(
                        variant(
                          { ...depth, kind: "barrier", parent: props.view },
                          depth.blocked ? "low" : "",
                          "",
                        ),
                      );
                    }}
                  >
                    Probe mucus
                  </button>
                  {props.clip && (
                    <BarrierProbe clock={props.clip} depth={100} label="At cells" low={!!depth.blocked} />
                  )}
                </>
              ) : (
                <>
                  {!inCurrent && !atCrumb && (
                    <button
                      className="depthBack"
                      onClick={() => {
                        props.clip?.pause();
                        study(variant({ ...depth, parent: props.view }, "gel", ""));
                      }}
                    >
                      Follow acid
                    </button>
                  )}
                  {!inCurrent && !atCrumb && !depth.parent.startsWith("barrier") && (
                    <button
                      className="depthBack"
                      onClick={() => {
                        props.freeze();
                        study(address("barrier", props.view));
                      }}
                    >
                      Probe mucus
                    </button>
                  )}
                  <button
                    className={
                      "depthBack followPassenger" +
                      (depth.target === "near" && !inCurrent ? " primaryVisit" : "")
                    }
                    onClick={() => {
                      if (inCurrent) withCurrent("");
                      else if (depth.target === "near") withCurrent("with-pair");
                      else if (atCrumb) {
                        withCurrent("with-flake");
                        if (depth.target !== "flake") study(targetAddress(depth, "flake"));
                      } else {
                        if (depth.target && depth.target !== "passing")
                          study(targetAddress(depth, "passing"));
                        withCurrent("with-current");
                      }
                    }}
                  >
                    {inCurrent
                      ? "Whole sample"
                      : atCrumb
                        ? "Follow edge"
                        : depth.target === "near"
                          ? "Follow pair"
                          : "Follow drifter"}
                  </button>
                </>
              ))}
            {depth.kind === "barrier" && passed && (
              <>
                {maximized && (
                  <button className="depthBack" onClick={props.follow}>
                    {depth.blocked ? "Restore buffer" : "Less bicarbonate"}
                  </button>
                )}
                <BarrierProbe clock={passed} depth={opening} low={!!depth.blocked} />
              </>
            )}
            {depth.kind === "gland" && props.acid && !props.digestion.mixed && (
              <button
                className="depthBack"
                onClick={props.acid.addFood}
                disabled={props.acid.pending}
                title={"Add " + additions.protein + " g protein and " + additions.fat + " g fat to this meal"}
              >
                Add protein &amp; fat
              </button>
            )}
            {!inStomach &&
              props.digestion.mixed &&
              (atCrumb ||
                depth.kind === "gland" ||
                (depth.kind === "antrum" && depth.targetGroup === "meal")) && (
                <button className="depthBack" onClick={() => study(address("pepsin", props.view))}>
                  One protein cut
                </button>
              )}
            {depth.kind === "mixing" &&
              props.digestion.mixed &&
              props.id === "meal" &&
              !oilPair &&
              (depth.followFat || props.frame.gutFat > 0.05) && (
                <button
                  className="depthBack"
                  onClick={() => {
                    props.freeze();
                    if (!depth.followFat && (dropAt.current < 0.08 || dropAt.current > 0.94))
                      dropAt.current = 0.12;
                    study(variant(depth, depth.followFat ? "" : "follow", depth.target));
                  }}
                >
                  {depth.followFat ? "Whole view" : "Follow drop"}
                </button>
              )}
            {depth.kind === "mixing" && props.digestion.mixed && props.id === "meal" && (
              <>
                <button className="depthBack" onClick={() => study(address("lipase-cut", props.view))}>
                  Open lipase
                </button>
                {(depth.followFat || depth.target === "products") && props.frame.fatUptake > 0 && (
                  <button
                    className="depthBack"
                    onClick={() => {
                      trackNutrient(true);
                      const home =
                        props.focus && props.focus !== "gut" ? props.view + "~" + props.focus : props.view;
                      study(address("villus", home) + "~~fat", 0.075);
                    }}
                  >
                    At lining
                  </button>
                )}
              </>
            )}
            {depth.kind === "lymph-valve" && (
              <>
                {!fromVein && (
                  <button className="depthBack" onClick={() => seeLymphMouth((v) => !v)}>
                    {mouthView ? "Whole junction" : "At the valve"}
                  </button>
                )}
                <button className="depthBack" onClick={() => lookUpDuct((v) => !v)}>
                  {fromVein ? "Back to section" : "From the vein"}
                </button>
              </>
            )}
            {props.id === "meal" &&
              props.digestion?.mixed &&
              ((depth.kind === "proteolysis" && !depth.parent.startsWith("trypsin-start")) ||
                (depth.kind === "bend" && (depth.target === "pancreas" || (bendTip && !atContact))) ||
                (depth.kind === "acinus" && !depth.blocked)) && (
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(address("trypsin-start", props.view));
                  }}
                >
                  Activate trypsin
                </button>
              )}
            {props.id === "meal" &&
              props.digestion?.mixed &&
              ((depth.kind === "biliary" && depth.target === "juice") ||
                (depth.kind === "pancreas-cut" &&
                  (depth.target === "juice" || depth.target === "ductule"))) && (
                <button
                  className="depthBack"
                  onClick={() => {
                    if (depth.target === "ductule") travelDuct(true);
                    study(address("juice-path", props.view));
                  }}
                >
                  Follow duct
                </button>
              )}
            {props.id === "meal" &&
              props.digestion.mixed &&
              ((depth.kind === "bile-pouch" && depth.lumen) ||
                (depth.kind === "biliary" && depth.target === "bile")) && (
                <button className="depthBack" onClick={() => study(address("bile-route", props.view))}>
                  Follow bile
                </button>
              )}
            {depth.kind === "bile-route" && (
              <>
                <button className="depthBack" onClick={() => travelBile((x) => !x)}>
                  {withBile ? "Whole duct" : "With bile"}
                </button>
                <button className="depthBack" onClick={props.follow}>
                  At opening
                </button>
                <select
                  className="microscope"
                  title="Release from storage as a share of the starting store, per minute"
                  aria-label="Meal time for bile"
                  value={Math.round(props.frame.time / 30)}
                  onChange={(e) => {
                    props.clip?.pause();
                    props.digestion.showStore(Number(e.currentTarget.value), true);
                  }}
                >
                  {[
                    ...new Set([
                      0,
                      dischargePeak(props.series.frames),
                      48,
                      props.series.frames.length - 1,
                      Math.round(props.frame.time / 30),
                    ]),
                  ]
                    .sort((a, b) => a - b)
                    .map((n) => (
                      <option key={n} value={n}>
                        {n / 2} min ·{" "}
                        {n === 0
                          ? "Start"
                          : n === dischargePeak(props.series.frames)
                            ? "Peak"
                            : display(props.series.frames[n], "bileRelease") + "%/min"}
                      </option>
                    ))}
                </select>
              </>
            )}
            {depth.kind === "juice-path" && (
              <>
                <button className="depthBack" onClick={() => travelDuct((v) => !v)}>
                  {withJuice ? "Whole duct" : "With juice"}
                </button>
                {depth.target === "ductule" && !depth.parent.startsWith("acinus") && (
                  <button className="depthBack" onClick={() => study(address("acinus", props.view))}>
                    Acinus
                  </button>
                )}
                <button className="depthBack" onClick={props.follow}>
                  At opening
                </button>
              </>
            )}
            {depth.kind === "trypsin-start" && (
              <>
                <button className="depthBack" onClick={() => showActivation((v) => !v)}>
                  {atActivation ? "Whole pair" : "At the link"}
                </button>
                <button
                  className="depthBack"
                  aria-pressed={!!depth.blocked}
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "held", depth.target));
                  }}
                >
                  Keep link
                </button>
              </>
            )}
            {depth.kind === "muscle-amino" && (
              <button className="depthBack" onClick={() => study(address("ribosome", props.view))}>
                Open a ribosome
              </button>
            )}
            {depth.kind === "ribosome" && (
              <button className="depthBack" onClick={() => followUnit((v) => !v)}>
                {withUnit ? "Whole ribosome" : "Follow amino acid"}
              </button>
            )}
            {depth.kind === "lipase-cut" && (
              <button className="depthBack" onClick={() => seePocket((v) => !v)}>
                {pocket ? "Whole enzyme" : "At the pocket"}
              </button>
            )}
            {depth.kind === "pepsin" && (
              <button className="depthBack" onClick={() => showBond((v) => !v)}>
                {atBond ? "Whole enzyme" : "See the link"}
              </button>
            )}
            {depth.kind === "gland" && (
              <button className="depthBack" onClick={() => study(address("barrier", props.view))}>
                Protection
              </button>
            )}
            {depth.kind === "gland" && (
              <button className="depthBack" onClick={() => study(address("parietal", props.view))}>
                Acid cell
              </button>
            )}
            {depth.kind === "parietal" && (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  study(address("acid-gate", props.view));
                }}
              >
                One pump
              </button>
            )}
            {depth.kind === "acid-gate" && (
              <button
                className="depthBack"
                onClick={() => {
                  if (!atAcidGate) cut(100);
                  showAcidGate(!atAcidGate);
                }}
              >
                {atAcidGate ? "Full pump" : "Pocket view"}
              </button>
            )}
            {depth.kind === "insulin-capture" && (
              <>
                <button
                  className="depthBack"
                  onClick={() => seeCapture(atReceptor ? "whole-bud" : "follow-receptor")}
                >
                  {atReceptor ? "Full membrane" : "Follow receptor"}
                </button>
                <button className="depthBack" onClick={() => seeCapture(atCoat ? "whole-bud" : "outer-coat")}>
                  {atCoat ? "Cutaway" : "See coat"}
                </button>
              </>
            )}
            {depth.kind === "bsep" && (
              <>
                <button className="depthBack" onClick={() => seeBsep(!nearBsep)}>
                  {nearBsep ? "Full pump" : "View pocket"}
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "held", depth.target));
                  }}
                >
                  {depth.blocked ? "Allow pump" : "Hold pump"}
                </button>
              </>
            )}
            {depth.kind === "canaliculus" && (
              <>
                <button
                  className="depthBack"
                  onClick={() => seeGroove(grooveView === "canal-wall" ? "canal-section" : "canal-wall")}
                >
                  {grooveView === "canal-wall" ? "Both cells" : "At the pump"}
                </button>
                <button
                  className="depthBack"
                  onClick={() => seeGroove(grooveView === "follow-salt" ? "canal-section" : "follow-salt")}
                >
                  {grooveView === "follow-salt" ? "Both cells" : "Follow salt"}
                </button>
                <button className="depthBack" onClick={() => study(pumpStructure(props.view, depth.blocked))}>
                  Pump structure
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "held", depth.target));
                  }}
                >
                  {depth.blocked ? "Allow pump" : "Hold pump"}
                </button>
              </>
            )}
            {depth.canal !== undefined && (
              <button className="depthBack" onClick={() => study(address("canaliculus", props.view))}>
                Between cells
              </button>
            )}
            {depth.kind === "sinusoids" &&
              (depth.canal !== undefined && depth.replay ? (
                <>
                  <button
                    className="depthBack"
                    onClick={() => {
                      if (!atTract) setSector(Math.floor(depth.canal! / 4));
                      seeTract(!atTract);
                    }}
                  >
                    {atTract ? "Full lobule" : "See outlet"}
                  </button>
                  <button
                    className="depthBack"
                    onClick={() =>
                      study(
                        variant(
                          depth,
                          "trace",
                          "canal-" + (Math.floor(depth.canal! / 4) * 4 + ((depth.canal! + 1) % 4)),
                        ),
                      )
                    }
                  >
                    Next channel
                  </button>
                  <button className="depthBack" onClick={() => study(address(depth.kind, depth.parent))}>
                    All channels
                  </button>
                </>
              ) : depth.lobularCell ? (
                <>
                  {!depth.lumen && (
                    <button className="depthBack" onClick={() => seeLobuleCell(!rideLobule)}>
                      {rideLobule ? "Pull back" : "Travel with cell"}
                    </button>
                  )}
                  {(rideLobule || depth.lumen) && (
                    <button
                      className="depthBack"
                      onClick={() => {
                        seeLobuleCell(true);
                        study(variant(depth, depth.lumen ? "" : "inside", depth.target));
                      }}
                    >
                      {depth.lumen ? "Above channel" : "Enter channel"}
                    </button>
                  )}
                  {depth.lumen && depth.targetGroup === "side" ? (
                    <>
                      <button
                        className="depthBack"
                        onClick={() => {
                          const inlets = depth.lobularCell!.inlets;
                          const here = passed?.current ?? 0;
                          const selected = inlets.reduce((x, y) =>
                            Math.abs(y.at - here) < Math.abs(x.at - here) ? y : x,
                          );
                          seeLobuleCell(true);
                          study(address(depth.kind, depth.parent, "cell-" + selected.index), selected.join);
                        }}
                      >
                        Trace inlet
                      </button>
                      <button
                        className="depthBack"
                        onClick={() => {
                          const inlets = depth.lobularCell!.inlets;
                          const next = inlets.find((q) => q.at > (passed?.current ?? 0) + 0.023) ?? inlets[0];
                          study(props.view, next.at);
                        }}
                      >
                        Next inlet
                      </button>
                    </>
                  ) : (
                    <button
                      className="depthBack"
                      onClick={() =>
                        study(
                          variant(depth, depth.lumen ? "inside" : "", "cell-" + depth.lobularCell!.other),
                          passed?.current,
                        )
                      }
                    >
                      {depth.lobularCell.arterial ? "Via portal vein" : "Via artery"}
                    </button>
                  )}
                  <button
                    className="depthBack"
                    onClick={() => {
                      seeLobuleCell(false);
                      study(address(depth.kind, depth.parent));
                    }}
                  >
                    All channels
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="depthBack"
                    onClick={() => {
                      if (!atTract) setSector(Math.floor((depth.canal ?? 0) / 4));
                      seeTract(!atTract);
                    }}
                  >
                    {atTract ? "Full lobule" : "At the edge"}
                  </button>
                  {depth.insulinInflow ? (
                    <button
                      className="depthBack"
                      onClick={() => study(address("sinusoids", depth.parent, depth.target))}
                    >
                      Explore lobule
                    </button>
                  ) : (
                    <>
                      <button
                        className="depthBack"
                        onClick={() => {
                          seeLobuleCell(false);
                          study(
                            address(
                              depth.kind,
                              depth.parent,
                              depth.target === "artery" ? "cell-1" : "cell-0",
                            ),
                            0.069,
                          );
                        }}
                      >
                        One red cell
                      </button>
                      <button
                        className="depthBack"
                        onClick={() =>
                          study(
                            variant(
                              depth,
                              "trace",
                              "canal-" + (depth.canal ?? 4 * (atTract ? sector : 0) + 2),
                            ),
                          )
                        }
                      >
                        Trace bile
                      </button>
                    </>
                  )}
                </>
              ))}
            {coilStudy && (
              <>
                <button className="depthBack" onClick={() => lookCoil(!nearCoil)}>
                  {nearCoil ? "Full coil" : "One cell"}
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "held", depth.target));
                  }}
                >
                  {depth.blocked ? "Allow response" : "Hold response"}
                </button>
              </>
            )}
            {depth.kind === "acinus" && (
              <>
                <button className="depthBack" onClick={() => seeGranule(!atGranule)}>
                  {atGranule ? "Full acinus" : "One granule"}
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "held", depth.target));
                  }}
                >
                  {depth.blocked ? "Allow fusion" : "Hold fusion"}
                </button>
                {!depth.parent.startsWith("juice-path") && (
                  <button
                    className="depthBack"
                    onClick={() => {
                      if (props.id === "meal" && props.digestion?.mixed && fromSmallDuct(depth.parent)) {
                        travelDuct(true);
                        study(address("juice-path", props.view));
                      } else study(address("biliary", props.view, "juice"));
                    }}
                  >
                    Follow juice
                  </button>
                )}
              </>
            )}
            {(depth.kind === "beta-release" || depth.kind === "adh-release") && (
              <>
                <button className="depthBack" onClick={() => rideRelease(!rideGranule)}>
                  {rideGranule ? "See full step" : "Ride along"}
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "held", depth.target));
                  }}
                >
                  {depth.kind === "adh-release"
                    ? depth.blocked
                      ? "Send pulse"
                      : "No pulse"
                    : depth.blocked
                      ? "Allow fusion"
                      : "Hold this sac"}
                </button>
                {depth.kind === "adh-release" && !depth.blocked && (
                  <button
                    className="depthBack"
                    onClick={() => {
                      seeVas("adh-action");
                      study(address("v2", props.view));
                    }}
                  >
                    Follow ADH
                  </button>
                )}
              </>
            )}
            {depth.glycogen && (
              <>
                <button className="depthBack" onClick={() => travelWithUnit(!rideUnit)}>
                  {rideUnit ? "Whole branch" : "Follow sugar"}
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.glycogen?.split ? "" : "split", depth.target));
                  }}
                >
                  {depth.glycogen.split ? "Show storage" : "Show breakdown"}
                </button>
              </>
            )}
            {depth.kind === "lobule" && !depth.hepatocyte && (
              <button
                className="depthBack"
                onClick={() => {
                  const source = liverCellNumber(depth.target)
                    ? props.view
                    : address("lobule", depth.parent, liverCells[3]);
                  study(address("lobule", source));
                }}
              >
                Inside cell
              </button>
            )}
            {!!exchangingLiver && (
              <button
                type="button"
                className="depthBack primaryVisit"
                onClick={() => {
                  seeWindow("with-solute");
                  study(address("sinusoid-wall", props.view));
                }}
              >
                {exchangingLiver > 0 ? "Follow glucose in" : "Follow glucose out"}
              </button>
            )}
            {enteringMuscle?.sugar && (
              <button
                type="button"
                className="depthBack primaryVisit"
                onClick={() => {
                  // Revisit this particular carrier even if a comparison
                  // changes which sites receive extra GLUT4.
                  const ring = atFibre
                    ? fibreProbe
                    : glucoseSamples[Math.min(5, enteringMuscle.recruited - 1)];
                  deliveryAt.current = 0.76;
                  setSampleZoom("track-" + ring.id);
                  study(address("uptake", props.view, ring.id));
                }}
              >
                {atFibre && fibreProbe.index >= enteringMuscle.recruited
                  ? "Why outside?"
                  : "Follow glucose in"}
              </button>
            )}
            {(depth.kind === "lobule" || depth.kind === "reserve") && (
              <button
                className="depthBack branchButton"
                onClick={() => {
                  const split = releasingAt(props.frame, depth.kind === "reserve", depth.target);
                  study(address("branch-tip", props.view) + (split ? "~~split" : ""));
                }}
              >
                One branch
              </button>
            )}
            {depth.kind === "lobule" && !depth.hepatocyte && (
              <select
                className="microscope betaList"
                aria-label="Inspect a liver cell"
                value={
                  liverCellNumber(depth.target) ? depth.target : depth.target === "tissue" ? "tissue" : ""
                }
                onChange={(e) => study(address("lobule", depth.parent, e.target.value))}
              >
                <option value="">{depth.target ? "Clear" : "Pick cell"}</option>
                <option value="tissue">Liver cells</option>
                {liverCells.map((key, i) => (
                  <option key={key} value={key}>
                    Cell {i + 1}
                  </option>
                ))}
              </select>
            )}
            {depth.kind === "islet" && (
              <>
                <button
                  className="depthBack"
                  onClick={() =>
                    study(
                      variant(
                        depth,
                        depth.isletNetwork ? "" : "network",
                        depth.target === "pericytes" ? "blood" : depth.target,
                      ),
                    )
                  }
                >
                  {depth.isletNetwork ? "One channel" : "Whole islet"}
                </button>
                <button
                  className="depthBack"
                  onClick={() =>
                    study(address("beta-release", props.view), depth.isletBurst ? isletAt.current : undefined)
                  }
                >
                  One release
                </button>
                <select
                  className="microscope betaList"
                  aria-label="Inspect a beta cell"
                  value={betaNumber(depth.target) ? depth.target : depth.target === "beta" ? "beta" : ""}
                  onChange={(e) => study(variant(depth, depth.isletNetwork ? "network" : "", e.target.value))}
                >
                  <option value="">{depth.target ? "Clear" : "Pick cell"}</option>
                  <option value="beta">All beta cells</option>
                  {betaNames.map((key, i) => (
                    <option key={key} value={key}>
                      Cell {i + 1}
                    </option>
                  ))}
                </select>
              </>
            )}
            {depth.kind === "pancreas-cut" && (
              <>
                {(depth.targetGroup ?? depth.target) === "hormone" && (
                  <select
                    aria-label="Illustrative islet"
                    className="microscope"
                    style={{ maxWidth: "min(33vw,151px)" }}
                    value={depth.target}
                    onChange={(e) => study(variant(depth, depth.surfaceWall ? "wall" : "", e.target.value))}
                  >
                    <option value="hormone">All islets</option>
                    {isletSamples.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                )}
                {depth.targetGroup === "hormone" &&
                props.watch?.fromIslet &&
                props.watch.replay?.source?.id !== depth.target ? (
                  <button className="depthBack" onClick={() => props.watch?.fromIslet?.(depth.target)}>
                    Follow insulin
                  </button>
                ) : (
                  <button className="depthBack" onClick={() => study(address("acinus", props.view))}>
                    Acinus
                  </button>
                )}
                <button
                  className="depthBack"
                  onClick={() => study(address("islet", props.view) + "~~network")}
                >
                  Islet
                </button>
                <button className="depthBack" onClick={() => study(address("biliary", props.view, "juice"))}>
                  Secretions
                </button>
              </>
            )}
            {depth.kind === "liver-cut" && (
              <>
                <select
                  className="microscope"
                  style={{ maxWidth: "min(38vw,196px)" }}
                  aria-label="Inspect liver branch"
                  value={namedBranch(depth.target)?.[0] ?? ""}
                  onChange={(e) => study(variant(depth, depth.surfaceWall ? "wall" : "", e.target.value))}
                >
                  <option value="">All branches</option>
                  <BranchChoices section={depth} />
                </select>
                <button className="depthBack" onClick={() => study(lobuleFromSection(depth, props.view))}>
                  One lobule
                </button>
              </>
            )}
            {depth.kind === "sinusoids" &&
              depth.canal === undefined &&
              depth.portalCargo &&
              !depth.lobularCell && (
                <button
                  className="depthBack"
                  type="button"
                  data-tracer={depth.portalCargo}
                  onClick={() => {
                    trip.start(props.view);
                    props.followBlood();
                  }}
                >
                  Follow blood out
                  <ChevronRight size={13} />
                </button>
              )}
            {depth.kind === "sinusoids" &&
              depth.canal === undefined &&
              !depth.insulinInflow &&
              props.id === "meal" && (
                <button
                  className="depthBack"
                  data-tracer={depth.portalCargo}
                  onClick={() => study(address("sinusoid-wall", props.view))}
                >
                  {depth.portalCargo === "glucose"
                    ? "Track glucose"
                    : depth.portalCargo === "amino"
                      ? "Track amino acid"
                      : "Blood channel"}
                </button>
              )}
            {depth.canal !== undefined && depth.replay ? (
              <button className="depthBack" onClick={() => study(address("biliary", props.view, "hepatic"))}>
                Secretions
              </button>
            ) : depth.lobularCell ? null : depth.kind === "sinusoids" &&
              depth.parent === "body" &&
              props.id === "meal" ? (
              <button className="depthBack" onClick={() => study(address("insulin-capture", props.view))}>
                Insulin uptake
              </button>
            ) : (
              (depth.kind === "liver-cut" || depth.kind === "sinusoids") && (
                <>
                  {depth.portalCargo !== "amino" && (
                    <button className="depthBack" onClick={() => study(address("lobule", props.view))}>
                      Storage
                    </button>
                  )}
                  <button
                    className="depthBack"
                    onClick={() => study(address("biliary", props.view, "hepatic"))}
                  >
                    Secretions
                  </button>
                </>
              )
            )}
            {depth.kind === "chromaffin" && (
              <>
                <select
                  className="microscope"
                  aria-label="Magnify secretion"
                  value={cellSpot}
                  onChange={(e) => seeCellSpot(e.target.value)}
                >
                  <option value="adrenal-cell">Full cell</option>
                  <option value="nerve-tip">Nerve tip</option>
                  <option value="granule-pore">Release</option>
                </select>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "locked", depth.target));
                  }}
                >
                  {depth.blocked ? "Allow calcium" : "Block calcium"}
                </button>
              </>
            )}
            {depth.kind === "principal" && (
              <>
                <select
                  className="microscope"
                  aria-label="Magnify principal cell"
                  value={cellSide}
                  onChange={(e) => seeSide(e.target.value)}
                >
                  <option value="principal-cell">Both faces</option>
                  <option value="na-channel">ENaC</option>
                  <option value="na-pump">Pump</option>
                </select>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "locked", depth.target));
                  }}
                >
                  {depth.blocked ? "Restore ATP" : "Withhold ATP"}
                </button>
              </>
            )}

            {atLoop && (
              <span className="henleTitle">
                {depth.target === "descending"
                  ? "Water moves into salty tissue"
                  : depth.target === "ascending"
                    ? "Salt leaves. Water stays inside."
                    : depth.target === "interstitium"
                      ? "Salty fluid surrounds the loop"
                      : depth.target === "blood" || depth.target === "recovery"
                        ? "Vessels take up water"
                        : "Loop of Henle"}
              </span>
            )}
            {depth.kind === "nephron" &&
              !atLoop &&
              (depth.target === "tubule" || nephronSegments.some((s) => s.id === depth.target)) && (
                <select
                  className="kneeParts renalParts"
                  value={depth.target}
                  aria-label="Tubule segment"
                  onChange={(e) => study(address("nephron", depth.parent, e.target.value))}
                >
                  <option value="tubule">Whole tubule</option>
                  {nephronSegments.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              )}
            {depth.kind === "nephron" &&
              !atLoop &&
              (depth.target === "tubule" || depth.target === "distal") && (
                <button className="depthBack" onClick={() => study(address("distal", props.view))}>
                  Calcium
                </button>
              )}
            {depth.kind === "nephron" && depth.target === "duct" && (
              <button className="depthBack" onClick={() => study(address("principal", props.view))}>
                Salt pump
              </button>
            )}
            {depth.kind === "pept1" && (
              <>
                <select
                  className="microscope"
                  aria-label="Magnify PepT1"
                  value={peptideView}
                  onChange={(e) => setPeptideView(e.target.value)}
                >
                  <option value="peptide-cell">Full view</option>
                  <option value="peptide-pocket">Pocket</option>
                  <option value="peptide-release">Release</option>
                </select>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(variant(depth, depth.blocked ? "" : "locked", depth.target));
                  }}
                >
                  {depth.blocked ? "Release carrier" : "Hold closed"}
                </button>
              </>
            )}
            {depth.kind === "villus" &&
              !depth.transfer &&
              props.id === "meal" &&
              depth.target === "uptake" && (
                <button className="depthBack" onClick={() => study(address("pept1", props.view))}>
                  PepT1
                </button>
              )}
            {depth.esophagus && (
              <>
                <select
                  className="microscope"
                  aria-label="Esophagus example"
                  value={depth.esophagus.kind}
                  onChange={(e) => {
                    passed?.pause();
                    study(
                      variant(
                        depth,
                        e.target.value + (atFolds ? "-wall" : ""),
                        depth.target === "break" ? "" : depth.target,
                      ),
                    );
                  }}
                >
                  <option value="probe">pH only</option>
                  <option value="finding">+ Endoscopy</option>
                  <option value="symptom">Symptom only</option>
                  <option value="held">No reflux</option>
                </select>
                {!atFolds && (
                  <button className="depthBack" onClick={() => setInsideJunction(!insideJunction)}>
                    {insideJunction ? "Section" : "Look down"}
                  </button>
                )}
                <button
                  className="depthBack"
                  onClick={() =>
                    study(
                      variant(
                        depth,
                        depth.esophagus!.kind + (atFolds ? "" : "-wall"),
                        depth.target === "break" ? "lining" : depth.target,
                      ),
                    )
                  }
                >
                  {atFolds ? (insideJunction ? "Tube" : "Section") : "Wall detail"}
                </button>
              </>
            )}
            {depth.kind === "brush" && (
              <>
                <select
                  className="microscope"
                  aria-label="Magnify intestinal lining"
                  value={brushZoom}
                  onChange={(e) => setBrushZoom(e.target.value)}
                >
                  <option value="lining-cell">Full step</option>
                  <option value="maltase">Maltase</option>
                  <option value="sglt">SGLT1</option>
                </select>
                <button className="depthBack" onClick={() => study(sodiumAddress(depth, !depth.blocked))}>
                  {depth.blocked ? "Add sodium" : "No sodium"}
                </button>
              </>
            )}
            {depth.kind === "biliary" && (
              <button className="depthBack" onClick={() => study(address("bile-pouch", props.view))}>
                Open gallbladder
              </button>
            )}
            {depth.kind === "bile-pouch" && !depth.lumen && (
              <button className="depthBack" onClick={() => study(address("bile-pouch", props.view))}>
                Inside bile
              </button>
            )}
            {depth.kind === "bile-pouch" && depth.parent === "surface" && (
              <button className="depthBack" onClick={() => study(address("biliary", "", "reservoir"))}>
                Ducts
              </button>
            )}
            {depth.kind === "bile-pouch" &&
              !depth.lumen &&
              (props.digestion.mixed && props.id === "meal" ? (
                <>
                  <button className="depthBack" onClick={() => props.digestion.showStore(0)}>
                    Start meal
                  </button>
                  <button
                    className="depthBack"
                    onClick={() => props.digestion.showStore(dischargePeak(props.series.frames), true)}
                  >
                    Peak release
                  </button>
                  <button
                    className="depthBack"
                    onClick={() => props.digestion.showStore(props.series.frames.length - 1)}
                  >
                    2 hours
                  </button>
                </>
              ) : (
                <button
                  className="depthBack"
                  disabled={props.digestion.pending}
                  onClick={() => props.digestion.action(false)}
                >
                  Try mixed meal
                </button>
              ))}
            {depth.kind === "biliary" &&
              (organ === "pancreas" || organ === "gut" || organ === "liver" || organ === "gallbladder") &&
              !depth.parent.startsWith("bend") && (
                <button
                  className="depthBack"
                  onClick={() => {
                    seeBend("papilla");
                    study(address("bend", props.view + (organ !== "gut" ? "~" + organ : "")));
                  }}
                >
                  At outlet
                </button>
              )}
            {props.id === "meal" &&
              (depth.kind === "passage" ||
                (depth.kind === "biliary" && (organ === "pancreas" || organ === "gut"))) && (
                <button className="depthBack" onClick={() => study(address("proteolysis", props.view))}>
                  Trypsin
                </button>
              )}
            {(depth.kind === "smell-bulb" ||
              depth.kind === "smell-relay" ||
              depth.kind === "smell-contact") && (
              <>
                {depth.kind === "smell-relay" && (
                  <button
                    className="depthBack"
                    onClick={() => {
                      passed?.pause();
                      study(address("smell-contact", props.view));
                    }}
                  >
                    At contact
                  </button>
                )}
                {depth.kind === "smell-contact" && (
                  <button
                    className="depthBack"
                    aria-pressed={!!depth.held}
                    onClick={() => {
                      passed?.pause();
                      study(variant(depth, depth.held ? "" : "held", depth.target));
                    }}
                  >
                    {depth.held ? "Let go" : "Hold packet"}
                  </button>
                )}
                {depth.kind === "smell-bulb" && (
                  <>
                    <button
                      className="depthBack"
                      onClick={() => {
                        passed?.pause();
                        study(address("smell-relay", props.view));
                      }}
                    >
                      One relay
                    </button>
                    <button className="depthBack" onClick={() => seeBulb(!closeBulb)}>
                      {closeBulb ? "All bundles" : "At bulb"}
                    </button>
                  </>
                )}
                <button
                  className="depthBack pinchNose"
                  aria-pressed={!!depth.blocked}
                  onClick={() => {
                    passed?.pause();
                    study(toggleAroma(depth));
                  }}
                >
                  {depth.blocked ? "Open nose" : "Pinch nose"}
                </button>
              </>
            )}
            {depth.kind === "smell-cells" && (
              <>
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(address("smell-bulb", props.view));
                  }}
                >
                  To bulb
                </button>
                <button
                  className="depthBack"
                  onClick={() => placeSmell(smellView === "cilia" ? "smell-cells" : "cilia")}
                >
                  {smellView === "cilia" ? "Lining" : "At cilia"}
                </button>
                <button
                  className="depthBack"
                  onClick={() => placeSmell(smellView === "cribriform" ? "smell-cells" : "cribriform")}
                >
                  {smellView === "cribriform" ? "Lining" : "At bone"}
                </button>
                <button
                  className="depthBack pinchNose"
                  aria-pressed={!!depth.blocked}
                  onClick={() => {
                    passed?.pause();
                    study(toggleAroma(depth));
                  }}
                >
                  {depth.blocked ? "Open nose" : "Pinch nose"}
                </button>
              </>
            )}
            {(depth.kind === "taste-bud" || depth.kind === "taste-path") && (
              <>
                {depth.kind === "taste-path" && (
                  <button className="depthBack" onClick={() => inspectTaste(!atEar)}>
                    {atEar ? "Whole route" : "At ear"}
                  </button>
                )}
                {depth.kind === "taste-bud" && (
                  <>
                    <button
                      className="depthBack"
                      onClick={() => placeBud(budView === "taste-pore" ? "taste-bud" : "taste-pore")}
                    >
                      {budView === "taste-pore" ? "Whole bud" : "At pore"}
                    </button>
                    <button
                      className="depthBack"
                      onClick={() => placeBud(budView === "taste-fiber" ? "taste-bud" : "taste-fiber")}
                    >
                      {budView === "taste-fiber" ? "Whole bud" : "At nerve"}
                    </button>
                  </>
                )}
                <button
                  className="depthBack pinchNose"
                  aria-pressed={!!depth.blocked}
                  onClick={() => {
                    passed?.pause();
                    study(toggleTaste(depth));
                  }}
                >
                  {depth.blocked ? "Restore ATP" : "Hold ATP"}
                </button>
              </>
            )}
            {alongBranch ? (
              <>
                <BronchialRoutes route={alongBranch} choose={(id) => takeAirway(id, opening)} />
                <button
                  className="depthBack"
                  onClick={() => {
                    setTube("bore");
                    study(address("bronchiole", props.view));
                  }}
                >
                  Small airway
                </button>
              </>
            ) : inAirway ? (
              airLandmarks.map(([label, u]) => (
                <button
                  key={label}
                  className="depthBack"
                  aria-pressed={opening === u}
                  onClick={() => travelAir(u)}
                >
                  {label}
                </button>
              ))
            ) : (
              depth.kind === "air-entry" && (
                <>
                  {(
                    [
                      ["profile", "Head"],
                      ["nose", "At nose"],
                      ["throat", "Voice box"],
                      ["chest", "Whole breath"],
                    ] as const
                  ).map(([key, name]) => (
                    <button
                      key={key}
                      className="depthBack"
                      aria-pressed={depth.airwayView === key}
                      onClick={() => study(variant(depth, key === "profile" ? "" : key, ""))}
                    >
                      {name}
                    </button>
                  ))}
                </>
              )
            )}
            {depth.kind === "tears" && passed && (
              <>
                <button
                  className="depthBack"
                  aria-pressed={tearView === "tear-eye"}
                  onClick={() => showTears(tearView === "tear-eye" ? "tear-path" : "tear-eye")}
                >
                  {tearView === "tear-eye" ? "Full path" : "At eye"}
                </button>
                <button
                  className="depthBack"
                  aria-pressed={tearView === "tear-duct"}
                  onClick={() => showTears(tearView === "tear-duct" ? "tear-path" : "tear-duct")}
                >
                  {tearView === "tear-duct" ? "Full path" : "At duct"}
                </button>
                <button
                  className="depthBack pinchNose"
                  aria-pressed={!!depth.blocked}
                  onClick={() => {
                    passed.pause();
                    study(variant(depth, depth.blocked ? "" : "blocked", depth.target));
                  }}
                >
                  {depth.blocked ? "Open drains" : "Close drains"}
                </button>
              </>
            )}
            {depth.kind === "flavor" && passed && (
              <FlavorDial
                clock={passed}
                blocked={!!depth.blocked}
                toggle={() => study(variant(depth, depth.blocked ? "" : "pinched", depth.target))}
              />
            )}
            {depth.kind === "flavor" && (depth.target === "smell" || depth.target === "nerve") && (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  study(address("smell-cells", props.view));
                }}
              >
                Smell cells
              </button>
            )}
            {depth.kind === "flavor" && depth.target === "tongue" && (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  study(address("taste-bud", props.view));
                }}
              >
                Taste bud
              </button>
            )}
            {depth.kind === "chew" && depth.papilla && (
              <ParotidChoice
                mode={depth.collection ?? "example"}
                select={(mode) => {
                  passed?.pause();
                  study(chewAddress(depth, "opening", depth.target, mode));
                }}
              />
            )}
            {depth.kind === "chew" && (depth.target === "saliva" || depth.papilla) && (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  viewJaw(false);
                  study(chewAddress(depth, depth.papilla ? "" : "opening", depth.papilla ? "saliva" : ""));
                }}
              >
                {depth.papilla ? "At teeth" : "At opening"}
              </button>
            )}
            {depth.kind === "chew" && (depth.target === "saliva" || depth.papilla) ? (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  study(address("salivary", props.view));
                }}
              >
                Inside gland
              </button>
            ) : (
              depth.kind === "chew" && (
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    study(address("flavor", props.view));
                  }}
                >
                  Flavor
                </button>
              )
            )}
            {depth.kind === "chew" && (
              <button
                className="depthBack"
                onClick={() => {
                  viewJaw(false);
                  study(
                    chewAddress(
                      depth,
                      depth.cheek ? "" : "cheek",
                      depth.target === "saliva"
                        ? "saliva"
                        : depth.target === "buccal"
                          ? "cheek"
                          : depth.target === "cheek"
                            ? "buccal"
                            : "",
                    ),
                  );
                }}
              >
                {depth.cheek ? "At teeth" : "Jaw muscles"}
              </button>
            )}
            {depth.kind === "chew" && !depth.cheek && !depth.papilla && (
              <button className="depthBack" onClick={() => viewJaw((x) => !x)}>
                {aboveJaw ? "Side view" : "From above"}
              </button>
            )}
            {depth.kind === "chew" && (
              <button
                className="depthBack"
                onClick={() => {
                  passed?.pause();
                  study(address("amylase", props.view));
                }}
              >
                Split starch
              </button>
            )}
            {depth.kind === "chew" && maximized && (
              <button
                className="depthBack swallowBite"
                aria-label="Swallow this bite"
                onClick={() => {
                  props.clip?.pause();
                  props.startSwallow(props.view);
                }}
              >
                Swallow<span> this bite</span>
              </button>
            )}
            {props.id === "meal" &&
              !depth.transfer &&
              (depth.kind === "villus" && ["brush", "epithelium", "uptake"].includes(depth.target) ? (
                <button
                  className="depthBack"
                  onClick={() =>
                    study(depth.parent.startsWith("brush") ? depth.parent : address("brush", props.view))
                  }
                >
                  Enter lining
                </button>
              ) : (
                (depth.kind === "villus" ||
                  (depth.kind === "biliary" && (organ === "pancreas" || organ === "gut"))) && (
                  <button className="depthBack" onClick={() => study(address("pan-amylase", props.view))}>
                    Amylase
                  </button>
                )
              ))}
            {(depth.kind === "amylase" || depth.kind === "pan-amylase") && (
              <button className="depthBack" onClick={() => study(enzymeAddress(depth, !depth.blocked))}>
                {depth.blocked ? "Turn cutting on" : "Turn cutting off"}
              </button>
            )}
            {depth.kind === "reserve" && props.id === "meal" && (
              <button
                className="depthBack membraneEntry"
                onClick={() => study(address("uptake", props.view))}
              >
                Membrane
              </button>
            )}
            {delivery && (
              <select
                className="microscope"
                aria-label="Magnify muscle membrane"
                value={sampleZoom}
                onChange={(e) => {
                  const value = e.target.value;
                  if (trackedGlucose(value)) deliveryAt.current = Math.max(0.76, deliveryAt.current);
                  setSampleZoom(value);
                }}
              >
                <option value="cycle">Full cycle</option>
                <option value="binding">Binding</option>
                <option value="cell-signal">Signal view</option>
                <option value="transport">Transport</option>
                {ringViews.map(
                  (s) =>
                    s && (
                      <option key={s.id} value={s.id}>
                        At ring {s.index + 1}
                      </option>
                    ),
                )}
                {ringViews.map(
                  (s) =>
                    s && (
                      <option key={"track-" + s.id} value={"track-" + s.id}>
                        Track ring {s.index + 1}
                      </option>
                    ),
                )}
              </select>
            )}
            {airDuct ? (
              <>
                {mouth ? (
                  <button
                    className="depthBack"
                    onClick={() => {
                      if (wallCell) study(address("alveoli", depth.parent, "pocket-" + mouth));
                      seeMouth(0);
                    }}
                  >
                    Back out
                  </button>
                ) : (
                  <>
                    <button className="depthBack" onClick={() => seeDuct(!lookDuct)}>
                      {lookDuct ? "Section" : "Look down"}
                    </button>
                    {airPocket > 0 && (
                      <button className="depthBack membraneEntry" onClick={() => seeMouth(airPocket)}>
                        At rim
                      </button>
                    )}
                  </>
                )}
                {mouth > 0 && airPocket > 0 && airPocket !== mouth && (
                  <button className="depthBack" onClick={() => seeMouth(airPocket)}>
                    At rim
                  </button>
                )}
                <button
                  className="depthBack"
                  onClick={() => study(address("air-sac", props.view, wallCell ? "red-" + wallCell : ""))}
                >
                  Air sac ›
                </button>
              </>
            ) : airway ? (
              <>
                <select
                  className="microscope"
                  aria-label="Airway viewpoint"
                  value={tubeView}
                  onChange={(e) => airwayAngle(e.target.value)}
                >
                  <option value="section">Section</option>
                  <option value="bore">Look down</option>
                  <option value="lining">Lining view</option>
                  <option value={"film-" + (profileDust || filmAnchor)}>Side view</option>
                  <option value={ridingDust ? tubeView : "dust-" + rideAnchor}>Ride dust</option>
                </select>
                <button
                  className={depth.targetGroup === "sacs" ? "depthBack primaryVisit" : "depthBack"}
                  title={
                    depth.targetGroup === "sacs"
                      ? "Follow the " + depth.target + " branch"
                      : "Inspect an alveolar duct"
                  }
                  onClick={() => {
                    seeMouth(0);
                    seeDuct(downTube);
                    const origin =
                      downTube && through
                        ? variant(depth, depth.blocked ? "still" : "", through.arm)
                        : props.view;
                    study(address("alveoli", origin));
                  }}
                >
                  Duct
                </button>
                <button className="depthBack" onClick={() => study(address("air-sac", props.view))}>
                  Air sac ›
                </button>
              </>
            ) : props.sound?.micro ? (
              <>
                <select
                  className="microscope"
                  aria-label="Magnify sensory structure"
                  value={props.sound.detail}
                  onChange={(e) => props.sound?.magnify(e.target.value)}
                >
                  <option value="patch">All rows</option>
                  <option value="inner">Inner cell</option>
                  <option value="tips">Tips</option>
                  <option value="contact">Synapse</option>
                </select>
                <button
                  className="depthBack"
                  onClick={() => props.sound?.transmit(!props.sound.f.hair.release)}
                >
                  {props.sound.f.hair.release ? "Release on" : "Release off"}
                </button>
              </>
            ) : props.sound ? (
              <>
                {depth.kind === "cochlea" && (
                  <button
                    className="depthBack"
                    onClick={() =>
                      props.sound?.pin(props.sound?.site === undefined ? props.sound?.f.hz : undefined)
                    }
                  >
                    {props.sound.site === undefined ? "Pin pitch" : "Unpin"}
                  </button>
                )}
                {props.sound.duct && (
                  <button className="depthBack" onClick={() => zoomFloor(!atFloor)}>
                    {atFloor ? "Whole turn" : "At floor"}
                  </button>
                )}
                {depth.kind === "cochlea" && (
                  <button className="depthBack" onClick={() => study(address("cochlear-duct", props.view))}>
                    Open turn
                  </button>
                )}
                {(depth.kind === "cochlea" || props.sound.duct) && (
                  <button className="depthBack" onClick={() => study(address("hair", props.view))}>
                    Hair cells
                  </button>
                )}
                {depth.kind === "ear" && (
                  <button className="depthBack" onClick={() => study(address("balance", props.view))}>
                    Balance
                  </button>
                )}
                {depth.kind === "ear" && (
                  <button className="depthBack" onClick={() => study(address("cochlea", props.view))}>
                    Cochlea
                  </button>
                )}
                <button className="depthBack" onClick={() => props.sound?.compare(!props.sound.f.linked)}>
                  {props.sound.f.linked ? "Joint intact" : "Joint apart"}
                </button>
              </>
            ) : props.lensControl ? (
              <>
                {depth.kind === "cone-signal" ? (
                  <>
                    <button
                      className="depthBack"
                      aria-pressed={signalCone(depth) === onStripe}
                      onClick={() => study(compareCone(depth, false))}
                    >
                      On stripe
                    </button>
                    <button
                      className="depthBack"
                      aria-pressed={signalCone(depth) === inGap}
                      onClick={() => study(compareCone(depth, true))}
                    >
                      In gap
                    </button>
                    <button className="depthBack" onClick={props.lensControl.match}>
                      Focus
                    </button>
                    <button
                      className="depthBack"
                      onClick={() => props.lensControl?.set(props.lensControl.near ? 91 : 9)}
                    >
                      Soften
                    </button>
                  </>
                ) : (
                  <TargetDistance s={props.lensControl} cones={depth.kind === "cones"} />
                )}
                {depth.kind === "fundus" && (
                  <button className="depthBack" onClick={() => study(address("cones", props.view))}>
                    Cone cells
                  </button>
                )}
                {depth.kind === "focus" && (
                  <button className="depthBack" onClick={() => study(address("fundus", props.view))}>
                    See retina
                  </button>
                )}
              </>
            ) : props.light ? (
              <>
                <button
                  className="depthBack"
                  onClick={() => study(address(depth.kind === "eyes" ? "optic" : "eyes", depth.parent))}
                >
                  {depth.kind === "eyes" ? "Circuit" : "Pupils"}
                </button>
                {depth.kind === "eyes" && (
                  <button
                    className="depthBack"
                    aria-label="Inside right eye"
                    onClick={() => study(address("focus", props.view))}
                  >
                    Inside
                  </button>
                )}
                <button
                  className="depthBack"
                  onClick={() => props.light?.point(props.light.f.lit === "left" ? "right" : "left")}
                  title="Switch the illuminated eye"
                >
                  {props.light.f.lit === "right" ? "Right light" : "Left light"}
                </button>
                <button
                  className="depthBack"
                  onClick={() =>
                    props.light?.compare(
                      props.light.f.block === "none"
                        ? "input"
                        : props.light.f.block === "input"
                          ? "return"
                          : "none",
                    )
                  }
                  title="Change the pathway on the right side"
                >
                  {props.light.f.block === "none"
                    ? "Intact"
                    : props.light.f.block === "input"
                      ? "No input"
                      : "No return"}
                </button>
              </>
            ) : props.reflex ? (
              <>
                <button
                  className="depthBack"
                  onClick={() => study(address(depth.kind === "tap" ? "spinal" : "tap", depth.parent))}
                >
                  {depth.kind === "tap" ? "Nerve view" : "See leg"}
                </button>
                <button className="depthBack" onClick={() => props.reflex?.compare(!props.reflex.f.relay)}>
                  Relay {props.reflex.f.relay ? "on" : "off"}
                </button>
              </>
            ) : band ? (
              pulling ? (
                <>
                  <button
                    className="depthBack"
                    onClick={() => {
                      props.freeze();
                      contraction.current = 0;
                    }}
                  >
                    Relax
                  </button>
                  <button
                    className="depthBack"
                    onClick={() => {
                      props.freeze();
                      contraction.current = depth.target === "atp" ? 0.31 : 0.47;
                    }}
                  >
                    {depth.target === "atp" ? "Show ATP" : "Pull"}
                  </button>
                </>
              ) : (
                <span>One sarcomere · illustrative</span>
              )
            ) : depth.elbow ? (
              depth.elbow.turn !== undefined ? (
                <>
                  <button
                    className="depthBack"
                    aria-pressed={depth.target === "radius"}
                    onClick={() => study(targetAddress(depth, "radius"))}
                  >
                    Radius
                  </button>
                  <button
                    className="depthBack"
                    aria-pressed={depth.target === "ulna"}
                    onClick={() => study(targetAddress(depth, "ulna"))}
                  >
                    Ulna
                  </button>
                  <button
                    className="depthBack"
                    aria-pressed={depth.target === "thumb"}
                    onClick={() => study(targetAddress(depth, "thumb"))}
                  >
                    Thumb
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="depthBack"
                    onClick={() => study(variant(depth, depth.elbow!.zoom ? "" : "joint", depth.target))}
                  >
                    {depth.elbow.zoom ? "Full arm" : "Elbow joint"}
                  </button>
                  <button
                    className="depthBack"
                    onClick={() =>
                      study(
                        variant(
                          { ...depth, parent: props.view },
                          "turn",
                          [
                            "radius",
                            "ulna",
                            "supinator",
                            "pronators",
                            "membrane",
                            "quadratus",
                            "wrist",
                            "hand",
                          ].includes(depth.target)
                            ? depth.target
                            : "",
                        ),
                      )
                    }
                  >
                    Turn palm
                  </button>
                  <button
                    className="depthBack armQuick"
                    aria-pressed={depth.target === "biceps"}
                    onClick={() => study(targetAddress(depth, "biceps"))}
                  >
                    Biceps
                  </button>
                  <button
                    className="depthBack armQuick"
                    aria-pressed={depth.target === "triceps"}
                    onClick={() => study(targetAddress(depth, "triceps"))}
                  >
                    Triceps
                  </button>
                </>
              )
            ) : props.knee && depth.kind === "menisci" ? (
              <>
                {(
                  [
                    ["Slice inner", 100],
                    ["Slice outer", 43],
                  ] as const
                ).map(([label, at]) => (
                  <button
                    key={label}
                    className="depthBack"
                    onClick={() => {
                      cut(at);
                      study(address("joint", unpackStudy(depth.parent).parent));
                    }}
                  >
                    {label}
                  </button>
                ))}
              </>
            ) : props.knee ? (
              <>
                {onLegBone && (
                  <button
                    className="depthBack"
                    onClick={() => {
                      props.knee?.seek(props.knee.f.flexion);
                      boneField(true);
                      boneZoom(false);
                      study(address("remodel", props.view));
                    }}
                  >
                    Bone tissue
                  </button>
                )}
                {depth.kind === "joint" && !onLegBone && (
                  <button className="depthBack" onClick={() => study(address("menisci", props.view))}>
                    Above shin
                  </button>
                )}
                <button
                  className="depthBack"
                  onClick={() =>
                    study(address(depth.kind === "joint" ? "knee" : "joint", depth.parent, depth.target))
                  }
                >
                  {depth.kind === "joint" ? "Full leg" : "Joint view"}
                </button>
                {!onLegBone && (
                  <>
                    <button className="depthBack" onClick={() => study(address("tap", props.view))}>
                      Tap tendon
                    </button>
                    <button className="depthBack" onClick={() => study(address("sarcomere", props.view))}>
                      Sarcomere
                    </button>
                  </>
                )}
              </>
            ) : props.colon ? (
              depth.cellFuel ? (
                depth.kind === "crista" ? (
                  <button className="depthBack" onClick={() => study(address("synthase", props.view))}>
                    ATP motor
                  </button>
                ) : (
                  <button className="depthBack" onClick={() => study(motorAddress(depth, !depth.noGradient))}>
                    {depth.noGradient ? "Restore gradient" : "Remove gradient"}
                  </button>
                )
              ) : depth.kind === "flora" ? (
                <>
                  {depth.fuelStep ? (
                    <>
                      <button
                        className="depthBack"
                        onClick={() => {
                          props.clip?.seek(atColonocyte ? 0.117 : 0.976);
                          if (depth.target) study(targetAddress(depth, depth.target));
                        }}
                      >
                        {atColonocyte ? "Food edge" : "See cell"}
                      </button>
                      {atColonocyte && depth.target === "mitochondria" ? (
                        <button
                          className="depthBack"
                          onClick={() =>
                            study(
                              address("crista", props.view + "~" + (props.clip?.current ?? 0.976).toFixed(5)),
                            )
                          }
                        >
                          One fold
                        </button>
                      ) : (
                        <span className="waterStage">
                          {Math.floor(props.colon.minute / 60)}h{" "}
                          {String(props.colon.minute % 60).padStart(2, "0")}m · held
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      {props.colon.f.breakdown > 0 && (
                        <button
                          className="depthBack"
                          onClick={() =>
                            study(
                              variant(
                                {
                                  ...depth,
                                  parent: depth.parent.startsWith("flora~") ? depth.parent : props.view,
                                },
                                "product",
                                "",
                              ),
                            )
                          }
                        >
                          Follow fuel
                        </button>
                      )}
                      {!depth.parent.startsWith("colon-wall") && (
                        <button
                          className="depthBack"
                          onClick={() => study(address("colon-wall", props.view))}
                        >
                          Water uptake
                        </button>
                      )}
                      <button className="depthBack" onClick={props.colon.tag}>
                        {props.colon.f.withFibre ? "Remove fibre" : "Add fibre"}
                      </button>
                      {!props.colon.f.breakdown && props.colon.f.withFibre && (
                        <button className="depthBack" onClick={() => props.colon?.seek(360)}>
                          Go to 6h
                        </button>
                      )}{" "}
                    </>
                  )}{" "}
                </>
              ) : (
                <>
                  {" "}
                  {depth.kind === "colon-wall" ? (
                    <>
                      {!depth.waterStep && !depth.parent.startsWith("flora") && (
                        <button className="depthBack" onClick={() => study(address("flora", props.view))}>
                          Microbes
                        </button>
                      )}
                      {!!props.colon.f.uptake &&
                        (depth.waterStep ? (
                          <button
                            className={"depthBack waterStage crossPlay" + (opening < 36 ? " saltStage" : "")}
                            type="button"
                            onClick={waterPlayback.toggle}
                            aria-label={
                              waterPlayback.playing
                                ? "Pause water crossing"
                                : opening === 100
                                  ? "Replay water crossing"
                                  : "Play water crossing"
                            }
                            title={waterPlayback.playing ? "Pause here" : "Watch the crossing at this hour"}
                          >
                            {waterPlayback.playing ? (
                              <Pause size={12} fill="currentColor" aria-hidden />
                            ) : (
                              <Play size={12} fill="currentColor" aria-hidden />
                            )}
                            {opening === 100
                              ? "Watch again"
                              : opening < 36
                                ? "Salt moves in"
                                : opening < 72
                                  ? "Water follows"
                                  : "Into the vessel"}
                          </button>
                        ) : (
                          <button
                            className="depthBack waterWay"
                            onClick={() => study(variant({ ...depth, parent: props.view }, "cross", ""))}
                          >
                            One crossing
                          </button>
                        ))}
                      {!props.colon.f.uptake && (
                        <button className="depthBack" onClick={() => props.colon?.seek(360)}>
                          Go to 6h
                        </button>
                      )}
                    </>
                  ) : depth.kind === "colon-path" ? (
                    inColon ? (
                      <button className="depthBack" onClick={() => study(address("flora", props.view))}>
                        Microbes
                      </button>
                    ) : (
                      <>
                        <button
                          className="depthBack"
                          onClick={() => study(variant({ ...depth, parent: props.view }, "inside", ""))}
                        >
                          Ride inside
                        </button>
                        <button className="depthBack" onClick={() => study(address("colon", props.view))}>
                          Open sample
                        </button>
                      </>
                    )
                  ) : (
                    <>
                      {!depth.parent.startsWith("colon-path") && (
                        <button
                          className="depthBack"
                          onClick={() => study(address("colon-path", depth.parent))}
                        >
                          Whole colon
                        </button>
                      )}
                      <button className="depthBack" onClick={() => study(address("flora", props.view))}>
                        Microbes
                      </button>
                    </>
                  )}
                  {(inColon || depth.kind === "colon") && (
                    <button
                      aria-label="Water uptake"
                      className="depthBack waterWay"
                      onClick={() => study(address("colon-wall", props.view))}
                    >
                      <span>Water </span>uptake
                    </button>
                  )}
                  <div className="responseChoice" role="group" aria-label="Time in colon">
                    {[false, true].map((short) => (
                      <button
                        key={String(short)}
                        aria-label={short ? "8 hours" : "20 hours"}
                        aria-pressed={props.colon?.f.fast === short}
                        onClick={() => props.colon?.compare(short)}
                      >
                        {short ? "8" : "20"}
                        <span className="hoursName"> hours</span>
                        <span className="hoursMini">h</span>
                      </button>
                    ))}
                  </div>
                </>
              )
            ) : swallowing ? (
              <div className="responseChoice swallowZoom" role="group" aria-label="Swallow viewpoint">
                {props.swallow?.wall ? (
                  <>
                    <button
                      className="replayThroat"
                      onClick={() => {
                        const replay = props.swallow!;
                        replay.seek(replay.frame);
                        replay.lookAt(replay.wallFrom);
                        study(address("swallow", depth.parent, "tube"));
                      }}
                    >
                      ‹ Back to swallow
                    </button>
                    {(
                      [
                        [57, "Upper"],
                        [130, "Middle"],
                        [202, "Lower"],
                      ] as const
                    ).map(([u, label]) => (
                      <button
                        key={u}
                        aria-pressed={props.swallow?.level === u}
                        onClick={() => {
                          const replay = props.swallow!;
                          replay.seek(replay.frame);
                          replay.anchorAt(u);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </>
                ) : zoomAt === "filling" ? (
                  <>
                    <button onClick={() => lookAt(props.swallow?.previous ?? "route")}>‹ One swallow</button>
                    <button onClick={() => props.swallow?.seeInside(!receivingView)}>
                      {receivingView ? "Cutaway" : "Watch inside"}
                    </button>
                    <button className="replayThroat" onClick={props.follow}>
                      Digestion at 0:00 →
                    </button>
                  </>
                ) : (
                  <>
                    {(
                      [
                        ["route", "Route"],
                        ["follow", "Follow"],
                        ["oral", "Mouth"],
                        ["throat", "Throat"],
                        ["chest", "Chest"],
                        ["entrance", "Inlet view"],
                      ] as const
                    ).map(([name, label]) => (
                      <button
                        key={name}
                        aria-pressed={
                          name === zoomAt ||
                          (name === "throat" && zoomAt === "under-folds") ||
                          (name === "follow" && zoomAt === "with-bite")
                        }
                        onClick={() => lookAt(name)}
                      >
                        {label}
                      </button>
                    ))}
                    {(zoomAt === "throat" || zoomAt === "under-folds") && props.swallow ? (
                      <button className="replayThroat" onClick={props.swallow.replayThroat}>
                        {props.swallow.brief && props.swallow.playing ? "Pause" : "Slow replay"}
                      </button>
                    ) : ["route", "follow", "oral", "with-bite"].includes(zoomAt) ? (
                      <button
                        className="replayThroat"
                        onClick={() => lookAt(zoomAt === "with-bite" ? biteReturn.current : "with-bite")}
                      >
                        {zoomAt === "with-bite" ? "Outside" : "Ride inside"}
                      </button>
                    ) : (
                      <button className="toReflux" onClick={() => study(address("reflux", props.view))}>
                        Reflux
                      </button>
                    )}
                  </>
                )}
              </div>
            ) : protein || depth.kind === "biliary" || depth.kind === "mixing" ? (
              props.digestion.mixed ? (
                <div
                  className="responseChoice heatChoice"
                  role="group"
                  aria-label={protein ? "Intestinal protease activity" : "Intestinal lipase activity"}
                >
                  {[false, true].map((half) => (
                    <button
                      key={String(half)}
                      disabled={props.digestion.pending}
                      aria-pressed={!oilPair && props.digestion.half === half}
                      onClick={() => {
                        if (depth.oilPair) study(variant(depth, "", depth.target));
                        if (props.digestion.half !== half) props.digestion.action(half);
                      }}
                    >
                      {half ? (protein ? "Half protease" : "Half lipase") : "Usual"}
                    </button>
                  ))}
                  {depth.kind === "mixing" && (
                    <button
                      type="button"
                      aria-pressed={oilPair}
                      disabled={props.digestion.pending}
                      onClick={() => {
                        if (!props.digestion.half) props.digestion.action(true);
                        if (!depth.oilPair) study(variant(depth, "pair", depth.target));
                      }}
                    >
                      Compare both
                    </button>
                  )}
                </div>
              ) : (
                <button
                  className="depthBack"
                  disabled={props.digestion.pending}
                  onClick={() => props.digestion.action(false)}
                >
                  Try mixed meal
                </button>
              )
            ) : depth.kind === "villus" ? (
              depth.transfer ? (
                <>
                  {nutrients.length > 1 && (
                    <select
                      className="microscope"
                      aria-label="Material to follow"
                      value={depth.transfer}
                      onChange={(e) => {
                        passed?.pause();
                        followNutrient(e.target.value as Crossing);
                      }}
                    >
                      {nutrients.map((k) => (
                        <option key={k} value={k}>
                          {uptakeKinds[k].name}
                        </option>
                      ))}
                    </select>
                  )}
                  <button className="depthBack" onClick={() => trackNutrient(!ride)}>
                    {ride ? "Whole villus" : "Travel with it"}
                  </button>
                  <button
                    className="depthBack"
                    onClick={() => {
                      passed?.pause();
                      trackNutrient(false);
                      study(variant(depth, "", ""));
                    }}
                  >
                    End replay
                  </button>
                </>
              ) : (
                <>
                  {tipNutrients.length > 0 && (
                    <button
                      className="depthBack membraneEntry"
                      onClick={() => followNutrient(tipNutrients[0])}
                    >
                      Follow uptake
                    </button>
                  )}
                  {props.id !== "drink" && (
                    <button className="depthBack" onClick={() => study(address("lymph", props.view))}>
                      Lymph route
                    </button>
                  )}
                </>
              )
            ) : depth.kind === "adipose" && !depth.lipaseSite ? (
              <button
                className="depthBack"
                onClick={() => study(variant(depth, "site-" + (lipaseTarget(depth.target) || 5), ""))}
              >
                Open lipase site
              </button>
            ) : depth.kind === "lymph" ? (
              <>
                <button className="depthBack" onClick={() => setNeck(!neck)}>
                  {neck ? "Full route" : "Junction view"}
                </button>
                {props.id === "meal" && props.digestion.mixed && props.frame.lymphOutflow > 0 && (
                  <button className="depthBack" onClick={() => study(address("lymph-valve", props.view))}>
                    Open junction
                  </button>
                )}
                <button className="depthBack" onClick={() => study(address("adipose", props.view))}>
                  Fat cell
                </button>
              </>
            ) : depth.kind === "synthase" ? (
              <>
                <button className="depthBack" onClick={() => study(motorAddress(depth, !depth.noGradient))}>
                  {depth.noGradient ? "Restore gradient" : "Remove gradient"}
                </button>
                <button className="depthBack" onClick={() => study(address("sarcomere", props.view))}>
                  ATP use
                </button>
              </>
            ) : depth.kind === "mitochondrion" || depth.kind === "crista" ? (
              <>
                {depth.kind === "mitochondrion" && (
                  <button className="depthBack" onClick={() => study(address("crista", props.view))}>
                    One fold
                  </button>
                )}
                <button className="depthBack" onClick={() => study(address("synthase", props.view))}>
                  Open motor
                </button>
              </>
            ) : arch ? (
              <>
                <button className="depthBack" onClick={() => inspectValve(false)}>
                  Ejection
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    const c = beatCycle.current,
                      t = c && recoilPhase(c);
                    if (t != null) setHeartTime(t);
                  }}
                >
                  Recoil
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    showOrigins("");
                    if (atBulb && leafletGroup(depth.target) === "aortic")
                      study(address("aorta", depth.parent, "aortic"));
                    else if (!atBulb && depth.target && depth.target !== "lv" && depth.target !== "aortic")
                      study(address("aorta", depth.parent));
                    travelArch(undefined);
                    showBulb(!atBulb);
                  }}
                >
                  {atBulb ? "Full arch" : "At valve"}
                </button>
                <button className="depthBack supplyLink" onClick={showSupply}>
                  {atOrigins ? "Full arch" : "Coronaries"}
                </button>
              </>
            ) : atrialWall ? (
              <>
                <button className="depthBack" onClick={() => faceAtrium(false)}>
                  Inlets
                </button>
                <button className="depthBack" onClick={() => setHeartTime(0.24)}>
                  Relaxed
                </button>
                <button
                  className="depthBack"
                  onClick={() => {
                    const c = beatCycle.current;
                    if (c) setHeartTime(atrialPeak(c));
                  }}
                >
                  Squeeze
                </button>
              </>
            ) : systemic ? (
              <>
                <button className="depthBack" aria-pressed={veinAt === 0} onClick={() => approachVein(0)}>
                  Above
                </button>
                <button className="depthBack" aria-pressed={veinAt === 0.5} onClick={() => approachVein(0.5)}>
                  Both
                </button>
                <button className="depthBack" aria-pressed={veinAt === 1} onClick={() => approachVein(1)}>
                  Below
                </button>
                <button className="depthBack" onClick={() => faceAtrium(true)}>
                  Wall
                </button>
              </>
            ) : inlets ? (
              <>
                {(["la-left", "la-right"] as const).map((side) => (
                  <button
                    className="depthBack"
                    key={side}
                    aria-pressed={pair === side}
                    onClick={() => {
                      approachVein(0.5);
                      showPairOfVeins(side);
                      if (depth.target) study(address("vein-mouths", depth.parent));
                    }}
                  >
                    {side === "la-left" ? "Left pair" : "Right pair"}
                  </button>
                ))}
                <button className="depthBack" onClick={() => approachVein(0.5)}>
                  Center
                </button>
              </>
            ) : lungLoop || outlet ? (
              <>
                {lungLoop && depth.targetGroup && (
                  <button type="button" className="depthBack" onClick={() => framePulmonary.current()}>
                    {depth.airPair ? "Fit pair" : "Fit branch"}
                  </button>
                )}
                {lungLoop && companionAirway(depth.target) && (
                  <button
                    type="button"
                    className="depthBack"
                    aria-pressed={!!depth.airPair}
                    onClick={() => study(variant(depth, depth.airPair ? "" : "pair", depth.target))}
                  >
                    {depth.airPair ? "Hide airway" : "With airway"}
                  </button>
                )}
                {depth.airPair ? (
                  <>
                    {[
                      ["Inhale", 0.22],
                      ["Exhale", 0.72],
                    ].map(([name, t]) => (
                      <button
                        className="depthBack"
                        key={name}
                        onClick={() => {
                          airPhase.current = Number(t);
                          live.current.moving = false;
                          props.freeze();
                        }}
                      >
                        {name}
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    {(posterior || (fromLung && depth?.targetGroup)) && !outlet ? (
                      <button className="depthBack" onClick={enterInlets}>
                        Inlets
                      </button>
                    ) : (
                      <button
                        className="depthBack"
                        onClick={() => {
                          const c = beatCycle.current;
                          if (c) setHeartTime(sectionAt(c, "rv", false)!.phase);
                        }}
                      >
                        Eject
                      </button>
                    )}
                    <button
                      className="depthBack"
                      onClick={() => {
                        const c = beatCycle.current,
                          t = c && pulmonaryRest(c);
                        if (t != null) setHeartTime(t);
                      }}
                    >
                      Relax
                    </button>
                  </>
                )}
                <button
                  className="depthBack"
                  onClick={() => {
                    if (outlet) {
                      if (depth.target) study(address("lung-outlet", depth.parent));
                      faceValve(!valveView);
                      travelTrunk(0.5);
                      return;
                    }
                    if (depth.target && !depth.targetGroup && !["left", "right"].includes(depth.target))
                      study(address("lung-loop", depth.parent));
                    turnChest(!posterior);
                  }}
                >
                  {outlet
                    ? valveView
                      ? "Face split"
                      : "Face valve"
                    : posterior
                      ? "Front view"
                      : "From behind"}
                </button>
              </>
            ) : branchMap ? (
              <>
                {archExits.map(({ id, label }) => (
                  <button
                    className="depthBack"
                    key={id}
                    aria-pressed={depth.target === id}
                    onClick={() => study(targetAddress(depth, depth.target === id ? "" : id))}
                  >
                    {label}
                  </button>
                ))}
              </>
            ) : returning ? (
              <>
                <button className="depthBack" aria-pressed={atCava} onClick={() => seeCava(!atCava)}>
                  {atCava ? "Full route" : "At inlet"}
                </button>
                <button
                  className="depthBack"
                  onClick={() => study(address("chambers", props.view, depth.target === "rv" ? "rv" : "ra"))}
                >
                  Inside heart
                </button>
              </>
            ) : onBed ? (
              <button
                className="depthBack primaryVisit"
                onClick={() => study(address("myocyte", props.view))}
              >
                Heart cell
              </button>
            ) : inBand ? (
              <>
                {bandSteps.map((step) => (
                  <button
                    className="depthBack"
                    key={step}
                    data-band-step={step}
                    onClick={() => {
                      const c = beatCycle.current;
                      if (c) setHeartTime(bandStop(c, step, myocyteSide === "rv"));
                    }}
                  >
                    {step}
                  </button>
                ))}
                <span className="bandCue" />
              </>
            ) : inMyocyte ? (
              <>
                <button className="depthBack" onClick={() => cellAt(true)}>
                  Stretched
                </button>
                <button className="depthBack" onClick={() => cellAt(false)}>
                  Shortened
                </button>
              </>
            ) : onSection ? (
              <>
                <button className="depthBack" onClick={() => study(coronaryAddress(depth, !throughCoronary))}>
                  {throughCoronary ? "Open wall" : "Ride inside"}
                </button>
                {depth.coronaryExample && (depth.target === "cap" || depth.target === "plaque") ? (
                  <button className="depthBack" onClick={() => study(address("foam-cell", props.view))}>
                    Inside plaque
                  </button>
                ) : (
                  <button className="depthBack" onClick={() => study(address("coronary-bed", props.view))}>
                    To muscle
                  </button>
                )}
              </>
            ) : cardiac ? (
              <>
                <button className="depthBack" onClick={() => inspectValve(true)}>
                  Filling
                </button>
                <button className="depthBack" onClick={() => inspectValve(false)}>
                  Ejection
                </button>
                {heartVisit?.from === "rv" ||
                heartVisit?.from === "la" ||
                (!heartVisit && ["rv", "pulmonary", "la"].includes(depth.target)) ? (
                  <button
                    className="depthBack"
                    aria-label="Follow the pulmonary circulation"
                    onClick={() => {
                      turnChest(heartVisit?.from === "la" || depth.target === "la");
                      study(
                        address(
                          "lung-loop",
                          depth.parent.startsWith("vein-mouths")
                            ? "chambers~~la"
                            : depth.parent.startsWith("lung-outlet")
                              ? "chambers~~rv"
                              : props.view,
                        ),
                      );
                    }}
                  >
                    Lungs
                  </button>
                ) : !depth.parent.startsWith("caval-mouths") &&
                  (heartVisit?.from === "ra" ||
                    (!heartVisit && ["ra", "tricuspid"].includes(depth.target))) ? (
                  <button
                    className="depthBack"
                    aria-label="See the returning veins"
                    onClick={enterRightAtrium}
                  >
                    Veins
                  </button>
                ) : heartVisit?.from === "lv" ||
                  (!heartVisit && (!depth.target || depth.target === "lv" || depth.target === "aortic")) ? (
                  <button
                    className="depthBack"
                    aria-label="Follow blood into the aorta"
                    onClick={() => study(address("aorta", props.view))}
                  >
                    Aorta
                  </button>
                ) : (
                  <a className="depthBack" href={props.pulse + "#" + (valveIn(depth.target) ?? "chambers")}>
                    {valveIn(depth.target) ? "Valve ↗" : "Pulse ↗"}
                  </a>
                )}
              </>
            ) : depth.kind === "air-sac" || depth.kind === "fibres" ? (
              <>
                {depth.kind === "fibres" &&
                  (ridingInside ? (
                    <button
                      className="depthBack"
                      onClick={() => {
                        if (selectedCell !== insideCell)
                          study(address("fibres", depth.parent, "carrier-" + insideCell));
                        behindCell(0);
                        setTravelCell(true);
                      }}
                    >
                      Step outside
                    </button>
                  ) : (
                    <>
                      <button
                        className="depthBack"
                        onClick={() => (ridingFibre ? setTravelCell(false) : seeFibre(!fibreWall))}
                      >
                        {ridingFibre ? "Step back" : fibreWall ? "Whole fibre" : "At capillary"}
                      </button>
                      {!!cellAtWork && (
                        <button
                          className="depthBack"
                          onClick={() => {
                            behindCell(cellAtWork);
                            setTravelCell(true);
                          }}
                        >
                          Ride inside
                        </button>
                      )}
                    </>
                  ))}
                {localSac && (
                  <button
                    type="button"
                    className="depthBack"
                    data-compare-air
                    onClick={() => showFilling(!compareFilling)}
                  >
                    {fillingPair ? "One view" : "Compare air"}
                  </button>
                )}
                {fillingPair && depth.branch ? (
                  <button
                    type="button"
                    className="depthBack"
                    onClick={() => {
                      const airway = depth.branch!;
                      if (!airway.narrow) props.constrict(40);
                      else {
                        live.current.moving = false;
                        props.freeze();
                        airPhase.current = betweenPeaks(airway);
                      }
                    }}
                  >
                    {depth.branch.narrow ? "See delay" : "Try 40%"}
                  </button>
                ) : (
                  <button
                    className="depthBack"
                    aria-label="Hemoglobin"
                    onClick={() => study(address("hemoglobin", props.view))}
                  >
                    {depth.kind === "fibres" ? (
                      <>
                        <span className="fullSiteName">Hemoglobin</span>
                        <span className="smallSiteName">Hb</span>
                      </>
                    ) : (
                      "Hemoglobin"
                    )}
                  </button>
                )}
                {atSac && !fillingPair && (
                  <button
                    className="depthBack"
                    onClick={() => (seat ? boardCell(0) : gasLens ? seeGas(false) : seeWall(!wallClose))}
                  >
                    {seat || gasLens ? "Step back" : wallClose ? "Air spaces" : "At wall"}
                  </button>
                )}
                {depth.kind === "fibres" && (
                  <>
                    <button
                      className="depthBack"
                      aria-label="Inside mitochondria"
                      onClick={() => study(address("mitochondrion", props.view))}
                    >
                      <span className="fullSiteName">Mitochondrion</span>
                      <span className="smallSiteName">Energy</span>
                    </button>
                    <button
                      className="depthBack"
                      aria-label="Contraction"
                      onClick={() => study(address("sarcomere", props.view))}
                    >
                      Contraction
                    </button>
                  </>
                )}
              </>
            ) : depth.kind === "capacity" ? (
              <CapacityControl
                opening={opening}
                cut={cut}
                d={depth}
                view={props.view}
                change={study}
                trial={String(props.series.trial)}
                compare={props.changeBlood}
              />
            ) : depth.kind === "hemoglobin" && depth.tripAt !== undefined ? (
              <span className="scaleCell">{depth.scope}</span>
            ) : depth.kind === "hemoglobin" ? (
              <div className="responseChoice heatChoice" role="group" aria-label="Blood sample">
                {[false, true].map((back) => (
                  <button
                    key={String(back)}
                    type="button"
                    aria-pressed={back === (depth.sample !== "arterial")}
                    onClick={() => study(sampleAddress(depth, back))}
                  >
                    {!back ? "From lungs" : props.focus === "muscle" ? "After muscle" : "After tissues"}
                  </button>
                ))}
              </div>
            ) : submerged ? (
              <>
                {(depth.followCrust ||
                  (depth.target === "returning" && gastricState(props.frame).amountVisible)) && (
                  <button
                    className={depth.followCrust ? "depthBack" : "depthBack primaryVisit"}
                    onClick={() => study(variant(depth, depth.followCrust ? "below" : "crust", depth.target))}
                  >
                    {depth.followCrust ? "Wider view" : "Follow crust"}
                  </button>
                )}
                {canSplit && (!depth.target || depth.target === "returning" || depth.target === "flake") && (
                  <button
                    className={depth.followCrust ? "depthBack" : "depthBack primaryVisit"}
                    onClick={watchSplit}
                  >
                    {depth.followCrust ? "Replay split" : "Watch food split"}
                  </button>
                )}
                {underFlake && (!depth.target || depth.target === "flake") ? (
                  <button
                    className={
                      depth.followCrust || depth.target === "flake" ? "depthBack primaryVisit" : "depthBack"
                    }
                    onClick={rideThroughOutlet}
                  >
                    {depth.followCrust && !depth.target && <Play size={12} fill="currentColor" aria-hidden />}
                    Ride flake
                  </button>
                ) : (
                  <button
                    className="depthBack"
                    onClick={() => {
                      seeBend("duodenum");
                      study(address("bend", props.view));
                    }}
                  >
                    Past the outlet
                  </button>
                )}
              </>
            ) : depth.kind === "cutaway" || depth.kind === "antrum" ? (
              <>
                {!inStomach &&
                  depth.kind === "cutaway" &&
                  depth.target === "entry" &&
                  (props.id === "meal" || props.id === "drink") && (
                    <button className="depthBack" onClick={() => props.startSwallow(props.view)}>
                      Swallow
                    </button>
                  )}
                {!inStomach &&
                  depth.kind === "cutaway" &&
                  depth.target === "entry" &&
                  (props.id === "meal" || props.id === "drink") && (
                    <button className="depthBack" onClick={() => study(address("reflux", props.view))}>
                      Reflux
                    </button>
                  )}
                {offerDescent && (
                  <button
                    className="depthBack primaryVisit"
                    onClick={() => visitInlet(firstDescent)}
                    title={
                      firstDescent
                        ? "Travel past the folds and stop above the contents"
                        : "Return to the last position in the stomach"
                    }
                  >
                    {firstDescent ? "Ride inside" : "Through inlet"} <ChevronRight size={13} aria-hidden />
                  </button>
                )}
                {canSplit && (
                  <button
                    className={offerDescent ? "depthBack" : "depthBack primaryVisit"}
                    onClick={watchSplit}
                  >
                    Watch food split
                  </button>
                )}
                {canSeeSorting && (
                  <button
                    className={cutPiece ? "depthBack primaryVisit" : "depthBack"}
                    onClick={() => {
                      setOpenings((prev) => ({ ...prev, bend: 100 }));
                      moveInBend("pylorus");
                      study(address("bend", props.view, cutPiece ? depth.target : "sorting"));
                    }}
                  >
                    Watch sorting
                  </button>
                )}
                {liquidSample && depth.kind === "cutaway" ? (
                  <button className="depthBack primaryVisit" onClick={openCurrent}>
                    {liquidSample.name}
                    <ChevronRight size={13} aria-hidden />
                  </button>
                ) : outletRide && (!canSeeSorting || depth.target === "gate") ? (
                  <button
                    className="depthBack primaryVisit"
                    title="Stay inside as a portion crosses the ring into the small intestine"
                    onClick={rideThroughOutlet}
                  >
                    {props.id === "drink" ? "Ride water" : "Ride flake"}
                    <ChevronRight size={13} aria-hidden />
                  </button>
                ) : (
                  !inStomach &&
                  !canSeeSorting &&
                  depth.target !== "entry" && (
                    <button
                      className={
                        depth.kind === "cutaway" && towardIntestine ? "depthBack primaryVisit" : "depthBack"
                      }
                      onClick={() => {
                        seeBend("duodenum");
                        study(address("bend", props.view));
                      }}
                    >
                      Past the outlet
                    </button>
                  )
                )}
                {depth.kind === "antrum" &&
                  depth.targetGroup === "meal" &&
                  tracedBite !== biteId(depth.target) && (
                    <button className="depthBack" onClick={() => traceBite(biteId(depth.target))}>
                      Follow this bite
                    </button>
                  )}
                {withBite ? (
                  <button
                    className="depthBack"
                    onClick={() => {
                      traceBite(0);
                      facePits(false);
                    }}
                  >
                    Face outlet
                  </button>
                ) : (
                  depth.kind === "antrum" && (
                    <button className="depthBack" onClick={() => facePits((v) => !v)}>
                      {atPits ? "Face outlet" : "At the pits"}
                    </button>
                  )
                )}
                {inStomach && depth.target === "meal-oil" && props.frame.gutFat > 0.05 && (
                  <button
                    className="depthBack primaryVisit"
                    onClick={() => {
                      dropAt.current = 0.12;
                      study(variant({ ...depth, kind: "mixing", parent: props.view }, "follow", ""));
                    }}
                  >
                    Fat in gut
                  </button>
                )}
                {!!cutPit(depth.target) && pit !== travelPit && (
                  <button
                    className="depthBack primaryVisit"
                    onClick={() => {
                      props.freeze();
                      live.current.moving = false;
                      study(
                        variant(
                          { ...depth, kind: "cutaway", parent: travelPit ? depth.parent : props.view },
                          "along-" + pit,
                          depth.target,
                        ),
                      );
                    }}
                  >
                    Follow juice
                  </button>
                )}
                {depth.kind === "cutaway" &&
                  !travelPit &&
                  (inStomach || depth.target !== "entry") &&
                  (depth.targetGroup !== "meal" ||
                    !!biteState(gastricState(props.frame), biteId(depth.target))) && (
                    <button
                      className={
                        !canSplit && !inStomach && !liquidSample && !towardIntestine && !cutPiece
                          ? "depthBack primaryVisit"
                          : "depthBack"
                      }
                      onClick={goToOutlet}
                    >
                      {depth.targetGroup === "meal"
                        ? "Follow this bite"
                        : pit || depth.target === "juice"
                          ? "At the pits"
                          : "Outlet view"}
                    </button>
                  )}
                {!travelPit &&
                  (inStomach || depth.kind === "antrum") &&
                  props.id === "meal" &&
                  !atPits &&
                  !withBite && (
                    <button
                      className="depthBack"
                      onClick={() =>
                        study(variant({ ...depth, kind: "antrum", parent: props.view }, "below", ""))
                      }
                    >
                      Under surface
                    </button>
                  )}
                {depth.kind === "cutaway" &&
                !inStomach &&
                props.digestion.mixed &&
                depth.targetGroup === "meal" ? (
                  <button className="depthBack" onClick={() => study(address("pepsin", props.view))}>
                    One protein cut
                  </button>
                ) : offerDescent || (depth.target === "meal-oil" && props.frame.gutFat > 0.05) ? null : (
                  <button className="depthBack" onClick={() => study(address("gland", props.view))}>
                    One gland
                  </button>
                )}
              </>
            ) : (depth.kind === "gland" || depth.kind === "pepsin") && props.acid ? (
              <div className="responseChoice heatChoice" role="group" aria-label="Assumed stomach pH">
                {depth.kind === "pepsin" ? (
                  <select
                    className="airPocketPicker"
                    aria-label="Meal minute"
                    value={props.frame.time / 60}
                    onChange={(e) => props.acid?.time(Number(e.target.value))}
                  >
                    {[...new Set([0, 12, 24, 45, 70, 120, props.frame.time / 60])]
                      .sort((a, b) => a - b)
                      .map((n) => (
                        <option key={n} value={n}>
                          {n} min
                        </option>
                      ))}
                  </select>
                ) : (
                  <span>Fixed</span>
                )}
                {[2, 4].map((ph) => (
                  <button
                    key={ph}
                    disabled={props.acid?.pending}
                    aria-pressed={props.acid!.higher === (ph === 4)}
                    onClick={() => props.acid?.change(ph === 4)}
                  >
                    pH {ph}
                  </button>
                ))}
              </div>
            ) : (depth.kind === "tunnel" || depth.kind === "bend") && depth.transfer ? (
              <>
                {nutrients.length > 1 && (
                  <select
                    className="microscope"
                    aria-label="Follow at the lining"
                    value={depth.transfer}
                    onChange={(e) => {
                      passed?.pause();
                      study(
                        depth.kind === "bend"
                          ? bendCrossing(depth, e.target.value as Crossing)
                          : variant(depth, e.target.value, depth.target),
                      );
                    }}
                  >
                    {nutrients.map((k) => (
                      <option key={k} value={k}>
                        {uptakeKinds[k].name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  className="depthBack"
                  onClick={() => {
                    passed?.pause();
                    if (depth.kind === "bend") study(address("villus", props.view) + "~~" + depth.transfer!);
                    else followNutrient(depth.transfer!);
                  }}
                >
                  {depth.atTip ? "Example section" : "At cell scale"}
                </button>
              </>
            ) : depth.kind === "passage" || depth.kind === "tunnel" ? (
              <>
                {depth.kind === "passage" && !depth.parent.startsWith("bend") && (
                  <button className="depthBack" onClick={() => study(address("bend", props.view))}>
                    First bend
                  </button>
                )}
                {!fromSection && (
                  <button
                    className="depthBack"
                    onClick={() =>
                      study(
                        address(
                          depth.kind === "passage" ? "tunnel" : "passage",
                          depth.parent,
                          depth.targetGroup ?? depth.target,
                        ),
                      )
                    }
                  >
                    {depth.kind === "passage" ? "Step inside" : "Cutaway"}
                  </button>
                )}
                {depth.kind === "tunnel" && !onTip && tipNutrients.length > 0 && (
                  <button
                    className="depthBack membraneEntry"
                    onClick={() => {
                      if (sourceAtWall && !missedEdge) {
                        const spot = findContact.current();
                        if (!spot) {
                          offerExample(true);
                          return;
                        }
                        props.freeze();
                        study(variant(depth, spot.stamp, spot.key));
                        return;
                      }
                      study(address("tunnel", props.view, "uptake") + "~" + tipNutrients[0]);
                    }}
                  >
                    {missedEdge && sourceAtWall
                      ? "No edge in sight · See example"
                      : sourceAtWall
                        ? "Find a wet villus"
                        : props.id === "drink"
                          ? "Where water crosses"
                          : "Where food crosses"}
                  </button>
                )}
                {depth.kind === "tunnel" &&
                  depth.targetGroup === "villi" &&
                  !(onTip && fromSection && !depth.tipCell && !depth.tipFlow) && (
                    <button
                      className="depthBack"
                      onClick={() => {
                        if (onTip && (depth.tipFlow || depth.tipCell))
                          study(address("tunnel", depth.parent, villusPart(depth.target).key));
                        lookInTip(!tipLens);
                      }}
                    >
                      {onTip ? (atLining ? "Back to lining" : "Back to folds") : "Inside this villus"}
                    </button>
                  )}
                {depth.kind === "tunnel" && !onTip && (
                  <button className="depthBack" onClick={() => seeLining((v) => !v)}>
                    {atLining ? "Along folds" : "At the lining"}
                  </button>
                )}
                {depth.kind === "tunnel" &&
                  tipNutrients.length > 0 &&
                  (depth.targetGroup === "villi" || depth.target === "uptake") && (
                    <button
                      className="depthBack membraneEntry"
                      onClick={() => followNutrient(tipNutrients[0])}
                    >
                      Follow uptake
                    </button>
                  )}
                {selectedInSection ? (
                  <button
                    className="depthBack membraneEntry"
                    onClick={() => {
                      lookInTip(true);
                      study(address("tunnel", props.view, depth.target));
                    }}
                  >
                    Inside this villus
                  </button>
                ) : fromSection && onTip && !depth.tipCell ? null : (
                  <button
                    className="depthBack"
                    onClick={() => study(address("villus", props.view, depth.tipCell))}
                  >
                    {depth.tipCell ? "See cells" : "One villus"}
                  </button>
                )}
              </>
            ) : heatRoute ? (
              <>
                <select
                  className="microscope"
                  aria-label="Sweat signal viewpoint"
                  value={heatAngle}
                  onChange={(e) => focusHeat(e.target.value)}
                >
                  <option value="thermal">Full path</option>
                  <option value="thermostat">Brain</option>
                  <option value="nerve-root">At spine</option>
                  <option value="back-skin">At skin</option>
                </select>
                <button
                  className="depthBack"
                  onClick={() =>
                    study(depth.parent.startsWith("sweat") ? depth.parent : address("sweat", props.view))
                  }
                >
                  Gland ›
                </button>
              </>
            ) : depth.kind === "sweat" ? (
              <>
                {!poreArrival && !depth.parent.startsWith("heat-path") && (
                  <button className="depthBack" onClick={() => study(address("heat-path", props.view))}>
                    Signal
                  </button>
                )}
                {!poreArrival && (
                  <button className="depthBack" onClick={() => study(address("sweat-coil", props.view))}>
                    Coil ›
                  </button>
                )}
                <button className="depthBack" onClick={() => magnifySkin((v) => !v)}>
                  {atPore ? "Full gland" : "At the pore"}
                </button>
                {props.evaporation && (
                  <div
                    className="responseChoice heatChoice"
                    role="group"
                    aria-label="Assumed evaporation"
                    aria-busy={props.evaporation.pending}
                  >
                    {[false, true].map((limited) => (
                      <button
                        key={String(limited)}
                        aria-pressed={props.evaporation!.limited === limited}
                        disabled={props.evaporation!.pending}
                        onClick={() =>
                          limited !== props.evaporation!.limited && props.evaporation!.change(limited)
                        }
                      >
                        {limited ? "25%" : "75%"}
                      </button>
                    ))}
                    <span>evaporates</span>
                  </div>
                )}
              </>
            ) : depth.kind === "reservoir" ? (
              <BladderControls
                depth={depth}
                view={props.view}
                study={study}
                opening={openings.reservoir ?? 100}
                cut={cut}
                zoom={() => {
                  lookAroundBladder(undefined);
                  seeInlets(!atInlets);
                }}
                near={atInlets}
                empty={props.bladderAction}
              />
            ) : (depth.kind === "adrenal" ||
                depth.kind === "thymus" ||
                depth.kind === "collector" ||
                depth.kind === "node" ||
                depth.kind === "pineal" ||
                depth.kind === "pituitary" ||
                depth.kind === "splenic" ||
                depth.kind === "marrow") &&
              depth.target &&
              !["capsule", "cortex", "shell"].includes(depth.target) &&
              opening < 48 ? (
              <button className="depthBack" onClick={() => cut(100)}>
                Reveal tissue
              </button>
            ) : depth.kind === "adrenal" ? (
              <>
                <select
                  className="microscope"
                  aria-label="Magnify adrenal gland"
                  value={adrView}
                  onChange={(e) => lookAdr(e.target.value)}
                >
                  <option value="gland">Whole gland</option>
                  <option value="medulla">Medulla</option>
                  <option value="adrenal-edge">Cortex</option>
                </select>
                {(!depth.target || depth.target === "core" || depth.target === "nerve") && (
                  <button className="depthBack" onClick={() => study(address("chromaffin", props.view))}>
                    {depth.target ? "One cell" : "Medulla cell"}
                  </button>
                )}
              </>
            ) : depth.kind === "pituitary" ? (
              <>
                <button className="depthBack" onClick={() => setLobeClose(!lobeClose)}>
                  {lobeClose ? "Full section" : "Magnify lobe"}
                </button>
                {depth.target !== "front" && (
                  <button
                    className="depthBack"
                    onClick={() => {
                      study(endingView(props.view, props.frame));
                    }}
                  >
                    One ending
                  </button>
                )}
                {depth.target === "front" ? (
                  <button
                    className="depthBack"
                    onClick={() => study(address("thyroid-axis", address("thyroid", props.view)))}
                  >
                    TSH source
                  </button>
                ) : (
                  <button className="depthBack" aria-label="At the kidneys" onClick={props.follow}>
                    Kidneys
                  </button>
                )}
              </>
            ) : depth.kind === "marrow" ? (
              <>
                {" "}
                <button className="depthBack" onClick={() => study(address("island", props.view))}>
                  Inside marrow
                </button>
                <button className="depthBack" onClick={() => study(address("remodel", props.view))}>
                  Bone surface
                </button>
              </>
            ) : depth.kind === "splenic" ? (
              <button className="depthBack" onClick={() => study(address("slit", props.view))}>
                Follow a red cell
              </button>
            ) : crossing ? (
              <>
                <button
                  aria-pressed={!depth.held}
                  className="depthBack"
                  onClick={() => study(cellAddress(depth, false))}
                >
                  Flexible
                </button>
                <button
                  aria-pressed={!!depth.held}
                  className="depthBack"
                  onClick={() => study(cellAddress(depth, true))}
                >
                  Stiffer
                </button>
                <button className="depthBack" onClick={() => study(address("clearance", props.view))}>
                  Recycle iron
                </button>
              </>
            ) : depth.kind === "foam-cell" ? (
              <>
                <button
                  className="depthBack"
                  aria-pressed={rideLDL}
                  onClick={() => {
                    if (!rideLDL && depth.target) study(targetAddress(depth, depth.target));
                    followLDL(!rideLDL);
                  }}
                >
                  {rideLDL ? "Whole wall" : "Follow LDL"}
                </button>
                {passed && depth.replay?.moment !== undefined && (
                  <button className="depthBack" onClick={() => passed.seek(depth.replay!.moment!)}>
                    {depth.target === "sac" ? "Show vesicle" : "Show step"}
                  </button>
                )}
              </>
            ) : !depth.evening && depth.replay && depth.replay.moment !== undefined && passed ? (
              <button
                className="depthBack"
                onClick={() => {
                  passed.seek(depth.replay!.moment!);
                }}
              >
                Show step
              </button>
            ) : depth.kind === "chew" && depth.cheek && passed && !maximized ? (
              <button
                className="depthBack"
                onClick={() => passed.seek(0.2)}
                title="Compare the muscle and the teeth as they close"
              >
                Bite down
              </button>
            ) : depth.kind === "chew" && !maximized && passed ? (
              <button
                title="See the tongue gather the bite"
                className="depthBack"
                onClick={() => passed.seek(0.82)}
              >
                Gather
              </button>
            ) : depth.kind === "chew" ? null : depth.kind === "island" ? (
              <button className="depthBack" onClick={() => study(address("heme", props.view))}>
                Make heme
              </button>
            ) : depth.kind === "heme" ? (
              <button className="depthBack" onClick={() => study(address("hemoglobin", props.view))}>
                Carry oxygen
              </button>
            ) : depth.kind === "clearance" ? (
              <button className="depthBack" onClick={() => study(address("iron-export", props.view))}>
                Trace iron export
              </button>
            ) : depth.kind === "iron-export" ? (
              <>
                <button
                  className="depthBack"
                  aria-pressed={!depth.blocked}
                  onClick={() => study(exportAddress(depth, false))}
                >
                  Free gate
                </button>
                <button
                  className="depthBack"
                  aria-pressed={!!depth.blocked}
                  onClick={() => study(exportAddress(depth, true))}
                >
                  With hepcidin
                </button>
              </>
            ) : depth.kind === "v2" ? (
              <>
                <select
                  className="microscope"
                  aria-label="Magnify kidney cell"
                  value={vasZoom}
                  onChange={(e) => seeVas(e.target.value)}
                >
                  <option value="two-sides">Both sides</option>
                  <option value="adh-action">Follow signal</option>
                  <option value="v2-pocket">V2 binding</option>
                  <option value="fusion">Fusion</option>
                </select>
                <button className="depthBack" onClick={() => study(receptorAddress(depth, !depth.blocked))}>
                  {depth.blocked ? "Restore binding" : "No binding"}
                </button>
                {maximized && !depth.blocked && (
                  <button aria-label="Inside AQP2" className="depthBack" onClick={props.follow}>
                    Pore
                  </button>
                )}
              </>
            ) : depth.kind === "pore" ? (
              <>
                <button
                  className="depthBack"
                  onClick={() => seePore(poreView === "pores" ? "file" : "pores")}
                >
                  {poreView === "pores" ? "One pore" : "From duct"}
                </button>
                <button className="depthBack" onClick={() => study(motorAddress(depth, !depth.noGradient))}>
                  {depth.noGradient ? "Restore gradient" : "No gradient"}
                </button>
              </>
            ) : depth.kind === "water-crossing" ? (
              <>
                <button className="depthBack" onClick={() => setRideDrop(!rideDrop)}>
                  {rideDrop ? "See the cell" : "Ride with water"}
                </button>
                {maximized && !depth.blocked && (
                  <button className="depthBack" aria-label="Inside AQP2" onClick={props.follow}>
                    Pore
                  </button>
                )}
              </>
            ) : depth.kind === "collecting" ? (
              <>
                <button
                  className="depthBack"
                  aria-label={
                    findChannel
                      ? "Find site"
                      : acrossDuct
                        ? "Whole duct"
                        : opening < 61
                          ? "Reveal crossing"
                          : "Across the wall"
                  }
                  onClick={() => {
                    if (revealChannel || (!acrossDuct && opening < 61)) cut(100);
                    const zoom =
                      channelCell !== undefined && channelCell !== 4
                        ? "across-" + (channelCell + 1)
                        : "across";
                    setAcrossDuct(acrossDuct && !findChannel ? "" : zoom);
                  }}
                >
                  {findChannel
                    ? "Find site"
                    : acrossDuct
                      ? "Whole duct"
                      : opening < 61
                        ? "Open wall"
                        : "Across wall"}
                </button>
                <button
                  className="depthBack"
                  aria-label="ADH binding"
                  onClick={() => study(address("v2", props.view))}
                >
                  Bind ADH
                </button>
                {(channelCell === undefined ||
                  surfaceLabel(waterSite(depth.target)!, props.frame) === "Surface") && (
                  <button
                    className="depthBack"
                    aria-label="Inside AQP2"
                    onClick={() => study(address("pore", props.view))}
                  >
                    Pore
                  </button>
                )}
                {channelCell !== undefined && maximized && (
                  <button className="depthBack" aria-label="Follow water" onClick={props.follow}>
                    Follow
                  </button>
                )}
              </>
            ) : depth.kind === "glomerulus" ? (
              <>
                {["fluid", "exit"].includes(depth.target) ? (
                  <button
                    className="depthBack"
                    onClick={() => {
                      const next = studyFor("kidneys", depth.parent, props.id);
                      study(
                        address(
                          "nephron",
                          next?.kind === "nephron" ? next.parent : "kidney",
                          depth.target === "fluid" ? "proximal" : "blood",
                        ),
                      );
                    }}
                  >
                    {depth.target === "fluid" ? "To tubule" : "To vessels"}
                  </button>
                ) : (
                  <select
                    className="kneeParts tuftCells"
                    value={tuftPart(depth.target)?.n ?? 0}
                    aria-label="Wrapping cell"
                    onChange={(e) =>
                      study(
                        address(
                          "glomerulus",
                          depth.parent,
                          Number(e.target.value) ? "cell-" + e.target.value : "cells",
                        ),
                      )
                    }
                  >
                    <option value={0}>All cells</option>
                    {podocytes.map((n) => (
                      <option value={n} key={n}>
                        Cell {n}
                      </option>
                    ))}
                  </select>
                )}
                {(atPole || !tuftPart(depth.target)) && (
                  <button className="depthBack" onClick={() => seePole(!atPole)}>
                    {atPole ? "Full filter" : "See blood"}
                  </button>
                )}
                {tuftPart(depth.target) && !atPole && (
                  <button
                    className="depthBack"
                    onClick={() =>
                      study(
                        address(
                          "glomerulus",
                          depth.parent,
                          (depth.target.startsWith("cell-") ? "loop-" : "cell-") + tuftPart(depth.target)!.n,
                        ),
                      )
                    }
                  >
                    {depth.target.startsWith("cell-") ? "Under cell" : "Show cell"}
                  </button>
                )}
                <button className="depthBack" onClick={() => study(address("filter-wall", props.view))}>
                  Filter wall
                </button>
              </>
            ) : depth.kind === "nephron" ? (
              atLoop ? null : (
                <>
                  {["", "filter", "blood", "recovery", "proximal"].includes(depth.target) && (
                    <>
                      <button
                        className="depthBack"
                        onClick={() => {
                          seePole(false);
                          study(
                            address(
                              "glomerulus",
                              props.view,
                              depth.target === "proximal" ? "fluid" : depth.target === "blood" ? "exit" : "",
                            ),
                          );
                        }}
                      >
                        Glomerulus
                      </button>
                      {depth.target === "proximal" ? (
                        <button
                          className="depthBack"
                          aria-label="Recover glucose"
                          onClick={() => study(address("proximal", props.view))}
                        >
                          <span className="ductLong">Recover glucose</span>
                          <span className="ductShort">Glucose</span>
                        </button>
                      ) : (
                        <button
                          className="depthBack"
                          onClick={() => study(address("filter-wall", props.view))}
                        >
                          Filter wall
                        </button>
                      )}
                    </>
                  )}
                  {["", "filter", "blood", "recovery", "gate", "duct"].includes(depth.target) && (
                    <button
                      className="depthBack"
                      aria-label="Open collecting duct"
                      onClick={() => study(address("collecting", props.view))}
                    >
                      <span className="ductLong">Open collecting duct</span>
                      <span className="ductShort">Duct</span>
                    </button>
                  )}
                </>
              )
            ) : depth.kind === "kidney" ? (
              <>
                {!renalIllustration() &&
                  (depth.target === "medulla" || depth.target.startsWith("pyramid-")) && (
                    <select
                      className="kneeParts renalPaths"
                      aria-label="Trace a pyramid"
                      value={depth.target}
                      onChange={(e) => study(address("kidney", depth.parent, e.target.value))}
                    >
                      <option value="medulla">Medulla</option>
                      {Array.from({ length: depth.kidneySide === "right" ? 10 : 11 }, (_, i) => (
                        <option key={i} value={"pyramid-" + (i + 1)}>
                          Pyramid {i + 1}
                        </option>
                      ))}
                    </select>
                  )}
                <button className="depthBack" onClick={() => study(address("nephron", props.view))}>
                  One nephron
                </button>
                <button className="depthBack" onClick={() => study(address("ureter", props.view))}>
                  Follow urine
                </button>
              </>
            ) : depth.iliac ? (
              <>
                <div className="responseChoice" role="group" aria-label="Travel through">
                  {(["left", "right"] as const).map((side) => (
                    <button
                      key={side}
                      aria-label={"Travel " + (depth.iliac!.vein ? "from " : "to ") + side}
                      aria-pressed={depth.iliac!.side === side}
                      onClick={() => {
                        if (depth.iliac!.side !== side)
                          study(iliacAddress(depth.parent, { ...depth.iliac!, side }));
                      }}
                    >
                      {side === "left" ? "Left" : "Right"}
                    </button>
                  ))}
                </div>
                <button
                  className="depthBack"
                  onClick={() =>
                    study(iliacAddress(depth.parent, { ...depth.iliac!, vein: !depth.iliac!.vein }))
                  }
                >
                  {depth.iliac.vein ? "See arteries" : "See veins"}
                </button>
              </>
            ) : cellular && sensitivity ? (
              <div
                className="responseChoice"
                role="group"
                aria-label="Insulin sensitivity"
                aria-busy={sensitivity.pending}
              >
                {[false, true].map((half) => (
                  <button
                    type="button"
                    key={String(half)}
                    aria-pressed={!cellPair && sensitivity.half === half}
                    disabled={sensitivity.pending}
                    onClick={() => {
                      if (depth.cellPair) study(variant(depth, "", depth.target));
                      if (sensitivity.half !== half) sensitivity.change(half);
                    }}
                  >
                    {half ? "Half sensitivity" : "Usual"}
                  </button>
                ))}
                {depth.hepatocyte && (
                  <button
                    type="button"
                    aria-pressed={cellPair}
                    disabled={sensitivity.pending}
                    onClick={() => {
                      if (cellPair) return;
                      if (!sensitivity.half) sensitivity.change(true);
                      study(variant(depth, "pair", depth.target));
                    }}
                  >
                    Compare both
                  </button>
                )}
                {sugarRide && sensitivity.compareRing && (
                  <button
                    type="button"
                    disabled={sensitivity.pending}
                    aria-label="Compare both"
                    title="Compare this glucose in both cells"
                    onClick={() => sensitivity.compareRing?.(sugarRide.id)}
                  >
                    Compare
                  </button>
                )}
              </div>
            ) : depth.kind === "vessel-wall" ? (
              <button
                className={"depthBack" + (depth.lumen ? "" : " primaryVisit")}
                onClick={() =>
                  study(
                    depth.lumen
                      ? variant(depth, "", depth.wallReturn ?? "")
                      : variant(depth, "inside" + (depth.target ? "-" + depth.target : ""), ""),
                  )
                }
              >
                {depth.lumen ? "Back to cut" : "Ride inside"}
              </button>
            ) : depth.motion ||
              depth.kind === "voiding" ||
              depth.kind === "ovarian" ||
              depth.kind === "acinus" ||
              depth.glycogen ||
              depth.kind === "adh-release" ||
              depth.kind === "beta-release" ||
              coilStudy ||
              depth.kind === "ureter" ||
              depth.kind === "axon" ||
              depth.kind === "nerves" ||
              depth.kind === "touch" ||
              depth.kind === "fingertip" ||
              depth.patch ||
              depth.kind === "pancreas-cut" ||
              depth.kind === "sinusoids" ||
              depth.kind === "insulin-capture" ||
              depth.kind === "sinusoid-wall" ||
              depth.kind === "liver-cut" ||
              depth.kind === "barrier" ||
              depth.kind === "acid-gate" ||
              depth.kind === "principal" ||
              depth.turn ||
              depth.thyroid ||
              depth.refill ||
              depth.kind === "collector" ||
              depth.patrol ||
              depth.selection ||
              depth.evening ||
              depth.calcium ||
              depth.kind === "taste-path" ||
              depth.kind === "smell-contact" ||
              depth.kind === "smell-relay" ||
              depth.kind === "smell-bulb" ||
              depth.kind === "smell-cells" ||
              depth.kind === "taste-bud" ||
              depth.kind === "flavor" ||
              nasal ||
              depth.kind === "gas-cell" ||
              depth.kind === "thyrocyte" ? null : (
              <span>
                {depth.pace ? (
                  depth.kind === "calf-section" ? (
                    "Cells enlarged"
                  ) : depth.veins ? (
                    "Right leg"
                  ) : (
                    "Illustrated gait"
                  )
                ) : depth.kind === "pelvis" ? (
                  "Female · HRA"
                ) : conduction ? (
                  "Illustrated conduction"
                ) : depth.opening ? (
                  atFolds ? (
                    "Spread lining"
                  ) : depth.kind === "brush" ? (
                    "One carrier"
                  ) : (
                    "Illustrated section"
                  )
                ) : depth.kind === "oxygen-loop" ? (
                  depth.carbonLoop ? (
                    <CarbonRates f={props.frame} />
                  ) : atBranch ? (
                    "Atlas view"
                  ) : (
                    "Blue pairs · oxygen"
                  )
                ) : (depth.storeRing || depth.liverSugar) && props.clip ? (
                  <StorageEnzyme clock={props.clip} liver={!!depth.liverSugar} />
                ) : (
                  "Enlarged · representative"
                )}
              </span>
            )}
          </div>
          {depth.kind === "collector" &&
            pumpView === "lymph-pump" &&
            ["green", "amber"].map((key, i) => (
              <button
                key={key}
                className="axisSource"
                style={{ color: i ? "#ffcb8d" : "#85f2c9" }}
                data-site={key}
                aria-label={i ? "Inspect cell by outlet" : "Inspect cell by inlet"}
                onClick={() => study(targetAddress(depth, "flow"))}
                aria-pressed={depth.target === "flow"}
                hidden
              >
                <i />
                <span>{i ? "Gold cell" : "Green cell"}</span>
                <b />
              </button>
            ))}
          {depth.kind === "drainage" && ["return-map", "leg-map"].includes(routeView) && (
            <button
              className="axisSource"
              style={{ color: depth.patrol === "pass" ? "#9fceff" : "#9ff5d3" }}
              data-site="route"
              aria-label="Inspect current route segment"
              onClick={(e) => {
                const site = e.currentTarget.dataset.segment;
                if (site) study(targetAddress(depth, site));
              }}
              hidden
            >
              <i />
              <span>T cell route</span>
              <b />
            </button>
          )}
          {depth.kind === "thymus" && !closeThymus && (
            <button
              className="axisSource"
              style={{ color: "#7dedc5" }}
              data-site="cell"
              aria-label="Inspect developing T cell"
              aria-pressed={depth.target === "cell"}
              onClick={() => study(targetAddress(depth, "cell"))}
              hidden
            >
              <i />
              <span>T cell</span>
              <b />
            </button>
          )}
          {depth.kind === "night" && nightAngle === "clock-path" && passed && (
            <NightSites
              clock={passed}
              mode={depth.evening!}
              target={depth.target}
              choose={(key) => study(targetAddress(depth, key))}
            />
          )}
          {depth.kind === "thyroid-axis" && axisAngle === "head-neck" && passed && (
            <ThyroidSites
              clock={passed}
              mode={depth.thyroid!}
              target={depth.target}
              choose={(key) => study(targetAddress(depth, key))}
            />
          )}
          {depth.kind === "sinusoid-wall" &&
            sinusoidAngle === "blood-channel" &&
            opening > 93 &&
            depth.liverPass?.direction !== 0 &&
            (!depth.target || depth.target === cargoKey) && (
              <button
                className="axisSource"
                style={{ color: cargoColor }}
                aria-label={"Select crossing " + hepaticLabel.toLowerCase()}
                aria-pressed={depth.target === cargoKey}
                data-signal-site=""
                hidden
                onClick={() => study(targetAddress(depth, cargoKey))}
              >
                <i /> {hepaticLabel}
              </button>
            )}
          {depth.lobularCell
            ? !depth.lumen &&
              !rideLobule && (
                <button
                  type="button"
                  hidden
                  className="lobularMarker"
                  aria-label="Travel with selected red cell"
                  onClick={() => seeLobuleCell(true)}
                />
              )
            : depth.kind === "sinusoids" &&
              (atTract ? (
                <TractLabels depth={depth} study={study} frame={props.frame} />
              ) : (
                <LobuleSamples depth={depth} study={study} frame={props.frame} />
              ))}
          {atFibre && <FibreArrival sample={fibreProbe} depth={depth} frame={props.frame} study={study} />}
          {depth.kind === "knee" && !!depth.knee?.cuff && (!depth.target || depth.target === "cuff") && (
            <CuffMeasure pose={depth.knee} />
          )}
          {depth.kind === "acid-gate" && <PumpLabels depth={depth} study={study} />}
          {depth.kind === "principal" && cellSide === "principal-cell" && (
            <>
              <span className="cellFace" data-principal-side="-12.24" hidden>
                Duct
              </span>
              <span className="cellFace" data-principal-side="1.2" hidden>
                In cell
              </span>
              <span className="cellFace" data-principal-side="13.1" hidden>
                Tissue
              </span>
            </>
          )}
          {props.sound && <Pitch s={props.sound} />}
          {(depth.kind === "touch" || depth.kind === "nerves" || depth.kind === "axon") && (
            <TouchLabels
              d={depth}
              zone={depth.kind === "axon" ? axonView : depth.foot ? nerveZone : touchZone}
              choose={(key) => study(targetAddress(depth, key))}
            />
          )}
          {(zone === "inlet-view" || inReservoir) && depth.kind === "reservoir" && (
            <InletReplay
              inside={!!inReservoir}
              travel={() => lookAroundBladder(inReservoir ? undefined : "bladder-floor")}
              bar={inletBar}
              phase={bladderPhase.current}
              moving={props.moving}
              volume={props.frame.bladder}
              rate={props.frame.urine}
              opening={opening}
              reveal={() => cut(100)}
              toggle={props.moving ? props.freeze : props.toggleMotion}
              seek={(at, match) => {
                live.current.moving = false;
                props.freeze();
                inflowSeek.current = Math.min(0.999999, at);
                if (match && depth.target.endsWith("-inlet")) {
                  const inlet = at === 0.25 ? "right-inlet" : "left-inlet";
                  if (depth.target !== inlet) study(targetAddress(depth, inlet));
                }
              }}
            />
          )}
          {heatRoute && zone === "thermal" && (
            <SignalSites
              f={props.frame}
              target={depth.target}
              choose={(k) => study(targetAddress(depth, k))}
            />
          )}
          {heatRoute && (
            <HeatProgress
              control={heatBar}
              seek={(t) => {
                live.current.moving = false;
                props.freeze();
                nervePhase.current = t;
              }}
            />
          )}
          {atSac && !fillingPair && gasChoice && !seat && (
            <div
              key={gasLens ? "at-wall" : "all"}
              className={(gasLens ? "opening pinching" : "cellLoad") + " gasLoad " + gasChoice}
              ref={gasBar}
            >
              <strong>{gasChoice === "oxygen" ? "O₂" : "CO₂"}</strong>
              {gasValue ? (
                <>
                  <span data-place={toBlood ? "air" : "blood"}>{toBlood ? "Air" : "Blood"}</span>
                  <span aria-hidden="true">→</span>
                  {gasLens && (
                    <>
                      <span data-place="wall">Wall</span>
                      <span aria-hidden="true">→</span>
                    </>
                  )}
                  <span data-place={toBlood ? "blood" : "air"}>{toBlood ? "Blood" : "Air"}</span>
                  {gasLens ? (
                    <button onClick={props.moving ? props.freeze : props.toggleMotion}>
                      {props.moving ? "Hold" : "Play"}
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (props.moving) airPhase.current = gasMoment(gasChoice, airPhase.current, 0);
                        seeGas(true);
                      }}
                    >
                      One crossing
                    </button>
                  )}
                </>
              ) : (
                <span>No transfer this interval</span>
              )}
            </div>
          )}
          {(!!wallCell || (atSac && !fillingPair && !!(seat || redCell))) && (
            <div className="cellLoad" ref={cellBar}>
              <span>Cell {wallCell || seat || redCell}</span>
              <span className="loadScale" title="Sample oxygen content relative to binding capacity">
                <i />
              </span>
              <strong title="Estimated oxygen content of this moving sample">
                O₂ <output aria-live="off" />
              </strong>
              {wallCell ? (
                <button
                  onClick={() => {
                    boardCell(0);
                    seeWall(true);
                    study(address("air-sac", props.view, "red-" + wallCell));
                  }}
                >
                  Enlarge
                </button>
              ) : seat ? (
                <button onClick={props.moving ? props.freeze : props.toggleMotion}>
                  {props.moving ? "Hold" : "Play"}
                </button>
              ) : (
                <button onClick={() => boardCell(redCell)}>Follow</button>
              )}
            </div>
          )}
          {(nasal || (airway && depth.branch) || atSac || airDuct) && (
            <>
              {inDuct && immersed && <BoreTravel duct at={ductTravel} move={moveDuct} />}
              {downTube && immersed && (
                <BoreTravel
                  at={opening}
                  move={cut}
                  through={through}
                  follow={followArm}
                  selected={depth.target}
                />
              )}
              {airway &&
                (profileDust > 0 ||
                  ridingDust > 0 ||
                  tubeView === "lining" ||
                  depth.blocked ||
                  depth.target === "mucus" ||
                  depth.target === "cilia" ||
                  !!fleckId(depth.target)) && (
                  <div className="dustStudy">
                    <button
                      type="button"
                      onClick={() => airwayAngle(profileDust ? "lining" : "film-" + filmAnchor)}
                    >
                      {profileDust ? "From above" : "Side view"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (ridingDust && (!fleckId(depth.target) || fleckId(depth.target) === ridingDust)) {
                          setTube("lining");
                          return;
                        }
                        airwayAngle("dust-" + rideAnchor);
                      }}
                    >
                      {ridingDust && (!fleckId(depth.target) || fleckId(depth.target) === ridingDust)
                        ? "Back to lining"
                        : fleckId(depth.target)
                          ? "Ride this fleck"
                          : "Ride dust"}
                    </button>
                    <button
                      type="button"
                      aria-pressed={!!depth.blocked}
                      onClick={() => study(variant(depth, depth.blocked ? "" : "still", depth.target))}
                    >
                      {depth.blocked ? "Restart cilia" : "Stop cilia"}
                    </button>
                  </div>
                )}
              {(fillingPair || airway || (airDuct && (lookDuct || mouth > 0))) && depth.branch && (
                <Narrow unit={depth.branch} change={props.constrict} />
              )}
              <BreathStrip
                compare={!!depth.branch && (airway || airDuct || fillingPair)}
                label={
                  nasal
                    ? "Upper airway breath phase"
                    : atSac
                      ? gasTrace
                        ? "Gas crossing"
                        : seat
                          ? "Red cell passage"
                          : "Air sac breath phase"
                      : airDuct
                        ? "Duct breath phase"
                        : undefined
                }
                control={strip}
                seek={(phase) => {
                  live.current.moving = false;
                  props.freeze();
                  airPhase.current = gasTrace
                    ? gasMoment(gasTrace, airPhase.current, phase)
                    : atSac && seat
                      ? passagePhase(seat, phase)
                      : phase;
                }}
              />
            </>
          )}
          {conduction && (
            <RhythmControl
              control={signalBar}
              rate={Math.round(props.frame.heartRate)}
              seek={(since) => {
                live.current.moving = false;
                props.freeze();
                signalArrived.current = true;
                beatPhase.current = pumpPhase(
                  since,
                  beatCycle.current?.point.heartRate ?? Math.round(props.frame.heartRate),
                );
              }}
            />
          )}
          {pulling && (
            <label className="opening pullControl">
              <span>One pull</span>
              <input
                type="range"
                aria-label="Scrub contraction"
                min={0}
                max={100}
                defaultValue={Math.round(contraction.current * 100)}
                ref={dropBar}
                onInput={(e) => {
                  props.freeze();
                  contraction.current = Number(e.currentTarget.value) / 100;
                }}
              />
              <span ref={dropLabel}>{pullLabel(contraction.current)}</span>
            </label>
          )}
          {(protein || depth.kind === "mixing" || delivery) && (
            <div className={"opening dropScrub" + (delivery ? " deliveryBar" : "")}>
              {delivery ? (
                <>
                  <button
                    type="button"
                    aria-label={props.moving ? "Pause carrier delivery" : "Play carrier delivery"}
                    title={props.moving ? "Pause" : "Play"}
                    onClick={props.moving ? props.freeze : props.toggleMotion}
                  >
                    {props.moving ? (
                      <Pause size={14} fill="currentColor" />
                    ) : (
                      <Play size={14} fill="currentColor" />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Previous delivery step"
                    title="Previous step"
                    onClick={() => passStep(false)}
                  >
                    <ChevronLeft size={16} />
                  </button>
                </>
              ) : depth.followFat && props.frame.gutFat > 0.05 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (!props.moving && depth.target) study(variant(depth, "follow", ""));
                    if (!props.moving && (dropAt.current > 0.8 || dropAt.current < 0.07))
                      dropAt.current = 0.12;
                    (props.moving ? props.freeze : props.toggleMotion)();
                  }}
                >
                  {props.moving ? "Pause drop" : "Play drop"}
                </button>
              ) : mixMoment !== undefined ? (
                <button
                  type="button"
                  onClick={() => {
                    props.freeze();
                    (protein ? peptideAt : dropAt).current = mixMoment;
                  }}
                >
                  {splitMoment ? "See split" : "Show step"}
                </button>
              ) : (
                <span>{protein ? "One cut" : "One drop"}</span>
              )}
              <input
                type="range"
                min={sugarRide ? 76 : 0}
                max={100}
                aria-label={
                  delivery
                    ? "Scrub transporter delivery"
                    : protein
                      ? "Scrub protein digestion"
                      : "Scrub fat digestion"
                }
                ref={dropBar}
                defaultValue={Math.round(
                  (delivery ? deliveryAt : protein ? peptideAt : dropAt).current * 100,
                )}
                onInput={(e) => {
                  props.freeze();
                  (delivery ? deliveryAt : protein ? peptideAt : dropAt).current =
                    Number(e.currentTarget.value) / 100;
                }}
              />
              {delivery && (
                <button
                  type="button"
                  aria-label="Next delivery step"
                  title="Next step"
                  onClick={() => passStep(true)}
                >
                  <ChevronRight size={16} />
                </button>
              )}
              <span ref={dropLabel}>
                {delivery
                  ? sugarRide
                    ? crossingStage(props.frame, deliveryAt.current, sugarRide)
                    : sampleStage(props.frame, deliveryAt.current, depth.target)
                  : protein
                    ? proteaseLabel(peptideAt.current, props.frame)
                    : mixingLabel(dropAt.current)}
              </span>
            </div>
          )}
          {wallVillus && (
            <label className="opening">
              <span>Surface</span>
              <input
                type="range"
                aria-label="Reveal villus vessels in place"
                min={0}
                max={100}
                value={opening}
                onChange={(event) => {
                  const amount = Number(event.target.value);
                  cut(amount);
                  if (amount === 0 && depth.tipFlow)
                    study(address("bend", depth.parent, villusPart(depth.target).key));
                }}
              />
              <span>Vessels</span>
            </label>
          )}
          {(onTip || bendTip) && !atContact && (
            <label className="opening">
              <span>Surface</span>
              <input
                type="range"
                aria-label="Open selected villus"
                min={0}
                max={100}
                value={opening}
                onChange={(e) => cut(Number(e.target.value))}
              />
              <span>Inside</span>
            </label>
          )}
          {((depth.kind === "antrum" && !submerged && !atPits && !withBite) ||
            (depth.kind === "tunnel" && !atLining && !onTip && !atContact)) && (
            <div className="opening">
              <span>{depth.kind === "tunnel" ? "Near" : "Folds"}</span>
              <input
                ref={approach}
                aria-label={
                  depth.kind === "tunnel" ? "Travel inside intestine" : "Approach the stomach outlet"
                }
                type="range"
                defaultValue={0}
                min={0}
                max={100}
                onChange={(e) => travelTo.current(Number(e.target.value))}
              />
              <span>{depth.kind === "tunnel" ? "Far" : "Outlet"}</span>
              {immersed && (
                <PassageTravel
                  read={() => approachValue.current}
                  move={(n) => travelTo.current(n)}
                  view={props.view}
                />
              )}
            </div>
          )}
          {depth.kind === "ampulla" && passed && depth.turn && (
            <NervePair
              turn={depth.turn}
              earLeft={!!depth.earLeft}
              clock={passed}
              select={(left) => study(turnAddress(depth, depth.turn!, left))}
            />
          )}
          {depth.kind === "balance" && depth.turn && passed && <Gaze clock={passed} turn={depth.turn} />}
          {fibreWall && (
            <label className="opening passageScrub">
              <span>{cellAtWork ? "Cell passage" : "O₂ crossing"}</span>
              <input
                type="range"
                min={cellAtWork ? 3 : 0}
                max={cellAtWork ? 97 : 100}
                defaultValue={Math.round(
                  (cellAtWork
                    ? transitFraction(passage.current, cellAtWork - 1)
                    : localPassage(passage.current)) * 100,
                )}
                aria-label={
                  cellAtWork ? "Slide red cell along the muscle" : "Follow oxygen from blood into the fibre"
                }
                ref={dropBar}
                onInput={(e) => {
                  live.current.moving = false;
                  props.freeze();
                  const v = Number(e.currentTarget.value) / 100;
                  passage.current = cellAtWork ? phaseAtCell(cellAtWork, v) : v;
                }}
              />
              <span ref={dropLabel}>
                {cellAtWork
                  ? cargoLabel(cellAtWork, transitFraction(passage.current, cellAtWork - 1), props.frame)
                  : passageLabel(localPassage(passage.current))}
              </span>
            </label>
          )}
          {heartVisit && <HeartViewpoint visit={heartVisit} turn={turnInHeart} />}
          {swallowing && zone === "under-folds" && (
            <div className="opening cordAngle">
              <span>Below the vocal folds</span>
              <button className="depthBack" onClick={() => lookAt("throat")}>
                Side view
              </button>
            </div>
          )}
          {arch && atOrigins && (
            <div className="opening cordAngle">
              {atStem && (
                <button className="depthBack" onClick={() => showOrigins("coronary-root")}>
                  Both openings
                </button>
              )}
              {onCoronary && (!atStem || (atOrigins === "left-mouth") !== (depth.target === "left-main")) ? (
                <button
                  className="depthBack"
                  onClick={() => showOrigins(depth.target === "left-main" ? "left-mouth" : "right-mouth")}
                >
                  Look into opening
                </button>
              ) : (
                !atStem && <span>Above the valve</span>
              )}
              {onCoronary && (
                <button className="depthBack" onClick={() => study("surface~" + depth.target)}>
                  On heart
                </button>
              )}
              <button className="depthBack" onClick={enterArch}>
                Look ahead
              </button>
            </div>
          )}
          {arch && atBulb && (
            <div className="opening cordAngle">
              <span>Facing the ventricle</span>
              <button className="depthBack" onClick={enterArch}>
                Look ahead
              </button>
            </div>
          )}
          {insideArch && (
            <label className="opening archDistance">
              <span>Valve</span>
              <input
                type="range"
                aria-label="Move along the aorta"
                aria-valuetext={alongside(archAt)}
                min={0}
                max={1000}
                value={Math.round(archAt * 1000)}
                onChange={(e) => moveInArch(+e.currentTarget.value / 1000)}
              />
              <span>Downstream</span>
            </label>
          )}
          {outlet && (
            <label className="opening">
              <span>{valveView ? "Far" : "Right"}</span>
              <input
                type="range"
                aria-label={valveView ? "Approach the pulmonary valve" : "Move along a lung artery"}
                min={0}
                max={1000}
                value={Math.round(trunkAt * 1000)}
                onChange={(e) => travelTrunk(+e.currentTarget.value / 1000)}
              />
              <span>{valveView ? "Near" : "Left"}</span>
            </label>
          )}
          {inlets && (
            <label className="opening">
              <span>{atrialWall ? "Wall" : "Upper"}</span>
              <input
                type="range"
                min={0}
                max={1000}
                aria-label={atrialWall ? "Approach the atrial muscle" : "Move toward a vein"}
                aria-valuetext={
                  atrialWall
                    ? Math.round(wallNear * 100) + "% toward the bundles"
                    : Math.abs(veinAt - 0.5) < 0.02
                      ? "In the atrium"
                      : veinAt < 0.5
                        ? "Toward upper vein"
                        : "Toward lower vein"
                }
                value={Math.round(veinAt * 1000)}
                onChange={(e) => (atrialWall ? approachWall : approachVein)(+e.currentTarget.value / 1000)}
              />
              <span>{atrialWall ? "Close" : "Lower"}</span>
            </label>
          )}
          {atFood ? (
            <div className="opening gastricCut samples">
              <select
                className="airPocketPicker"
                aria-label="Inspect a protein sample"
                value={selectedCoil}
                onChange={(e) =>
                  study(
                    address("gland", depth.parent, e.target.value === "0" ? "" : "coil-" + e.target.value),
                  )
                }
              >
                <option value="0">All samples</option>
                {Array.from({ length: proteinSamples }, (_, i) => (
                  <option key={i} value={i + 1}>
                    Sample {i + 1}
                  </option>
                ))}
              </select>
              <span aria-live="polite">
                {selectedCoil
                  ? splitAt(cutShare(props.frame), selectedCoil)
                    ? "Two pieces"
                    : "Joined"
                  : Math.round(cutShare(props.frame) * 100) + "% split"}
              </span>
              <button onClick={() => lookInPit("")}>Whole gland</button>
            </div>
          ) : (
            depth.kind === "gland" && (
              <div className="opening gastricCut">
                <span>Intact</span>
                <input
                  type="range"
                  aria-label="Open gastric gland"
                  min={0}
                  max={100}
                  aria-valuetext={
                    opening === 0
                      ? "Intact"
                      : opening < 34
                        ? "Opening at the pit"
                        : opening < 64
                          ? "Opening through the fork"
                          : opening < 94
                            ? "Opening the lower glands"
                            : "Open along both glands"
                  }
                  value={opening}
                  onChange={(e) => cut(Number(e.currentTarget.value))}
                />
                <span>Open</span>
                <button onClick={() => lookInPit(atPitRim ? "" : "gland-mouth")}>
                  {atPitRim ? "Whole gland" : "Over pit"}
                </button>
                {props.digestion.mixed && <button onClick={() => lookInPit("food-level")}>Food level</button>}
              </div>
            )
          )}
          {ridingLoop && (
            <div className="opening bearings" role="group" aria-label="View inside the loop">
              <button aria-pressed={waterView === "loop-ride"} onClick={() => setWaterView("loop-ride")}>
                Ahead
              </button>
              <button
                onClick={() => {
                  live.current.moving = false;
                  props.freeze();
                  waterAt.current = (0.78 * 13) / 29;
                  if (depth.target) study(targetAddress(depth, ""));
                }}
              >
                At bend
              </button>
              <button aria-pressed={waterView === "loop-wall"} onClick={() => setWaterView("loop-wall")}>
                Face wall
              </button>
            </div>
          )}
          {depth.kind === "cone-signal" && (
            <div className="opening bearings" role="group" aria-label="Look along the cone">
              {[
                ["cone-gates", "At gates"],
                ["cone-all", "Whole cone"],
                ["cone-contact", "At release"],
              ].map(([key, name]) => (
                <button
                  key={key}
                  aria-pressed={coneLook === key}
                  onClick={() => {
                    if (
                      depth.target &&
                      key !== "cone-all" &&
                      !(key === "cone-gates" ? ["sensor", "gates"] : ["terminal", "bipolar"]).includes(
                        depth.target,
                      )
                    )
                      study(targetAddress(depth, depth.target));
                    setConeLook(key);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {inReservoir && <BladderBearings view={inReservoir} move={lookAroundBladder} />}
          {depth.opening &&
            !inReservoir &&
            !ridingLoop &&
            !fillingPair &&
            zone !== "beside-gel" &&
            zone !== "with-current" &&
            zone !== "with-flake" &&
            zone !== "from-vein" &&
            !(atSac && gasLens && !seat) &&
            !wallKind &&
            depth.kind !== "gland" &&
            zone !== "amino-ride" &&
            zone !== "with-carbon" &&
            zone !== "ldl-pocket" &&
            !bendTip &&
            !insideArch &&
            !rootLook(zone) &&
            zone !== "aortic-root" &&
            zone !== "under-folds" &&
            zone !== "with-bite" &&
            !heartVisit &&
            !withinBend(zone) &&
            !(depth.kind === "sinusoid-wall" && sinusoidAngle !== "blood-channel") &&
            !(depth.kind === "filter-wall" && (atSlit || depth.filterTrack)) &&
            !(depth.kind === "brain-barrier" && capillary) &&
            !fibreWall &&
            !(airDuct && (lookDuct || mouth > 0)) &&
            depth.kind !== "cutaway" &&
            !(depth.kind === "thyroid-axis" && axisAngle === "head-neck") &&
            !(depth.esophagus && !atFolds && insideJunction) && (
              <Opening
                className={
                  canTrace ? "opening traceBeat" : nasal || atSac || airDuct ? "opening pinching" : "opening"
                }
              >
                <span>
                  {depth.kind === "joint"
                    ? "Outside"
                    : depth.kind === "cones"
                      ? "Face"
                      : depth.elbow
                        ? "Muscles"
                        : depth.waterStep
                          ? "Salt"
                          : submerged
                            ? "Above"
                            : atFolds
                              ? "Film"
                              : throughCoronary
                                ? "Inlet"
                                : inColon
                                  ? "Behind"
                                  : receivingView
                                    ? "Inlet"
                                    : alongBranch
                                      ? "Fork"
                                      : inAirway
                                        ? "Nose"
                                        : nasal || depth.kind === "flavor" || depth.kind === "bend"
                                          ? "Wall"
                                          : depth.kind === "gas-cell"
                                            ? "Intact"
                                            : depth.kind === "capacity"
                                              ? "Cells"
                                              : depth.kind === "hemoglobin"
                                                ? "Surface"
                                                : depth.kind === "pelvis"
                                                  ? "Surroundings"
                                                  : depth.kind === "barrier" || depth.kind === "gastric-fluid"
                                                    ? "Juice"
                                                    : returning || branchMap || lungLoop
                                                      ? "Tissue"
                                                      : "Closed"}
                </span>
                <input
                  type="range"
                  aria-label={depth.opening}
                  step={depth.waterStep ? 0.5 : 1}
                  onPointerDown={depth.waterStep ? waterPlayback.pause : undefined}
                  disabled={depth.waterStep && !props.colon?.f.uptake}
                  aria-valuetext={
                    depth.waterStep
                      ? props.colon?.f.uptake
                        ? opening < 36
                          ? "Salt absorption"
                          : opening < 72
                            ? "Water follows"
                            : "Water reaches blood"
                        : "Sample absent"
                      : undefined
                  }
                  value={swallowing && !props.swallow?.filling ? swallowCut : opening}
                  min={0}
                  max={100}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (depth.waterStep) waterPlayback.pause();
                    (inAirway ? travelAir : swallowing && !props.swallow?.filling ? setSwallowCut : cut)(n);
                    if (
                      !n &&
                      depth.kind === "gastric-fluid" &&
                      (depth.target === "lining" || depth.target === "blood")
                    )
                      study(targetAddress(depth, depth.target));
                    if (n && depth.bladderView) study(address("reservoir", props.view, depth.target));
                  }}
                />
                <span>
                  {depth.kind === "joint"
                    ? "Inner pad"
                    : depth.kind === "cones"
                      ? "Side"
                      : depth.elbow
                        ? "Bones"
                        : depth.waterStep
                          ? "Blood"
                          : submerged
                            ? "Below"
                            : atFolds
                              ? "Tissue"
                              : throughCoronary
                                ? "Outlet"
                                : inColon
                                  ? "Ahead"
                                  : receivingView
                                    ? "Pool"
                                    : alongBranch
                                      ? "Branch"
                                      : inAirway
                                        ? "Fork"
                                        : nasal || depth.kind === "flavor" || depth.kind === "bend"
                                          ? "Section"
                                          : depth.kind === "gas-cell"
                                            ? "Pocket"
                                            : depth.kind === "capacity"
                                              ? "Proteins"
                                              : depth.kind === "hemoglobin"
                                                ? "Ribbons"
                                                : depth.kind === "pelvis"
                                                  ? "Organs"
                                                  : depth.kind === "gastric-fluid"
                                                    ? "Wall"
                                                    : depth.kind === "barrier"
                                                      ? "Cells"
                                                      : lungLoop
                                                        ? "Vessels"
                                                        : branchMap
                                                          ? "Arteries"
                                                          : returning
                                                            ? "Veins"
                                                            : "Open"}
                </span>
                {canTrace && (
                  <button type="button" className="cordAction" aria-pressed={!!tracing} onClick={traceCell}>
                    {tracing ? "End trace" : "Trace cell"}
                  </button>
                )}
                {immersed && (submerged || inColon || inAirway) && (
                  <PassageTravel
                    read={() => opening}
                    move={inAirway ? travelAir : cut}
                    view={inAirway ? openingKey + (alongBranch ?? "") : props.view}
                  />
                )}
              </Opening>
            )}
          {depth.pace && (
            <WalkControl
              left={depth.parent === "leg" && legWall(traceLeg, chosenLegWall)?.side === "left"}
              control={stepBar}
              active={props.frame.exercise > 0}
              playing={props.moving}
              toggle={props.toggleMotion}
              seek={(t) => {
                stepAt.current = t;
                live.current.moving = false;
                props.freeze();
              }}
            />
          )}
          <div
            className={
              depth.kind === "nephron" || depth.kind === "glomerulus" || depth.kind === "proximal"
                ? "sites nephronSites"
                : onSection
                  ? onBed
                    ? "sites coronaryParts bedParts"
                    : "sites coronaryParts"
                  : depth.kind === "cutaway" && !inStomach && props.id === "meal"
                    ? "sites mealChoices"
                    : "sites"
            }
            role="group"
            aria-label="Inspect the tissue"
            ref={alongMucus ? juiceSites : undefined}
            data-juice-sites={alongMucus || undefined}
          >
            {depth.hepatocyte && (
              <select
                className="airPocketPicker liverCellPicker"
                aria-label="Inspect inside the liver cell"
                value={depth.sites.some((s) => s.id === depth.target) ? depth.target : ""}
                onChange={(e) => study(variant(depth, cellPair ? "pair" : "", e.target.value))}
              >
                <option value="">{depth.target ? "Clear selection" : "Inspect a part"}</option>
                {depth.sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            {depth.kind === "cones" && (
              <button className="airTravel" onClick={() => study(enterCone(props.view))}>
                See signal
              </button>
            )}
            {inAirway && !alongBranch && (depth.target === "left-main" || depth.target === "right-main") && (
              <button
                className="fromBelow airTravel primaryVisit"
                onClick={() => takeAirway(branchTo(depth.target))}
              >
                Enter branch
              </button>
            )}
            {alongBranch && <BranchStops id={alongBranch} at={opening} move={travelAir} />}
            {nasal && !inAirway && (
              <button
                className="fromBelow airTravel"
                onClick={() => {
                  setOpenings((prev) => ({
                    ...prev,
                    "air-travel": depth.airwayView === "chest" ? 100 : depth.airwayView === "throat" ? 61 : 3,
                  }));
                  study(variant({ ...depth, parent: props.view }, "inside", ""));
                }}
              >
                Travel inside
              </button>
            )}
            {depth.kind === "ovarian" && depth.target === "egg" && (
              <button onClick={() => passed?.seek(0.5)}>Find egg</button>
            )}
            {swallowing &&
              props.swallow &&
              !props.swallow.wall &&
              !props.swallow.filling &&
              (depth.target === "tube" ||
                (!depth.target &&
                  (zoomAt === "with-bite" || zoomAt === "follow") &&
                  props.swallow.phase.place >= 14 &&
                  props.swallow.phase.place <= 246)) && (
                <button
                  className="fromBelow"
                  onClick={() => {
                    const replay = props.swallow!;
                    replay.anchorAt(
                      depth.target === "tube" ? (replay.level ?? replay.beside) : replay.beside,
                    );
                    replay.lookAt("at-wall");
                    study(address("swallow", depth.parent));
                  }}
                >
                  Watch here
                </button>
              )}
            {swallowing && zone === "throat" && (
              <button className="fromBelow" onClick={() => lookAt("under-folds")}>
                Look up from airway
              </button>
            )}
            {depth.kind === "oxygen-loop" && depth.branches && (
              <CircuitBranches
                atlas={depth.branches}
                target={depth.target}
                hold={() => props.clip?.pause()}
                choose={(id) => {
                  props.clip?.pause();
                  study(targetAddress(depth, id));
                }}
              />
            )}
            {depth.kind === "oxygen-loop" && branchKey(depth.target) ? null : cardiac && !onSection ? (
              <ChamberControls
                initialPhase={beatPhase.current}
                ride={passageSide}
                tracing={!!tracing}
                onward={riding ? followIntoArtery : undefined}
                fan={heartVisit?.fan}
                atrium={
                  heartVisit && (heartVisit.from === "la" || heartVisit.from === "ra")
                    ? heartVisit.from
                    : undefined
                }
                ventricle={
                  heartVisit && (heartVisit.from === "lv" || heartVisit.from === "rv")
                    ? heartVisit.from
                    : undefined
                }
                showEnds={
                  heartVisit && isHead(depth.target) && depth.target !== heartVisit.fan
                    ? showCordEnds
                    : undefined
                }
                tip={
                  heartVisit &&
                  !riding &&
                  !heartVisit.to &&
                  (heartVisit.from === "lv" || heartVisit.from === "rv")
                    ? heartVisit.from
                    : undefined
                }
                valve={facing}
                panel={sectionBar}
                playing={props.moving}
                toggle={props.moving ? props.freeze : props.toggleMotion}
                entryName={
                  inMyocyte
                    ? "How it pulls"
                    : tracing
                      ? "Ride"
                      : heartVisit
                        ? riding
                          ? "Step off"
                          : enterCell
                            ? "Ride a cell"
                            : heartVisit.fan
                              ? "Prior view"
                              : heartVisit.to
                                ? "Other side"
                                : "To valve"
                        : outlet
                          ? valveView
                            ? "Ventricle"
                            : "Air sac"
                          : returning
                            ? "Inlets"
                            : systemic
                              ? "Tricuspid"
                              : inlets
                                ? "Mitral"
                                : lungLoop
                                  ? depth.airPair?.air
                                    ? "Enter branch"
                                    : depth.target === "trunk"
                                      ? "At split"
                                      : fromLung
                                        ? "To heart"
                                        : loopRoom
                                          ? "Enter"
                                          : "Air sac"
                                  : branchMap
                                    ? depth.target === "leftArm" || depth.target === "rightArm"
                                      ? "Origin"
                                      : "Brain"
                                    : insideArch
                                      ? supplying
                                        ? "Trace"
                                        : "Branches"
                                      : arch && onCoronary
                                        ? "Origins"
                                        : "Enter"
                }
                depth={
                  systemic
                    ? {
                        ...depth,
                        sites: depth.sites.filter(
                          (s) => s.id === "ra" || atrialWall === (s.id === "crest" || s.id === "pectinate"),
                        ),
                      }
                    : insideArch
                      ? {
                          ...depth,
                          sites: depth.sites.filter(
                            (s) =>
                              s.id !== "lv" && !valveIn(s.id) && !coronaryMouths.some((p) => p.id === s.id),
                          ),
                        }
                      : arch && atOrigins
                        ? {
                            ...depth,
                            sites: depth.sites.filter((s) =>
                              ["left-main", "right-coronary", "aortic", "ascending", "blood"].includes(s.id),
                            ),
                          }
                        : arch && atBulb
                          ? {
                              ...depth,
                              sites: depth.sites.filter((s) => valveIn(s.id) === "aortic" || s.id === "lv"),
                            }
                          : heartVisit
                            ? { ...depth, sites: depth.sites.filter((s) => inSight(heartVisit, s.id)) }
                            : depth.kind === "chambers" || arch
                              ? {
                                  ...depth,
                                  sites: depth.sites.filter(
                                    (s) =>
                                      (!leafletGroup(s.id) && !bloodRoom(s.id) && !arteryRoom(s.id)) ||
                                      s.id === depth.target,
                                  ),
                                }
                              : depth
                }
                change={study}
                seek={
                  passageSide
                    ? (x) => {
                        const c = beatCycle.current;
                        if (c) setHeartTime(rideClock(c, passageSide).phase(x));
                      }
                    : setHeartTime
                }
                enter={
                  tracing
                    ? rideTracedCell
                    : heartVisit
                      ? compareValve
                      : outlet
                        ? () => {
                            if (valveView) {
                              if (previousSide) {
                                restoreChamber();
                                return;
                              }
                              goInHeart("in-rv-pulmonary");
                              study(
                                address(
                                  "chambers",
                                  props.view,
                                  leafletGroup(depth.target) === "pulmonary" ? depth.target : "rv",
                                ),
                              );
                            } else study(address("air-sac", props.view));
                          }
                        : returning
                          ? enterRightAtrium
                          : systemic
                            ? () => {
                                goInHeart("in-ra-tricuspid");
                                study(address("chambers", props.view, "ra"));
                              }
                            : inlets
                              ? () => {
                                  goInHeart("in-la-mitral");
                                  study(address("chambers", props.view, "la"));
                                }
                              : lungLoop
                                ? () => {
                                    if (depth.airPair?.air) {
                                      const { picked, id } = depth.airPair;
                                      takeAirway(
                                        id,
                                        picked === id
                                          ? segmentEntry
                                          : picked === "FJ2541"
                                            ? 0
                                            : (splitStops(id)?.[0] ?? 0),
                                      );
                                      return;
                                    }
                                    if (depth.target === "trunk") {
                                      faceValve(false);
                                      travelTrunk(0.5);
                                      study(address("lung-outlet", props.view));
                                      return;
                                    }
                                    if (fromLung && depth.targetGroup) {
                                      enterInlets();
                                      return;
                                    }
                                    if (!loopRoom) {
                                      study(address("air-sac", props.view));
                                      return;
                                    }
                                    const section = depth.parent.startsWith("chambers~")
                                      ? depth.parent.split("~")[1]
                                      : "";
                                    goInHeart(depth.target === "rv" ? "in-rv-pulmonary" : "in-la-mitral");
                                    study("chambers~" + section + "~" + (fromLung ? "la" : depth.target));
                                  }
                                : branchMap
                                  ? () =>
                                      study(
                                        depth.target === "leftArm" || depth.target === "rightArm"
                                          ? address(
                                              "head-supply",
                                              depth.parent,
                                              depth.target === "leftArm" ? "arm" : "trunk",
                                            )
                                          : toBrainArtery(depth.target),
                                      )
                                  : insideArch
                                    ? supplying
                                      ? () => study(address("head-supply", props.view, depth.target))
                                      : () => moveInArch(enterAt(""))
                                    : arch && !atBulb && !atOrigins
                                      ? onCoronary
                                        ? showSupply
                                        : enterArch
                                      : inMyocyte
                                        ? () => study(address("heart-band", props.view))
                                        : inBand
                                          ? undefined
                                          : !arch && !heartVisit
                                            ? depth.target === "wall"
                                              ? () => study(address("myocyte", props.view))
                                              : () => goInHeart(seatFor(depth.target).zone)
                                            : undefined
                }
              />
            ) : depth.pace ? (
              <Signals study={depth} open={study} active={props.frame.exercise > 0} />
            ) : sugarRide ? (
              <>
                <select
                  className="airPocketPicker"
                  aria-label="Inspect glucose sample"
                  value={depth.target}
                  onChange={(e) => study(address("uptake", depth.parent, e.target.value))}
                >
                  <option value="">Inspect part</option>
                  <optgroup label="Glucose">
                    {glucoseSamples.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Other structures">
                    {[...depth.sites, ...muscleLayers, ...relaySites].map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
                {selectedSugar === sugarRide && (
                  <button
                    className="storeGlucose"
                    disabled={
                      admittedSugar !== sugarRide.id ||
                      crossingStage(props.frame, deliveryAt.current, sugarRide) !== "Inside cell"
                    }
                    title="Available when this glucose has entered the muscle"
                    onClick={() => {
                      props.freeze();
                      if (crossingStage(props.frame, deliveryAt.current, sugarRide) === "Inside cell")
                        study(address("store-glucose", address("uptake", depth.parent, sugarRide.id)));
                    }}
                  >
                    Store glucose
                  </button>
                )}
              </>
            ) : atContact ? (
              <>
                <button aria-pressed={carry} onClick={() => followContact(!carry)}>
                  {carry ? (bendTip ? "Whole villus" : "See whole fold") : "Travel with it"}
                </button>
                <select
                  className="crossingPick"
                  aria-label="Inspect at the lining"
                  value={depth.crossingPart ?? ""}
                  onChange={(e) => {
                    passed?.pause();
                    study(inspectCrossing(depth, crossingPart(e.currentTarget.value)), passed?.current);
                  }}
                >
                  <option value="">{depth.crossingPart ? "Clear" : "Inspect"}</option>
                  {Object.entries(liningChoices).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
                <span className="crossingExit">{onwardRoute}</span>
              </>
            ) : wallVillus ? (
              <>
                {!maximized && (
                  <span className="depthHint" data-liquid-line="">
                    Villus
                  </span>
                )}
                {(
                  [
                    ["blood", "Blood", "#ff816a"],
                    ["lymph", "Lymph", "#98eacf"],
                  ] as const
                ).map(([part, name, color]) => (
                  <button
                    key={part}
                    aria-pressed={depth.tipFlow === part}
                    onClick={() => {
                      if (opening < 45) cut(88);
                      study(address("bend", depth.parent, inspectTip(depth.target, part)));
                    }}
                  >
                    <i style={{ background: color }} />
                    {name}
                  </button>
                ))}
              </>
            ) : onTip || bendTip ? (
              <>
                {(
                  [
                    ["blood", "Blood", "#ff816a"],
                    ["lymph", "Lymph", "#98eacf"],
                    ["epithelium", "Lining", "#ffc6a7"],
                    ["goblet", "Goblet", "#ffe6a1"],
                  ] as const
                ).map(([part, name, color]) => (
                  <button
                    key={part}
                    aria-pressed={(depth.tipFlow ?? depth.tipCell) === part}
                    onClick={() =>
                      study(variant(depth, bendTip ? "open" : "", inspectTip(depth.target, part)))
                    }
                  >
                    <i style={{ background: color }} />
                    {name}
                  </button>
                ))}
              </>
            ) : depth.kind === "nerves" ? (
              <NerveSelect d={depth} zone={nerveZone} move={setNerveZone} visit={study} />
            ) : depth.kind === "pelvis" ? (
              <>
                <select
                  className="kneeParts"
                  aria-label="Inspect pelvic structure"
                  value={depth.target}
                  onChange={(e) => study(address(depth.kind, depth.parent, e.target.value))}
                >
                  <option value="">All {depth.sites.length} parts</option>
                  {depth.sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                {depth.target ? (
                  <button onClick={() => study(targetAddress(depth, depth.target))}>Clear</button>
                ) : (
                  depth.sites
                    .filter((s) => ["uterus", "ovary-l", "fringe"].includes(s.id))
                    .map((s) => (
                      <button key={s.id} onClick={() => study(targetAddress(depth, s.id))}>
                        <i style={{ background: s.color }} />
                        {s.name}
                      </button>
                    ))
                )}
              </>
            ) : alongBranch ? (
              depth.target && (
                <>
                  <button aria-pressed={true} onClick={() => study(targetAddress(depth, depth.target))}>
                    {depth.title} ×
                  </button>
                  {alternate && (
                    <button
                      className="airTravel"
                      onClick={() => takeAirway(alternate, alternate === depth.target ? opening : 0)}
                    >
                      Follow branch
                    </button>
                  )}
                </>
              )
            ) : props.sound?.duct ? (
              <>
                <select
                  className="kneeParts"
                  aria-label="Inspect cochlear section"
                  value={depth.target}
                  onChange={(e) => study(address(depth.kind, depth.parent, e.target.value))}
                >
                  <option value="">All structures</option>
                  {depth.sites.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                {depth.target && (
                  <button onClick={() => study(targetAddress(depth, depth.target))}>Clear</button>
                )}
                {sectionLayout === "wide" &&
                  depth.sites
                    .filter((s) => ["partition", "organ", "nerve"].includes(s.id))
                    .map((s) => (
                      <button
                        key={s.id}
                        aria-pressed={depth.target === s.id}
                        onClick={() => study(targetAddress(depth, s.id))}
                      >
                        <i style={{ background: s.color }} />
                        {s.name}
                      </button>
                    ))}
              </>
            ) : (fromKnee && sectionLayout !== "wide") ||
              depth.elbow ||
              (props.knee && !band) ||
              depth.kind === "tap" ? (
              <>
                <select
                  className="kneeParts"
                  aria-label={
                    fromKnee
                      ? "Inspect bone tissue"
                      : depth.elbow
                        ? "Inspect arm structure"
                        : "Inspect leg structure"
                  }
                  value={depth.target}
                  onChange={(e) =>
                    study(
                      fromKnee || depth.elbow
                        ? targetAddress(depth, e.target.value)
                        : address(depth.kind, depth.parent, e.target.value),
                    )
                  }
                >
                  <option value="">All structures</option>
                  {depth.sites
                    .filter(
                      (s) =>
                        (s.id !== "cuff" || props.knee?.f.cuff) &&
                        (!fromKnee || withinBone || !["struts", "fat"].includes(s.id)),
                    )
                    .map((s) => (
                      <option value={s.id} key={s.id}>
                        {s.name}
                      </option>
                    ))}
                </select>
                {depth.target && (
                  <button onClick={() => study(targetAddress(depth, depth.target))}>Clear</button>
                )}
              </>
            ) : (
              depth.sites
                .filter((s) => !fromKnee || withinBone || !["struts", "fat"].includes(s.id))
                .filter(
                  (s) =>
                    depth.kind !== "villus" ||
                    !depth.transfer ||
                    !ride ||
                    !["epithelium", "goblet", "contents"].includes(s.id),
                )
                .filter(
                  (s) =>
                    !depth.fuelStep ||
                    s.id === depth.target ||
                    (atColonocyte
                      ? !["flora", "fibre", "crypt"].includes(s.id)
                      : !["nucleus", "mitochondria"].includes(s.id)),
                )
                .filter(
                  (s) =>
                    depth.kind !== "gastric-fluid" ||
                    ((inCurrent !== "with-pair" || !["passing", "crumb", "flake"].includes(s.id)) &&
                      (mealCurrent || (s.id !== "crumb" && s.id !== "flake")) &&
                      (depth.byGel ||
                        (opening > 0 && (!inCurrent || inCurrent === "with-pair")) ||
                        (s.id !== "lining" && s.id !== "blood"))),
                )
                .filter(
                  (s) =>
                    !inStomach ||
                    ((s.id === depth.target ||
                      ["entry", "lining", "juice", "meal", "meal-oil"].includes(s.id)) &&
                      !(
                        props.id === "meal" &&
                        s.id === "meal" &&
                        (depth.target === "meal" || depth.targetGroup === "meal")
                      )),
                )
                .filter(
                  (s) =>
                    !inColon ||
                    s.id === depth.target ||
                    s.id === depth.targetGroup ||
                    ((s.id !== "gas" || !!props.colon?.f.breakdown) &&
                      (s.id !== "fibre" || (props.colon?.f.withFibre && props.colon.f.filled)) &&
                      ((s.id !== "sample" && s.id !== "fluid") || props.colon?.f.filled) &&
                      (s.id !== "folds" || (props.colon?.f.progress ?? 0) < 0.94)),
                )
                .filter(
                  (s) =>
                    depth.kind !== "nephron" ||
                    (!ridingLoop &&
                      (atLoop
                        ? ["blood", "recovery", "interstitium"].includes(s.id)
                        : s.id !== "interstitium")),
                )
                .filter(
                  (s) =>
                    depth.kind !== "cone-signal" ||
                    coneLook === "cone-all" ||
                    (coneLook === "cone-contact" ? ["bipolar", "terminal"] : ["sensor", "gates"]).includes(
                      s.id,
                    ),
                )
                .filter(
                  (s) =>
                    zone !== "ldl-pocket" ||
                    depth.target === s.id ||
                    ["ldl", "macrophage", "sac", "lysosome", "stores"].includes(s.id),
                )
                .filter((s) => !atPits || s.id === depth.target || ["juice", "lining", "meal"].includes(s.id))
                .filter((s) => !inAirway || depth.target === s.id || atAirway(opening, s.id))
                .filter((s) => !profileDust || ["mucus", "cilia", "lining"].includes(s.id))
                .filter(
                  (s) =>
                    !swallowing ||
                    s.id === depth.target ||
                    swallowPart(zoomAt, s.id, props.swallow?.phase.place),
                )
                .filter(
                  (s) =>
                    depth.kind !== "axon" ||
                    zone === "axon" ||
                    (s.id !== "outer" && (zone === "axon-bundle" || s.id !== "bundle")),
                )
                .filter((s) => {
                  if (depth.kind === "antrum" && s.id === "flake")
                    return underFlake || outletRide || s.id === depth.target;
                  if (depth.kind !== "bend" || s.id === depth.target) return true;
                  if (zone === "face-ducts") return ["portion", "papilla", "pancreas", "bile"].includes(s.id);
                  if (s.id === "sorting") return canFollowPortion && zone === "pylorus";
                  if (s.id === "coarse" || s.id === "flake")
                    return canFollowPortion && (zone === "pylorus" || (s.id === "flake" && onPortion(zone)));
                  if (zone === "pylorus") return ["gate", "portion", "bowel"].includes(s.id);
                  return s.id !== "villi" || withinBend(zone);
                })
                .filter((s) => depth.kind !== "ovarian" || shownInCycle(cycleAngle, s.id))
                .filter(
                  (s) =>
                    !withinBend(zone) ||
                    depth.target === s.id ||
                    (s.id !== "bowel" &&
                      (s.id !== "bile" || props.frame.bileRelease > 0) &&
                      (s.id !== "pancreas" || props.frame.lipaseSupply > 0)),
                )
                .filter(
                  (s) =>
                    depth.kind !== "parathyroid" ||
                    depth.target === s.id ||
                    (parathyroid === "neck-back"
                      ? !["chief", "fat", "bed"].includes(s.id)
                      : ["chief", "fat", "bed", parathyroid].includes(s.id)),
                )
                .filter(
                  (s) =>
                    depth.kind !== "thyroid-axis" ||
                    (axisAngle === "head-neck"
                      ? !["portal", "trh", "rear"].includes(s.id)
                      : !["thyroid", "artery"].includes(s.id)),
                )
                .map((s) =>
                  depth.kind === "cutaway" &&
                  depth.arrival === undefined &&
                  (depth.target === "juice" || pit > 0) &&
                  s.id === "juice" ? (
                    <select
                      key={s.id}
                      className="airPocketPicker"
                      aria-label="Trace a gastric pit"
                      value={depth.target}
                      onChange={(e) => {
                        const target = e.target.value;
                        if (cutPit(target)) {
                          live.current.moving = false;
                          props.freeze();
                        }
                        study(
                          inStomach
                            ? variant(
                                depth,
                                travelPit ? "along-" + travelPit : depth.facingInlet ? "pool" : "inside",
                                target,
                              )
                            : address("cutaway", depth.parent, target),
                        );
                      }}
                    >
                      <option value="">Clear</option>
                      <option value="juice">All pits</option>
                      {cutSites.map((_, i) => (
                        <option key={i} value={"pit-" + (i + 1)}>
                          Pit {i + 1}
                        </option>
                      ))}
                    </select>
                  ) : depth.kind === "fibres" &&
                    s.id === "cells" &&
                    (selectedCell || depth.target === "cells") ? (
                    <select
                      key={s.id}
                      className="airPocketPicker"
                      aria-label="Inspect muscle red cell"
                      value={depth.target}
                      onChange={(e) => {
                        live.current.moving = false;
                        props.freeze();
                        study(address("fibres", depth.parent, e.target.value));
                      }}
                    >
                      <option value="">Clear</option>
                      <option value="cells">All cells</option>
                      {Array.from({ length: fibreSamples }, (_, i) => (
                        <option key={i} value={"carrier-" + (i + 1)}>
                          Cell {i + 1}
                        </option>
                      ))}
                    </select>
                  ) : delivery &&
                    s.id === "signal" &&
                    (depth.target === "signal" || depth.targetGroup === "signal") ? (
                    <select
                      key={s.id}
                      className="airPocketPicker"
                      aria-label="Choose a signaling protein"
                      value={depth.target}
                      onChange={(e) => study(address("uptake", depth.parent, e.target.value))}
                    >
                      <option value="">Clear</option>
                      <option value="signal">Cell signal</option>
                      {relaySites.map((p) => (
                        <option value={p.id} key={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  ) : delivery && s.id === "glucose" && (depth.target === "glucose" || selectedSugar) ? (
                    <select
                      key={s.id}
                      className="airPocketPicker"
                      aria-label="Inspect glucose sample"
                      value={depth.target}
                      onChange={(e) => study(address("uptake", depth.parent, e.target.value))}
                    >
                      <option value="">Clear</option>
                      <option value="glucose">All glucose</option>
                      {glucoseSamples.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  ) : delivery &&
                    s.id === "membrane" &&
                    (depth.target === "membrane" || depth.targetGroup === "membrane") ? (
                    <select
                      key={s.id}
                      className="airPocketPicker"
                      aria-label="Muscle cell environment"
                      value={depth.target}
                      onChange={(e) => study(address("uptake", depth.parent, e.target.value))}
                    >
                      <option value="">Clear</option>
                      <option value="membrane">Membrane</option>
                      {muscleLayers.map((p) => (
                        <option value={p.id} key={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  ) : atSac &&
                    s.id === "tissue" &&
                    (depth.targetGroup === "tissue" || depth.target === "tissue") ? (
                    <select
                      key={s.id}
                      className="airPocketPicker"
                      aria-label="Inspect air space"
                      value={depth.target}
                      onChange={(e) => study(address("air-sac", depth.parent, e.target.value))}
                    >
                      <option value="">Clear</option>
                      <option value="tissue">Air sac wall</option>
                      {airSpaces.map(({ name }, i) => (
                        <option key={name} value={"space-" + (i + 1)}>
                          {i + 1} · {name}
                        </option>
                      ))}
                    </select>
                  ) : depth.kind === "collecting" &&
                    s.id === "gate" &&
                    (depth.target === "gate" || depth.targetGroup === "gate") ? (
                    <select
                      key={s.id}
                      className="airPocketPicker"
                      aria-label="Inspect AQP2 site"
                      value={depth.target}
                      onChange={(e) => study(address("collecting", depth.parent, e.target.value))}
                    >
                      <option value="">Clear</option>
                      <option value="gate">All AQP2 sites</option>
                      {aqp2Sites.map((site) => (
                        <option key={site.id} value={site.id}>
                          {site.i + 1} · {surfaceLabel(site, props.frame)}
                        </option>
                      ))}
                    </select>
                  ) : depth.kind === "pituitary" &&
                    s.id === "axon" &&
                    (depth.target === "axon" || depth.targetGroup === "axon") ? (
                    <select
                      key={s.id}
                      className="airPocketPicker"
                      aria-label="Inspect water signal neuron"
                      value={depth.target}
                      onChange={(e) => study(address("pituitary", depth.parent, e.target.value))}
                    >
                      <option value="">Clear</option>
                      <option value="axon">All axons</option>
                      {Array.from({ length: waterNeurons }, (_, i) => (
                        <option key={i} value={"neuron-" + (i + 1)}>
                          Neuron {i + 1} ·{" "}
                          {firing(i + 1, signalState(props.frame).activity) ? "Active" : "Quiet"}
                        </option>
                      ))}
                    </select>
                  ) : atSac && s.id === "cells" && (redCell || depth.target === "cells") ? (
                    <select
                      key={s.id}
                      className="airPocketPicker"
                      aria-label="Inspect red cell"
                      value={depth.target}
                      onChange={(e) => study(address("air-sac", depth.parent, e.target.value))}
                    >
                      <option value="">Clear</option>
                      <option value="cells">All cells</option>
                      {Array.from({ length: cellCount }, (_, i) => (
                        <option key={i} value={"red-" + (i + 1)}>
                          Cell {i + 1}
                        </option>
                      ))}
                    </select>
                  ) : depth.kind === "bronchiole" &&
                    s.id === "sacs" &&
                    (depth.target === "sacs" || depth.targetGroup === "sacs") ? (
                    <select
                      key={s.id}
                      aria-label="Inspect airway branch"
                      className="airPocketPicker"
                      value={depth.target}
                      onChange={(e) => study(variant(depth, depth.blocked ? "still" : "", e.target.value))}
                    >
                      <option value="">Clear</option>
                      <option value="sacs">Air sacs</option>
                      <option value="upper">Upper</option>
                      <option value="lower">Lower</option>
                    </select>
                  ) : inPocket && s.id === "sleeve" ? (
                    <button
                      key={s.id}
                      aria-pressed={!!wallCell}
                      onClick={() =>
                        study(
                          address(
                            "alveoli",
                            depth.parent,
                            wallCell ? "pocket-" + mouth : wallSample(mouth, airPhase.current),
                          ),
                        )
                      }
                    >
                      <i style={{ background: "#ef7067" }} />
                      Blood
                    </button>
                  ) : depth.kind === "alveoli" && s.id === "pockets" ? (
                    <select
                      key={s.id}
                      aria-label="Inspect air pocket"
                      className="airPocketPicker"
                      value={airPocket ? "pocket-" + airPocket : depth.target === s.id ? depth.target : ""}
                      onChange={(e) => study(address("alveoli", depth.parent, e.target.value))}
                    >
                      <option value="">
                        {depth.targetGroup === s.id || depth.target === s.id ? "Clear" : "Pockets"}
                      </option>
                      <option value="pockets">All pockets</option>
                      {Array.from({ length: 48 }, (_, i) => (
                        <option key={i} value={"pocket-" + (i + 1)}>
                          Pocket {i + 1}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <button
                      key={s.id}
                      data-cell-site={depth.hepatocyte ? s.id : undefined}
                      aria-pressed={
                        depth.target === s.id ||
                        s.id === depth.targetGroup ||
                        (depth.kind === "liver-cut" && namedBranch(depth.target)?.[1] === s.id)
                      }
                      onClick={() => {
                        if (depth.kind === "villus" && depth.transfer) passed?.pause();
                        if (swallowing && props.swallow) {
                          if (props.swallow.playing) props.swallow.seek(props.swallow.frame);
                          if (!props.swallow.wall)
                            props.swallow.anchorAt(
                              s.id === "tube" && depth.target !== "tube" ? props.swallow.beside : undefined,
                            );
                        }
                        if (
                          ((depth.kind === "bend" || depth.kind === "passage") && s.id === "villi") ||
                          depth.followFat ||
                          (depth.kind === "antrum" && s.id === "flake") ||
                          (inStomach && s.id === "meal-oil")
                        ) {
                          live.current.moving = false;
                          props.freeze();
                        }
                        if (inColon && s.id === "fibre") {
                          if (props.colon?.playing) props.colon.seek(props.colon.minute);
                          live.current.moving = false;
                          props.freeze();
                          const key =
                            depth.targetGroup || depth.target === "fibre"
                              ? s.id
                              : (nearestStrand.current() ?? s.id);
                          study(targetAddress(depth, key));
                          return;
                        }
                        const find =
                          (depth.kind === "tunnel" || depth.kind === "passage" || depth.kind === "bend") &&
                          s.id === "villi" &&
                          !depth.targetGroup &&
                          s.id !== depth.target;
                        study(targetAddress(depth, find ? (nearestVillus.current() ?? s.id) : s.id));
                      }}
                    >
                      {depth.outflow && passed && ["wall", "prostate", "sphincter"].includes(s.id) ? (
                        <OutletKey clock={passed} {...depth.outflow} site={s.id} />
                      ) : (
                        s.color && <i style={{ background: s.color }} />
                      )}
                      {s.name}
                    </button>
                  ),
                )
            )}
            {depth.kind === "villus" && (maximized || atBrush) && onwardRoute}
            {atPits && (
              <select
                className="airPocketPicker"
                aria-label="Trace a gastric pit"
                value={pit ? depth.target : depth.target === "juice" ? "juice" : ""}
                onChange={(e) => study(address("antrum", depth.parent, e.target.value))}
              >
                <option value="">{pit || depth.target === "juice" ? "Clear" : "Trace pit"}</option>
                <option value="juice">All pits</option>
                {pitSites.map((s, i) =>
                  s[3] !== -1 || pit === i + 1 ? (
                    <option key={i} value={"pit-" + (i + 1)}>
                      Pit {i + 1}
                    </option>
                  ) : null,
                )}
              </select>
            )}
            {props.id === "meal" &&
              (depth.kind === "cutaway" || depth.kind === "antrum" || depth.arrival !== undefined) &&
              ((depth.kind === "cutaway" && !inStomach) ||
                depth.target === "meal" ||
                depth.targetGroup === "meal") && (
                <select
                  className="airPocketPicker"
                  aria-label="Track a bite"
                  value={
                    cutPiece || depth.target === "meal" || depth.targetGroup === "meal" ? depth.target : ""
                  }
                  onChange={(event) => {
                    if (props.swallow?.playing) props.swallow.seek(props.swallow.frame);
                    if (event.target.value === "coarse" || event.target.value === "flake") props.freeze();
                    study(
                      inStomach
                        ? variant(
                            depth,
                            travelPit ? "along-" + travelPit : depth.facingInlet ? "pool" : "inside",
                            event.target.value,
                          )
                        : address(depth.kind, depth.parent, event.target.value),
                    );
                  }}
                >
                  <option value="">
                    {cutPiece || depth.target === "meal" || depth.targetGroup === "meal"
                      ? "Clear"
                      : "Pick a bite"}
                  </option>
                  {(atMealOutlet || cutPiece) && (
                    <optgroup label="At the outlet">
                      <option value="coarse">Coarse piece</option>
                      <option value="flake">Small flake</option>
                    </optgroup>
                  )}
                  <option value="meal">
                    {inStomach
                      ? depth.targetGroup === "meal"
                        ? "All bites"
                        : "Bites"
                      : depth.targetGroup === "meal"
                        ? "All contents"
                        : "Track a bite"}
                  </option>
                  {Array.from({ length: batches }, (_, index) => (
                    <option key={index} value={"bite-" + (index + 1)}>
                      Bite {index + 1}
                    </option>
                  ))}
                </select>
              )}
          </div>
        </>
      )}
      {depth?.kind === "pepsin" && state === "ready" && (
        <div className="opening pepsinBar" role="group" aria-label="Protein remaining in the stomach">
          <span>
            Intact <b>{display(props.frame, "intactProtein")} g</b>
          </span>
          <div aria-hidden="true">
            <i style={{ flex: props.frame.intactProtein }} />
            <i style={{ flex: props.frame.stomachPeptides }} />
          </div>
          <span>
            Shorter <b>{display(props.frame, "stomachPeptides")} g</b>
          </span>
        </div>
      )}
      {state === "ready" && passagePanel && (
        <div
          className="gastricCycle passageCycle"
          role="group"
          aria-label="One contraction of the small intestine"
        >
          <button
            type="button"
            className="wavePlay"
            onClick={props.toggleMotion}
            aria-label={props.moving ? "Pause intestinal current" : "Play intestinal current"}
          >
            {props.moving ? <Pause size={13} /> : <Play size={13} />}{" "}
            {props.id === "meal" || props.id === "drink" ? "Current" : "Folds"}
          </button>
          <input
            type="range"
            aria-label="Scrub intestinal current"
            ref={mixBar}
            min={0}
            max={100}
            defaultValue={Math.round(100 * ((mixAt.current / mixSpan) % 1))}
            onInput={(e) => {
              live.current.moving = false;
              props.freeze();
              const index = Math.floor(mixAt.current / mixSpan);
              mixAt.current = (index + Math.min(0.99999, Number(e.currentTarget.value) / 100)) * mixSpan;
            }}
          />
          {abovePool && (
            <button
              type="button"
              className="wavePlay waterline"
              aria-pressed={waterline}
              onClick={() => lowerEye(!waterline)}
            >
              Waterline
            </button>
          )}
        </div>
      )}
      {state === "ready" && onPortion(zone) && !bendTip && (
        <PortionCycle
          key="feed"
          initial={elapsedPart(gastricTime.current)}
          bar={gastricBar}
          playing={props.moving}
          toggle={props.toggleMotion}
          water={props.id === "drink"}
          seek={(part) => {
            live.current.moving = false;
            props.freeze();
            if (depth?.targetGroup === "villi" && wallSeat(bendSeat) === undefined) leaveVillus();
            gastricTime.current = part * portionSeconds;
          }}
        />
      )}
      {state === "ready" && gastricPanel && !bendTip && !onPortion(zone) && (
        <GastricCycle
          tearing={underFlake && gastricState(props.frame).fill >= 0.52}
          sorting={
            (cutPiece && atMealOutlet) || (zone === "pylorus" && props.id === "meal" && canFollowPortion)
          }
          initialSeconds={gastricTime.current}
          following={!!travelPit}
          pit={travelPit || pit}
          into={underPit?.amountVisible ? (underPit.water ? "water" : "meal") : undefined}
          bar={gastricBar}
          playing={props.moving}
          toggle={props.toggleMotion}
          seek={(percent) => {
            live.current.moving = false;
            props.freeze();
            slowSplit.current = false;
            gastricTime.current = (percent / 100) * squeezeSeconds;
          }}
        />
      )}
      {state === "ready" && brainPanel && (
        <>
          {cast ? (
            <div
              className="opening surfaceWall csfPanel"
              role="group"
              aria-label="Ventricles and choroid plexus"
            >
              <button
                type="button"
                aria-label="Select choroid plexus"
                aria-pressed={selection?.id === "surface~FJ1755"}
                onClick={() => study(selection?.id === "surface~FJ1755" ? "" : "surface~FJ1755")}
              >
                Plexus
              </button>
              <button
                className="csfSpeed"
                type="button"
                aria-label={normalPulse ? "Slow the pulse to quarter speed" : "Play pulse at heart rate"}
                title="Change the speed of the fluid illustration"
                onClick={() => showNormalPulse((v) => !v)}
              >
                Aqueduct · {normalPulse ? "1×" : "¼×"}
                <output aria-live="off" ref={directionLabel}>
                  {normalPulse && props.moving ? "Heart rate" : fluidBeat(fluidPhase.current).direction}
                </output>
              </button>
              <button
                type="button"
                aria-label="Select cerebral aqueduct"
                aria-pressed={selection?.id === "surface~FJ1738"}
                onClick={() => study(selection?.id === "surface~FJ1738" ? "" : "surface~FJ1738")}
              >
                Channel
              </button>
            </div>
          ) : (
            <div className="opening surfaceWall">
              <button
                type="button"
                onClick={() => dissectBrain(0)}
                aria-label="Close the brain"
                aria-pressed={brainAt === 0}
              >
                Front
              </button>
              <input
                type="range"
                aria-label="Slice through the brain"
                min={0}
                max={100}
                value={brainAt}
                aria-valuetext={brainAt ? brainAt + "% from front to back" : "Intact surface"}
                onChange={(e) => dissectBrain(+e.currentTarget.value)}
              />
              <button
                type="button"
                onClick={() => dissectBrain(100)}
                aria-label="Show back of brain"
                aria-pressed={brainAt === 100}
              >
                Back
              </button>
            </div>
          )}
          <div className="wallCycle">
            <button
              type="button"
              onClick={props.toggleMotion}
              aria-label={props.moving ? "Pause fluid pulse" : "Play fluid pulse"}
            >
              {props.moving ? <Pause size={13} /> : <Play size={13} />}Pulse
            </button>
            <input
              ref={brainWave}
              aria-label="Scrub the fluid pulse"
              type="range"
              min={0}
              max={100}
              defaultValue={Math.round(fluidPhase.current * 100)}
              onInput={(e) => {
                fluidPhase.current = +e.currentTarget.value / 100;
                live.current.moving = false;
                props.freeze();
              }}
            />
            {cast ? (
              <button
                type="button"
                onClick={() => {
                  seeSpaces(false);
                  setClose("");
                  if (!brainAt) slideBrain(52);
                }}
              >
                Back to cut
              </button>
            ) : brainAt === 52 || fluidSite(selection?.id ?? "") ? (
              <button
                type="button"
                aria-label="See fluid spaces in 3D"
                onClick={() => {
                  if (selection && !fluidSite(selection.id)) study("");
                  setClose("");
                  seeSpaces(true);
                }}
              >
                3D fluid
              </button>
            ) : (
              <button
                type="button"
                aria-label="Cut through fluid spaces"
                onClick={() => {
                  setClose("");
                  dissectBrain(52);
                }}
              >
                Fluid spaces
              </button>
            )}
          </div>
        </>
      )}
      {state === "ready" && renalPanel && (
        <>
          <div className="opening surfaceWall">
            <button
              aria-pressed={!kidneyAt}
              aria-label="Close both kidneys"
              onClick={() => dissectKidneys(0)}
            >
              Surface
            </button>
            <input
              aria-label="Open the kidneys"
              type="range"
              min={0}
              max={100}
              value={kidneyAt}
              aria-valuetext={
                !kidneyAt
                  ? "Closed"
                  : kidneyAt === 100
                    ? "Collecting systems"
                    : kidneyAt + "% through the kidneys"
              }
              onChange={(e) => dissectKidneys(+e.currentTarget.value)}
            />
            <button
              aria-label="Show both collecting systems"
              aria-pressed={kidneyAt === 100}
              onClick={() => dissectKidneys(100)}
            >
              Drainage
            </button>
          </div>
          <div className="wallCycle">
            <button
              type="button"
              onClick={props.toggleMotion}
              aria-label={props.moving ? "Pause renal drainage" : "Play renal drainage"}
            >
              {props.moving ? <Pause size={13} /> : <Play size={13} />} Urine
            </button>
            <input
              ref={renalWave}
              aria-label="Scrub renal drainage"
              type="range"
              min={0}
              max={100}
              defaultValue={Math.round(bladderPhase.current * 100)}
              onInput={(e) => {
                live.current.moving = false;
                props.freeze();
                inflowSeek.current = Math.min(0.999999, +e.currentTarget.value / 100);
              }}
            />
          </div>
        </>
      )}
      {state === "ready" && ring && (
        <BowelRing card={ringCard} clear={() => pinRing(undefined)} drink={props.id === "drink"} />
      )}
      {state === "ready" && smallBowel && (
        <div className="wallCycle">
          <button
            type="button"
            onClick={props.toggleMotion}
            aria-label={props.moving ? "Pause intestinal mixing" : "Play intestinal mixing"}
          >
            {props.moving ? <Pause size={13} /> : <Play size={13} />} Mixing
          </button>
          <input
            ref={bowelWave}
            aria-label="Scrub intestinal mixing"
            type="range"
            min={0}
            max={100}
            defaultValue={Math.round(((gastricTime.current / squeezeSeconds) % 1) * 100)}
            onInput={(e) => {
              live.current.moving = false;
              props.freeze();
              gastricTime.current = Math.min(0.9999, +e.currentTarget.value / 100) * squeezeSeconds;
            }}
          />
          {exampleRing && (
            <button
              className="ringPick"
              type="button"
              aria-pressed={!!ring}
              aria-label={ring ? "Show all turns" : "Inspect a muscle ring"}
              onClick={() => pinRing(ring ? undefined : exampleRing)}
            >
              {ring ? "All turns" : "Ring"}
            </button>
          )}
        </div>
      )}
      {state === "ready" && lungPanel && (
        <div className="opening surfaceWall">
          <button aria-label="Close lung wall" aria-pressed={!lungWall} onClick={() => dissectLungs(0)}>
            Closed
          </button>
          <input
            type="range"
            aria-label="Open the lungs"
            min={0}
            max={100}
            value={lungWall ? lungAt : 0}
            aria-valuetext={
              !lungWall ? "Surface" : lungAt === 100 ? "Full airway tree" : lungAt + "% through the lungs"
            }
            onChange={(e) => dissectLungs(Number(e.currentTarget.value))}
          />
          <button
            aria-label="Reveal all airways"
            aria-pressed={lungWall && lungAt === 100}
            onClick={() => dissectLungs(100)}
          >
            Airways
          </button>
        </div>
      )}
      {/* Opening the wall can start an asynchronous load. Keep the same
          range element mounted so the browser retains the ongoing drag. */}
      {context === "ready" && wallKind && (
        <div className="opening surfaceWall">
          <button aria-label={"Close " + organ + " wall"} aria-pressed={!depth} onClick={() => moveWall(0)}>
            Closed
          </button>
          <input
            type="range"
            min={0}
            max={100}
            aria-label={organ === "heart" ? "Open the heart wall" : "Dissect the " + organ}
            value={depth ? opening : 0}
            aria-valuetext={!depth ? "Surface" : opening === 100 ? "Fully open" : opening + "% open"}
            onChange={(e) => moveWall(Number(e.currentTarget.value))}
          />
          <button
            aria-label={"Fully open " + organ + " wall"}
            aria-pressed={!!depth && opening === 100}
            onClick={() => moveWall(100)}
          >
            {organ === "heart" ? "Open" : organ === "liver" ? "Vessels" : "Ducts"}
          </button>
          {wallKind === "chambers" && (
            <button
              className="heartAngle"
              title={
                heartAngle ? "Restore your view without moving the wall" : "Look straight into the open heart"
              }
              onClick={() => {
                if (!heartAngle && (!depth || opening < 74)) moveWall(93);
                faceSection.current(heartAngle);
              }}
            >
              {heartAngle ? "Return angle" : "Four chambers"}
            </button>
          )}
        </div>
      )}
      {!immersed && stomachLocator}
      {state === "ready" && !travelPit && (stomachSurface || depth?.kind === "cutaway") && (
        <div className={"opening stomachTravel" + (inStomach ? " travelling" : "")}>
          {immersed && stomachLocator}
          {inStomach && !receivingView && immersed && (
            <PassageTravel read={() => opening} move={cut} view={props.view} launch={gastricLaunch} />
          )}
          {inStomach ? (
            <button onClick={() => cut(0)}>{receivingView ? "Inlet" : "At top"}</button>
          ) : (
            <span>Closed</span>
          )}
          <input
            type="range"
            aria-label={inStomach ? depth?.opening : "Open stomach wall"}
            min={0}
            max={100}
            value={stomachSurface ? 0 : opening}
            onChange={(e) =>
              stomachSurface ? enterWall("", Number(e.target.value)) : cut(Number(e.target.value))
            }
          />
          {depth?.facingInlet ? (
            <>
              <button onClick={() => cut(100)}>Pool</button>
              <button
                onClick={() => {
                  setOpenings((prev) => ({ ...prev, "gastric-travel": 95 }));
                  study(variant(depth, "inside", depth.target));
                }}
              >
                Travel
              </button>
            </>
          ) : inStomach ? (
            <>
              <button onClick={() => cut(57)}>By folds</button>
              <button onClick={() => cut(95)}>
                {gastricState(props.frame).amountVisible ? "Over pool" : "Below"}
              </button>
            </>
          ) : (
            <>
              <span>Open</span>
              {offerDescent ? (
                <button onClick={() => study(address("gland", props.view))}>One gland</button>
              ) : (
                <button onClick={() => visitInlet()}>Through inlet</button>
              )}
            </>
          )}
        </div>
      )}
      {state === "ready" && inBodyDrop !== undefined && (
        <>
          <span ref={beadMarker} className="beadMarker emissionMarker" aria-hidden="true" />
          <div role="group" aria-label="Sweat on the skin" className="mealSwitch skinTrail">
            <span ref={dropStage}>
              {beadStage(skinAt.current, evaporates(0, props.frame.efficiency, inBodyDrop))}
            </span>
            <input
              type="range"
              aria-label="One bead on the body"
              min={0}
              max={100}
              ref={beadBar}
              defaultValue={Math.round(skinAt.current * 100)}
              onInput={(e) => {
                live.current.moving = false;
                props.freeze();
                skinAt.current = skinClock(0, Number(e.currentTarget.value) / 100);
              }}
            />
            <button onClick={() => props.skinPreview("")}>Clear</button>
          </div>
        </>
      )}
      {state === "ready" && organ === "skin" && !depth && lens !== "Inside" && (
        <>
          {skinDetail?.bead !== undefined && (
            <span ref={beadMarker} className="beadMarker" aria-hidden="true" />
          )}
          <SkinControls
            view={view}
            study={study}
            f={props.frame}
            bar={beadBar}
            clock={skinAt.current}
            evaporation={props.evaporation}
            seek={(i, age) => {
              if (age !== undefined) skinAt.current = skinClock(i, age);
              live.current.moving = false;
              props.freeze();
            }}
          />
        </>
      )}
      {state === "ready" && stomachSurface && (
        <div className="sites" role="group" aria-label="Inspect the stomach surface">
          {Object.entries({ entry: "Inlet", muscle: "Wall", gate: "Outlet", duodenum: "Duodenum" }).map(
            ([key, label]) => (
              <button key={key} onClick={() => enterWall(key)}>
                {label}
              </button>
            ),
          )}
        </div>
      )}
      {state === "ready" && organ && !depth && (
        <>
          <div
            className={
              "lenses" +
              (organ === "vessels" ? " vesselTabs" : "") +
              (organ === "liver" && onActivity ? " liverTabs" : "") +
              (organ === "brain" ? " brainTabs" : "") +
              (organ === "lungs" ? " lungTabs" : "") +
              (organ === "gut" && props.id === "meal" ? " gutTabs" : "")
            }
            role="group"
            aria-label="Display mode"
          >
            {isLandmark(organ) || organ === "face" ? (
              <>
                <button aria-pressed={!alone && !beneath} onClick={() => study(glandView(view, false))}>
                  In context
                </button>
                <button aria-pressed={alone} onClick={() => study(glandView(view, true))}>
                  Isolate
                </button>
                {organ === "face" && (
                  <button aria-pressed={beneath} onClick={() => study(beneathView(view))}>
                    Beneath
                  </button>
                )}
              </>
            ) : (
              (["Surface", "Activity"] as const)
                .filter((name) => name === "Surface" || active)
                .map((name) => (
                  <button
                    key={name}
                    aria-pressed={lungWall ? name === "Surface" : !carrying && lens === name}
                    onClick={() =>
                      study(
                        organ === "heart"
                          ? pumpLink(view, name === "Activity")
                          : outside && activeExterior(organ)
                            ? exteriorId(outside.id.replace(/~activity$/, ""), name === "Activity")
                            : organ === "lungs" && branchId
                              ? name === "Activity"
                                ? breathingView(branchId)
                                : (lobe ?? outside?.id ?? "surface~" + branchId)
                              : (name === "Surface" ? (skinDetail ? "surface" : "") : "activity") +
                                (skinDetail ? "~" + view.split("~").slice(1).join("~") : ""),
                      )
                    }
                  >
                    {name}
                  </button>
                ))
            )}
            {organ === "heart" ? (
              <>
                <button
                  onClick={() => {
                    const { opening, target } = insideHeart(props.view);
                    if (target) setOpenings((prev) => ({ ...prev, chambers: opening }));
                    study(address("chambers", props.view, target));
                  }}
                >
                  Inside
                </button>
                {view.split("~")[1] === "aortic" ? (
                  <button onClick={() => study(address("aorta", props.view))}>Open arch</button>
                ) : ["pulmonary", "toLeft", "rv", "la"].includes(view.split("~")[1]) ? (
                  <button
                    onClick={() => {
                      turnChest(["toLeft", "la"].includes(view.split("~")[1]));
                      study(address("lung-loop", props.view));
                    }}
                  >
                    To lungs
                  </button>
                ) : (
                  <a href={props.pulse + "#chambers"}>Pulse ↗</a>
                )}
              </>
            ) : (
              (layer || keys.length > 0) && (
                <button aria-pressed={inside === true} onClick={() => study(branchId || "inside")}>
                  {studyLabels[organ] ?? "Inside"}
                </button>
              )
            )}
            {organ === "pancreas" && (
              <button className="depthEntry" onClick={() => study(address("pancreas-cut", view))}>
                Cutaway
              </button>
            )}
            {organ === "liver" && (
              <button className="depthEntry" onClick={() => study(address("liver-cut", view))}>
                Cutaway
              </button>
            )}
            {organ === "stomach" && props.id === "meal" && (
              <button className="depthEntry" onClick={() => study(address("chew", view || "surface"))}>
                Chew
              </button>
            )}
            {organ === "stomach" && (props.id === "meal" || props.id === "drink") && (
              <button className="depthEntry" onClick={() => props.startSwallow(view || "surface")}>
                Swallow
              </button>
            )}
            {organ === "gallbladder" && (
              <button className="depthEntry" onClick={() => study(address("bile-pouch", "surface"))}>
                Open gallbladder
              </button>
            )}
            {(organ === "gut" || organ === "pancreas" || organ === "liver" || organ === "gallbladder") && (
              <button className="depthEntry" onClick={() => study(address("biliary", view))}>
                Secretions
              </button>
            )}
            {(organ === "muscle" || organ === "bones") &&
              (!selection || elbowEntry || inRightLeg(movingPart)) && (
                <button
                  className="depthEntry"
                  onClick={() =>
                    study(
                      elbowEntry
                        ? address("elbow", view, elbowEntry.target)
                        : address("knee", view, inRightLeg(movingPart)),
                    )
                  }
                >
                  {elbowEntry ? "Elbow" : "Knee"}
                </button>
              )}
            {organ === "muscle" && props.id === "run" && (
              <button
                className="depthEntry"
                onClick={() => {
                  if (stepping && selection?.key === "muscle") {
                    props.share.pause();
                    stepAt.current = strideAt.current;
                    if (close) returnToPart.current = selection.id;
                    study(address("stride", view, walkingSignal(selection.id)));
                  } else study(address("stride", view));
                }}
              >
                Walk
              </button>
            )}
            {organ === "bones" && (
              <button className="depthEntry" onClick={() => study(address("marrow", view))}>
                Marrow
              </button>
            )}
            {organ === "muscle" && (
              <button className="depthEntry" onClick={() => study(address("reserve", view))}>
                Storage
              </button>
            )}
            {organ === "vessels" && (
              <button aria-pressed={carrying} className="depthEntry" onClick={() => study("delivery")}>
                O₂ route
              </button>
            )}
            {organ === "vessels" && (
              <button className="depthEntry" onClick={() => study(address("lymph", view))}>
                Lymph
              </button>
            )}
            {organ === "gut" && props.id === "meal" && (
              <button className="depthEntry" onClick={() => study(address("colon-path", view || "surface"))}>
                Colon
              </button>
            )}
            {organ === "brain" && (
              <button
                className="depthEntry"
                onClick={() =>
                  study(address("touch", view) + (view.startsWith("surface~FJ1797") ? "~~right" : ""))
                }
              >
                Touch
              </button>
            )}
            {organ === "brain" && (
              <button className="depthEntry" onClick={() => study(address("balance", view))}>
                Balance
              </button>
            )}
            {organ === "brain" && (
              <button className="depthEntry" onClick={() => study(address("ear", view))}>
                Hearing
              </button>
            )}
            {organ === "lungs" && (
              <>
                {/* Selection changes the two local destinations in place. Adding buttons
                   here would move the lung under the visitor's finger. */}
                {breathing && supplyTo(branchId) ? (
                  <button className="depthEntry" onClick={() => study(seePair(view, branchId))}>
                    Blood supply
                  </button>
                ) : (
                  <button className="depthEntry" onClick={() => study(address("pleura", view || "surface"))}>
                    Pleura
                  </button>
                )}
                {branchTo(branchId) ? (
                  <button
                    className="depthEntry primaryVisit"
                    onClick={() =>
                      takeAirway(branchTo(branchId), branchId === branchTo(branchId) ? segmentEntry : 0)
                    }
                  >
                    Enter branch
                  </button>
                ) : (
                  <button
                    className="depthEntry"
                    onClick={() => study(address("air-entry", view || "surface"))}
                  >
                    Follow air
                  </button>
                )}
                <button
                  className="depthEntry"
                  onClick={() => study(address("bronchiole", view || "surface"))}
                >
                  Small airway
                </button>
              </>
            )}
            {deeper && (
              <button
                className="depthEntry"
                onClick={() => {
                  if (stomachSurface) return enterWall("", openings.cutaway || 100);
                  if (deeper[0] === "sweat" && skinDetail?.bead !== undefined) {
                    filmAt.current = beadAge(skinDetail.bead, skinAt.current);
                    magnifyBead(true);
                  }
                  study(address(deeper[0], view, isLandmark(organ) ? glandTarget(view) : ""));
                }}
              >
                {deeper[1]}
              </button>
            )}
            {organ === "kidneys" && onActivity && !onTube && (
              <button
                className="depthEntry"
                onClick={() => {
                  setClose("");
                  frameKidneys(!renalPair);
                }}
                aria-pressed={renalPair}
              >
                {renalPair ? "Full tract" : "At kidneys"}
              </button>
            )}
            {organ === "liver" && onActivity && (
              <div className="liverSwitch" role="group" aria-label="Follow through liver">
                {(Object.keys(liverModes) as LiverMode[]).map((m) => (
                  <button key={m} aria-pressed={liverMode(view) === m} onClick={() => study(liverAddress(m))}>
                    {liverModes[m]}
                  </button>
                ))}
              </div>
            )}
          </div>
          {showSurface && (
            <SurfacePicker
              sample={
                faceAction
                  ? [faceAction.label, faceAction.view]
                  : organ === "liver" && onActivity && liverMode(view) === "draining"
                    ? ["To heart", address("caval-return", view)]
                    : organ === "brain" && onActivity
                      ? ["Capillary", address("brain-barrier", view)]
                      : undefined
              }
              organ={organ}
              pulse={props.pulse}
              parts={
                cast
                  ? surfaces.filter((p) => fluidSite(p.id))
                  : brainPanel && !brainAt
                    ? surfaces.filter((p) => !deepBrainSite(p.id))
                    : renalPanel && !kidneyAt
                      ? surfaces.filter((item) => item.key !== "ureters")
                      : surfaces
              }
              part={tubeDetail ?? selection}
              menu={
                onTube && selection ? (
                  <select
                    aria-label="Inspect moving ureter"
                    value={tubeSite}
                    onChange={(e) => inspectTube(e.target.value)}
                  >
                    <option value="">{selection.name}</option>
                    {ureterSites.map((site) => (
                      <option key={site.id} value={site.id}>
                        {site.name}
                      </option>
                    ))}
                  </select>
                ) : undefined
              }
              near={close}
              reading={
                onActivity &&
                (organ === "brain" || organ === "pancreas" || organ === "liver" || organ === "kidneys") ? (
                  <label className="arteryReveal">
                    {organ === "kidneys"
                      ? "Fade kidneys"
                      : organ === "brain"
                        ? "Fade brain"
                        : organ === "liver"
                          ? "Fade liver"
                          : "Fade gland"}
                    <input
                      aria-label={
                        organ === "kidneys"
                          ? "Fade kidneys"
                          : organ === "brain"
                            ? "Fade brain"
                            : organ === "liver"
                              ? "Fade liver"
                              : "Fade gland"
                      }
                      type="range"
                      min="0"
                      max="100"
                      value={reveal}
                      onChange={(e) => setReveal(+e.target.value)}
                    />
                  </label>
                ) : onActivity && active ? (
                  readings[active][0] + " · " + tint
                ) : undefined
              }
              choose={(next) => {
                if (!next && tubeDetail) {
                  chooseTube("");
                  return;
                }
                if ((bowelPanel || renalPanel) && close && selection && next === selection.site?.action?.[1])
                  returnToPart.current = selection.id;
                if (organ === "heart" && next.startsWith("aorta~")) {
                  showOrigins("coronary-root");
                  showBulb(false);
                  travelArch(undefined);
                  setOpenings((v) => ({ ...v, aorta: 100 }));
                }
                study(
                  next ||
                    (organ === "liver" && onActivity
                      ? liverAddress(liverMode(view))
                      : beneath
                        ? "beneath"
                        : alone
                          ? "solo"
                          : exteriorId("", onActivity)),
                );
              }}
              ride={onTube}
              zoom={() => {
                if (selection?.key === "ureters") {
                  if (onTube) {
                    chooseTube("");
                    followTube("");
                    frameKidneys(false);
                  } else {
                    ridePhase.current = 0.025;
                    if (renalPanel) study(exteriorId(selection.id, true));
                    followTube(renalPanel ? exteriorId(selection.id, true) : selection.id);
                    if (!props.moving) props.toggleMotion();
                  }
                  return;
                }
                setClose(close ? "" : (selection?.id ?? ""));
              }}
            />
          )}
          {inside && partPicker && (
            <div className="partPick">
              {muscleParts && !selection && (
                <button
                  title="Turn body around"
                  aria-label="Turn body around"
                  className="turnMuscles"
                  onClick={() => turn.current()}
                >
                  <Rotate3D size={17} />
                </button>
              )}
              {!selection && (
                <input
                  type="search"
                  aria-label="Filter structures"
                  placeholder="Find by name"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              )}
              <select
                aria-label="Inspect one structure"
                value={selection?.id ?? ""}
                onChange={(e) =>
                  study(
                    tracingBlood
                      ? flowView(bed, e.target.value, nearRoute)
                      : e.target.value || (layer ? "inside" : "bronchi"),
                  )
                }
              >
                {menu}
              </select>
              {selection && (
                <>
                  {lobe && (
                    <button className="near" onClick={() => study(lobe)}>
                      Show lobe
                    </button>
                  )}
                  <button className="near" onClick={() => setClose(close ? "" : selection.id)}>
                    {close ? "Back to position" : "Close-up"}
                  </button>
                  <button
                    onClick={() =>
                      study(tracingBlood ? flowView(bed, "", nearRoute) : layer ? "inside" : "bronchi")
                    }
                  >
                    {tracingBlood ? "Back to flow" : "Show all"}
                  </button>
                </>
              )}
            </div>
          )}
          {inside && !layer && (
            <div className="xray" role="group" aria-label="Isolate a structure">
              <div>
                {keys.map((key) => (
                  <button
                    key={key}
                    aria-pressed={key === (organ === "skin" && !isolated ? "underMuscle" : isolated)}
                    onClick={() => study(key === isolated && organ !== "skin" ? "inside" : key)}
                  >
                    <i style={{ background: interior[key][1] }} />
                    {interior[key][2]}
                  </button>
                ))}
              </div>
              {isolated === "bronchi" ? null : organ === "gut" && !isolated ? (
                <span className="hint">Select a section to see its position</span>
              ) : (
                <label>
                  {organ === "gut" ? "Fade surroundings" : "Show interior"}
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={reveal}
                    onChange={(e) => setReveal(+e.target.value)}
                  />
                </label>
              )}
            </div>
          )}
          {tracingBlood && !selection && !nearRoute && (
            <FlowMap
              frame={props.frame}
              reference={props.reference}
              selected={bed}
              choose={(key) => study(flowView(key))}
              other={props.otherRun}
            />
          )}
          {tracingBlood && !selection && (
            <div className="flowPick">
              <label>
                Trace{" "}
                <select
                  aria-label="Trace blood flow"
                  value={bed}
                  onChange={(e) => study(flowView(traceRegion("activity~" + e.target.value)))}
                >
                  {Object.entries(regionsOfFlow).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <output>{flowVolume(props.frame, bed).toFixed(2)} L/min</output>
              {bed !== "all" && (
                <button onClick={() => study(flowView(bed, "", !nearRoute))}>
                  {nearRoute ? "Full view" : "See route"}
                </button>
              )}
            </div>
          )}
          {!emptying &&
            organ !== "skin" &&
            !tracingBlood &&
            !showSurface &&
            !carrying &&
            !pumping &&
            !breathing &&
            lens === "Activity" &&
            active && (
              <div className="tintKey">
                {readings[active][0]} · {tint}
              </div>
            )}
        </>
      )}
      {depth?.kind === "bile-pouch" && depth.lumen && state === "ready" && props.clip && (
        <BileGuide clock={props.clip} reserve={props.frame.bileStore} />
      )}
      {depth?.kind === "oxygen-loop" && !atBranch && state === "ready" && props.clip && (
        <>
          {maximized && (
            <div className="circuitReading">
              <CircuitPanel clock={props.clip} f={props.frame} carbon={depth.carbonLoop} compare />
            </div>
          )}
          <CircuitGlass
            clock={props.clip}
            f={props.frame}
            enter={props.inspectCircuit}
            carbon={depth.carbonLoop}
          />
        </>
      )}
      {carrying && state === "ready" && (
        <Samples
          f={props.frame}
          target={stationKey(view.split("~")[1])}
          choose={(key) => study(key ? "delivery~" + key : "delivery")}
        />
      )}
      {pumping && state === "ready" && (
        <Heartbeat
          control={pumpBar}
          target={pumpKey(view.split("~")[1])}
          flip={() => turn.current()}
          choose={(id) => study(breathingView(id))}
          seek={(t) => {
            live.current.moving = false;
            props.freeze();
            beatPhase.current = t;
          }}
        />
      )}
      {localArea && props.preview && state === "ready" && (
        <RegionalSurface
          organ={props.preview}
          area={localArea}
          esophagus={openInPlace ? !!props.swallow : undefined}
          landing={
            localArea === "passage"
              ? {
                  active: survey === "landing",
                  change: () => setFrame(survey === "landing" ? "passage" : "landing"),
                }
              : undefined
          }
          section={bodySection}
          framed={!!survey || (localArea === "abdomen" && detail)}
          parts={surfaces}
          value={outside?.id ?? ""}
          choose={study}
          changeFrame={() => {
            if (localArea === "abdomen" && (props.id === "meal" || props.id === "drink"))
              showAll(detail ? props.id : null);
            else setFrame(survey ? undefined : localArea);
          }}
          clear={() =>
            bodySection
              ? study(bodySection.target ? address(bodySection.kind, bodySection.parent) : bodySection.parent)
              : outside || (openInPlace && props.swallow)
                ? study("")
                : props.inspect(props.preview!)
          }
        />
      )}
      {heartWindow && state === "ready" && (
        <HeartInPlace
          panel={pumpBar}
          flow={pumpWindow}
          parts={surfaces}
          selected={pumpWindow ? (pumpKey(view.split("~")[1]) ?? "") : (outside?.id ?? "")}
          compare={
            view === "surface~aortic"
              ? (recoil) => {
                  const c = beatCycle.current;
                  if (!c) return;
                  const phase = recoil ? recoilPhase(c) : sectionAt(c, "lv", false)?.phase;
                  if (phase != null) setHeartTime(phase);
                }
              : undefined
          }
          switchView={() => study(pumpLink(view, !pumpWindow))}
          choose={(k) => study(pumpWindow ? breathingView(k) : k)}
          seek={setHeartTime}
          leave={() => props.inspect("heart")}
        />
      )}
      {(lungWindow || heartWindow) && state === "ready" && (
        <div className="chestNav">
          <button className="chestFrame" onClick={() => frameChest(!chest)}>
            {chest ? "Step back" : "Frame chest"}
          </button>
          {chest && (
            <button className="chestFrame" onClick={() => props.inspect(heartWindow ? "lungs" : "heart")}>
              {heartWindow ? "Lungs" : "Heart"}
            </button>
          )}
          {lungWindow && wallPart !== undefined && (
            <button className="chestFrame pleuraEntry" onClick={() => study(address("pleura", view))}>
              Pleura
            </button>
          )}
        </div>
      )}
      {lungWindow &&
        !together &&
        wallPart === undefined &&
        !depth &&
        airTarget !== "diaphragm" &&
        state === "ready" && (
          <LungGuide
            host={lungHost}
            inner={airwayWindow}
            selected={airwayWindow ? (selection?.id ?? "") : (outside?.id ?? "")}
            choose={(id) => study(airwayWindow ? breathingView(id) : id)}
          />
        )}
      {familyCue && state === "ready" && (
        <button
          ref={mountLens}
          type="button"
          className="branchLens"
          data-lobe={branchId}
          data-surface={!airwayWindow || undefined}
          aria-label={
            (airwayWindow ? "Enter " : "Show ") +
            familyCue.name.toLowerCase() +
            (airwayWindow ? " airways" : " branches in place")
          }
          onClick={() => (airwayWindow ? props.enter() : study(breathingView(branchId)))}
        >
          <small aria-hidden="true" />
          <span>
            {airwayWindow ? "Enter airways" : familyCue.region} <ChevronRight size={13} aria-hidden />
          </span>
        </button>
      )}
      {(airwayWindow || (organ === "lungs" && breathing)) &&
        !depth &&
        regionCue &&
        selection?.key === "bronchi" &&
        branchTo(branchId) === branchId &&
        state === "ready" && (
          <div
            ref={mountLens}
            className="branchLens"
            data-local={organ === "lungs" || undefined}
            data-segment={branchId}
            data-tip={props.airwayTip?.unit?.narrow}
            role="group"
            aria-label={selection.name}
          >
            {organ === "lungs" && <i aria-hidden="true" />}
            <button
              type="button"
              className="enterBranch"
              aria-label={
                props.airwayTip?.unit
                  ? "Inspect this small airway"
                  : "Enter " + regionCue.name.toLowerCase() + " branch · " + regionCue.region.toLowerCase()
              }
              title={props.airwayTip?.unit ? "Inside a small airway" : selection.name}
              onClick={() => {
                if (airwayWindow) props.enter();
                if (props.airwayTip?.unit) {
                  setTube("section");
                  study(address("bronchiole", view || "surface"));
                } else takeAirway(branchId, segmentEntry);
              }}
            >
              <span>
                {props.airwayTip?.unit ? "Inspect tube" : "Enter branch"}{" "}
                <ChevronRight size={13} aria-hidden />
              </span>
            </button>
            <small
              data-example={
                props.airwayTip?.unit
                  ? props.airwayTip.unit.narrow
                    ? "−" + props.airwayTip.unit.narrow + "%"
                    : "Open"
                  : undefined
              }
            />
            <em>
              {props.airwayTip?.unit ? (
                <>
                  One small airway
                  <br />
                  {props.airwayTip.unit.narrow ? props.airwayTip.unit.narrow + "% narrower" : "Open"}
                </>
              ) : (
                <>Air to and from {regionCue.where}</>
              )}
            </em>
            {props.airwayTip && (
              <button
                type="button"
                className="tipTest"
                title={
                  props.airwayTip.unit
                    ? "Compare at this instant"
                    : "Find the instant a narrow airway still fills as the chest exhales"
                }
                onClick={() => {
                  const tip = props.airwayTip!;
                  const n = tip.unit?.narrow ? 0 : 40;
                  if (!tip.unit) scrubBreath(betweenPeaks(chamber(props.frame.breaths, n)));
                  else scrubBreath(airPhase.current);
                  tip.set(n);
                }}
              >
                {props.airwayTip.unit ? (props.airwayTip.unit.narrow ? "Reopen" : "Narrow 40%") : "See delay"}
              </button>
            )}
            {props.airwayTip?.unit && (
              <button type="button" className="tipExit" onClick={() => props.airwayTip!.set(undefined)}>
                Back to tree
              </button>
            )}
          </div>
        )}
      {lungWindow && state === "ready" && (
        <LungsInPlace
          panel={breathAtSac ? undefined : respiratoryBar}
          wall={wallPart}
          ribs={ribs}
          branches={airwayWindow}
          target={selection?.id ?? (airTarget === "diaphragm" ? airTarget : "")}
          parts={airwayWindow ? (tree ? [tree, ...options] : options) : surfaces}
          other={
            airwayWindow
              ? (lobe ?? surfaces.find((s) => s.site?.action?.[1] === branchId)?.id ?? "")
              : breathingView(branchId)
          }
          choose={study}
          leave={() => props.inspect("lungs")}
          onInput={scrubBreath}
        />
      )}
      {(breathing || lungPanel) && state === "ready" && (
        <BreathControls
          wall={lungWall ? "section" : lungPanel ? "surface" : undefined}
          panel={respiratoryBar}
          target={selection?.id ?? (airTarget === "diaphragm" ? "diaphragm" : "")}
          parts={tree ? [tree, ...options] : options}
          onChoose={(id) => study(lungWall ? lungView(view, id) : breathingView(id))}
          onInput={scrubBreath}
        />
      )}
      {props.preview &&
        !survey &&
        !depth &&
        ((localArea && !(localArea === "abdomen" && detail)) || ((heartWindow || lungWindow) && !chest)) && (
          <button
            ref={beyond}
            className="offscreenOrgan"
            hidden
            onClick={() => {
              if (localArea === "abdomen" && (props.id === "meal" || props.id === "drink")) showAll(null);
              else if (localArea) setFrame(localArea);
              else frameChest(true);
            }}
          >
            <span aria-hidden="true">↑</span>Show {organs[props.preview][0].toLowerCase()}
          </button>
        )}
      {!lungWindow &&
        ((selection && !selection.site) || (!survey && !selection && isLandmark(props.preview))) &&
        !depth &&
        !close && (
          <div ref={marker} className={props.preview ? "locator glandPin" : "locator"} aria-hidden="true" />
        )}

      {joints.length > 0 && (
        <PullLabels
          close={close}
          active={props.pullSite}
          sites={joints}
          host={pullLabels}
          choose={props.choosePull}
        />
      )}
      {!depth &&
        !close &&
        !props.pullSite &&
        selection?.key === "muscle" &&
        (organ === "muscle" || inspectingMuscle) &&
        (sampledMuscle ? (
          <div className="muscleLens fibrePreview" ref={fibreLens}>
            <i aria-hidden />
            <button
              type="button"
              className="lookThrough"
              aria-label={props.siteAction?.label}
              title="Inspect oxygen crossing into a representative fibre"
              onClick={() => {
                behindCell(0);
                setTravelCell(false);
                seeFibre(true);
                setOpenings((prev) => ({ ...prev, fibres: 100 }));
                props.siteAction?.open();
              }}
            >
              <em>
                See O₂ <ChevronRight size={12} aria-hidden />
              </em>
            </button>
            <div className="passageControl">
              <label>
                <b>O₂ crossing</b>
                <input
                  type="range"
                  aria-label="Oxygen crossing into selected muscle"
                  min="0"
                  max="100"
                  defaultValue={Math.round(100 * localPassage(passage.current))}
                  ref={fibreBar}
                  onInput={(e) => {
                    live.current.moving = false;
                    props.freeze();
                    passage.current = +e.currentTarget.value / 100;
                  }}
                />
              </label>
            </div>
          </div>
        ) : (
          <button
            type="button"
            ref={muscleLens}
            className="muscleLens"
            aria-label={"Close-up of " + selection.name}
            title={"Inspect " + selection.name + " up close"}
            onClick={approachMuscle}
          >
            <span>
              Closer <ChevronRight size={12} aria-hidden />
            </span>
          </button>
        ))}
      {inspectingMuscle && props.id === "run" && selection && (
        <MovementLink
          part={selection.id}
          selected={movingAttachment(selection.id, props.pullSite)}
          enter={(next) => {
            props.enter();
            study(next);
          }}
        />
      )}
      {stepping && (inStep || props.preview === "muscle") && selection?.key === "muscle" && (
        <HeldStride
          key={selection.id + ":" + props.pullSite}
          enabled={props.localMotion.enabled}
          holdTime={props.localMotion.start}
          at={strideAt.current}
          id={selection.id}
          left={/left/i.test(selection.name)}
          move={(t) => {
            strideAt.current = t;
          }}
        />
      )}
      <div className="pointName" aria-hidden="true" ref={nameTag} hidden>
        <span />
      </div>
      <canvas
        ref={ref}
        aria-label="Rotate and explore the body"
        style={state === "ready" ? undefined : { visibility: "hidden" }}
      />
      {split && (
        <div className="cellCargo" aria-label="Oxygen in a litre of blood after passing muscle" role="group">
          <span>{ridingInside ? `Cell ${ridingInside} · mL/L` : "O₂ · mL/L"}</span>
          <b>{split.stays} onward</b>
          <b>{split.leaves} to muscle</b>
          {ridingFibre ? (
            <button onClick={props.moving ? props.freeze : props.toggleMotion}>
              {props.moving ? "Hold" : "Play"}
            </button>
          ) : (
            <button aria-label="Follow red cell" onClick={() => setTravelCell(true)}>
              Follow
            </button>
          )}
        </div>
      )}
      {depth?.kind === "nephron" && (
        <div className="filteredWater" role="group" aria-label="Follow filtered water">
          {atLoop ? (
            <div className="loopSides">
              <button aria-pressed={depth.target === "descending"} onClick={() => loopSide("descending")}>
                ↓ Water leaves
              </button>
              <button aria-pressed={depth.target === "ascending"} onClick={() => loopSide("ascending")}>
                ↑ Salt leaves
              </button>
            </div>
          ) : (
            <div className="kidneySplit" title="Both kidneys together in mL per minute">
              {waterSteps.map((step) => (
                <button
                  key={step.metric}
                  type="button"
                  aria-label={"Follow · " + step.label}
                  onClick={() => {
                    if (depth.target) study(address("nephron", depth.parent));
                    setWaterView("with-filtrate");
                    cut(100);
                    inspectRate(step.metric, step.at);
                  }}
                >
                  {step.label} <b>{props.frame[step.metric].toFixed(1)}</b>
                </button>
              ))}
              <small>mL/min</small>
            </div>
          )}
          <div>
            {atLoop ? (
              <button
                className="seeLoop"
                type="button"
                aria-label={ridingLoop ? "Back to loop section" : "Ride through the kidney loop"}
                onClick={() => setWaterView(ridingLoop ? "henle" : "loop-ride")}
              >
                {ridingLoop ? "Outside" : "Inside"}
              </button>
            ) : (
              <button className="seeLoop" type="button" aria-label="Explore the loop" onClick={lookAtLoop}>
                Loop
              </button>
            )}
            <button
              type="button"
              aria-pressed={!!waterView}
              onClick={() => {
                if (!waterView) cut(100);
                if (atLoop && depth.target === "interstitium") study(address("nephron", depth.parent));
                setWaterView(waterView ? "" : "with-filtrate");
              }}
            >
              {waterView ? "Whole unit" : "Follow"}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              aria-label={atLoop ? "Filtrate around the loop" : "Filtrate along the tubule"}
              key={atLoop ? "loop" : "tubule"}
              ref={nephronBar}
              defaultValue={Math.round((atLoop ? loopFraction(waterAt.current) : waterAt.current) * 100)}
              onInput={(e) => {
                const u = Number(e.currentTarget.value) / 100;
                waterAt.current = atLoop ? loopPhase(u) : u;
                // The thumb and its accessible value move together, including
                // while the first frame of the close view is compiling.
                showFiltrate(e.currentTarget, waterAt.current, atLoop);
                live.current.moving = false;
                props.freeze();
              }}
            />
            <span className="filterPlace">{filtrateStage(waterAt.current)}</span>
          </div>
        </div>
      )}
      {depth?.kind === "sweat" && (
        <label className="wetPatch" key={atPore ? "pore" : "gland"}>
          <span>{atPore ? (watchedPore ? "One bead" : "Wetting") : "Follow sweat"}</span>
          <input
            type="range"
            min={0}
            max={100}
            aria-label={atPore ? "Wetting at this pore" : "Follow sweat from coil to skin"}
            defaultValue={Math.round((atPore ? filmAt.current : glandTravel(filmAt.current)) * 100)}
            ref={atPore ? surfaceTime : glandTime}
            onInput={(e) => {
              const u = Number(e.currentTarget.value) / 100;
              filmAt.current = atPore ? u : wettingAtTravel(u);
              live.current.moving = false;
              props.freeze();
            }}
          />
          <span>
            {atPore
              ? depth.skinBead !== undefined
                ? beadStage(
                    filmAt.current,
                    evaporates(depth.skinBead, props.frame.efficiency, depth.skinSource),
                  )
                : wettingLabel(filmAt.current)
              : glandLabel(glandTravel(filmAt.current))}
          </span>
        </label>
      )}
      {fillingPair && depth.branch && (
        <div className="dropLabels fillingLabels" role="group" aria-label="Air spaces at the same instant">
          <span>
            <AirwaySection narrow={0} />
            Open airway <b />
          </span>
          <span>
            <AirwaySection narrow={depth.branch.narrow} />
            {depth.branch.narrow ? depth.branch.narrow + "% narrower" : "Open airway"} <b />
          </span>
        </div>
      )}
      {cellPair && (
        <div
          className="dropLabels liverCellLabels"
          role="group"
          aria-label="Stored from the meal across the whole liver"
        >
          {[props.reference, props.frame].map((f, i) => (
            <span key={i}>
              {i ? "Half sensitivity" : "Usual"}
              <b>{display(f, "mealLiver")} g · whole liver</b>
              <small>Insulin effect {display(f, "action")}×</small>
            </span>
          ))}
        </div>
      )}
      {oilPair && (
        <div className="dropLabels" role="group" aria-label="Fat split so far in the whole meal">
          <span>
            Usual <b>{display(props.reference, "fatSplit")} g split</b>
          </span>
          <span>
            Half lipase <b>{display(props.frame, "fatSplit")} g split</b>
          </span>
        </div>
      )}
      {inColon && props.colon && (
        <>
          <ColonLocator f={props.colon.f} back={() => study(depth.parent)} />
          {(depth.target === "gas" ||
            depth.target === "fibre" ||
            depth.targetGroup === "fibre" ||
            !props.colon.f.withFibre) && (
            <div className="sampleTag">
              <button onClick={props.colon.tag}>
                {props.colon.f.withFibre ? "Remove fibre" : "Add fibre"}
              </button>
              {depth.targetGroup === "fibre" &&
                props.colon.f.withFibre &&
                ((strandNumber(depth.target) ?? Infinity) < strandsPresent(props.colon.f) &&
                props.colon.f.breakdown > 0 ? (
                  <button onClick={() => study(address("flora", props.view) + "~~product")}>
                    At the edge
                  </button>
                ) : (
                  <span>
                    {!props.colon.f.filled
                      ? "Before arrival"
                      : !props.colon.f.breakdown
                        ? "In rectum"
                        : "Strand gone"}
                  </span>
                ))}
              {depth.target === "gas" && (
                <span>
                  {!props.colon.f.withFibre
                    ? "No tagged fibre"
                    : props.colon.f.breakdown > 0
                      ? "Fibre use · " + props.colon.f.breakdown.toFixed(2) + " g/h"
                      : props.colon.f.filled
                        ? "In rectum"
                        : "Before arrival"}
                </span>
              )}
            </div>
          )}
        </>
      )}
      {outlet && (
        <OutletLabels
          root={valveView}
          selected={depth.target}
          choose={(id) => study(targetAddress(depth, id))}
        />
      )}
      {inlets && (
        <VeinLabels
          right={systemic}
          wall={atrialWall}
          selected={depth.target}
          choose={(id) => study(targetAddress(depth, id))}
        />
      )}
      {lungLoop && (
        <PulmonaryLabels
          selected={depth.targetGroup ?? depth.target}
          choose={(id) => study(targetAddress(depth, id))}
          back={posterior}
        />
      )}
      {kidneyLinks.length > 0 && (
        <BranchLabels
          title="Follow kidney blood"
          marks={kidneyLinks}
          selected={selection!.id}
          active={() => true}
          choose={(id) => study(exteriorId("surface~" + id, onActivity))}
        />
      )}
      {branchMap && (
        <HeadLabels
          selected={depth.target}
          choose={(id) => study(targetAddress(depth, depth.target === id ? "" : id))}
        />
      )}
      {onSection && (
        <CoronaryLabels
          selected={depth.parent}
          choose={study}
          close
          seek={setHeartTime}
          moving={props.moving}
          toggle={props.moving ? props.freeze : props.toggleMotion}
        >
          <CoronaryExample d={depth} output={props.frame.output} change={study} />
        </CoronaryLabels>
      )}
      {showSurface && heartSurface && (
        <CoronaryLabels
          beatOnly={!selection || !supplySelected(selection.id)}
          selected={selection?.id ?? ""}
          choose={study}
          close={close}
          seek={setHeartTime}
          moving={props.moving}
          toggle={props.moving ? props.freeze : props.toggleMotion}
        />
      )}
      {(insideArch || (arch && atOrigins && !atStem)) && (
        <ArchLabels
          key={zone}
          roots={!!atOrigins}
          selected={depth.target}
          choose={(id) => study(targetAddress(depth, id))}
        />
      )}
      {tracing ? (
        <HeartCellLabel side={tracing} enter={rideTracedCell} />
      ) : (
        depth?.kind === "chambers" &&
        !heartVisit && (
          <ChamberLabels
            opening={opening}
            selected={depth.target}
            choose={(id) => study(targetAddress(depth, id))}
          />
        )
      )}
      {depth?.kind === "capacity" && (
        <CapacityLabels
          assumed={props.series.trial === "ferritin"}
          study={depth}
          frame={props.frame}
          change={study}
        />
      )}
      {emptying && state === "ready" && (
        <OutletWindows
          frame={props.frame}
          nutrient={portion}
          water={props.id === "drink"}
          view={view}
          onPick={study}
          enter={(key) => study(address(key, view))}
        />
      )}
      {depth?.duplex && state === "ready" && (
        <>
          {depth.duplex !== "b" && (
            <span className="veinPin" data-vein="a">
              A
            </span>
          )}
          {depth.duplex !== "a" && (
            <span className="veinPin" data-vein="b">
              B
            </span>
          )}
          {depth.duplex === "missing" && (
            <span className="noVelocity" data-vein="gap" hidden>
              No reading
            </span>
          )}
        </>
      )}
      {depth?.kind === "bend" &&
        depth.targetGroup === "villi" &&
        withinBend(zone) &&
        wallSeat(zone) === undefined &&
        state === "ready" && (
          <div className="liveTissue sampleGlass" data-loupe="villus">
            <i aria-hidden="true" />
            <button
              className="glass"
              aria-label="Open the magnified villus"
              onClick={() => study(variant(depth, "open", depth.target))}
            >
              <span className="insideGlass">
                <span>Open villus ↗</span>
              </span>
            </button>
          </div>
        )}
      {showOutlet && state === "ready" && (
        <div className="liveTissue sampleGlass" data-loupe="pylorus">
          <i aria-hidden="true" />
          {(["coarse", "flake"] as const).map((piece) => {
            const name = piece === "coarse" ? "Coarse piece" : "Small flake";
            return (
              <button
                key={piece}
                data-fragment={piece}
                aria-label={"Inspect " + name.toLowerCase() + " at the outlet"}
                title={name}
                aria-pressed={depth.target === piece}
                onClick={() => {
                  props.freeze();
                  study(address(depth.kind, depth.parent, depth.target === piece ? "gate" : piece));
                }}
              />
            );
          })}
          <span className="insideGlass">
            <span>{cutPiece ? depth.title : "Tap a piece"}</span>
          </span>
        </div>
      )}
      {depth?.kind === "cutaway" && biteId(depth.target) > 0 && state === "ready" && (
        <div className="liveTissue sampleGlass" data-loupe="bite">
          <i aria-hidden="true" />
          <button
            className="glass"
            aria-label={"Follow Bite " + biteId(depth.target) + " inside the stomach"}
            onClick={goToOutlet}
          >
            <span className="insideGlass">
              <span>Bite {biteId(depth.target)} ↗</span>
            </span>
          </button>
        </div>
      )}
      {atFood &&
        selectedCoil > 0 &&
        state === "ready" &&
        (props.series.trial === "acidity" ? [2, 4] : [2]).map((ph) => {
          const sample = ph === 2 && props.series.trial === "acidity" ? props.reference : props.frame;
          return (
            <div className="liveTissue coilGlass" key={ph} data-loupe={"coil" + ph}>
              <i aria-hidden="true" />
              <button
                className="glass"
                aria-label={"See how pepsin cuts a link · pH " + ph + " view"}
                title="See how pepsin cuts a link"
                onClick={() => study(address("pepsin", props.view))}
              >
                <span className="insideGlass">
                  <span>
                    pH {ph} · {splitAt(cutShare(sample), selectedCoil) ? "Split" : "Joined"} ↗
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      {inset && state === "ready" && (
        <div className="liveTissue workingOrgan" data-loupe="section">
          <i aria-hidden="true" />
          <div>
            <span>{inset.study.target ? inset.study.title : "Tap a part"}</span>
            <button
              type="button"
              onClick={() => {
                if (inset.study.kind === "chambers") {
                  setOpenings((prev) => ({ ...prev, chambers: 93 }));
                  goInHeart("");
                }
                inset.enter();
              }}
              aria-label={"Open " + inset.lens.name.toLowerCase() + " from body"}
            >
              {inset.lens.name} <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
      {bodySection && state === "ready" && (
        <div className="liveTissue" data-loupe="section" aria-hidden="true">
          <i />
          {(bodySection.target.startsWith("cluster-") ||
            (bodySection.target.startsWith("pyramid-") && !renalIllustration()) ||
            namedBranch(bodySection.target)) && <span data-crosshair="" />}
          <span className="sectionHint">{sectionHint(bodySection)}</span>
        </div>
      )}
      {showPatch &&
        patch === "juice" &&
        depth?.kind === "cutaway" &&
        !inStomach &&
        opening >= 55 &&
        state === "ready" && (
          <div className="liveTissue sampleGlass" data-loupe="release">
            <i aria-hidden="true" />
            <button
              className="glass"
              aria-label="Inspect juice from Pit 1"
              onClick={() => {
                props.freeze();
                study(targetAddress(depth, "pit-1"));
              }}
            >
              <span className="insideGlass">
                <span>See Pit 1</span>
              </span>
            </button>
          </div>
        )}
      {showPatch && state === "ready" && (
        <div className="liveTissue sampleGlass" data-loupe="gastric-fluid">
          <i aria-hidden="true" />
          <button
            className="glass"
            aria-label={patch === "juice" ? "Open the magnified current" : "Open the mucus cross section"}
            onClick={openCurrent}
          >
            <span className="insideGlass">
              <span>{patch === "juice" ? "Microbe" : "Mucus"} ↗</span>
            </span>
          </button>
        </div>
      )}
      {!travelPit && wallPit(depth) > 0 && state === "ready" && (
        <div className="liveTissue sampleGlass" data-loupe="gland">
          <i aria-hidden="true" />
          <button
            className="glass"
            aria-label={"Open the gland beneath Pit " + pit}
            onClick={() => study(address("gland", props.view))}
          >
            <span className="insideGlass">
              <span>Gland ↗</span>
            </span>
          </button>
        </div>
      )}
      {depth?.gastricPit && !atFood && state === "ready" && (
        <div className="liveTissue" data-loupe="pit">
          <i aria-hidden="true" />
          <button
            className="glass"
            aria-label={(pitOnFold(depth) === depth.parent ? "Return to Pit " : "See Pit ") + pit}
            onClick={() => {
              facePits(true);
              traceBite(0);
              study(pitOnFold(depth));
            }}
          >
            <span className="insideGlass">
              <span>Pit {pit} ↗</span>
            </span>
          </button>
        </div>
      )}
      {zone === "calf-view" && state === "ready" && (
        <div className="liveTissue" data-loupe="sinus">
          <i aria-hidden="true" />
          <button
            className="glass"
            aria-label="Enter calf section"
            onClick={() => study(address("calf-section", props.view))}
          >
            <span className="insideGlass">
              <span>Inside ↗</span>
              <b>One sinus</b>
            </span>
          </button>
        </div>
      )}
      {swallowing && zone === "route" && props.swallow && state === "ready" && (
        <>
          {(
            [
              [
                "travelling",
                "follow",
                props.id === "drink" ? "Follow sip" : "Follow bite",
                props.swallow.phase.phase,
              ],
              [
                "junction",
                "entrance",
                "Stomach inlet",
                props.swallow.phase.open > 0.5 ? "Relaxed" : "Closed",
              ],
            ] as const
          ).map(([key, view, title, now]) => (
            <div key={key} className="liveTissue" data-loupe={key}>
              <i aria-hidden="true" />
              <button className="glass" aria-label={title} onClick={() => lookAt(view)}>
                <span className="insideGlass">
                  <span>{title} ↗</span>
                  <b>{now}</b>
                </span>
              </button>
            </div>
          ))}
        </>
      )}
      {offerPair && !legSite && state === "ready" && (
        <button
          type="button"
          className="showSections"
          aria-label={
            lungWindow
              ? showWindows
                ? "Show lobe names"
                : "Show live air sac"
              : inspectingMuscle
                ? showWindows
                  ? "Show muscle names"
                  : "Show live fibres"
                : props.windows
                  ? "Hide close-ups"
                  : "Show close-ups"
          }
          onClick={() => {
            if (!naming) props.showWindows(!props.windows);
            else {
              if (!props.windows) props.showWindows(true);
              setNamedWindows(!showWindows);
            }
          }}
        >
          {lungWindow
            ? showWindows
              ? "Names"
              : "Air sac"
            : inspectingMuscle
              ? showWindows
                ? "Names"
                : "Fibres"
              : sectionLayout === "compact"
                ? props.windows
                  ? "Body only"
                  : "Live views"
                : props.windows
                  ? "Hide close-ups"
                  : "Show close-ups"}
        </button>
      )}
      {waterPair && glomerulusState !== "ready" && (
        <span className="loadingPair" role="status">
          {glomerulusState === "loading" ? "Opening kidney…" : "Kidney close-up unavailable"}
        </span>
      )}
      {sugarSite && sensitivity && state === "ready" && (
        <SugarOverview
          usual={props.reference}
          half={props.frame}
          site={sugarSite}
          part={sugarPick.part}
          hit={(i, x, y) => sugarOverview.current?.pick(i, x, y) ?? ""}
          phase={sugarAt.current}
          play={() => {
            props.freeze();
            sugarAt.current = 0.76;
            replayEntry.current = true;
          }}
          select={(part) => {
            replayEntry.current = false;
            props.freeze();
            selectSugar({ part, site: part ? sugarSite.id : "" });
          }}
          follow={(site) => {
            deliveryAt.current = sugarAt.current;
            sensitivity.compareRing?.(site);
          }}
          later={() => props.seekExperiment(120)}
          meal={() => props.trace("mealDigest")}
        />
      )}
      {bloodTrial && state === "ready" && (
        <BloodOverview
          f={props.frame}
          reference={props.reference}
          known={bloodTrial === "hemoglobin"}
          returned={returnedBlood}
          pending={props.digestion.pending}
          target={selectedBlood}
          change={(known) => {
            selectBloodPart("");
            props.changeBlood(known);
          }}
          toggle={() => props.trace(returnedBlood ? "content" : "venousContent")}
          open={(view) => {
            setOpenings((o) => ({ ...o, capacity: 100 }));
            props.openBloodSample(view);
          }}
          hit={(i, x, y) => bloodOverview.current?.pick(i, x, y) ?? ""}
          select={selectBloodPart}
        />
      )}
      {branchExample && state === "ready" && (
        <ArteryOverview
          trial={branchExample}
          frame={props.frame}
          part={branchPart}
          choose={selectOverviewPart}
          pending={props.digestion.pending}
          seek={props.seekExperiment}
          change={props.changeArtery}
          hit={(i, x, y) => branchOverview.current?.pick(i, x, y) ?? null}
          open={compareAt}
        />
      )}
      {together && !branchExample && !bloodTrial && !sugarSite && (state === "ready" || openingHome) && (
        <LiveSections
          opening={openingHome || sectionsShown < 2 ? ref : undefined}
          shown={openingHome ? 0 : sectionsShown}
          pair={together}
          motion={(s) => {
            if (s.key === "air" && breathAtSac)
              return <LungVolume panel={respiratoryBar} onInput={scrubBreath} />;
            if (s.kind === "reservoir" && (props.frame.bladder <= 6 || props.frame.urine <= 0))
              return (
                <span className="notCrossing">
                  {props.frame.bladder <= 6 ? "Jets shown over 6 mL" : "No inflow now"}
                </span>
              );
            if (s.kind === "lymph-valve" && !props.frame.lymphOutflow)
              return <span className="notCrossing">No meal fat now</span>;
            if (s.kind === "villus" && !followUptake)
              return <span className="notCrossing">No uptake now</span>;
            const field =
              s.kind === "lymph-valve"
                ? { title: "To vein", name: "Passage into the vein", time: atJunction, bar: junctionBar }
                : s.kind === "nephron"
                  ? {
                      title: filtrateStage(waterAt.current),
                      name: "Filtrate in the kidney window",
                      time: waterAt,
                      bar: nephronBar,
                    }
                  : s.kind === "reservoir"
                    ? {
                        title: "Inflow",
                        name: "Inflow in the bladder window",
                        time: bladderPhase,
                        bar: pairJet,
                      }
                    : s.kind === "cutaway"
                      ? {
                          title: outletAction(entryAt(props.frame, gastricTime.current)),
                          name: "Contraction in the stomach window",
                          time: gastricTime,
                          bar: pairWave,
                          period: squeezeSeconds,
                        }
                      : s.kind === "villus"
                        ? {
                            title: material === "fat" ? "To lymph" : "To blood",
                            name: "Absorption in the villus window",
                            time: across,
                            bar: pairAcross,
                          }
                        : s.key === "gland"
                          ? {
                              title: glandLabel(glandTravel(filmAt.current)),
                              name: "Sweat from coil to skin in the gland window",
                              time: filmAt,
                              bar: glandTime,
                            }
                          : s.key === "evaporation"
                            ? {
                                title: "Wetting",
                                name: "Wetting in the skin window",
                                time: filmAt,
                                bar: surfaceTime,
                              }
                            : s.kind === "air-sac"
                              ? {
                                  title: "Breath",
                                  name: "Breath in the air sac window",
                                  time: airPhase,
                                  bar: pairAir,
                                }
                              : s.kind === "fibres"
                                ? {
                                    title: "O₂ crossing",
                                    name: "Oxygen in the muscle window",
                                    time: passage,
                                    bar: pairUse,
                                  }
                                : undefined;
            if (!field) return null;
            const { title, name, time, bar, period } = field;
            const jets = s.kind === "reservoir";
            const Track = jets ? "div" : "label";
            function hold(u: number) {
              if (jets) inflowSeek.current = Math.min(0.999999, u);
              else time.current = s.key === "gland" ? wettingAtTravel(u) : u * (period ?? 1);
              if (s.kind === "nephron") showFiltrate(nephronBar.current, u);
              live.current.moving = false;
              props.freeze();
            }
            return (
              <Track className={jets ? "fieldScrub holdInlet" : "fieldScrub"}>
                {jets ? (
                  <button
                    type="button"
                    data-side="right"
                    aria-label="Hold right jet"
                    title="Hold the right inlet open"
                    onClick={() => hold(0.25)}
                  >
                    R<em>ight</em>
                  </button>
                ) : (
                  <span className={s.kind === "nephron" ? "filterPlace" : undefined}>{title}</span>
                )}
                <input
                  type="range"
                  min={0}
                  max={period ? 99 : 100}
                  ref={bar}
                  defaultValue={Math.round(
                    (s.key === "gland"
                      ? glandTravel(time.current)
                      : period
                        ? (time.current / period) % 1
                        : localPassage(time.current)) * 100,
                  )}
                  aria-label={name}
                  onInput={(e) => hold(+e.currentTarget.value / 100)}
                />
                {jets && (
                  <button
                    type="button"
                    data-side="left"
                    aria-label="Hold left jet"
                    title="Hold the left inlet open"
                    onClick={() => hold(0.75)}
                  >
                    L<em>eft</em>
                  </button>
                )}
              </Track>
            );
          }}
          frame={props.frame}
          reference={props.reference}
          choice={lowFilter && !drinking ? capacityChoice : pairChoice}
          renalRate={rateSplit && waterRate(storeTrace) ? storeTrace : undefined}
          selected={props.preview}
          pinned={props.selectedSection}
          inspect={props.inspectWindow}
          enter={(s) => {
            if (s.kind === "sinusoids") {
              setSector(0);
              seeTract(true);
            }
            if (s.kind === "reservoir") {
              lookAroundBladder("bladder-floor");
              seeInlets(true);
            }
            if (s.kind === "nephron") setWaterView("with-filtrate");
            if (s.kind === "fibres") seeFibre(true);
            if (s.kind === "sweat") magnifyOriginal(s.key === "evaporation");
            setOpenings((prev) => ({ ...prev, [s.kind]: 100 }));
            const sample =
              s.kind === "villus" && intakeStudy?.transfer
                ? { material: intakeStudy.transfer, position: across.current }
                : undefined;
            if (s.kind === "villus") trackNutrient(!!sample);
            props.visitWindow(s, sample, s.kind === "lymph-valve" ? atJunction.current : undefined);
          }}
        />
      )}
      {samplesHere &&
        state === "ready" &&
        samplesHere.map(({ key, kind, name, metric, label, parent, target }) => (
          <div key={key} className="liveTissue storeGlass" data-loupe={key}>
            <i aria-hidden="true" />
            <button className="glass" aria-label={label} onClick={() => study(address(kind, parent, target))}>
              <span className="insideGlass">
                <span>{name} ↗</span>
                <b>
                  {(metric === "fatChange" || metric === "proteinGain") && !props.frame.time
                    ? "—"
                    : display(props.frame, metric) + " " + readings[metric][1]}
                </b>
                {selectedPlace === "glycogen" && props.series.trial === "sensitivity" && (
                  <small>Usual {display(props.reference, metric)} g</small>
                )}
              </span>
            </button>
          </div>
        ))}
      {props.watch && !organ && state === "ready" && (
        <>
          {props.signalReplay?.active && props.sensitivity ? (
            <SensitivityControls
              s={{
                ...props.sensitivity,
                pair: () => {
                  const route = props.signalReplay!;
                  if (route.stage.metric === "action")
                    deliveryAt.current = signalProgress(route.index, route.clock.current);
                  props.sensitivity!.pair();
                },
              }}
              onRoute
            />
          ) : legTrace ? (
            <LegInspection trace={legTrace} site={legSite} pick={chooseLegSite} close={() => followLeg()} />
          ) : (
            !inspectingMuscle &&
            !lungWindow &&
            !heartWindow &&
            inBodyDrop === undefined &&
            !localArea && (
              <div
                className={arteryExample ? "mealSwitch arteryMenu" : "mealSwitch"}
                role="group"
                aria-label={oxygenResponse ? "Exercise view" : waterResponse ? "Water view" : "Meal view"}
              >
                {arteryExample && (
                  <button onClick={openArtery} aria-pressed={!!branch}>
                    Artery
                  </button>
                )}
                {props.id !== "heat" && !oxygenResponse && (
                  <button
                    onClick={() => {
                      showAll(null);
                      if (atStores && !mealResponse)
                        props.trace(
                          portion === "Carbs"
                            ? "glucose"
                            : portion === "Protein"
                              ? "stomachProtein"
                              : "stomachFat",
                        );
                      props.watch?.switch(false);
                      if (mealResponse) props.trace("mealDigest");
                    }}
                    aria-pressed={detail && !fitDuct && !atStores && !sugarSite}
                  >
                    {props.id === "drink" ? "Zoom to organs" : "Digestion"}
                  </button>
                )}
                {props.id === "meal" &&
                  !monitoring &&
                  !props.preview &&
                  !props.routeActive &&
                  !trip.active &&
                  destination !== "lymph" &&
                  !fitDuct && (
                    <button
                      type="button"
                      className="mealStores"
                      aria-pressed={atStores && detail}
                      onClick={() => {
                        showAll(null);
                        props.trace(storageFor(portion));
                      }}
                    >
                      Storage
                    </button>
                  )}
                {(props.routeActive || destination === "lymph" || fitDuct) && portion === "Fat" && (
                  <button aria-pressed={fitDuct} onClick={() => showAll("duct")}>
                    Fit duct
                  </button>
                )}
                <button onClick={() => props.watch?.switch(true)} aria-pressed={monitoring && !branch}>
                  {oxygenResponse ? "Oxygen transfer" : waterResponse ? "ADH response" : "Insulin response"}
                </button>
                {props.id === "heat" && <button onClick={() => study("heat-path~body")}>Sweat signal</button>}
                {oxygenResponse && <button onClick={() => props.select("vessels")}>Blood split</button>}
                {oxygenResponse && <button onClick={() => study("stride~body")}>Walk</button>}
                <button
                  onClick={() => {
                    showAll(props.id);
                    if (mealResponse && selectedPlace === "digesting") props.trace("glucose");
                    props.watch?.switch(false);
                  }}
                  aria-pressed={!detail && !monitoring}
                >
                  {props.id === "heat" ? "Cooling" : "Full body"}
                </button>
              </div>
            )
          )}
          {branch && (
            <ArteryComparisonPanel
              inspectWall={() => study(address("foam-cell", "artery-pair~" + selectedLayer))}
              frame={props.frame}
              trial={branch}
              muscle={atBed}
              clock={cellClock}
              lumenAt={lumenAt}
              look={(at) => {
                if (at === undefined || lumenAt === undefined) chooseLayer(null);
                props.share.pause();
                setLumenStation(at);
              }}
              toggleCells={(active) => {
                props.share.pause();
                chooseLayer(null);
                const start = active && props.moving;
                timingCells.current = { value: start ? 0 : 1, playing: start };
                setTrackingCells(active);
              }}
              part={selectedLayer}
              choose={markLayer}
              pick={(e) => {
                const slot = e.currentTarget;
                const key =
                  e.detail === 0
                    ? atBed
                      ? slot.dataset.branchSlot?.endsWith("cross")
                        ? "arteriole"
                        : "capillary"
                      : lumenAt !== undefined && slot.dataset.branchSlot?.endsWith("cross")
                        ? "lining"
                        : slot.dataset.branchSlot === "finding-cross" ||
                            (lumenAt !== undefined && slot.dataset.branchSlot === "finding-length")
                          ? "plaque"
                          : "blood"
                    : arteries.current?.pick(slot, e.clientX, e.clientY);
                markLayer(key ?? null);
              }}
            />
          )}
          {monitoring && !branch && (
            <>
              {paired ? (
                <TissueComparison
                  site={props.sensitivity?.site}
                  match={props.sensitivity?.match}
                  inspect={(slot, x, y) => props.sensitivity?.inspectTissue?.(sampleAt.current(slot, x, y))}
                  clear={() => props.sensitivity?.inspectTissue?.("")}
                  reference={props.reference}
                  frame={props.frame}
                  watch={props.watch}
                  metric={props.metric}
                  trace={props.trace}
                >
                  {atRing && (
                    <div
                      className="crossingStops"
                      role="group"
                      aria-label={"GLUT4 crossing for " + atRing.name.toLowerCase()}
                    >
                      {!mealReachingCell ? (
                        <small>No meal glucose here. Try minute 60.</small>
                      ) : (
                        crossingStops(atRing.id).map((value, i) => (
                          <button
                            className="crossingStop"
                            type="button"
                            key={i}
                            value={value}
                            onClick={() => {
                              live.current.moving = false;
                              props.freeze();
                              deliveryAt.current = value / 100;
                            }}
                          >
                            {
                              (hasTransfer
                                ? ["Outside", "Binds", "Closed", "Opens", "Result"]
                                : ["Outside", "Near wall", "At wall", "Leaves", "Result"])[i]
                            }
                          </button>
                        ))
                      )}
                    </div>
                  )}
                  {pairedDelivery && (
                    <div className="pairedDelivery">
                      <button
                        type="button"
                        disabled={!closeSite && !compareRing}
                        title={
                          closeSite
                            ? "Show both whole membranes"
                            : compareRing
                              ? "Enlarge " + compareRing.name.toLowerCase() + " in both rows"
                              : "Try minute 60, when glucose reaches both cells"
                        }
                        onClick={() => {
                          if (!closeSite && compareRing && deliveryAt.current < 0.76)
                            deliveryAt.current = 0.76;
                          props.sensitivity?.magnify?.(closeSite ? "" : compareRing ? compareRing.id : "");
                        }}
                      >
                        {closeSite ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                        {closeSite ? "All sites" : "Follow sugar"}
                      </button>
                      <input
                        type="range"
                        min={atRing ? 76 : 0}
                        max={100}
                        aria-label="Scrub both muscle membranes"
                        ref={dropBar}
                        defaultValue={Math.round(100 * deliveryAt.current)}
                        onInput={(e) => {
                          live.current.moving = false;
                          props.freeze();
                          deliveryAt.current = Number(e.currentTarget.value) / 100;
                        }}
                      />
                      {closeSite ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (props.moving) props.freeze();
                            else {
                              deliveryAt.current = 0.76;
                              props.toggleMotion();
                            }
                          }}
                        >
                          {props.moving ? <Pause size={14} /> : <Play size={14} />}
                          {props.moving ? "Pause" : "Replay crossing"}
                        </button>
                      ) : (
                        <span ref={dropLabel}>
                          {deliveryStage(
                            deliveryAt.current,
                            recruitment(props.frame, deliveryAt.current).active,
                          )}
                        </span>
                      )}
                    </div>
                  )}
                </TissueComparison>
              ) : (
                <ResponseWindows
                  crossing={
                    uptakeWindow &&
                    !props.signalReplay?.active && (
                      <label className="entryClock">
                        <span ref={dropLabel}>{windowStep(props.frame, deliveryAt.current)}</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          ref={dropBar}
                          aria-label="Scrub glucose entry at muscle"
                          disabled={!recruitment(props.frame, deliveryAt.current).active}
                          defaultValue={Math.round(100 * deliveryAt.current)}
                          onInput={(e) => {
                            live.current.moving = false;
                            props.freeze();
                            deliveryAt.current = Number(e.currentTarget.value) / 100;
                          }}
                        />
                      </label>
                    )
                  }
                  capture={(follow) => {
                    seeCapture(follow ? "follow-receptor" : "whole-bud");
                    props.watch!.open("liver");
                  }}
                  reference={
                    props.series.trial === "sensitivity" ||
                    (oxygenResponse && props.series.trial === "hemoglobin")
                      ? props.reference
                      : undefined
                  }
                  preview={props.preview}
                  watch={props.watch}
                  frame={props.frame}
                  inspect={props.inspect}
                />
              )}
              {oxygenResponse ? (
                <OxygenControls
                  blood={maximized ? props.watch?.blood : undefined}
                  loop={() => study("oxygen-loop~oxygen-map")}
                  frame={props.frame}
                  trace={props.trace}
                  metric={props.metric}
                  open={() => props.watch?.open("vessels")}
                />
              ) : waterResponse ? (
                <WaterControls
                  frame={props.frame}
                  trace={props.trace}
                  metric={props.metric}
                  open={() => props.watch?.open("bladder")}
                />
              ) : props.returnSignal ? (
                <div className="liveReadings signalReturn">
                  <button className="inspectBladder" onClick={props.returnSignal}>
                    <ArrowLeft size={15} /> Back to insulin route
                  </button>
                </div>
              ) : props.signalReplay?.active ? (
                <RoutePlayer replay={props.signalReplay} frame={props.frame} inspect={props.inspect} />
              ) : (
                <InsulinControls
                  reference={props.series.trial === "sensitivity" ? props.reference : undefined}
                  s={props.sensitivity}
                  frame={props.frame}
                  trace={props.trace}
                  metric={props.metric}
                />
              )}
            </>
          )}
        </>
      )}
      {lungPanelStudy && state === "ready" && (
        <LungWindow
          bar={heartBar}
          seek={setHeartTime}
          open={() => {
            props.freeze();
            turnChest(legTrace === "supply");
            setOpenings((prev) => ({ ...prev, "lung-loop": 100 }));
            study(address("lung-loop", "leg", lungPanelStudy.target));
          }}
        />
      )}
      {tracedRoom && state === "ready" && (
        <PumpWindow
          room={tracedRoom}
          isolated={isolateRoom}
          toggle={() => setIsolateRoom(!isolateRoom)}
          bar={heartBar}
          seek={setHeartTime}
          open={() => {
            props.freeze();
            goInHeart("");
            setOpenings((prev) => ({ ...prev, chambers: 93 }));
            study(address("chambers", "leg", tracedRoom));
          }}
        />
      )}
      {tissueAtLeg && state === "ready" && (
        <LegTissue
          pump={tissueAtLeg.kind === "calf-section"}
          junction={tissueAtLeg.kind === "iliac" ? legTrace : undefined}
          bar={legBar}
          seek={(t) => {
            live.current.moving = false;
            props.freeze();
            if (tissueAtLeg.kind === "iliac") pelvicProgress.current = tissueAtLeg.vein ? 1 - t : t;
            else if (tissueAtLeg.kind === "calf-section") strideAt.current = calfMoment(t, tissueAtLeg.left);
            else passage.current = t;
          }}
          open={() => {
            props.freeze();
            if (tissueAtLeg.kind === "iliac") {
              study(tissueAtLeg.view, tissueAtLeg.vein ? 1 - pelvicProgress.current : pelvicProgress.current);
              return;
            }
            if (tissueAtLeg.kind === "calf-section")
              stepAt.current = calfMoment(strideAt.current, tissueAtLeg.left);
            else {
              seeFibre(true);
              setOpenings((prev) => ({ ...prev, fibres: 100 }));
            }
            study(tissueAtLeg.kind + "~leg");
          }}
        />
      )}

      {overviewPump && state === "ready" && (
        <div className="liveTissue exercisingHeart" data-loupe="exercise-heart">
          <i aria-hidden="true" />
          <button
            type="button"
            className="glass"
            aria-label="Select in place · Heart"
            onClick={() => props.inspect("heart")}
            title="Inspect the pumping heart"
          />
          <div>
            <button
              type="button"
              className="pumpTitle"
              onClick={() => props.inspect("heart")}
              aria-label="Inspect heart rate and output"
              title={props.frame.output.toFixed(2) + " L/min · beat slowed for inspection"}
            >
              Heart <b>{Math.round(props.frame.heartRate)} bpm</b>
              <small>{props.frame.output.toFixed(2)} L/min</small>
            </button>
            <button
              type="button"
              className="cellTrip"
              onClick={() => {
                const c = beatCycle.current;
                if (!c) return;
                beforeCell.current = "in-lv-aortic";
                beatPhase.current = rideClock(c, "lv").phase(0);
                goInHeart("cell-lv");
                setOpenings((prev) => ({ ...prev, chambers: 93 }));
                study("chambers~exercise");
              }}
              title="From the lungs through the left heart into the aorta"
            >
              Ride a cell <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
      {runningLabels && state === "ready" && !allLabels && !branchExample && !bloodTrial && (
        <LegChoice
          frame={props.frame}
          paired={!!together}
          trace={legTrace}
          follow={followLeg}
          enter={() => study("oxygen-loop~exercise")}
        />
      )}
      {runningLabels && state === "ready" && !legTrace && (
        <button
          className="labelChoice"
          aria-label="Show all organ labels"
          aria-pressed={allLabels}
          onClick={() => labelAnatomy(!allLabels)}
        >
          {allLabels ? <Minus /> : <Plus />}
          {allLabels ? "Fewer labels" : "All labels"}
        </button>
      )}
      {pins.map(([k, dir]) => {
        const m =
          k === "vessels"
            ? undefined
            : props.id === "drink" && k === "gut" && props.metric === "absorbed"
              ? "intestinalWater"
              : k === "pancreas" && sugarSite
                ? "release"
                : k === "heart" && runningLabels && (props.metric === "branchSupply" || !!bloodTrial)
                  ? "heartRate"
                  : k === marked
                    ? props.metric
                    : markers[k];
        const burned = fuel && mappedBed(k) ? used(props.frame, k, fuel) : undefined;
        const before = fuel && mappedBed(k) ? used(props.reference, k, fuel) : 0;
        const walk = props.series.trial === "walk";
        const scale =
          burned !== undefined
            ? Math.max(props.frame[props.metric], walk ? props.reference[props.metric] : 0, 1e-10)
            : 1;
        const share = runningLabels && showOutput && k === "muscle";
        const bloodSpot = bloodMap ? deliveryPins[k] : undefined;
        const atStop = trip.active && trip.region === k;
        const sampling = atStop && bloodSpot && bloodSpot.pool !== trip.sample;
        const fluid = props.frame.mealBlood[portion === "Protein" ? "aminoAcids" : "glucose"];
        const rate =
          runningLabels && (showOutput || props.metric === "branchSupply" || !!bloodTrial) && k === "heart";
        const thermal =
          props.id === "heat" &&
          k === "skin" &&
          !props.preview &&
          !props.focus &&
          !monitoring &&
          (m === "sweat" || m === "skinFlow");
        return (
          <button
            key={k}
            aria-label={k === "vessels" ? routePin.pin : organs[k][0]}
            className={
              "tag " +
              (dir < 0 || (fuel && k === "brain") ? "left" : "right") +
              (k === (props.preview ?? (!selectedPlace && marked)) ? " marked" : "")
            }
            aria-pressed={props.preview === k}
            data-trip-stop={bloodSpot && atStop ? "active" : undefined}
            data-meal-pin={
              bloodSpot
                ? "blood"
                : burned !== undefined
                  ? "used"
                  : selectedPlace
                    ? selectedPlace === "digesting"
                      ? k === "stomach" || k === "gut"
                        ? "contents"
                        : "nearby"
                      : k === "vessels"
                        ? "route"
                        : "nearby"
                    : undefined
            }
            data-flow-rate={
              props.id === "drink" && props.metric === "urine" && !props.focus && !props.preview
                ? k === "vessels"
                  ? "uptake"
                  : k === "kidneys"
                    ? "urine"
                    : undefined
                : undefined
            }
            data-label={runningLabels ? (m ? "reading" : allLabels ? "organ" : "quiet") : undefined}
            data-locate={
              props.preview && !outside && (localArea || heartWindow || lungWindow) ? "organ" : undefined
            }
            hidden
            onClick={() => (k === "vessels" ? props.inspectRoute() : props.inspect(k))}
          >
            <i />
            {bloodSpot ? (
              <>
                {sampling
                  ? k === "heart"
                    ? trip.sample === "arterial"
                      ? "Heart out"
                      : "Lung veins"
                    : k === "liver"
                      ? "Liver in"
                      : "Arteries"
                  : bloodSpot.label}
                <small className={"travelName " + portion}>
                  {fluid[sampling ? trip.sample : bloodSpot.pool].toFixed(1)} mg/dL
                </small>
              </>
            ) : k === "vessels" ? (
              <>
                {routePin.pin}
                <small className={"travelName " + (props.id === "drink" ? "Water" : portion)}>
                  {routePin.label(props.frame)}
                </small>
              </>
            ) : renalSection && k === "kidneys" ? (
              m === "gfr" ? (
                "Filtered"
              ) : m === "urine" ? (
                "Urine"
              ) : m === "reclaimed" ? (
                "Returned"
              ) : (
                "Kidneys"
              )
            ) : (
              organs[k][0]
            )}
            {bloodSpot ? null : burned !== undefined ? (
              <>
                <small>{mealAmount(burned)}</small>
                <span className="level" aria-hidden="true">
                  <span style={{ width: (100 * burned) / scale + "%" }} />
                  {walk && <b style={{ left: (100 * before) / scale + "%" }} />}
                </span>
              </>
            ) : thermal ? (
              <span className="skinRates">
                <small>Blood {display(props.frame, "skinFlow")} L/min</small>
                <small>Sweat {display(props.frame, "sweat")} mL/min</small>
              </span>
            ) : (
              m && (
                <>
                  <small>
                    {sugarSite && k === "pancreas"
                      ? "Release " + display(props.frame, "release") + "×"
                      : m === "glucose"
                        ? "Senses sugar"
                        : m === "adh"
                          ? "ADH " + display(props.frame, m) + "×"
                          : display(props.frame, m) + " " + (m === "insulin" ? "×" : readings[m][1])}
                  </small>
                  {rate ? (
                    <b className="pumpRate">{props.frame.output.toFixed(2)} L/min</b>
                  ) : (
                    <>
                      {share && <b className="pumpRate">{Math.round(muscleShare(props.frame))}% of output</b>}
                      <span className="level" aria-hidden="true">
                        <span
                          style={{
                            width:
                              (share ? muscleShare(props.frame) : (100 * props.frame[m]) / levels[m]!) + "%",
                          }}
                        />
                        <b
                          style={{
                            left:
                              (share
                                ? muscleShare(props.reference)
                                : (100 * props.reference[m]) / levels[m]!) + "%",
                          }}
                        />
                      </span>
                    </>
                  )}
                </>
              )
            )}
          </button>
        );
      })}
      {state !== "loading" && onTube && (
        <div className="tubeSection" role="group" aria-label="Wall around urine">
          <button type="button" aria-pressed={tubeCut === 0} onClick={() => openTube(0)}>
            Wall
          </button>
          <input
            aria-label="Open wall around urine"
            type="range"
            min="0"
            max="100"
            value={tubeCut}
            onChange={(e) => openTube(+e.target.value)}
          />
          <button type="button" aria-pressed={tubeCut === 100} onClick={() => openTube(100)}>
            Lining
          </button>
        </div>
      )}
      {state !== "loading" && onTube && (
        <div className="balance riding">
          <button className="depthBack" onClick={props.moving ? props.freeze : props.toggleMotion}>
            {props.moving ? "Pause wave" : "Play wave"}
          </button>
          <label>
            <span>
              <b>Kidney</b>
              <b>Bladder</b>
            </span>
            <input
              aria-label="Travel down ureter"
              ref={rideBar}
              type="range"
              min={0}
              max={100}
              defaultValue={Math.round(100 * ridePhase.current)}
              onInput={(e) => {
                ridePhase.current = +e.currentTarget.value / 100;
                live.current.moving = false;
                props.freeze();
              }}
            />
          </label>
          <button
            className="depthEntry"
            type="button"
            onClick={seeArrival}
            title="See this wave arrive inside the bladder"
          >
            At inlet
          </button>
        </div>
      )}
      {state === "ready" && foodHeart && cycleState === "ready" && ridgeState === "ready" && (
        <div className="liveTissue mealPump" data-loupe="food-pump" data-protein={portion === "Protein"}>
          <i aria-hidden="true" />
          <button
            type="button"
            className="glass"
            aria-label={"Enter the " + foodHeart.valve + " valve"}
            onClick={() => {
              const c = beatCycle.current;
              const point = foodPassage(trip.clock.current);
              if (!c || !point) return;
              const phase = throughValve(c, point.valve, point.fraction);
              if (phase === undefined) return;
              trip.pause();
              setHeartTime(phase);
              setOpenings((old) => ({ ...old, chambers: 100 - viewForValve(point.valve) }));
              study(address("chambers", "blood-trip", point.valve));
            }}
          >
            <span className="insideGlass">
              <span>{foodHeart.chamber === "rv" ? "Right heart" : "Left heart"} ↗</span>
              <b>
                {foodHeart.filling ? "Filling" : "Ejecting"} · <strong data-food-volume="" />
              </b>
            </span>
          </button>
        </div>
      )}
      {state === "ready" && trip.active && (
        <FoodJourney trip={trip} blood={mealBlood} protein={portion === "Protein"} />
      )}
      {state !== "loading" && showBar && !onTube && !trip.active && rateSplit && (
        <WaterSplit
          f={props.frame}
          reference={props.reference}
          lower={lowFilter}
          busy={props.digestion.pending}
          metric={storeTrace}
          observe={inspectRate}
          change={props.changeFilter}
          intake={() => props.trace("absorbed")}
        />
      )}
      {state !== "loading" && showBar && !onTube && !trip.active && !rateSplit && (
        <div className="balance">
          <div className="sum">
            {!bladderSection && props.id === "meal" && props.frame.fatIn > 0 ? (
              <div className="portions" role="group" aria-label="Trace one nutrient">
                {(["Carbs", "Protein", "Fat"] as const).map((n) => (
                  <button
                    key={n}
                    aria-label={n === portion ? n + " · " + total.toFixed(0) + " g" : n}
                    onClick={() =>
                      props.trace(
                        atStores
                          ? storageFor(n)
                          : n === "Carbs"
                            ? "glucose"
                            : n === "Fat"
                              ? "stomachFat"
                              : "stomachProtein",
                      )
                    }
                    aria-pressed={portion === n}
                  >
                    {n}
                    {n === portion && <span className="portionMass">{" · " + total.toFixed(0) + " g"}</span>}
                  </button>
                ))}
              </div>
            ) : offerRates && !drinking ? (
              <button
                type="button"
                className="switchKidneys"
                aria-label="See kidney flow"
                onClick={() => inspectRate("gfr", 0)}
              >
                {total.toFixed(0)} mL · Kidney flow <ChevronRight size={13} />
              </button>
            ) : (
              <b>
                {heading} · {total.toFixed(props.focus || renalSplit || bladderSection ? 1 : 0)}{" "}
                {readings[props.shares[0][0]][1]}
              </b>
            )}
            {drinking && !props.focus && !props.preview && (
              <button className="replayBite" onClick={() => props.trace("urine")}>
                Kidneys
              </button>
            )}
            {props.id === "heat" && !props.focus && !props.preview && (
              <b className="sweatNow">
                {props.metric === "runoff"
                  ? "Runoff only · " +
                    (props.frame.sweat * (1 - props.frame.efficiency)).toFixed(1) +
                    " mL/min"
                  : (props.metric === "vapor" || props.metric === "cooling"
                      ? "Mist only"
                      : Math.round(100 * props.frame.efficiency) + "% evaporates") +
                    " · " +
                    display(props.frame, "cooling") +
                    " W"}
              </b>
            )}
            {bladderSection && (
              <button
                className="replayBite"
                onClick={props.bladderAction.trigger}
                disabled={props.bladderAction.disabled}
              >
                {props.bladderAction.title}
              </button>
            )}
            {state === "ready" && selectedPlace === "glycogen" && sensitivity ? (
              <div
                className="responseChoice compareStores"
                role="group"
                aria-label="Insulin sensitivity"
                aria-busy={sensitivity.pending}
              >
                {[false, true].map((half) => (
                  <button
                    key={String(half)}
                    type="button"
                    aria-pressed={sensitivity.half === half}
                    title={
                      half ? "Model half the usual insulin sensitivity" : "Use the usual insulin sensitivity"
                    }
                    disabled={sensitivity.pending}
                    onClick={() => {
                      if (sensitivity.half !== half) sensitivity.change(half);
                    }}
                  >
                    {half ? "Half sensitivity" : "Usual"}
                  </button>
                ))}
              </div>
            ) : state === "ready" && routeChoice ? (
              <button
                className="toBlood"
                type="button"
                onClick={() => {
                  trip.start();
                  props.followBlood();
                }}
              >
                {portion === "Protein" ? "Track amino acids" : "Track glucose"} <ChevronRight size={14} />
              </button>
            ) : (
              <>
                {state === "ready" && !props.focus && !bladderSection && props.id === "meal" && (
                  <button className="replayBite" onClick={() => study(address("chew", "body"))}>
                    Chew
                  </button>
                )}
                {state === "ready" &&
                  !props.focus &&
                  !renalSplit &&
                  !bladderSection &&
                  (props.id === "meal" || props.id === "drink") && (
                    <>
                      <button className="replayBite" onClick={() => props.startSwallow("body")}>
                        Swallow
                      </button>
                      <button className="replayBite" onClick={() => props.seeDigestion("stomach")}>
                        Emptying
                      </button>
                      {props.watchingHome && (
                        <button
                          className="replayBite gutEntry"
                          aria-label="Inside gut"
                          title="Inside the small intestine"
                          onClick={() => props.seeDigestion("gut")}
                        >
                          <span>Inside </span>
                          <span>gut</span>
                        </button>
                      )}
                    </>
                  )}
              </>
            )}
            {state === "ready" && !props.focus && props.id !== "heat" && !props.watch && (
              <button onClick={() => showAll(detail ? props.id : null)}>
                {detail ? "Full body" : "Zoom to organs"}
              </button>
            )}
          </div>
          <div className="stack">
            {props.shares.map(([key, , color]) => (
              <i
                key={key}
                style={{
                  width: total ? (100 * props.frame[key]) / total + "%" : "0",
                  backgroundColor: color,
                }}
              />
            ))}
          </div>
          <div className="shares" data-food={props.id === "meal" && !props.focus ? true : undefined}>
            {props.shares.map(([key, name, color]) => (
              <button
                key={key}
                aria-pressed={props.metric === key}
                onClick={() =>
                  props.trace(
                    drinking && !props.preview && !props.focus && props.metric === key
                      ? "urine"
                      : props.id === "heat" && (key === "vapor" || key === "runoff") && props.metric === key
                        ? "sweat"
                        : selectedPlace && props.metric === key
                          ? portion === "Carbs"
                            ? "glucose"
                            : portion === "Protein"
                              ? "stomachProtein"
                              : "stomachFat"
                          : key,
                  )
                }
              >
                <span>
                  <i style={{ backgroundColor: color }} />
                  {name}
                </span>
                <b>
                  {props.id === "meal" &&
                  readings[key][1] === "g" &&
                  props.frame[key] > 0 &&
                  props.frame[key] < 0.01
                    ? mealAmount(props.frame[key])
                    : display(props.frame, key) + " " + readings[key][1]}
                </b>
              </button>
            ))}
          </div>
        </div>
      )}
      {state === "loading" && (
        <div className="waiting progressBody" role="status">
          {openingHome && together && !branchExample && !bloodTrial && !sugarSite && (
            <strong>Open either view now</strong>
          )}
          {waitingForBeat
            ? "Preparing the heartbeat…"
            : percent === 100
              ? "Assembling the body…"
              : percent
                ? "Loading anatomy · " + percent + "%"
                : "Opening anatomy…"}
          <progress
            aria-label="Anatomy download"
            value={percent && percent < 100 ? percent : undefined}
            max="100"
          />
        </div>
      )}
      {state === "error" ? (
        <div className="listOnly" style={{ paddingBottom: showBar ? 100 : 16 }}>
          <p>3D unavailable. Explore organ readings below.</p>
          {regions.map((k) => (
            <button key={k} onClick={() => props.select(k)}>
              {organs[k][0]}
            </button>
          ))}
        </div>
      ) : (
        <div className="camera">
          {state === "ready" && depth && props.focus && (
            <BodyLocation
              pause={props.share.pause}
              name={props.visits.here.name}
              depth={depth}
              id={props.id}
              mixed={props.digestion.mixed}
              step={study}
              focus={props.focus}
              locate={props.locate}
            />
          )}

          {props.related && state === "ready" && (
            <button
              className="insideViews"
              aria-haspopup="dialog"
              aria-label={"Explore " + props.related.label + " activities"}
              title={props.related.label + " and connected views"}
              onClick={props.related.open}
            >
              <Grid2x2 size={14} />
              {props.related.count}
              <em>{props.related.count === 1 ? "view" : "views"}</em>
            </button>
          )}
          <InspectionHistory
            key={props.experiment}
            visits={props.visits}
            close={close && !depth}
            restore={(v) => {
              savedClose.current = v;
              setClose("");
            }}
          />
          {branch ? (
            <>
              <button
                className="scanToggle"
                onClick={() => {
                  chooseLayer(null);
                  setAtBed((x) => !x);
                }}
              >
                {atBed ? "Back to artery" : "Heart muscle"}
              </button>
              <button
                className="scanToggle"
                onClick={() => props.changeArtery(branch === "ldl" ? "scan" : "ldl")}
              >
                {branch === "ldl" ? "Add example scan" : "Use LDL only"}
              </button>
            </>
          ) : paired ? (
            <CompareParts trace={props.trace} metric={props.metric} choice={props.sensitivity!} />
          ) : (
            <>
              {slimContext ? (
                nextTissue
              ) : props.signalReplay || zone === "oxygen" || zone === "adh" ? (
                <>
                  {props.signalReplay && <RouteToggle replay={props.signalReplay} />}
                  {!props.preview && (
                    <button
                      className="openSignal torsoFit"
                      aria-label={
                        nearTorso
                          ? "Show full figure"
                          : zone === "insulin"
                            ? "Zoom to torso"
                            : zone === "oxygen"
                              ? "Frame lung and thigh"
                              : "Frame pituitary and kidneys"
                      }
                      onClick={() => frameTorso.current()}
                    >
                      {nearTorso ? "Full" : zone === "insulin" ? "Torso" : "Fit route"}
                    </button>
                  )}
                </>
              ) : (
                <span>
                  <Rotate3D size={16} />
                  {receivingView ||
                  inStomach ||
                  inReservoir ||
                  ridingLoop ||
                  zone === "wall-current" ||
                  zone === "inside-sinusoid" ||
                  zone === "coronary-stream" ||
                  zone === "meal-current" ||
                  zone === "in-colon" ||
                  withinBend(zone) ||
                  zone === "air-inside" ||
                  zone === "bore" ||
                  zone === "down-duct" ||
                  zone === "under-folds" ||
                  zone === "with-bite" ||
                  heartVisit ||
                  rootLook(zone) ||
                  zone === "aortic-root" ||
                  insideArch ||
                  depth?.kind === "antrum" ||
                  (depth?.kind === "tunnel" && !onTip && !atContact)
                    ? "Drag to look around"
                    : props.watch && !organ && !props.preview
                      ? "Tap to inspect"
                      : "Drag to rotate"}
                </span>
              )}
              {treadmill && (
                <button
                  className="gaitToggle"
                  aria-label="Show walking example"
                  aria-pressed={stepping}
                  title="Illustrated 4 km/h stride. Effort changes circulation independently. Toggle standing pose."
                  onClick={() => stand(!standing)}
                >
                  <Footprints size={14} />
                  {standing
                    ? "Stand"
                    : selection?.key === "muscle"
                      ? "Walk pose"
                      : props.preview || inStep || legSite
                        ? "Step held"
                        : "4 km/h demo"}
                </button>
              )}
              <button title="Zoom out" onClick={() => zoom.current(1.2)}>
                <Minus />
              </button>
              <button title="Reset camera" onClick={() => zoom.current(0)}>
                <Crosshair />
              </button>
              <button title="Zoom in" onClick={() => zoom.current(0.82)}>
                <Plus />
              </button>
            </>
          )}
          {state === "ready" && (
            <ViewLinkButton
              capture={() => {
                if (depth?.waterStep) waterPlayback.pause();
                const local = new URLSearchParams(props.bookmark.current?.());
                const pose = local.get("orbit")!.split(",").map(Number);
                const url = new URL("/body/?" + props.share.query, location.origin);
                if (swallowing && props.swallow?.wall) url.searchParams.set("swallowCut", String(routeCut));
                if (
                  runningLabels ||
                  tracedRoom ||
                  lungRoute ||
                  heartWindow ||
                  pumping ||
                  conduction ||
                  heartSurface ||
                  cardiac
                )
                  url.searchParams.set("beat", String(beatPhase.current));
                const phase = onSkin
                  ? skinAt.current
                  : brainPanel
                    ? fluidPhase.current
                    : depth?.kind === "sweat" || together?.[0].kind === "sweat" || depth?.kind === "nephron"
                      ? depth?.kind === "nephron"
                        ? waterAt.current
                        : filmAt.current
                      : treadmill && !lungWindow
                        ? strideAt.current
                        : onTube
                          ? ridePhase.current
                          : inBladder
                            ? bladderPhase.current
                            : heatRoute
                              ? nervePhase.current
                              : depth?.kind === "islet"
                                ? isletAt.current
                                : depth?.kind === "fibres"
                                  ? cellAtWork
                                    ? transitFraction(passage.current, cellAtWork - 1)
                                    : localPassage(passage.current)
                                  : depth?.pace
                                    ? stepAt.current
                                    : onPortion(zone)
                                      ? elapsedPart(gastricTime.current)
                                      : gastricPanel || tractOpen || openInPlace || bowelOpen || bowelPanel
                                        ? (gastricTime.current / squeezeSeconds) % 1
                                        : delivery || pairedDelivery || uptakeWindow
                                          ? deliveryAt.current
                                          : pulling
                                            ? contraction.current
                                            : protein
                                              ? peptideAt.current
                                              : depth?.kind === "mixing"
                                                ? dropAt.current
                                                : nasal ||
                                                    lungWindow ||
                                                    lungPanel ||
                                                    breathing ||
                                                    airway ||
                                                    airDuct ||
                                                    atSac ||
                                                    depth?.kind === "pleural-film" ||
                                                    depth?.kind === "pleura" ||
                                                    depth?.airPair ||
                                                    zone === "oxygen"
                                                  ? airPhase.current
                                                  : undefined;
                if (trip.active) trip.pause();
                if (props.signalReplay?.active) {
                  props.freeze();
                  url.searchParams.set("signalAt", String(Math.floor(props.signalReplay.clock.current)));
                }
                if (cellClock) cellClock.playing = false;
                const moment =
                  lumenAt !== undefined
                    ? lumenAt / 100
                    : cellClock
                      ? cellClock.value
                      : outlet
                        ? trunkAt
                        : inlets
                          ? veinAt
                          : insideArch
                            ? archAt
                            : (props.clip?.current ?? phase);
                if (
                  onSkin ||
                  together ||
                  depth?.kind === "sweat" ||
                  depth?.kind === "nephron" ||
                  stepping ||
                  onTube ||
                  inBladder ||
                  inlets ||
                  outlet ||
                  insideArch ||
                  heartWindow ||
                  lungWindow ||
                  passagePanel ||
                  gastricPanel ||
                  tractOpen ||
                  openInPlace ||
                  bowelOpen ||
                  bowelPanel ||
                  renalPanel ||
                  brainPanel ||
                  depth?.kind === "fibres"
                )
                  props.freeze();
                props.share.pause();
                return viewLink(url.href, {
                  bloodAt:
                    trip.active ||
                    depth?.parent === "blood-trip" ||
                    (depth?.kind === "uptake" && unpackStudy(depth.parent).parent === "blood-trip") ||
                    (depth?.storeRing &&
                      unpackStudy(unpackStudy(depth.parent).parent).parent === "blood-trip")
                      ? trip.clock.current / 1000
                      : undefined,
                  bloodFrom: fromLobule,
                  kneeCut: fromKnee ? (openings.joint ?? 0) : undefined,
                  branchAt: airway || airDuct || atSac ? openings["branch-travel"] : undefined,
                  airwayAt:
                    (airDuct || atSac) && tubeView === "bore" ? (openings.bronchiole ?? 0) : undefined,
                  through: inFork ? through : undefined,
                  ductAt: (airDuct || atSac) && lookDuct ? ductTravel : undefined,
                  rimAt: atSac && mouth ? mouth : undefined,
                  pose,
                  zone,
                  csf: cast && close,
                  waterline: waterline && depth?.kind === "tunnel",
                  normalCSF: cast && normalPulse,
                  tubeSite: onTube ? tubeSite : undefined,
                  cut: onTube
                    ? tubeCut
                    : brainPanel
                      ? brainAt
                      : renalPanel
                        ? kidneyAt
                        : lungWall
                          ? lungAt
                          : airDuct
                            ? opening
                            : bodySection
                              ? bodyCut
                              : tractOpen || openInPlace || bowelOpen
                                ? reveal
                                : depth?.atTip && depth.transfer && openingKey
                                  ? (openings[openingKey] ?? startingDepth)
                                  : depth?.kind === "menisci"
                                    ? opening
                                    : depth?.opening || onTip || downTube
                                      ? live.current.opening
                                      : undefined,
                  fade: bodySection || tractOpen || openInPlace || bowelOpen ? undefined : reveal,
                  moment,
                  wide: wide === props.id,
                  stand: standing,
                  stride:
                    (lungWindow ||
                      depth?.parent === "leg" ||
                      (depth?.kind === "fibres" && depth.parent?.startsWith("FJ"))) &&
                    props.id === "run"
                      ? strideAt.current
                      : undefined,
                  expanded: maximized,
                  filterAt:
                    props.id === "drink" && ((together && !drinking) || depth?.kind === "reservoir")
                      ? waterAt.current
                      : undefined,
                  jetAt:
                    renalPanel ||
                    (props.id === "drink" &&
                      (tubeOnBody || tractOpen || (together && !drinking) || depth?.kind === "nephron"))
                      ? bladderPhase.current
                      : undefined,
                  airAt:
                    props.id === "run" && (together || depth?.kind === "fibres")
                      ? airPhase.current
                      : undefined,
                  fibreAt:
                    props.id === "run" && (together || atSac || sampledMuscle)
                      ? localPassage(passage.current)
                      : undefined,
                  junctionAt: props.id === "meal" && destination === "lymph" ? atJunction.current : undefined,
                  across:
                    (props.id === "meal" || drinking) &&
                    (together || depth?.kind === "cutaway") &&
                    intakeStudy?.transfer
                      ? across.current
                      : undefined,
                  ring,
                  mixAt:
                    depth?.kind === "tunnel" || depth?.kind === "passage" || !!depth?.colon
                      ? mixAt.current
                      : undefined,
                  waveAt:
                    (props.id === "meal" || drinking) &&
                    (depth?.kind === "villus" || depth?.kind === "tunnel" || depth?.kind === "passage")
                      ? (gastricTime.current / squeezeSeconds) % 1
                      : undefined,
                  noWindows: maximized && !props.windows,
                  leg: depth?.parent === "leg" ? traceLeg : legTrace,
                  pull: props.pullSite || undefined,
                  legWall: depth?.parent === "leg" ? chosenLegWall : legSite || undefined,
                  legPass:
                    legWall(traceLeg, chosenLegWall)?.pelvis && (legTrace || depth?.parent === "leg")
                      ? traceLeg === "return"
                        ? 1 - pelvicProgress.current
                        : pelvicProgress.current
                      : tissueAtLeg?.kind === "fibres"
                        ? localPassage(passage.current)
                        : undefined,
                  isolateRoom: isolateRoom && (tracedRoom || depth?.parent === "leg") ? true : undefined,
                  frozen:
                    !!together ||
                    !!props.signalReplay?.active ||
                    !!cellClock ||
                    conduction ||
                    inlets ||
                    outlet ||
                    insideArch ||
                    !props.moving ||
                    phase !== undefined,
                });
              }}
            />
          )}
          {immersed && state === "ready" && (
            <button
              className="quietRoom"
              aria-keyshortcuts="H"
              aria-label={quietRoom ? "Show controls" : "Hide controls"}
              title={quietRoom ? "Show controls (H)" : "Hide controls (H)"}
              onClick={() => hideTools(!quietRoom)}
            >
              {quietRoom ? <Eye /> : <EyeOff />}
              <b>{quietRoom ? "Show controls" : "Hide controls"}</b>
            </button>
          )}
          {(props.stage < 0 || depth) && state === "ready" && (
            <button
              className={
                maximized
                  ? "restoreAnatomy"
                  : pairButton
                    ? "showPairButton"
                    : surrounds
                      ? "enlargeRoom"
                      : undefined
              }
              aria-label={maximized ? "Restore panels" : "Expand anatomy"}
              title={maximized ? "Restore panels" : "Expand anatomy"}
              onClick={() => {
                if (pairButton && !maximized) props.showWindows(true);
                maximize(!maximized);
              }}
            >
              {maximized ? (
                <>
                  <Minimize2 />
                  <b>Restore panels</b>
                </>
              ) : (
                <>
                  <Maximize2 />
                  {pairButton ? <b>Live views</b> : surrounds && <b>Expand</b>}
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function FindingLink({
  finding,
  frame,
  reference,
  pending,
  artery,
}: {
  finding: NonNullable<Props["followFinding"]>;
  frame: Frame;
  reference: Frame;
  pending: boolean;
  artery: () => void;
}) {
  const { key, metric } = finding;
  const label = arteryInput(key)
    ? "Open artery"
    : key === "sensitivity"
      ? "Muscle storage"
      : key === "filtration"
        ? "Kidney filter"
        : "Blood oxygen";
  const hint = key === "ldl" ? "No scan" : key === "ferritin" ? "Hb unknown" : null;
  const a = display(frame, metric);
  const b = display(reference, metric);
  const units = readings[metric][1];
  return (
    <button
      type="button"
      className="findingLink"
      onClick={arteryInput(key) ? artery : finding.inspect}
      disabled={pending}
      title={
        hint ??
        readings[metric][0] +
          " at this minute. Example " +
          a +
          " " +
          units +
          " · Reference " +
          b +
          " " +
          units
      }
    >
      <span>
        {label} <ChevronRight size={12} />
      </span>
      <small>
        {hint ??
          (key === "scan" ? (
            <>
              <b>{a}%</b> of flow need
            </>
          ) : (
            <>
              <b>{a}</b> vs {b} {units}
            </>
          ))}
      </small>
    </button>
  );
}
