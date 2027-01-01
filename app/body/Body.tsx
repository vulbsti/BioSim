import { tissueSites } from "./branchTissue";
import { selectedPatch, pinnedPatch } from "./BranchEnds";
import { viaPortalVein, wallStudy, showWall, heartWallId, discReturn } from "./wallStudy";
import { fromArtery, previousScale } from "./insulinArrivalStudy";
import { portalParent, portalSection, portalVeinId } from "./insulinRoute";
import { insulinParent, insulinSplit } from "./iliacStudy";
import { MarkerTimes } from "./MealMarker";
import { signalNote, signalView } from "./LungSignals";
import { pairPhase } from "./pept1Study";
import { heldBrush, entryAtCell } from "./brushStudy";
import { onVillusClock } from "./energy";
import { movingAttachment, pullSites } from "./MusclePull";
import { fatStudy } from "./lipids";
import { lymphValveStudy } from "./lymphValveStudy";
import { useStageLayout, liveSections, sectionInfo, type LiveSection } from "./WatchTogether";
import { SlidersHorizontal } from "lucide-react";
import { bloodInspection } from "./mealBlood";
import { mealPassage } from "./chamberSection";
import type { AirRide } from "./Breath";
import { inspectedPool, type RideState } from "./FoodJourney";
import { bowelNow, organNow } from "./organNow";
import { exchangeStudy, showsExchange } from "./exchangeStudy";
import { fibreOutcome, sampleAtSite, recruitment } from "./recruitment";
import { canStoreLiverSugar, reachesStorage } from "./storageStudy";
import { liverCells } from "./liverSites";
import { tissueOrigin, pathsQuery } from "./insulinReturnStudy";
import { atArrival } from "./receiving";
import { overFillingPool } from "./juiceStudy";
import { showMealProtein } from "./bendStudy";
import { unpackStudy } from "./studyAddress";
import { matchingSignalNote, secondResponse, comparisonOrgan, matchedRelease } from "./signalEffect";
import { matchTissue, pairedRing } from "./pairedMeal";
import {
  useSignalReplay,
  signalBookmark,
  signalProgress,
  signalIndex,
  signalStops,
  signalPart,
  signalOrigin,
} from "./InsulinJourney";
import { faceActivity, fromFace } from "./faceActivity";
import { followingAllowed, flakeNote, portionPlace, type PortionStage } from "./outletPortion";
import { entryAt } from "./inlet";
import { usesHeartbeat } from "./beatTrace";
import { experimentMoments, type ExperimentMoment } from "./experimentMoments";
import { renalReadings } from "./renalConnections";
import { liverReadings } from "./liverConnections";
import { pancreasReadings } from "./pancreasConnections";
import {
  capillaryEntry,
  outflowStart,
  outflowSpeed,
  inTransit,
  mealSample,
  tipCrossings,
  uptakeKinds,
} from "./absorptionStudy";
import {
  mealRoute,
  branchView,
  sectionName,
  isDrainage,
  territoryIn,
  uptakeSource,
  type Territory,
} from "./mealRoute";
import { setBloodExample } from "./capacityStudy";
import { MotionTrace } from "./MotionCue";
import { outletMode, type OutletMode } from "../simulation/voiding";
import { OutTrace } from "./VoidingTrace";
import { CycleTrace } from "./OvarianTrace";
import { EveningTrace } from "./EveningTrace";
import { RemodelTrace } from "./RemodelTrace";
import { CalciumTrace } from "./CalciumTrace";
import { ThyroidTrace } from "./ThyroidTrace";
import { SodiumBalance } from "./SodiumBalance";
import { RateComparison } from "./RateComparison";
import { adrenalComparison } from "./explanation";
import { readView, viewLink } from "./viewLink";
import { bloodMapCargo, cargoAt, crossingStudy, exchangeCaption } from "./sinusoidCargo";
import { routeChamber, legWall, vesselRoute } from "./legTrace";
import { fromBronchus } from "./lungNeighbours";
import { airwayNote, partEntry } from "./surfaceParts";
import { fromBrainInlet } from "./headSupplyStudy";
import { activitySample, bodySection, fromSection, lobuleFromSection } from "./BodySection";
import { drainageAddress } from "./renalDrain";
import { upstreamSweat } from "./sweat";
import { ureterDestination, upstreamUrine } from "./ureterStudy";
import { aboutSkin, chosenSkin, atEmission, onForehead, showSkin } from "./skinSite";
import { SweatPatchReading } from "./SweatPatchReading";
import { DuplexTrace } from "./DuplexTrace";
import { clockFor, ReplaySteps, ReplayPlayer, SugarAction, type SceneClock } from "./SceneReplay";
import { setWaterPath } from "./water";
import { endingView } from "./adhGranule";
import {
  flowView,
  traceRegion,
  flowNote,
  routeReadings as vesselReadings,
  routeMetric,
  splitReading,
} from "./flow";
import { deliveryIntro, passageText } from "./trails";
import { OxygenBalance } from "./Delivery";
import { pumpName, pumpIntro, beatAt, beatOrbit } from "./beat";
import { HeatOutput } from "./SweatSignal";
import { carrierId } from "./fibreExchange";
import { pocketId, ciliaSetting, breathDestination } from "./airwayStudy";
import { branchCue } from "./LungGuide";
import { useSmallAirway, UnitCompare } from "./Airway";
import { airwayOrigin, regionalSac } from "./bronchialRoutes";
import { useEar, EarCompare, EarStatus, EarPlayer, HairPanel } from "./Sound";
import { enterCone } from "./coneSignalStudy";
import { showCircuitBranch, branchKey, type CircuitAtlas } from "./circuitNetwork";
import { visitStop, heldCircuit, stopName } from "./circuitStops";
import { circuitAt, course as oxygenCourse, circuitSource, heldSac, tripAtCell } from "./circuitStudy";
import { CircuitPanel } from "./CircuitPanel";
import { ConeStatus, FocusCompare, FocusStatus, LensPlayer, useLens } from "./FocusPanel";
import { usePupils, PupilPlayer, PupilStatus, PupilCompare } from "./PupilPlayer";
import { setLight } from "./visualStudy";
import { Explore, type BrowseHere } from "./ActivityFinder";
import { activeAt, destinations, available, referenceView, type Destination } from "./activities";
import { LiverTurnover } from "./LiverTurnover";
import { EntryViews, organEntries } from "./EntryViews";
import { nearOrgan, viewedAt, sceneKey } from "./activityAreas";
import { useReflex, ReflexPlayer, ReflexStatus, ReflexCompare } from "./ReflexPlayer";
import { bodyMuscle, muscleSource, muscleAddress, muscleDestination } from "./movement";
import { ElbowPlayer, ElbowStatus, ElbowCompare, useElbow } from "./ElbowPlayer";
import { inArm } from "./elbowStudy";
import { KneePlayer, KneeCompare, KneeStatus, useKnee } from "./KneePlayer";
import { atSample, laterMinute } from "./colonStudy";
import { ColonPlayer, ColonCompare, ColonStatus, useColon } from "./ColonPlayer";
import { comparable, sampledTimes } from "./mealSamples";
import { Inputs, BloodScale } from "./Inputs";
import { condition, investigation, type Condition } from "./inputScenes";
import { arteryInput, bloodInput } from "../simulation/prepared";
import { links, phase, comparison, explain, question, insight, muscleShare, showPump } from "./explanation";
import { AcidTrace } from "./AcidTrace";
import { passageNote, lastSwallowFrame, swallowLocation } from "./swallow";
import { cutShare } from "./glandStudy";
import { describeBite, biteMoments, breakupInterval } from "./gastric";
import { FirstMouthful, SwallowCompare, SwallowPlayer, SwallowStatus, useSwallow } from "./SwallowPlayer";
import { Trend } from "./Trend";
import { additions, recipeFor } from "./recipe";
import {
  balance,
  drinkIntake,
  mealLocation,
  mealLocationNote,
  tracing,
  routeReadings,
  intestinalBalance,
  bladderAmounts,
} from "./balance";
import { UrineCharts, waterRate } from "./WaterSplit";
import { journey, parseStage, guidedStudy } from "./oxygen";
import { metricsFor, nextStop, observation, exampleHere } from "./routes";
import { prepareKidneys, renalReady, renalIllustration } from "./kidneyAtlas";
import { useState, useEffect, useEffectEvent, useRef, useMemo, useSyncExternalStore } from "react";
import {
  Activity,
  GlassWater,
  Utensils,
  Sun,
  HeartPulse,
  ChevronRight,
  RotateCcw,
  Pause,
  Play,
  PersonStanding,
  Bone,
  Network,
  BicepsFlexed,
  Waypoints,
  Grid2x2,
  MapPin,
  Info,
  X,
  ArrowLeft,
} from "lucide-react";
import {
  type Series,
  type Trial,
  parseTrial,
  emptyingPair,
  usualEmptying,
  alternateDose,
  emptyBladder,
  emptyingIndex,
  type Metric,
  experiments,
  settings,
  steps,
  timeLabel,
  display,
  mealStoreLabel,
  massLabel,
  addingMealSugar,
  quantityLabel,
  readings,
  ids,
  defaults,
} from "./model";
import { glandTarget } from "./glandSurface";
import { glandSignal, isLandmark, locations, nearby } from "./landmarks";
import { studyText, regions, organs, type Region, layers } from "./organs";
import { comparisonProgress, muscleClock } from "./MuscleCompare";
import { regulationNote, waterTrace, oxygenNote, oxygenTrace, oxygenExplanation } from "./Insulin";
import {
  LiverMix,
  InsulinResponse,
  extraReleaseNote,
  matchNote,
  usualSensitivity,
  responseDifference,
  muscleResponseNote,
  responseNote,
} from "./InsulinResponse";
import { intervalMetric } from "./paths";
import { Paths, PathBar } from "./Paths";
import { sweatDestination, pathSelection, readPath, pathAt, onPath, type PathPosition } from "./paths";
import { layerName, ribTarget, ribWork } from "./chestWall";
import { BodyView, ChainShare, type InsideView } from "./BodyView";
import { isLayer, type Detail } from "./explore";
import {
  address,
  coronaryAddress,
  receivingStudy,
  acidGateAddress,
  enzymeAddress,
  sodiumAddress,
  exportAddress,
  siteTrace,
  studyFor,
  sameBite,
  nerveVisit,
  targetAddress,
  turnAddress,
  releaseAddress,
  variant,
  motorAddress,
  pumpStructure,
  chewAddress,
  bendCrossing,
  type StudyKind,
  locationCaptions,
} from "./depth";
import { emptyingNote } from "./GastricCycle";
import { functionOf, whatIsSelected, isMusclePart } from "./inspect";
const icons = [Activity, Utensils, GlassWater, Sun],
  layerIcons = [PersonStanding, Network, BicepsFlexed, Bone];
const params = new URLSearchParams(location.search),
  start = settings(params);
const initialTrial = parseTrial(start.id, params);
const initialStage = start.id === "run" ? parseStage(params) : -1;
const organParam = params.get("organ");
const startingRegion =
  organParam === "bones" && isMusclePart(params.get("view") ?? "") ? "muscle" : organParam;
const initialFocus = journey[initialStage]?.region ?? regions.find((k) => k === startingRegion) ?? null;
const returnOrbit = beatOrbit(params);
// The plain address of a guided delivery opens the route even when the
// visitor did not explicitly save the camera. A saved replay wins.
const initialPath =
  !initialFocus && start.id === "meal" && !params.has("watch")
    ? readPath("meal", recipeFor("meal", params) === "mixed", params.get("path"))
    : undefined;
const firstStop = initialPath?.path.stops[initialPath.index];
const startsInBlood = firstStop?.key === "delivery";
function startupView() {
  if (params.has("pose") || params.has("angle")) return readView(params);
  if (initialFocus === "gut" && (start.id === "drink" || start.id === "meal")) {
    const view = params.get("view") ?? "";
    const position = readPath(start.id, recipeFor("meal", params) === "mixed", params.get("path"));
    if (
      position?.path.stops[position.index].key === "contact" &&
      !onPath(position, initialFocus, view, false)?.detour &&
      view.split("~")[2] === "uptake"
    ) {
      const at = new URLSearchParams(params);
      at.set("angle", "gut-contact-track");
      at.set("still", "1");
      return readView(at);
    }
  }
  if (!startsInBlood) return readView(params);
  const at = new URLSearchParams(params);
  at.set("angle", "meal-route");
  at.set("still", "1");
  if (!at.has("bloodAt")) at.set("bloodAt", ".285");
  return readView(at);
}
const markedView = startupView();
// A malformed dose can fall back to a valid default. It must not attach
// the record of a different meal to that default.
const requestedSamples =
  params.get("samples") === "meal" &&
  params.get("dose") === "75" &&
  params.get("food") === "mixed" &&
  params.get("case") === "meal";
const initialSignal = signalBookmark(params);
const launchMetric =
  initialSignal === undefined
    ? startsInBlood
      ? (firstStop.metric ?? null)
      : (params.get("trace") as Metric | null)
    : signalStops[signalIndex(initialSignal)].metric;
const resumeBeat =
  (!initialFocus &&
    start.id === "run" &&
    (params.get("live") === "1" ||
      params.get("angle") === "surface" ||
      routeChamber(markedView?.leg, markedView?.legWall) ||
      legWall(markedView?.leg, markedView?.legWall)?.lung)) ||
  ((initialFocus === "liver" || initialFocus === "kidneys") &&
    params.get("view")?.split("~")[0] === "caval-return") ||
  (initialFocus === "heart" &&
    (initialStage === 2 ||
      [
        "activity",
        "surface",
        "",
        "rhythm",
        "chambers",
        "aorta",
        "myocyte",
        "heart-band",
        "coronary-bed",
        "coronary-slice",
        "head-supply",
        "lung-loop",
        "vein-mouths",
        "caval-mouths",
        "lung-outlet",
        "vessel-wall",
        "hemoglobin",
      ].includes(params.get("view")?.split("~")[0] ?? "")))
    ? beatAt(params)
    : undefined;
// The plot and the short replay stop on the same half-minute sample.
const mixingStop = 12 * 2;
function Plot({
  destination,
  samples = false,
  marker,
  waterRates = false,
  urineCharts = false,
  portalPair = false,
  gland,
  data,
  k,
  i,
  seek,
  moments,
  mouthful,
}: {
  data: Series;
  k: Metric;
  i: number;
  seek: (n: number) => void;
  destination?: number;
  moments: ExperimentMoment[];
  samples?: boolean;
  marker?: (withScan: boolean) => void;
  waterRates?: boolean;
  urineCharts?: boolean;
  portalPair?: boolean;
  gland?: ReturnType<typeof glandSignal>;
  mouthful?: boolean;
}) {
  const offset = intervalMetric(k) ? 1 : 0;
  const a = data.frames.slice(offset).map((f) => f[k]),
    b = data.reference.slice(offset).map((f) => f[k]);
  // Both samples share an axis and a scale. The dashed line and the
  // jump to the high point belong to the selected measurement.
  const other = gland
    ? gland.blood
    : waterRates
      ? "waterUptake"
      : portalPair
        ? k === "portal"
          ? "taggedPortal"
          : "portal"
        : undefined;
  const extra = other ? data.frames.map((f) => f[other]) : [];
  // Keep the portal scale fixed when switching emptying inputs. The other
  // condition can have a higher total even when tracing only meal glucose.
  const otherTotal = portalPair && marker && other ? data.reference.map((f) => f[other]) : [];
  const extraClass = waterRates || gland ? "intoBlood" : other;
  const activeClass = portalPair ? k : undefined;
  const peaks = portalPair
    ? (["portal", "taggedPortal"] as const).map((m) => {
        const at = data.frames.reduce((best, f, n) => (f[m] > data.frames[best][m] ? n : best), 0);
        return { metric: m, at, label: m === "portal" ? "Total peak" : "Meal peak" };
      })
    : [];
  const observed = samples && k === "glucose" ? sampledTimes(data) : [];
  const measured = observed.flatMap((o) => (o.glucose === null ? [] : [o.glucose]));
  const lo = Math.min(gland ? 0 : Infinity, ...a, ...b, ...measured, ...extra, ...otherTotal),
    hi = Math.max(...a, ...b, ...measured, ...extra, ...otherTotal),
    pad = Math.max((hi - lo) * 0.1, Math.abs(hi) * 0.002, 0.001);
  const y = (n: number) => 54 - (50 * (n - lo + pad)) / (hi - lo + 2 * pad);
  const low = Math.min(...a),
    high = Math.max(...a);
  // A decreasing signal is often most interesting at its minimum.
  const rising = high - a[0] >= a[0] - low;
  const extreme = offset + a.indexOf(rising ? high : low);
  const line = (v: number[]) =>
    v.map((x, j) => (j ? "L" : "M") + ((j + offset) * 1000) / steps + " " + y(x).toFixed(2)).join("");
  return (
    <div className="timeline">
      <div className={waterRates || gland ? "plot waterRates" : portalPair ? "plot portalPair " + k : "plot"}>
        <svg
          className="wave"
          viewBox="0 0 1000 58"
          preserveAspectRatio="none"
          aria-label={
            gland
              ? gland.label + " release and arterial concentration relative to rest"
              : waterRates
                ? "Water uptake and urine production in mL/min over time"
                : portalPair
                  ? "Portal glucose and the part from this meal in mg/dL over time"
                  : readings[k][0] + (urineCharts ? " at 70% and usual capacity" : "") + " over time"
          }
        >
          <defs>
            <linearGradient id="wash" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".25" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {!observed.length &&
            moments
              .slice(1, -1)
              .map((m) => (
                <path
                  key={m.at}
                  d={"M" + (m.at * 1000) / steps + " 1v56"}
                  stroke="#a0e6e0"
                  strokeWidth={i === m.at ? 3 : 1.5}
                  strokeOpacity={i === m.at ? 1 : 0.48}
                  strokeDasharray={i === m.at ? undefined : "3 4"}
                />
              ))}
          {data.trial === "walk" && (
            <rect x={1000 / 6} width={1000 / 6} height="58" fill="#75e3cf" opacity=".17" />
          )}
          {data.emptyAt && k === "bladder" && (
            <path
              d={"M" + (1000 * data.emptyAt) / steps + " 0v58"}
              stroke="#ffcb72"
              strokeWidth="3"
              strokeDasharray="4 3"
            />
          )}
          <path d={line(a) + "V58H0Z"} fill="url(#wash)" />
          <path d={line(b)} stroke="#93adbb" strokeWidth="1.8" strokeDasharray="6 5" fill="none" />
          {other && <path className={extraClass} d={line(extra)} strokeWidth="2.3" fill="none" />}
          <path className={activeClass} d={line(a)} stroke="currentColor" strokeWidth="2.4" fill="none" />
        </svg>
        {destination !== undefined && (
          <i
            className="replayTarget"
            aria-hidden="true"
            style={{ left: (100 * destination) / steps + "%" }}
          />
        )}
        {observed.map(
          (o) =>
            o.glucose !== null && (
              <button
                key={o.index}
                className="sampleMeasure"
                tabIndex={-1}
                aria-label={"Glucose sample · " + o.glucose + " mg/dL at " + o.second / 60 + " min"}
                title={o.glucose + " mg/dL · " + o.second / 60 + " min"}
                onClick={() => seek(o.index)}
                data-time={o.second}
                style={{ left: (100 * o.index) / steps + "%", top: (y(o.glucose) * 100) / 58 + "%" }}
              />
            ),
        )}
        {other && (
          <i
            className={"sampleDot " + extraClass}
            style={{ left: (100 * i) / steps + "%", top: (y(extra[i]) * 100) / 58 + "%" }}
          />
        )}
        {urineCharts && (
          <i
            className="sampleDot usualUrine"
            style={{ left: (100 * i) / steps + "%", top: (y(b[i]) * 100) / 58 + "%" }}
          />
        )}
        {i >= offset && (
          <i
            className={"sampleDot" + (activeClass ? " " + activeClass : "")}
            style={{ left: (100 * i) / steps + "%", top: (y(a[i - offset]) * 100) / 58 + "%" }}
          />
        )}
        <input
          type="range"
          aria-label="Experiment time"
          aria-valuetext={
            timeLabel(data.frames[i].time) +
            " · " +
            (gland
              ? gland.label +
                " release " +
                display(data.frames[i], gland.release) +
                " times rest, blood level " +
                display(data.frames[i], gland.blood) +
                " times rest"
              : urineCharts
                ? (k === "urine" ? "Urine per minute" : "In the bladder") +
                  " · At 70% capacity " +
                  display(data.frames[i], k) +
                  " " +
                  readings[k][1] +
                  " · Usual " +
                  display(data.reference[i], k) +
                  " " +
                  readings[k][1]
                : portalPair
                  ? "Portal glucose " +
                    display(data.frames[i], "portal") +
                    " mg/dL including " +
                    display(data.frames[i], "taggedPortal") +
                    " mg/dL from this meal, both per decilitre of whole blood"
                  : k === "bileRelease" || k === "bileStore"
                    ? "Stored bile " +
                      display(data.frames[i], "bileStore") +
                      "% · Release " +
                      display(data.frames[i], "bileRelease") +
                      "% of starting store per minute"
                    : (waterRates
                        ? "Into blood " + display(data.frames[i], "waterUptake") + " mL/min · Urine "
                        : "") + (i < offset ? "no preceding interval" : quantityLabel(data.frames[i], k)))
          }
          min={0}
          max={steps}
          value={i}
          onChange={(e) => seek(+e.target.value)}
        />
      </div>
      {observed.length ? (
        <div className="sampleTimeline" role="group" aria-label="Fictional glucose in mg/dL">
          {observed.map((o) => (
            <button
              key={o.index}
              aria-label={
                "Visit sample at " +
                o.second / 60 +
                " minutes · " +
                (o.glucose === null ? "glucose missing" : o.glucose + " mg/dL")
              }
              aria-current={o.index === i ? "time" : undefined}
              onClick={() => seek(o.index)}
            >
              <span>{o.second / 60}m</span>
              <b>{o.glucose ?? "—"}</b>
            </button>
          ))}
        </div>
      ) : marker && (portalPair || !moments.length) ? (
        <MarkerTimes data={data} index={i} choose={marker} seek={seek} peaks={peaks} />
      ) : portalPair ? (
        <div className="ends portalPair" role="group" aria-label="Peak glucose in portal blood">
          {peaks.map(({ metric, at, label }) => (
            <button
              key={metric}
              className={metric}
              onClick={() => seek(at)}
              aria-label={label + " · " + timeLabel(data.frames[at].time)}
              aria-current={i === at}
              disabled={data.frames[at][metric] === data.frames[0][metric]}
            >
              {label}
              <span>{timeLabel(data.frames[at].time)}</span>
            </button>
          ))}
        </div>
      ) : moments.length ? (
        <div className="ends bodyMoments" role="group" aria-label="Moments in this experiment">
          {moments.map((m) => (
            <button
              key={m.at}
              data-moment={m.at}
              title={m.note || "Hold the beat at this phase and change the experiment time"}
              aria-label={m.note ? m.name + (m.clock ? " · " + m.clock : "") : "Body time · " + m.name}
              aria-current={i === m.at ? "time" : undefined}
              onClick={() => seek(m.at)}
            >
              {m.name}
              {m.note && m.clock && m.at > 0 && m.at < steps ? <span> · {m.clock}</span> : null}
            </button>
          ))}
        </div>
      ) : (
        <div className={"ends" + (data.id === "run" ? " runTimes" : "")}>
          {data.id === "run" ? (
            <button aria-label="Rest before exercise" aria-current={i === 0} onClick={() => seek(0)}>
              Rest<span> · 0 min</span>
            </button>
          ) : (
            <span>0 min</span>
          )}
          {data.id === "run" ? (
            <>
              <button aria-label="Exercise at 8:00" aria-current={i === 48} onClick={() => seek(48)}>
                Effort<span> · 8:00</span>
              </button>
              <button aria-label="See recovery · 20:30" aria-current={i === 123} onClick={() => seek(123)}>
                Recovery<span> · 20:30</span>
              </button>
            </>
          ) : mouthful ? (
            <button onClick={() => seek(i < mixingStop ? mixingStop : i < 90 ? 90 : 2)}>
              {i < mixingStop ? "Mixing · 12 min" : i < 90 ? "Later · 45 min" : "Early · 1 min"}
            </button>
          ) : data.trial === "walk" ? (
            <button onClick={() => seek(i <= 40 ? 60 : i <= 80 ? 100 : 40)}>
              {i <= 40 ? "Walking · 30 min" : i <= 80 ? "After walk · 50 min" : "Before walk · 20 min"}
            </button>
          ) : quantityLabel(data.frames[extreme], k) !== quantityLabel(data.frames[0], k) ? (
            <button onClick={() => seek(extreme)}>
              Jump to {rising ? "high" : "low"} · {quantityLabel(data.frames[extreme], k)}
            </button>
          ) : (
            <span>Drag to inspect</span>
          )}
          <span>{experiments[data.id].minutes} min</span>
        </div>
      )}
    </div>
  );
}
export default function Body() {
  const [maximized, maximize] = useState(!!markedView?.expanded && params.get("live") !== "1");
  const [showHome, setShowHome] = useState(() => !params.size || params.get("live") === "1");
  const layout = useStageLayout(showHome && !maximized);
  const phoneReading = useSyncExternalStore(observeReadingSize, () => matchMedia(narrowReading).matches);
  const [windows, showWindows] = useState(!markedView?.noWindows);
  const foodRide = useState<PortionStage>();
  const atrialWallView = useState(markedView?.zone === "ra-wall");
  const [config, set] = useState({ ...start, trial: initialTrial, recipe: recipeFor(start.id, params) }),
    [source, load] = useState<Series>(),
    [event, setEvent] = useState(() => ({
      index: emptyingIndex(params),
      mode: outletMode(params.get("void")),
    })),
    [error, fail] = useState(false);
  const { index: emptyAt, mode: emptyMode } = event;
  const empty = (index: number, mode: OutletMode = "open") => setEvent({ index, mode });
  const calculated = useMemo(
    () => source && emptyBladder(source, emptyAt, emptyMode),
    [source, emptyAt, emptyMode],
  );
  const [i, move] = useState(start.index),
    [focus, select] = useState<Region | null>(initialFocus),
    [metric, pick] = useState<Metric | null>(() =>
      requestedSamples && comparable(config) && launchMetric === "glucose"
        ? "glucose"
        : (siteTrace(
            studyFor(
              initialFocus,
              params.get("view") ?? "",
              start.id,
              recipeFor(start.id, params) === "mixed",
            ),
          ) ?? launchMetric),
    );
  const [replays] = useState(() => {
    const cache = new Map<
      StudyKind | "bile-path" | "insulin-inflow" | "portal-insulin" | "mucus-release",
      SceneClock
    >();
    const sectionTime = params.get("veinPhase");
    if (
      !initialFocus &&
      initialSignal !== undefined &&
      params.get("signalWall") === portalVeinId &&
      sectionTime &&
      /^\d{1,7}$/.test(sectionTime) &&
      +sectionTime <= 1e6
    )
      clockFor(cache, studyFor("vessels", portalSection, "meal"), false)?.seek(+sectionTime / 1e6);
    if (markedView?.moment !== undefined) {
      const scene = studyFor(
        initialFocus,
        params.get("view") ?? "",
        start.id,
        recipeFor(start.id, params) === "mixed",
      );
      clockFor(cache, scene, false)?.seek(markedView.moment);
      const skin = upstreamSweat(scene);
      if (skin.coil && markedView.coilAt !== undefined)
        clockFor(cache, studyFor("skin", skin.coil, start.id), false)?.seek(markedView.coilAt);
      if (skin.duct && markedView.sweatDuctAt !== undefined)
        clockFor(cache, studyFor("skin", skin.duct, start.id), false)?.seek(markedView.sweatDuctAt);
      const via = upstreamUrine(scene);
      if (via.ureter && markedView.ureterAt !== undefined)
        clockFor(cache, studyFor("kidneys", via.ureter, start.id), false)?.seek(markedView.ureterAt);
      if (via.kidney && markedView.cupsAt !== undefined)
        clockFor(cache, studyFor("kidneys", via.kidney, start.id), false)?.seek(markedView.cupsAt);
    }
    return cache;
  });
  const bookmark = useRef<(() => string) | null>(null);
  const [watch, setWatch] = useState(
    start.id === "run"
      ? params.get("watch") === "oxygen"
      : start.id === "meal"
        ? params.get("watch") === "insulin"
        : (start.id === "drink" || start.id === "heat") && params.get("watch") === "adh",
  );
  const [paired, setPaired] = useState(
    params.get("pair") === "1" && start.id === "meal" && params.get("watch") === "insulin",
  );
  const [compareTransfer, pairTransfer] = useState(params.get("pair") === "oxygen");
  const [transferClock] = useState(() =>
    muscleClock(params.get("pair") === "oxygen" ? markedView?.fibreAt : undefined),
  );
  const [wholeMetric, saveMetric] = useState<Metric | null>(launchMetric);
  const [receivingCell, reportCrossing] = useState<number | null>(null);
  const [airRide, reportAirRide] = useState<AirRide>("ready");
  const [atCup, reportCup] = useState(markedView?.zone === "renal-cup");
  const [nutrientRide, reportRide] = useState<RideState>("closed");
  const [heldBlood, holdBlood] = useState(
    initialFocus && params.get("scope") === "body" ? markedView?.bloodAt : undefined,
  );
  const [pairLens, setPairLens] = useState(() =>
    !paired
      ? ""
      : launchMetric === "release" && params.get("site") === "extra"
        ? "extra"
        : launchMetric === "mealMuscle" && params.get("site") === "granule"
          ? "granule"
          : launchMetric === "action"
            ? (sampleAtSite(params.get("site") ?? "")?.id ?? "")
            : "",
  );
  const [matching, selectPair] = useState(() =>
    paired || (watch && start.id === "meal" && launchMetric === "action") ? (params.get("match") ?? "") : "",
  );
  // Only a timeline pause can retain a chosen destination. Every other
  // stop (scrub, new experiment, entering a replay) drops it as usual.
  const [playback, run] = useState<
    boolean | { view: string; to: number; ms: number; wave?: boolean } | { until: number; paused: boolean }
  >(false);
  const replayTo = typeof playback === "object" && "until" in playback ? playback : undefined;
  const play = replayTo ? !replayTo.paused : !!playback,
    breakup = typeof playback === "object" && "view" in playback ? playback : undefined;
  const [bodyMoving, animate] = useState(
    !markedView?.frozen &&
      initialSignal === undefined &&
      resumeBeat === undefined &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  function toggleMotion() {
    if (breakup?.wave !== undefined) {
      run({ ...breakup, wave: !breakup.wave });
    } else {
      if (breakup) run(false);
      animate(!moving);
    }
  }
  const [view, study] = useState(
    initialFocus && initialStage !== 5
      ? (params.get("view") ??
          (params.get("scope") === "body" && isLayer(initialFocus)
            ? ""
            : initialFocus === "vessels"
              ? "activity"
              : isLayer(initialFocus)
                ? "inside"
                : ""))
      : "",
  );
  // Release the wave on the final sample itself. Waiting until the
  // playback effect runs can advance one extra animation frame.
  const moving =
    breakup && i < breakup.to && breakup.view === view ? (breakup.wave ?? bodyMoving) : bodyMoving;
  const [stage, setStage] = useState(initialStage);
  const [pathTag, setPathTag] = useState<string | null>(() => params.get("path"));
  const markedPath = stage < 0 ? readPath(config.id, config.recipe === "mixed", pathTag) : undefined;
  const [experiment, restart] = useState(0);
  const [part, setPart] = useState<Detail | null>(null);
  const [branches, onBranches] = useState<CircuitAtlas>();
  const [pull, setPull] = useState({ muscle: view, site: markedView?.pull ?? "" });
  const pullSite = pull.muscle === view ? pull.site : "";
  useEffect(() => {
    if (
      pull.site &&
      (focus !== "muscle" || (!pullSite && !/^(elbow|knee|joint|tap|spinal|sarcomere)~/.test(view)))
    )
      setPull({ muscle: "", site: "" });
  }, [focus, pull.site, pullSite, view]);
  const [preview, previewAt] = useState(initialStage < 0 && !!initialFocus && params.get("scope") === "body");
  const [pin, pinSection] = useState(() => params.get("sampleAt") ?? "");
  // First bite/sip already records both its replay and the parent
  // surface. Restore the same way back after following a shared link.
  const fromIntake =
    initialFocus === "stomach" &&
    (start.id === "meal" || start.id === "drink") &&
    params.get("scope") !== "body" &&
    params.get("arrival") === "1" &&
    (/^swallow~surface!esophagus!body(?:~|$)/.test(view) || overFillingPool(view, true));
  // A replay launched from the balance strip starts with no organ selected.
  // Preserve that return point through the outlet and deeper views.
  const wallParent =
    focus !== "heart" || preview
      ? ""
      : view.startsWith("vessel-wall~")
        ? unpackStudy(view).parent
        : view.startsWith("hemoglobin~")
          ? (discReturn(unpackStudy(view).parent)?.source ?? "")
          : "";
  const fromBranch = !!heartWallId(wallParent);
  const [entered, rememberEntry] = useState<Region | "body" | null>(
    fromBranch
      ? "heart"
      : fromIntake
        ? "stomach"
        : initialFocus && !preview && initialStage < 0 && params.get("live") === "1"
          ? params.get("back") === initialFocus
            ? initialFocus
            : params.get("back") === "body"
              ? "body"
              : params.get("back") === "stomach" && initialFocus === "gut" && view.startsWith("bend~cutaway")
                ? "stomach"
                : null
          : null,
  );
  const localBrowser = useRef<BrowseHere>(null);
  const enterInside = useRef<InsideView>(null);
  const position = onPath(markedPath, focus, view, watch);
  const guidedBlood =
    position?.path.label === "Oxygen" &&
    !position.detour &&
    focus === "vessels" &&
    view.startsWith("oxygen-loop~") &&
    !!circuitSource(view);
  // Only refresh the guide when the replay reaches another organ.
  const bloodLocation = useSyncExternalStore(
    (listen) => (guidedBlood ? replays.get("oxygen-loop")?.watch(listen) : undefined) ?? (() => {}),
    () => (guidedBlood ? circuitAt(replays.get("oxygen-loop")?.current ?? 0).id : undefined),
  );
  const bloodStop = position?.path.stops[position.index].key === "delivery";
  const guidedPassage =
    !!position && !position.detour && ["Carbs", "Protein", "Water"].includes(position.path.label);
  const lastStop = useRef(new Map<string, { region: Region; view: string }>());
  // A guide can switch on a whole-body comparison as it travels.
  // Return to the visitor's original overview, at the current body time.
  const homeGuide = useRef<{ path: string; watch: boolean; trace: Metric | null; windows: boolean } | null>(
    null,
  );
  const currentTag = position ? pathAt(position) : null;
  useEffect(() => {
    if (!currentTag) {
      lastStop.current.clear();
      homeGuide.current = null;
    } else if (!position?.detour && focus && (!preview || view.split("~")[0] === "absorption-route")) {
      lastStop.current.set(currentTag, { region: focus, view });
      if (pathTag !== currentTag) setPathTag(currentTag);
    }
  }, [currentTag, position?.detour, view, focus, preview, pathTag]);
  // One temporary example, local to this tab. Capture the active controls
  // and inspection before switching. Angles and cuts remain in BodyView.
  const [original, saveOriginal] = useState<{
    config: typeof config;
    source: Series;
    i: number;
    emptyAt: number;
    emptyMode: OutletMode;
    fromHome: boolean;
    watch: boolean;
    metric: Metric | null;
    wholeMetric: Metric | null;
    focus: Region;
    preview: boolean;
    entered: Region | "body" | null;
    view: string;
  }>();
  const enteredPatch = useRef(fromBranch ? wallParent : fromIntake ? "surface~esophagus" : "");
  const fromSupply = useRef("");
  useEffect(() => {
    if (focus !== "brain") fromSupply.current = "";
  }, [focus, experiment]);
  const [lastCrossing, rememberCrossing] = useState<{
    view: string;
    entered: typeof entered;
    patch: string;
    wholeMetric: Metric | null;
  }>();
  function locate(r: Region, partId?: string) {
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
    if (watch) setWatch(false);
    inspect(r, true);
    if (partId) study(partId);
    // Looking up a landmark is a detour. Keep the return stop available.
    if (currentTag) setPathTag(currentTag);
  }
  function inspect(r: Region, locating = false) {
    // Pointing at an organ pauses the local replay. Remember its sample
    // across neighbouring selections without advancing the meal clock.
    const stop = enterInside.current?.pauseRoute();
    if (!preview || stop !== undefined) holdBlood(stop);
    pinSection("");
    // Keep the guided sample when inspecting one of the map readings
    // in place, even when the visitor selects a second organ.
    const mapTag = bloodStop && (stop ?? heldBlood) !== undefined ? currentTag : null;
    if (preview && focus === r && !locating) {
      choose(null);
      setPathTag(mapTag);
      return;
    }
    setPathTag(mapTag);
    expand(false);
    setStage(-1);
    select(r);
    pick(wholeMetric);
    study(locating && entered === r ? enteredPatch.current : "");
    previewAt(true);
    rememberEntry(null);
  }
  function inspectRoute(site?: Territory) {
    const next = site === territory ? undefined : site;
    if (transfer && !site && !territory) {
      choose(null);
      return;
    }
    if (!transfer) {
      inspect("vessels", true);
      if (position?.path.stops.some((s) => s.key === "drainage")) setPathTag(pathAt(position));
    }
    study(branchView(next));
    const crossingMetric = mealRoute(id === "drink" ? "Water" : nutrient).trace;
    if (position?.path.stops.some((stop) => stop.key === "drainage")) saveMetric(crossingMetric);
    pick(crossingMetric);
  }
  // The local villus route and the whole-body circulation use different
  // quantities. Keep this meal and minute while switching to its tracer.
  function followBlood() {
    const cargo = depth?.kind === "sinusoids" ? depth.portalCargo : undefined;
    const part = cargo === "amino" ? "Protein" : cargo === "glucose" ? "Carbs" : nutrient;
    if (id !== "meal" || part === "Fat") return;
    const metric = part === "Protein" ? "proteinCirculating" : "mealCirculating";
    choose(null);
    if (cargo) {
      setWatch(false);
      setPaired(false);
    }
    if (position?.path.label === part) setPathTag(pathAt(position));
    saveMetric(metric);
    pick(metric);
    enterInside.current?.prepare("meal-route");
  }
  function openDelivery() {
    run(false);
    animate(false);
    choose("muscle");
    const part = tissueMatch?.kind === "uptake" ? tissueMatch.id : ringHere ? muscleRing!.id : pairSite;
    const next = address("uptake", "reserve~inside", part);
    study(next);
    if (pairSite && sampleAtSite(part)) enterInside.current?.prepare(next, false, "glucose-crossing");
    else if (ringHere) enterInside.current?.prepare(next, false, "at-glucose");
    else if (
      tissueMatch?.kind === "uptake" &&
      sampleAtSite(part) &&
      pairedRing(normal, reduced, tissueMatch)?.id === part
    )
      // A tap held the matching site in place. Enter at that part of the
      // membrane. Keep the camera fixed when switching between responses.
      enterInside.current?.prepare(next, false, "glucose-site");
    pick("action");
  }
  function enter() {
    if (focus) {
      if (selectedMuscle) {
        if (showingEffect) return openDelivery();
        run(false);
        animate(false);
        choose("muscle");
        study("reserve~inside");
        pick("mealMuscle");
        return;
      }
      previewAt(false);
      rememberEntry(focus);
      if (transfer) {
        enteredPatch.current = view;
        if (id === "drink") {
          select("gut");
          study(address("villus", view));
          pick("waterUptake");
          return;
        }
        if (territory && !onward) {
          select("gut");
          study(address("villus", view, transfer.fat ? "lymph" : "blood"));
          pick(transfer.fat ? "lymphFat" : transfer.protein ? "proteinUptake" : "absorption");
          return;
        }
        if (position && !position.detour && position.path.stops[position.index].key === "drainage") {
          takeStop({ path: position.path, index: position.index + 1 }, false, true);
          return;
        }
        select(transfer.fat ? "vessels" : "liver");
        study(transfer.view);
        pick(transfer.trace);
        return;
      }
      if (focus === "lungs" && ribTarget(view) !== undefined) {
        enteredPatch.current = view;
        study("activity~diaphragm");
        return;
      }
      enteredPatch.current = bodySelection;
      if (inPlace) enterInside.current?.fromPreview();
      if (enteredPatch.current) return;
      const fromPreview = enterInside.current?.fromPreview();
      if (fromPreview) {
        study(fromPreview);
        return;
      }
      study(
        focus === "vessels" || (focus === "gut" && (id === "drink" || id === "meal"))
          ? "activity"
          : isLayer(focus)
            ? "inside"
            : "",
      );
    }
  }
  const step = journey[stage];
  const [expanded, expand] = useState(false);
  const [origin, remember] = useState(start.index);
  const compareInsulin =
    watch && config.id === "meal" && (config.trial === "sensitivity" || config.trial === null);
  const pairMode = paired && compareInsulin;
  const sameTransfer =
    compareTransfer &&
    config.id === "run" &&
    config.trial === "hemoglobin" &&
    watch &&
    !focus &&
    !step &&
    !position;
  const pairSite =
    pairMode &&
    !focus &&
    (pairLens === "extra"
      ? metric === "release"
      : pairLens === "granule"
        ? metric === "mealMuscle"
        : metric === "action")
      ? pairLens
      : "";
  const tissueMatch = pairMode && !focus ? matchTissue(matching, metric === "action") : undefined;
  const insideSignalVessel =
    (focus === "vessels" &&
      (view.startsWith("iliac~" + insulinParent + "~") ||
        view === portalSection ||
        view.startsWith(portalSection + "~"))) ||
    (focus === "liver" && viaPortalVein(view)) ||
    (focus === "muscle" && fromArtery(view));
  const signalReplay = useSignalReplay(
    initialSignal,
    watch && config.id === "meal",
    !focus && !pairMode,
    moving,
    metric,
    (m) => {
      pick(m);
      saveMetric(m);
    },
    (go) => {
      run(false);
      animate(go);
    },
    pairMode,
    params,
    insideSignalVessel,
  );
  const [veinPart, chooseVeinPart] = useState(() =>
    params.get("signalWall") === portalVeinId ? (params.get("veinPart") ?? "") : "",
  );
  const onVein =
    signalReplay.active &&
    signalReplay.wall?.id === portalVeinId &&
    signalReplay.stage.metric === "portalInsulin";
  const veinView = veinPart ? address("vessel-wall", portalParent, veinPart) : portalSection;
  const veinStudy = onVein && !focus && !preview && branches ? wallStudy(portalParent, veinPart) : null;
  const vein =
    veinStudy && branches && showWall(veinStudy, branches)
      ? {
          study: veinStudy,
          clock: clockFor(replays, veinStudy, false)!,
          select: chooseVeinPart,
          enter: () => navigateStudy(portalSection),
        }
      : undefined;
  const veinClock = vein?.clock;
  useEffect(() => () => veinClock?.pause(), [veinClock]);
  useEffect(() => {
    if (
      focus === "vessels" &&
      insideSignalVessel &&
      view.startsWith(portalSection) &&
      !unpackStudy(view).sample
    )
      chooseVeinPart(unpackStudy(view).target);
    else if (!onVein && !insideSignalVessel && !signalReplay.restore.current) chooseVeinPart("");
  }, [onVein, insideSignalVessel, view, focus]);
  const showingEffect = watch && config.id === "meal" && !signalReplay.active && wholeMetric === "action";
  // A glucose picked on the body and its match in the paired
  // membranes are the same site. Keep it when switching runs.
  const onMuscle = showingEffect && compareInsulin;
  const heldGlucose =
    onMuscle && matching.startsWith("uptake.ring-") ? matchTissue(matching, true) : undefined;
  useEffect(() => {
    if (!pairMode) {
      if (!onMuscle || !matching.startsWith("uptake.ring-")) selectPair("");
      setPairLens("");
    }
  }, [pairMode, onMuscle, matching]);
  const showingStores = watch && config.id === "meal" && !signalReplay.active && wholeMetric === "mealMuscle";
  const selectedMuscle = preview && focus === "muscle" && (showingEffect || showingStores);
  const shown = pairMode && !focus ? { ...config, trial: "sensitivity" as const } : config;
  const usual = compareInsulin && shown.trial === null;
  // Keep one complete experiment on screen until its replacement arrives.
  // Otherwise the old body and volumes appear under the new chart labels.
  const [switchTo, requestSwitch] = useState<typeof config.id>();
  // Finishing the worker request can precede the first body frame.
  // Keep the previous experiment usable up to that data change.
  const [presented, notePresented] = useState<typeof config.id>();
  const requested = switchTo
    ? firstView(switchTo)
    : shown.trial === "free-emptying"
      ? { ...shown, trial: "retention" as const }
      : usual
        ? { ...shown, trial: "sensitivity" as const }
        : shown;
  const { id: nextId, dose: nextDose, trial: workerTrial, recipe: nextRecipe } = requested;
  const data = useMemo(
    () =>
      !calculated
        ? undefined
        : usual
          ? usualSensitivity(calculated)
          : shown.trial === "free-emptying"
            ? usualEmptying(calculated)
            : calculated,
    [usual, shown.trial, calculated],
  );
  // Only the explicit added-insulin comparison asks for a second signal.
  // A standard meal can share a worker result with the sensitivity
  // trial. Use the actual visible conditions for the comparison.
  const peripheral =
    !switchTo && config.id === "meal" && focus && comparisonOrgan(view.split("~")[0]) === focus
      ? config.trial
      : undefined;
  const matches = (s: Series | undefined) =>
    !!s &&
    s.id === nextId &&
    s.dose === nextDose &&
    s.trial === workerTrial &&
    s.recipe === nextRecipe &&
    (peripheral === undefined || s.peripheral?.trial === peripheral);
  const receive = useEffectEvent((result: Series) => {
    if (!matches(result)) return;
    if (switchTo) {
      requestSwitch(undefined);
      enterExperiment(switchTo);
    }
    load(result);
  });
  const worker = useRef<Worker | null>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const { id, dose, trial, recipe } = shown,
    p = experiments[id];
  const [withSamples, overlaySamples] = useState(requestedSamples && comparable(config));
  const recordShown = withSamples && comparable(shown);
  useEffect(() => {
    if (!comparable(shown)) overlaySamples(false);
  }, [id, dose, recipe]);
  useEffect(() => {
    const w = new Worker(new URL("./series.worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    w.onmessage = (e: MessageEvent<Series>) => receive(e.data);
    w.onerror = () => fail(true);
    return () => w.terminate();
  }, []);
  const pending = !!switchTo || !matches(calculated);
  const drawing = presented !== undefined && presented !== id;
  const preparing = switchTo ?? (drawing ? id : undefined);
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(
      () =>
        worker.current?.postMessage({
          id: nextId,
          dose: nextDose,
          trial: workerTrial,
          recipe: nextRecipe,
          peripheral,
        }),
      source && !switchTo ? 90 : 0,
    );
    return () => clearTimeout(timer);
  }, [nextId, nextDose, workerTrial, nextRecipe, pending, switchTo, peripheral]);
  // Keep the experiment switcher across selections and responses.
  // Entering tissue gives that space to the scene, with a way back.
  const liveStage = showHome && layout !== "small" && !maximized && !step && !position;
  const watchHome = liveStage && (!focus || preview);
  const replayHome = watchHome && !focus && !watch && !pending;
  useEffect(() => {
    if (replayTo && (!replayHome || i >= replayTo.until)) {
      run(false);
      return;
    }
    if (
      breakup &&
      (breakup.view !== view || pending || focus !== "stomach" || id !== "meal" || i >= breakup.to)
    ) {
      run(false);
      return;
    }
    if (!play || pending) return;
    if (i === steps || studyFor(focus, view, id)?.replay) {
      run(false);
      return;
    }
    // A short trip still needs a few seconds for the change to read.
    const ms = replayTo ? Math.max(100, Math.min(550, 6000 / replayTo.until)) : (breakup?.ms ?? 100);
    const t = setTimeout(() => move(i + 1), ms);
    return () => clearTimeout(t);
  }, [play, pending, i, focus, view, id, breakup, replayHome, replayTo]);
  function choose(r: Region | null) {
    holdBlood(undefined);
    pinSection("");
    setPathTag(null);
    previewAt(false);
    rememberEntry(null);
    expand(false);
    setStage(-1);
    study(r === "vessels" ? "activity" : isLayer(r) ? "inside" : "");
    select(r);
    pick(r ? (wholeMetric && links[wholeMetric]?.[0] === r ? wholeMetric : null) : wholeMetric);
  }
  function trace(m: Metric) {
    if (depth?.kind === "body-water" && (m === "gfr" || m === "absorbed" || m === "adh")) {
      if (id === "heat" && position?.path.label === "Cooling" && !position.detour && m !== "absorbed")
        return takeStop(
          readPath("heat", false, m === "adh" ? "Cooling.response" : "Cooling.6")!,
          false,
          true,
        );
      if (position?.path.label === "Water" && !position.detour && m !== "adh") {
        return takeStop({ path: position.path, index: position.index + (m === "gfr" ? 1 : -1) }, false, true);
      }
      choose(null);
      setShowHome(true);
      maximize(false);
      setWatch(m === "adh");
      showWindows(true);
      saveMetric(m);
      pick(m);
      return;
    }
    if (renalWindow && (waterRate(m) || m === "bladder")) {
      // Selecting a rate beside the bladder returns to the nephron.
      // A chart change keeps both organs at their current body positions.
      const next = m === "bladder" ? "filling" : "filter";
      if (next !== selectedSection?.key) {
        inspect(next === "filter" ? "kidneys" : "bladder", true);
        pinSection(next);
      }
      pick(m);
      saveMetric(m);
      return;
    }
    if (pairMode && !focus) {
      selectPair("");
      setPairLens("");
    }
    if (!focus && signalReplay.active && signalReplay.jump(m)) return;
    pick(m);
    if (
      !focus ||
      transfer ||
      bowel ||
      (watch && preview && id === "meal") ||
      (depth?.mealSample &&
        !depth.transfer &&
        !depth.tipFlow &&
        ["proteinUptake", "fatUptake", "absorption"].includes(m))
    )
      saveMetric(m);
    if (
      id === "meal" &&
      data &&
      transfer &&
      position &&
      !position.detour &&
      position.path.stops[position.index].key === "drainage"
    ) {
      const choice = tracing(data.frames[i], m);
      if (choice !== position.path.label) {
        const route = pathSelection("meal", mixed, "vessels", "absorption-route", choice, false);
        const next = mealRoute(choice).trace;
        saveMetric(next);
        pick(next);
        setPathTag(pathAt(route));
      }
    }
  }
  function firstView(id: typeof config.id) {
    return { id, dose: experiments[id].start, index: 48, trial: null, recipe: "carbs" as const };
  }
  function startCase(id: typeof config.id) {
    if (id !== config.id) requestSwitch(id);
    else {
      requestSwitch(undefined);
      enterExperiment(id);
    }
  }
  function enterExperiment(id: typeof config.id) {
    if (watchHome) showWindows(true);
    setPaired(false);
    saveOriginal(undefined);
    if (matchMedia("(max-width:710px)").matches) window.scrollTo(0, 0);
    empty(0);
    setWatch(false);
    replays.clear();
    rememberCrossing(undefined);
    restart((n) => n + 1);
    set(firstView(id));
    seek(48);
    choose(null);
    saveMetric(null);
    pick(null);
  }
  function compare(next: Trial) {
    // Hold the sample as well as the meal when comparing the same crossing.
    if ((next === null || next === "sensitivity") && showingEffect && !pairMode && (!focus || preview))
      animate(false);
    if (!focus && (next === null || next === "sensitivity")) {
      if (signalReplay.active) signalReplay.seek(signalReplay.clock.current);
      if (signalReplay.suspended) {
        pick(signalReplay.stage.metric);
        saveMetric(signalReplay.stage.metric);
      }
    }
    if (!focus || (next !== null && next !== "sensitivity")) setPaired(false);
    if (next !== "hemoglobin") pairTransfer(false);
    // The comparison changes one condition at this instant. The timeline
    // offers separate jumps for recovery, walking and each reading's peak.
    const previous = typeof trial === "number" && next === null ? trial : dose;
    const changed = alternateDose(id, dose);
    set({ ...config, trial: next, dose: typeof next === "number" ? changed : previous });
    run(false);
    expand(false);
  }
  function seek(n: number) {
    move(n);
    run(false);
  }
  function visit(n: number) {
    setPathTag(null);
    previewAt(false);
    rememberEntry(null);
    run(false);
    expand(false);
    if (n < 0 || n >= journey.length) {
      choose(null);
      return;
    }
    if (stage < 0) remember(i);
    if (n === 5 && stage !== 5) {
      remember(i);
      seek(123);
    }
    if (stage === 5 && n !== 5) seek(origin);
    select(journey[n].region);
    pick(null);
    setStage(n);
    study("");
  }
  const swallowing =
    focus === "stomach" &&
    (id === "meal" || id === "drink") &&
    view.split("~")[0] === "swallow" &&
    !preview &&
    !step;
  const leg =
    (focus === "muscle" || focus === "bones") &&
    (["knee", "joint", "menisci", "tap", "spinal"].includes(view.split("~")[0]) ||
      /^sarcomere~(knee|joint)(!|~|$)/.test(view)) &&
    !preview &&
    !step;
  const sight =
    focus === "brain" &&
    ["eyes", "optic", "focus", "fundus", "cones", "cone-signal"].includes(view.split("~")[0]) &&
    !preview &&
    !step;
  const hearing =
    focus === "brain" &&
    ["ear", "cochlea", "hair", "cochlear-duct"].includes(view.split("~")[0]) &&
    !preview &&
    !step;
  const sound = useEar(
    hearing,
    params,
    moving,
    hearing && view.split("~")[0] === "hair",
    hearing && view.split("~")[0] === "cochlea",
    hearing && view.split("~")[0] === "cochlear-duct",
  );
  const light = usePupils(sight, params, moving);
  const focusing = sight && ["focus", "fundus", "cones", "cone-signal"].includes(view.split("~")[0]);
  const lens = useLens(light.f.right.diameter, params);
  const involuntary = leg && ["tap", "spinal"].includes(view.split("~")[0]);
  const tap = useReflex(involuntary, params, moving);
  const bending =
    (focus === "muscle" || focus === "bones") && view.split("~")[0] === "elbow" && !preview && !step;
  const armCurl = useElbow(bending, params, view.split("~")[3] === "turn");
  const walkingJoint =
    leg &&
    focus === "muscle" &&
    id === "run" &&
    view.startsWith("joint~") &&
    view.endsWith("~stride") &&
    !!bodyMuscle(unpackStudy(view).parent) &&
    (data?.frames[i]?.exercise ?? 0) > 0;
  const knee = useKnee(leg && !involuntary, params, walkingJoint);
  const later =
    focus === "gut" &&
    id === "meal" &&
    ["colon", "colon-path", "flora", "colon-wall", "crista", "synthase"].includes(view.split("~")[0]) &&
    !onVillusClock(view) &&
    !preview &&
    !step;
  const passage = useColon(
    later,
    params,
    data?.frames,
    view.startsWith("colon-path~") && view.endsWith("~inside"),
  );
  const inTube =
    focus === "lungs" && !step && !preview && ["bronchiole", "alveoli"].includes(view.split("~")[0]);
  const fromTube = focus === "lungs" && !step && !preview && regionalSac(view);
  const breathDot = useRef<SVGCircleElement>(null);
  const branch = useSmallAirway(
    inTube || fromTube,
    params,
    data?.frames[i]?.breaths ?? 12,
    focus === "lungs" && !step ? view : (circuitSource(view)?.view ?? ""),
  );
  const swallowSample =
    preview &&
    focus === "stomach" &&
    view === "surface~esophagus" &&
    !watch &&
    !step &&
    (id === "meal" || id === "drink");
  const poolSample = focus === "stomach" && (id === "meal" || id === "drink") && overFillingPool(view);
  const replay = useSwallow(
    swallowing || swallowSample || poolSample,
    params,
    moving,
    id === "drink",
    swallowSample,
    poolSample,
  );
  const holdingPool = poolSample && replay.filling;
  const onOverview =
    (maximized || watchHome) && windows && layout !== "small" && !step && !view && preview && focus && !watch;
  // Both magnified ends belong to the active branch. Inspecting a
  // tissue window should not clear that selection or move the camera.
  const fatWindows =
    watchHome &&
    windows &&
    preview &&
    focus === "vessels" &&
    !watch &&
    isDrainage(view) &&
    id === "meal" &&
    data &&
    tracing(data.frames[i], wholeMetric) === "Fat";
  const selectedSection =
    (onOverview || fatWindows) && pin && data
      ? liveSections(
          id,
          tracing(data.frames[i], wholeMetric),
          false,
          !!fatWindows || ["portal", "lymph"].includes(mealLocation(wholeMetric ?? undefined) ?? ""),
          id === "drink" && drinkIntake(wholeMetric),
          undefined,
          data.trial === "walk" && pin === "use",
        ).find((s) => (fatWindows || s.region === focus) && s.key === pin)
      : undefined;
  const foodAt = id === "meal" ? mealLocation(wholeMetric ?? undefined) : undefined;
  const sample =
    onOverview && !position && focus && data && !selectedSection && (!foodAt || foodAt === "digesting")
      ? activitySample(focus, id, tracing(data.frames[i], wholeMetric) === "Carbs", pin)
      : undefined;
  // A visitor may change the close-up selection while keeping an earlier
  // sample pinned on the body. Save that sample separately from the view.
  const returnSample =
    liveStage && !watch && !preview && focus && entered === focus && !enteredPatch.current && data
      ? activitySample(focus, id, tracing(data.frames[i], wholeMetric) === "Carbs", pin)
      : undefined;
  const query =
    "case=" +
    id +
    "&dose=" +
    dose +
    (recipe === "mixed" ? "&food=mixed" : "") +
    (recordShown ? "&samples=meal" : "") +
    "&t=" +
    i +
    (watch ? (id === "run" ? "&watch=oxygen" : id === "meal" ? "&watch=insulin" : "&watch=adh") : "") +
    (signalReplay.active
      ? (focus ? "&signalFrom=" : "&signalAt=") +
        Math.floor(signalReplay.clock.current) +
        pathsQuery(signalReplay.paths) +
        (signalReplay.source ? "&islet=" + signalReplay.source.number : "") +
        (signalReplay.release
          ? "&releaseView=" +
            encodeURIComponent(signalReplay.release.view) +
            "&releasePhase=" +
            signalReplay.release.phase
          : "") +
        (signalReplay.site ? "&signalSite=" + signalReplay.site : "") +
        (signalReplay.wallId && !preview && (!focus || insideSignalVessel)
          ? "&signalWall=" + encodeURIComponent(signalReplay.wallId)
          : "")
      : signalReplay.wall?.station !== undefined && !focus && !pairMode && watch && id === "meal"
        ? "&signalWall=" +
          encodeURIComponent(signalReplay.wall.id) +
          "&signalPickAt=" +
          signalReplay.wall.station
        : "") +
    (pairMode ? "&pair=1" : sameTransfer ? "&pair=oxygen" : "") +
    (pairSite ? "&site=" + pairSite : "") +
    (tissueMatch
      ? "&match=" + encodeURIComponent(tissueMatch.key)
      : heldGlucose && !pairMode && (!focus || preview)
        ? "&match=" + encodeURIComponent(heldGlucose.key)
        : "") +
    (position ? "&path=" + encodeURIComponent(pathAt(position)) : "") +
    (emptyAt ? "&empty=" + emptyAt + (emptyMode === "open" ? "" : "&void=" + emptyMode) : "") +
    (trial !== null ? "&compare=" + trial : "") +
    (wholeMetric && Object.hasOwn(readings, wholeMetric) ? "&trace=" + wholeMetric : "") +
    (focus ? "&organ=" + focus : "") +
    (preview ? "&scope=body" : "") +
    (watchHome || (liveStage && watch)
      ? "&live=1"
      : liveStage && entered === "stomach" && focus === "gut" && view.startsWith("bend~cutaway")
        ? "&live=1&back=stomach" + (pin === "mix" ? "&sampleAt=mix" : "")
        : liveStage && fromBranch
          ? "&live=1&back=heart"
          : returnSample
            ? "&live=1&back=" +
              focus +
              (returnSample.pin ? "&sampleAt=" + encodeURIComponent(returnSample.pin) : "")
            : liveStage && entered === "body"
              ? "&live=1&back=body"
              : "") +
    (selectedSection
      ? "&sampleAt=" + selectedSection.key
      : sample?.pin
        ? "&sampleAt=" + encodeURIComponent(sample.pin)
        : "") +
    branch.query +
    replay.query +
    passage.query +
    armCurl.query +
    knee.query +
    sound.query +
    light.query +
    (focusing ? lens.query : "") +
    tap.query +
    (involuntary || view.startsWith("remodel~joint!")
      ? "&bend=" + knee.f.flexion + (knee.f.cuff ? "&cuff=2" : "")
      : "") +
    (step ? "&oxygen=" + step.name.toLowerCase() : "");
  const launched = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (
      !play &&
      !(swallowing && replay.playing) &&
      !(later && passage.playing) &&
      !armCurl.playing &&
      !knee.playing &&
      !light.playing &&
      !tap.playing
    ) {
      const path = "?" + query + (view ? "&view=" + encodeURIComponent(view) : "");
      // A reload on a shared scene should keep its framing. A new destination
      // must never inherit the previous view's camera or replay phase.
      if (launched.current === undefined) launched.current = path;
      if (path !== launched.current) launched.current = "";
      const saved = markedView && launched.current === path;
      const addr = saved ? new URL(path, location.href) : undefined;
      if (addr && resumeBeat !== undefined) addr.searchParams.set("beat", String(resumeBeat));
      history.replaceState(null, "", addr && markedView ? viewLink(addr.href, markedView) : path);
    }
  }, [
    query,
    play,
    view,
    replay.playing,
    passage.playing,
    armCurl.playing,
    knee.playing,
    tap.playing,
    light.playing,
  ]);
  const reset = () => startCase("run");
  if (error || !data)
    return (
      <div role="status" className="startBody">
        <b>
          <img
            alt=""
            height="36"
            width="36"
            src={new URL("../../web/pulse/mark.svg", import.meta.url).href}
          />
          BioSim
        </b>
        <small>
          {error
            ? "Simulation unavailable. Reload to try again."
            : "Preparing " + p.name.toLowerCase() + " and comparison…"}
        </small>
        {error && <button onClick={() => location.reload()}>Reload</button>}
      </div>
    );
  const mixed = id === "meal" && data.recipe === "mixed";
  const nutrient = tracing(data.frames[i], wholeMetric);
  function toggleComposition() {
    const adding = recipe !== "mixed";
    if (!adding && position && !readPath("meal", false, pathTag)) setPathTag(null);
    set({ ...config, recipe: adding ? "mixed" : "carbs" });
    run(false);
    if (!adding && nutrient !== "Carbs") {
      pick(null);
      saveMetric(null);
    }
    expand(false);
  }
  const territory = preview ? territoryIn(view) : undefined;
  const transfer =
    preview &&
    focus === "vessels" &&
    !watch &&
    (view === "absorption-route" || territory) &&
    (id === "meal" || id === "drink")
      ? mealRoute(id === "drink" ? "Water" : nutrient, territory)
      : undefined;
  const sourceStretch = transfer && lastCrossing ? uptakeSource(lastCrossing.view) : undefined;
  const heldSite = territory && sourceStretch !== territory ? undefined : lastCrossing;
  const fromCrossing = transfer && heldSite ? studyFor("gut", heldSite.view, id, mixed) : undefined;
  const material = id === "drink" ? "water" : transfer?.fat ? "fat" : transfer?.protein ? "amino" : "glucose";
  // From a named crossing the primary action should lead downstream.
  // The highlighted branch still explains which stretch supplied it.
  const onward =
    territory &&
    !position &&
    id === "meal" &&
    fromCrossing?.transfer === material &&
    inTransit(data.frames[i], material)
      ? mealRoute(nutrient)
      : undefined;
  const pickup =
    transfer && inTransit(data.frames[i], material)
      ? {
          returning: fromCrossing?.transfer === material,
          onward,
          open: () => {
            run(false);
            previewAt(false);
            expand(false);
            select("gut");
            // The liver and lymph visits borrow the body entry. Restore
            // the original visit so the same camera still fits on a phone.
            rememberEntry(heldSite?.entered ?? null);
            if (heldSite) enteredPatch.current = heldSite.patch;
            // An unchanged route returns to the exact inspection. A
            // different material can share the site, but its symbol
            // and receiving vessel may have changed.
            if (heldSite && fromCrossing?.transfer === material) {
              if (heldSite.entered) saveMetric(heldSite.wholeMetric);
              study(heldSite.view);
            } else if (fromCrossing?.transfer) {
              if (fromCrossing.kind === "bend") study(bendCrossing(fromCrossing, material));
              else
                study(
                  variant(fromCrossing, material, fromCrossing.kind === "tunnel" ? fromCrossing.target : ""),
                );
            } else study(address("villus", view) + "~~" + material);
            pick(
              id === "drink"
                ? "waterUptake"
                : transfer.fat
                  ? "fatUptake"
                  : transfer.protein
                    ? "proteinUptake"
                    : "absorption",
            );
          },
        }
      : undefined;
  const guided = guidedStudy(stage, view);
  const requestedView = studyFor(
    (step && !guided) || preview ? null : focus,
    guided ?? view,
    id,
    mixed,
    data.frames[i].bladder,
  );
  const diverted =
    requestedView?.liverSugar && !canStoreLiverSugar(data.frames[i]) ? requestedView.parent : undefined;
  const requestedDepth = diverted ? studyFor("liver", diverted, id, mixed) : requestedView;
  // A link with a different minute or sensitivity can put the same
  // glucose outside. Keep it at the membrane until it actually enters.
  const depth =
    requestedDepth?.kind === "vessel-wall" && branches && !showWall(requestedDepth, branches)
      ? fromBranch || requestedDepth.portalSignal
        ? null
        : studyFor("vessels", heldCircuit(requestedDepth.parent)!.view, id)
      : requestedDepth?.cellFuel &&
          (requestedDepth.cellFuel.cell
            ? !inTransit(data.frames[i], requestedDepth.cellFuel.cell.transfer)
            : !passage.f.breakdown)
        ? studyFor("gut", requestedDepth.cellFuel.source, id, mixed)
        : requestedDepth?.kind === "amino-exchange" && !showsExchange(data.frames[i])
          ? exchangeStudy(requestedDepth.parent, requestedDepth.target, false)
          : requestedDepth?.storeRing && !reachesStorage(data.frames[i], requestedDepth.storeRing)
            ? studyFor("muscle", requestedDepth.parent, id, mixed)
            : requestedDepth?.lipaseSite && !data.frames[i].fatBlood
              ? fatStudy(
                  "adipose",
                  focus === "gut",
                  mixed,
                  requestedDepth.parent,
                  requestedDepth.target,
                  "site-" + requestedDepth.lipaseSite,
                  false,
                )
              : requestedDepth?.kind === "lymph-valve" && !data.frames[i].lymphOutflow
                ? lymphValveStudy(requestedDepth.parent, requestedDepth.target, false)
                : requestedDepth?.liverPass
                  ? crossingStudy(
                      requestedDepth.parent,
                      requestedDepth.target,
                      cargoAt(requestedDepth.liverPass.kind, data.frames[i]),
                    )
                  : (requestedDepth?.oilPair && trial !== "lipase") ||
                      (requestedDepth?.cellPair && trial !== "sensitivity")
                    ? studyFor(focus, variant(requestedDepth, "", requestedDepth.target), id, mixed)
                    : requestedDepth;
  const ride =
    depth?.kind === "bend" && followingAllowed(entryAt(data.frames[i], 0)) ? foodRide[0] : undefined;
  if (mixed && position?.path.label === "Protein" && !position.detour && depth) showMealProtein(depth);
  if (ride && depth?.target === "flake") depth.note = flakeNote(ride, mixed);
  if (depth?.effect) {
    const f = data.frames[i],
      other = secondResponse(data, f);
    if (other)
      depth.effectNote =
        depth.effect.cell === "uptake"
          ? matchingSignalNote(f, other)
          : depth.effect.cell === "islet"
            ? matchedRelease(f, other, depth)
            : "";
  }
  if (depth?.kind === "oxygen-loop") showCircuitBranch(depth, branches);
  if (depth?.kind === "bile-route") depth.bileQuiet = data.frames[i].bileRelease <= 0.005;
  if (depth?.oilPair && !depth.target && data.frames[i].gutFat <= 0.05)
    depth.note =
      "Move the meal clock to a time when fat is arriving in the intestine to see how lipase changes the drop.";
  const inPlace = preview && !watch && stage < 0 ? bodySection(focus, view, id) : undefined;
  if (depth?.submerged || (depth?.kind === "antrum" && depth.target === "flake")) {
    const a = entryAt(data.frames[i], 0);
    if (depth.target === "flake" && !followingAllowed(a)) {
      depth.title = "No food crossing";
      depth.note =
        "The pale flake appears only when food is leaving the stomach. Move the experiment clock forward from the start or back from an empty stomach.";
    } else if (!a.load.amountVisible) {
      depth.title = "No meal remaining";
      depth.note = "The modeled meal has left the stomach. Rewind to bring the pool and food pieces back.";
    } else if (
      depth.followCrust &&
      (!depth.target || depth.target === "returning") &&
      (!followingAllowed(a) || a.load.fill < 0.52)
    ) {
      depth.note =
        "Follow the crust as it turns and rolls back. Move above or below it to compare the two sides. Choose Wider view to watch the whole current.";
    } else if (!depth.followCrust && depth.target === "returning") {
      depth.note =
        "Choose Follow crust to travel with the larger piece. Watch its soft centre turn towards you as the squeeze sends it back for another pass.";
    } else if (!depth.target && !depth.followCrust && followingAllowed(a) && a.load.fill >= 0.52) {
      depth.note =
        "Choose Watch food split to slow down one squeeze. Tap the brown crust to follow it back, or the pale flake to pass through the ring.";
    }
  }
  if (
    depth?.kind === "cutaway" &&
    !depth.lumen &&
    id === "meal" &&
    depth.target === "gate" &&
    followingAllowed(entryAt(data.frames[i], 0))
  )
    depth.note =
      "The pylorus lets liquid and smaller pieces into the intestine. Tap a piece here or choose Coarse piece or Small flake in Pick a bite to see which gets through.";
  if (
    (depth?.kind === "bend" || (depth?.kind === "cutaway" && depth.targetGroup === "gate")) &&
    id === "meal" &&
    !followingAllowed(entryAt(data.frames[i], 0))
  ) {
    depth.note =
      "No food crosses the ring at this time. Move the experiment clock to a time when food leaves the stomach to see the pieces separate.";
    if (depth.target === "coarse" || depth.target === "flake" || depth.target === "sorting")
      depth.title = "No food crossing";
  }
  if (depth?.kind === "caval-mouths" && atrialWallView[0] && !depth.target) {
    depth.title = "The ridged wall";
    depth.note =
      "The curved crest separates the smooth area that receives blood from the ridged wall. Pick either structure. Compare Relaxed and Squeeze while watching flow out through the valve.";
    depth.reading = () =>
      "The blood cells are hidden to reveal the muscle. At Squeeze, the smaller ridges thicken as the chamber contracts. This illustrates the timing of the atrial muscle in one modeled beat.";
  }
  if (holdingPool && depth && !depth.byGel && depth.kind === "gastric-fluid") {
    if (!depth.target)
      depth.note =
        "Watch a microbe turn with the liquid. Open Whole sample and find the pair near the mucus. These enlarged examples do not tell us what was in the " +
        (id === "meal" ? "meal." : "drink.");
    depth.scope = "Illustration · before minute zero";
    depth.reading = () =>
      depth.target === "crumb" || depth.target === "flake"
        ? "This tear splits a wet piece. One protein cut shows a change inside the food on a much smaller scale."
        : "Filling is paused. The microbes illustrate swallowed material. They do not come from the gland or show a measured count.";
  }
  function showFilling() {
    if (depth?.kind !== "swallow") return;
    if (depth.target) study(address("swallow", depth.parent));
    replay.lookAt("filling");
  }
  if (depth?.kind === "swallow" && replay.filling) {
    receivingStudy(depth, id, mixed, replay.frame / lastSwallowFrame, view.split("~")[2] ?? "", replay.late);
    if (!depth.target && replay.follow && depth.inletReplay) {
      depth.title = id === "drink" ? "Before the drink" : "Before the meal";
      depth.note =
        "Watch the inlet open before the " +
        (id === "drink" ? "sip" : "bite") +
        " reaches it. Pause at the inlet and try a later opening. Back to inlet returns to the same moment of digestion.";
    }
    if (replay.inside) {
      depth.lumen = true;
      depth.opening = "Look around the filling stomach";
      if (depth.target === "meal")
        depth.note =
          (id === "meal"
            ? "Watch the pieces gather in the pool. "
            : "Watch each sip spread through the pool. ") +
          "Choose In liquid to follow an example of a swallowed microbe. Gastric juice shows what comes from the wall.";
      else if (depth.target === "juice" && !replay.follow)
        depth.note =
          "Tap Pit 7 to see its gland. Replay flow moves the filling slider to follow one release of clear juice. A pale tint reveals its path down the fold.";
      else if (depth.targetGroup === "juice" && !replay.follow)
        depth.note =
          "The gland empties through this pit. Replay flow to see the juice reach the pool. Face the pit to find it on the wall.";
      if (!depth.target && !(replay.follow && depth.inletReplay))
        depth.note =
          "Tilt up to the inlet or look down to the rising surface. Use the filling replay to follow each arrival before the meal clock starts.";
    }
  } else if (
    depth?.kind === "swallow" &&
    !depth.target &&
    ["route", "follow", "entrance"].includes(replay.zone)
  ) {
    depth.note = passageNote(replay.phase, id === "drink") || depth.note;
  }
  if (depth?.kind === "swallow" && replay.zone === "with-bite" && !depth.target) {
    depth.title = id === "meal" ? "Behind one bite" : "Behind one sip";
    depth.note =
      id === "drink"
        ? "Jump to Air ring. For an instant the sip lines the upper gate. The opening at its centre is swallowed air. Watch the water gather again as the wall contracts."
        : "You are travelling behind the mouthful. Turn to look back at the narrowing wall. At Entry, compare the timing of the lower gate.";
  }
  if (depth?.kind === "swallow" && replay.wall && !depth.target) {
    depth.title = "How does the wall move?";
    depth.note =
      "Keep your eye on the amber line. See the folds flatten as the passage widens, then watch the muscle narrow the space behind the " +
      (id === "meal" ? "bite." : "sip.");
  }
  if (depth?.kind === "swallow" && replay.zone === "chest" && !depth.target) {
    depth.title = "Why does breathing pause?";
    depth.note =
      "The windpipe splits toward the lungs. The food tube runs behind it to the stomach. Watch the blue-green air bands stop while the airway closes.";
  }
  if (depth?.kind === "swallow" && replay.throat && !depth.target) {
    const below = replay.zone === "under-folds";
    depth.title = below ? "Under the vocal folds" : "Two passages";
    depth.note = below
      ? "Look up from the windpipe. The pale edges meet during a swallow, then part for breathing. Try Slow replay."
      : "The windpipe is in front. Watch the voice box rise and the epiglottis bend over it while the mouthful passes behind. Try Slow replay.";
  }
  if (depth?.targetGroup === "meal") {
    describeBite(depth, data.frames[i]);
    if (depth.biteProtein) {
      const meal = data.frames[i];
      depth.title = "Meal protein · " + depth.title;
      const split = (f: typeof meal) => Math.round(100 * cutShare(f)) + "%";
      depth.note =
        meal.stomachProtein <= 0.025
          ? "Only traces of protein remain here. Rewind the meal to compare how much has been cut."
          : data.trial === "acidity"
            ? "Of the protein left in the stomach, " +
              split(data.reference[i]) +
              " is in shorter chains at pH 2 and " +
              split(meal) +
              " at pH 4. Tap a sample to see one cut."
            : split(meal) +
              " of the protein left in the stomach is in shorter chains. Try pH 4 to compare at this minute.";
    }
    if (breakup?.view === view && breakup.wave === undefined && i < breakup.to)
      depth.note =
        "Watch the small flakes come free. The meal advances to " +
        timeLabel(data.frames[breakup.to].time) +
        " while the squeeze stays still.";
  }
  if (depth && id === "meal") depth.mealSample = mealSample(depth, nutrient);
  if (depth?.kind === "brain-barrier" && !data.frames[i].brainUptake) {
    depth.sites = depth.sites.filter((s) => s.id !== "glucose");
    if (depth.target === "glucose") depth.target = "";
    if (!depth.target) {
      depth.title = "What enters the brain?";
      depth.note =
        "Watch the red cells pass. Advance the experiment clock to see glucose moving through the purple carriers.";
    }
  }
  if (
    depth?.kind === "bend" &&
    depth.atTip &&
    !depth.tipCell &&
    !depth.tipFlow &&
    !tipCrossings(data.frames[i], depth).length
  ) {
    depth.note =
      "No uptake at this time. Slide toward Surface to close the lining, or choose a later moment to watch a crossing.";
  }
  if (depth?.washAt !== undefined && !depth.transfer && !tipCrossings(data.frames[i], depth).length) {
    depth.note = "No uptake at this time. Move the clock forward to watch the pool reach the lining.";
  }
  if (depth?.kind === "villus" && depth.target === "uptake" && !depth.transfer) {
    const k = depth.mealSample ?? (id === "drink" ? "water" : "glucose");
    const onward = k === "fat" ? " into the central lymph vessel" : " into blood";
    depth.note = inTransit(data.frames[i], k)
      ? "Open the lining fully. The ring follows one example of " +
        uptakeKinds[k].name.toLowerCase() +
        onward +
        ". Select it to inspect this step. The rate covers the whole intestine."
      : "No " +
        uptakeKinds[k].name.toLowerCase() +
        " is crossing at this minute. Move the experiment clock to look for uptake.";
  }
  if (depth?.transfer && !inTransit(data.frames[i], depth.transfer)) {
    if (depth.kind === "villus") {
      // A shared view may name the nucleus of a cell that only opens
      // during uptake. Rebuild the ordinary sites until uptake resumes.
      Object.assign(depth, studyFor("gut", address("villus", depth.parent, depth.target), id, mixed));
      depth.crossingPart = undefined;
    }
    depth.transfer = undefined;
    depth.replay = undefined;
    depth.opening = "Open villus";
    depth.title = "No uptake yet";
    depth.note =
      "The selected material is not crossing at this time. Move the experiment to a minute with uptake to follow it.";
  }
  if (id === "meal" && (depth?.kind === "uptake" || depth?.kind === "reserve")) {
    const s = sampleAtSite(depth.target);
    if (s) {
      depth.note = fibreOutcome(data.frames[i], s).note;
      depth.reading = (f) =>
        "Illustrated site " +
        (s.index + 1) +
        ". Across all muscles, " +
        mealStoreLabel(f.mealMuscle) +
        " of meal glucose is stored as glycogen.";
    }
  }
  if (depth?.kind === "capacity" || depth?.kind === "hemoglobin") setBloodExample(depth, data, i);
  if (later && depth) atSample(depth, passage.f);
  if (depth?.kind === "water-crossing") setWaterPath(depth, data.frames[i]);
  const clip = clockFor(replays, depth, moving);
  const viaSkin = upstreamSweat(depth);
  const viaUrine = upstreamUrine(depth);
  // Both scales use the same crossing schedule. The fold clock stays
  // parked at the point of departure while the cell is inspected.
  const cellStop =
    position &&
    !position.detour &&
    clip &&
    depth?.kind === "tunnel" &&
    depth.transfer &&
    position.path.stops[position.index].key === "contact" &&
    position.path.stops[position.index + 1]?.view.startsWith("villus~")
      ? {
          path: position.path,
          index: position.index + 1,
          view: address("villus", view) + "~~" + depth.transfer,
        }
      : undefined;

  const rideVillus = !!cellStop && depth?.transfer !== "fat";
  const afterExit =
    depth?.kind === "glut2" && depth.richerSide === "cell" ? heldBrush(depth.parent)?.poreView : undefined;
  // A bookmarked release can be the first view in this tab. Preserve
  // the source day for the return to the eight-week experiment.
  if (depth?.kind === "thyrocyte" && !replays.has("thyroid")) {
    clockFor(replays, studyFor("thyroid", depth.parent, id), false)?.seek(depth.releaseDay!);
  }
  const atStop = !!(
    step &&
    guided &&
    depth &&
    (depth.kind === "fibres" || depth.kind === "air-sac") &&
    !depth.target
  );
  if (branch.unit && depth) depth.branch = branch.unit;
  const tubeOrigin = (inTube || fromTube) && branch.id ? branchCue(branch.id) : undefined;
  if (id === "meal" && depth?.kind === "chambers" && depth.parent === "blood-trip") {
    const amino = nutrient === "Protein";
    depth.back = "Back to blood map";
    depth.bloodNutrient = amino ? "aminoAcids" : "glucose";
    depth.reading = mealPassage(depth, depth.bloodNutrient);
  }
  if (
    watch &&
    id === "meal" &&
    depth?.kind === "chambers" &&
    (depth.target === "rv" || depth.target === "lv")
  ) {
    depth.insulinBlood = true;
    const left = depth.target === "lv";
    depth.note = left
      ? "Blood arriving from the lungs enters through the mitral valve. The aortic valve opens as this chamber ejects blood toward the body."
      : "Blood returning from the body enters through the tricuspid valve. The pulmonary valve opens as this chamber ejects blood toward the lungs.";
    depth.scope = left ? "Arteries · insulin route" : "Venous return · insulin route";
    depth.metrics = [left ? "insulin" : "venousInsulin", "lungInsulin", "output"];
    depth.reading = () =>
      "Teal in the cut marks the path of blood carrying insulin. The insulin readings compare whole blood pools with rest. They do not measure a single chamber.";
  }
  if (hearing && depth) {
    depth.ear = sound.f;
    depth.earPinned = sound.site !== undefined;
    if (depth.kind === "cochlea" && !sound.f.linked && (!depth.target || depth.target === "partition")) {
      depth.note =
        (depth.earPinned ? "Blue marks the same " + sound.f.siteHz + " Hz patch. " : "") +
        "The last joint is apart. The eardrum still vibrates, but the stirrup no longer drives the fluid in this example. Reconnect the joint to compare.";
    }
  }
  if (focusing && depth) depth.optics = lens.f;
  else if (sight && depth) setLight(depth, light.f);
  if (bending && depth?.elbow) {
    if (armCurl.turning) depth.elbow.turn = armCurl.bend;
    else depth.elbow.bend = armCurl.bend;
  }
  if (leg && depth) {
    depth.knee = involuntary ? tap.f.knee : knee.f;
    if (involuntary) depth.reflex = tap.f;
    if (knee.step) {
      depth.kneeStep = knee.step;
      if (!depth.target || depth.target === "outer" || depth.target === "femur")
        depth.note =
          "The thigh turns above the shin. Early in the step, the outer quadriceps helps control the bend as the foot takes weight. Compare that with swing, when the knee bends farther. Amber shows the outer thigh’s electrical signal.";
      depth.scope = "Right knee · illustrated 4 km/h stride";
      depth.reading = () =>
        "The joint follows the walking pose. The recording shows timing. Joint forces are not estimated.";
    }
    if (!knee.f.cuff && depth.target === "cuff") {
      depth.target = "";
      depth.title = "No ankle cuff";
      depth.note = "There is no extra torque from a weight. Add the cuff to compare at the same angle.";
    }
  }

  const blood = bloodInput(data.trial);
  const localArtery = depth?.kind === "coronary-slice" || depth?.kind === "coronary-bed";
  const coronary = localArtery || (arteryInput(data.trial) && (!focus || focus === "heart"));
  const carrying =
    stage === 3 || (!step && !preview && focus === "vessels" && view.split("~")[0] === "delivery");
  const oxygenOverview = watch && id === "run" && !focus;
  const waterOverview = watch && !focus && (id === "drink" || id === "heat");
  const hormoneOverview = watch && id === "meal" && !focus;
  const circulation = focus === "vessels" && !step && !preview && !depth && view.split("~")[0] === "activity";
  const split = circulation && !view.split("~")[2];
  const bowel =
    focus === "gut" &&
    !depth &&
    !step &&
    !watch &&
    (preview || view === "activity" || view.endsWith("~activity")) &&
    (id === "meal" || id === "drink")
      ? intestinalBalance(id === "drink", nutrient)
      : undefined;
  const brainBlood =
    focus === "brain" && !depth && !preview && (view === "activity" || view.endsWith("~activity"));
  const delivery =
    id === "meal" && preview && focus && !view && !watch && !step && !inPlace
      ? bloodInspection(data.frames[i], wholeMetric, focus, inspectedPool(focus, heldBlood))
      : undefined;
  const bloodVisit =
    delivery && heldBlood !== undefined
      ? { at: heldBlood, brief: delivery.brief, sample: delivery.sample }
      : undefined;
  const releaseChart =
    preview && focus && (!view || view.startsWith("surface~")) && !watch && !step && !position && !depth
      ? glandSignal(focus, id)
      : undefined;
  const pouchSurface = focus === "gallbladder" && id === "meal" && !depth && !step;
  // A tap on the live kidney or bladder window is still the same investigation.
  const renalWindow = selectedSection?.key === "filter" || selectedSection?.key === "filling";
  const waterBalance =
    id === "drink" &&
    (maximized || watchHome) &&
    !watch &&
    !step &&
    !transfer &&
    ((!focus && !preview) || renalWindow) &&
    stage < 0 &&
    !drinkIntake(wholeMetric) &&
    (data.trial === null || data.trial === "filtration" || typeof data.trial === "number")
      ? data.trial === "filtration" || waterRate(wholeMetric)
        ? "kidneys"
        : "drink"
      : null;
  const keys: Metric[] =
    (releaseChart ? [releaseChart.release, releaseChart.blood] : undefined) ??
    (pouchSurface ? ["bileRelease", "bileStore"] : undefined) ??
    delivery?.readings ??
    (preview && focus === "liver" && id === "meal" && !view && !watch && !step && !position
      ? nutrient === "Protein"
        ? ["proteinPortal", "proteinLiver", "proteinUptake"]
        : nutrient === "Fat"
          ? ["lymphFat", "fatReturn", "fatUptake"]
          : undefined
      : undefined) ??
    transfer?.readings ??
    bowel?.metrics ??
    (inPlace && (id === "meal" || inPlace.kind === "kidney" || inPlace.kind === "reservoir")
      ? inPlace.metrics
      : undefined) ??
    (brainBlood ? ["brainDelivery", "brainFlow", "content"] : undefined) ??
    (focus === "kidneys" && !depth && !preview && !step ? renalReadings(view) : undefined) ??
    (focus === "liver" && !depth && !preview && !step ? liverReadings(view) : undefined) ??
    (focus === "pancreas" && !depth && !preview && !step && id === "meal"
      ? pancreasReadings(view)
      : undefined) ??
    (depth?.kind === "nephron" && waterRate(metric) && !depth.target && !depth.metrics.includes(metric)
      ? [metric, ...depth.metrics.slice(0, 3)]
      : undefined) ??
    (depth?.metrics.length ? depth.metrics : undefined) ??
    step?.metrics ??
    (split ? vesselReadings(traceRegion(view)) : undefined) ??
    (carrying ? ["delivery", "muscleFlow", "muscleOutlet"] : undefined) ??
    (selectedMuscle ? ["action", "glucose", "insulin", "mealMuscle"] : undefined) ??
    (watch && preview && focus === "pituitary" ? ["adhRelease", "adh", "osmolarity", "urine"] : undefined) ??
    (oxygenOverview ? oxygenTrace.map(([m]) => m) : undefined) ??
    (waterOverview ? waterTrace.map(([m]) => m) : undefined) ??
    (hormoneOverview
      ? [
          "glucose",
          "release",
          metric === "portalInsulin" ||
          metric === "liverInsulin" ||
          metric === "venousInsulin" ||
          metric === "lungInsulin" ||
          metric === "action"
            ? metric
            : "insulin",
          "mealMuscle",
        ]
      : !focus && data.trial === "aldosterone"
        ? ["aldo", "saltResponse", "kidneySodium", "saltUrine"]
        : !focus && data.trial === "adrenaline"
          ? ["heartRate", "adrenaline", "epinephrineRelease", "output"]
          : !focus && emptyingPair(data.trial) && nutrient === "Carbs"
            ? ["stomach", "emptying", "absorption", "glucose"]
            : !focus && mixed && data.trial === "protease"
              ? ["protease", "proteinProcessed", "proteinReady", "proteinUptake"]
              : !focus && mixed && data.trial === "lipase"
                ? ["fatSplit", "lipase", "gutFat", "fatUptake"]
                : coronary
                  ? ["branchSupply", "output", "heartRate", "strokeVolume"]
                  : !focus && blood
                    ? watchHome && metric === "venousContent"
                      ? ["venousContent", "venousSaturation", "content", "saturation"]
                      : ["content", "saturation", "carried", "delivery"]
                    : !focus && (data.trial === "filtration" || waterBalance === "kidneys")
                      ? ["gfr", "urine", wholeMetric === "reclaimed" ? "reclaimed" : "urineTotal", "bladder"]
                      : mixed && (!focus || focus === "stomach" || focus === "gut") && nutrient !== "Carbs"
                        ? routeReadings[nutrient]
                        : focus && organs[focus][2].length
                          ? metricsFor(id, focus)
                          : defaults[id]);
  const following = depth?.transfer
    ? depth.transfer === "fat"
      ? "Fat"
      : depth.transfer === "amino"
        ? "Protein"
        : "Carbs"
    : mixed && (depth?.kind === "gland" || depth?.kind === "chief-cell" || depth?.kind === "pepsin")
      ? "Protein"
      : mixed
        ? nutrient
        : "Carbs";
  const saltPore = depth?.kind === "sweat" && depth.target === "salt";
  const saltControl = depth?.metrics.includes("saltResponse");
  const saltDetail = saltPore || saltControl || (!focus && data.trial === "aldosterone");
  const saltTrial =
    trial === "aldosterone" || ((id === "heat" || id === "drink") && trial === null && saltControl);
  const adrenalTrial = id === "run" && (focus === "heart" || focus === "adrenals");
  const landmarkView = isLandmark(focus) && !depth && !step;
  const next = landmarkView ? undefined : nextStop(id, focus, following);
  const fatPath =
    depth?.kind === "lymph"
      ? "adipose"
      : depth?.kind === "villus" && ((!depth.transfer && depth.target === "lymph") || following === "Fat")
        ? "lymph"
        : undefined;
  const secretions = depth?.kind === "biliary" || depth?.kind === "mixing";
  const atGuidedDrop = position?.path.label === "Fat" && !position.detour && depth?.kind === "mixing";
  const toLipids =
    depth?.kind === "lipase-cut" && data.frames[i].fatUptake > 0
      ? readPath(id, mixed, "Fat.contact")
      : undefined;
  const fatAction =
    depth?.kind === "lipase-cut"
      ? toLipids
        ? "Travel with fat"
        : "Show products"
      : atGuidedDrop
        ? undefined
        : secretions
          ? mixed
            ? depth?.kind === "biliary"
              ? "Watch mixing"
              : "Follow into lymph"
            : "Enter intestine"
          : fatPath === "lymph"
            ? "Follow into blood"
            : fatPath === "adipose"
              ? "See fat storage"
              : undefined;
  function startSwallow(parent: string, atInlet = false) {
    run(false);
    expand(false);
    if (!focus || preview) choose("stomach");
    if (parent === "body" && watchHome && !focus) rememberEntry("body");
    if (atInlet) {
      // Open the existing single-arrival replay from the opposite wall.
      // Batch seven lands above a partially filled pool.
      animate(false);
      replay.arrive();
      replay.watchArrival(7);
    } else replay.start(parent.startsWith("chew"));
    study(address("swallow", parent));
  }
  const facial = focus === "face" ? faceActivity(view, id, preview) : undefined;
  function enterActivity() {
    if (!facial) return;
    run(false);
    expand(false);
    if (preview) {
      enteredPatch.current = view;
      rememberEntry("face");
      previewAt(false);
    }
    select(facial.organ);
    if (facial.kind === "eyes" || facial.kind === "optic") {
      light.point(facial.left ? "left" : "right");
      light.start();
    } else if (facial.kind === "ear") sound.run(moving);
    else if (facial.kind === "swallow") {
      const oral = facial.view.endsWith("~tongue") || view.startsWith("surface~face-lips");
      replay.start();
      replay.lookAt(oral ? "oral" : "throat");
      if (!moving) replay.seek(oral ? 16 : 42);
    }
    study(facial.view);
  }
  const atriumAt = 0.19,
    thighAt = oxygenCourse[3].at;
  const throughHeart =
    position?.path.label === "Oxygen" && !position.detour && depth?.kind === "chambers" && circuitSource(view)
      ? heldCircuit(depth.parent)
      : undefined;
  function rideFromHeart(play: boolean) {
    if (!throughHeart || !position) return;
    const route = address("oxygen-loop", unpackStudy(throughHeart.view).parent);
    setPathTag(pathAt({ path: position.path, index: position.index + 1 }));
    carrySample(route, throughHeart.at, thighAt, play);
  }
  function rideToHeart() {
    const next = enterInside.current?.carryFromProtein();
    const origin = next && circuitSource(next);
    if (!next || !origin) return;
    carrySample(next, tripAtCell(origin.cell, origin.phase), atriumAt, true);
  }
  function carrySample(next: string, at: number, destination: number, play: boolean) {
    pauseClocks();
    animate(false);
    select("vessels");
    study(next);
    pick("content");
    const journey = clockFor(replays, studyFor("vessels", next, id), false)!;
    journey.seek(at);
    if (!play || matchMedia("(prefers-reduced-motion: reduce)").matches) journey.seek(destination);
    else journey.playTo(destination);
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
  }
  function inspectCircuit(selected: boolean) {
    if ((depth?.kind !== "oxygen-loop" && depth?.kind !== "blood-ride") || !clip) return;
    const stop = visitStop(depth, clip.current, selected);
    clip.pause();
    run(false);
    animate(false);
    expand(false);
    if (stop.kind === "iliac") {
      clockFor(replays, studyFor("vessels", stop.view, id), false)?.seek(stop.key === "vein" ? 0.62 : 0.39);
    } else enterInside.current?.visitCircuit(stop);
    select(stop.organ);
    pick(stop.metric);
    study(stop.view);
  }
  function navigateStudy(next: string, contactAt?: number) {
    if (id === "run" && depth?.kind === "fibres" && next === "oxygen-match") {
      transferClock.seek(comparisonProgress(enterInside.current?.transferPoint() ?? 0.52));
      showTransfer(true);
      return;
    }
    if (depth?.musclePower !== undefined) clip?.pause();
    if (
      id === "run" &&
      depth?.kind === "fibres" &&
      carrierId(depth.target) &&
      next.startsWith("mitochondrion~")
    ) {
      run(false);
      animate(false);
      const arrival = studyFor("muscle", next, id);
      if (arrival?.replay) clockFor(replays, arrival, false)?.seek(arrival.replay.start);
    }
    // The magnifier and One lobule should follow the same branch as
    // Next, including when the visitor chose an arterial branch.
    if (
      guidedPassage &&
      depth?.kind === "liver-cut" &&
      depth.portalCargo &&
      next.startsWith("sinusoids~") &&
      unpackStudy(next).parent === view
    ) {
      enterInside.current?.prepare(next, false, "meal-inlet");
      pauseClocks();
      animate(false);
    }
    if (
      guidedPassage &&
      depth?.kind === "sinusoids" &&
      depth.portalCargo &&
      next.startsWith("sinusoid-wall~") &&
      unpackStudy(next).parent === view &&
      contactAt === undefined &&
      data
    ) {
      const passage = cargoAt(depth.portalCargo, data.frames[i]);
      enterInside.current?.prepare(next, false, passage.direction ? "with-solute" : "sieve-plate");
      contactAt = 0.1;
    }
    // "Where food crosses" and Next on the passage use one entry.
    if (position && !position.detour && depth?.kind === "tunnel" && !depth.transfer) {
      const index = position.index + 1;
      const crossing = position.path.stops[index];
      if (crossing?.key === "contact" && next === crossing.view) {
        takeStop({ path: position.path, index }, false, true);
        return;
      }
    }
    if (cellStop && next === cellStop.view) {
      takeStop(cellStop);
      return;
    }
    if (!focus && id === "meal" && signalReplay.active && next === "insulin-effect~insulin-route") {
      pauseClocks();
      signalReplay.seek(signalReplay.clock.current);
      choose("muscle");
      study(next);
      pick("action");
      // Stay with a crossing already in view. Elsewhere the comparison
      // opens just before glucose enters so both rings are visible.
      const phase =
        signalReplay.stage.metric === "action"
          ? signalProgress(signalReplay.index, signalReplay.clock.current)
          : 0;
      clockFor(replays, studyFor("muscle", next, id), false)?.seek(phase >= 0.76 ? phase : 0.789);
      return;
    }
    if (depth?.effect && id === "meal") {
      const nextOrgan = comparisonOrgan(next.split("~")[0]);
      if (nextOrgan) {
        const toward = studyFor(nextOrgan, next, id, mixed);
        if (!toward?.effect) return;
        pauseClocks();
        if (toward.kind !== depth.kind) {
          select(nextOrgan);
          pick(
            toward.effect.cell === "islet"
              ? "release"
              : toward.effect.cell === "reserve"
                ? "mealMuscle"
                : "action",
          );
          clockFor(replays, toward, false)?.seek(toward.kind === "insulin-effect" ? depth.effect.at : 0.56);
        }
        study(next);
        return;
      }
    }
    if (depth?.kind === "insulin-effect" && next === depth.parent) {
      pauseClocks();
      if (next === "insulin-route") returnToBodyOnOverview();
      else study("inside");
      return;
    }
    if (depth?.kind === "insulin-return" && next === "through-heart" && id === "meal") {
      const mark = {
        view,
        phase: clip?.current ?? 0.08,
        before: signalReplay.active ? signalReplay.clock.current : undefined,
      };
      pauseClocks();
      returnToBodyOnOverview();
      setWatch(true);
      setPaired(false);
      signalReplay.throughHeart(mark);
      return;
    }
    if (
      !focus &&
      id === "meal" &&
      (next === "back-to-paths" || next === "inspect-junction") &&
      signalReplay.paths
    ) {
      const mark = signalReplay.paths,
        before = mark.before;
      const veins =
        next === "inspect-junction"
          ? address("insulin-return", unpackStudy(mark.view).parent, "cava")
          : mark.view;
      const phase = next === "inspect-junction" ? 0.932 : mark.phase;
      pauseClocks();
      signalReplay.leaveHeart();
      if (before === undefined) setWatch(false);
      choose("vessels");
      study(veins);
      pick("release");
      clockFor(replays, studyFor("vessels", veins, id), false)?.seek(phase);
      return;
    }
    if (depth?.kind === "tunnel" && next.startsWith("colon-path~")) {
      pauseClocks();
      passage.seek(laterMinute(frame.time));
    }
    if (
      (depth?.kind === "nephron" || depth?.kind === "kidney") &&
      !depth.renalTrip &&
      next.startsWith("kidney~") &&
      next.endsWith("~drain")
    ) {
      const passage = studyFor("kidneys", next, id, mixed);
      if (passage?.renalTrip) {
        pauseClocks();
        clockFor(replays, passage, false)?.seek(depth.kind === "nephron" ? 0.26 : 0.105);
      }
    }
    if (depth?.renalTrip && next.startsWith("ureter~")) {
      clip?.pause();
      clockFor(replays, studyFor("kidneys", next, id, mixed), false)?.seek(0.14);
    }
    if (
      (depth?.transfer === "amino" && depth.crossingPart === "brush" && next.startsWith("pept1~")) ||
      (depth?.transfer === "glucose" &&
        ((depth.crossingPart === "brush" && next.startsWith("brush~")) ||
          (depth.crossingPart === "base" && next.startsWith("glut2~"))))
    ) {
      const entry = studyFor("gut", next, id, mixed);
      if (entry && heldBrush(entry.parent)) {
        pauseClocks();
        const phase = clip?.current ?? 0.45;
        clockFor(replays, entry, false)?.seek(
          entry.kind === "pept1"
            ? pairPhase(phase)
            : entry.kind === "glut2"
              ? Math.max(0.11, Math.min(0.91, 0.5 + (phase - 0.45) * 5.5))
              : 0.47,
        );
        study(next);
        return;
      }
    }
    if (
      (depth?.kind === "brush" || depth?.kind === "glut2" || depth?.kind === "pept1") &&
      next === depth.parent
    ) {
      const stop = heldBrush(next);
      if (stop) {
        pauseClocks();
        clockFor(replays, studyFor("gut", stop.view, id, mixed), false)?.seek(stop.phase);
        study(stop.view);
        return;
      }
    }
    if (
      (next.startsWith("blood-ride~") && depth?.kind === "oxygen-loop") ||
      (depth?.kind === "blood-ride" && next === depth.parent)
    ) {
      clip?.pause();
      study(next);
      return;
    }
    if (depth?.kind === "oxygen-loop" && next.startsWith("vessel-wall~")) {
      clip?.pause();
      run(false);
      animate(false);
      const wall = clockFor(replays, studyFor("vessels", next, id), false);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) wall?.seek(0.46);
      else wall?.replay();
      study(next);
      return;
    }
    if (depth?.portalSignal && viaPortalVein(next)) {
      const inlet = studyFor("liver", next, id);
      pauseClocks();
      choose("liver");
      study(next);
      pick("portalInsulin");
      clockFor(replays, inlet, false)?.seek(0.08);
      return;
    }
    if (depth?.discReturn && next === depth.parent) {
      const held = depth.discReturn;
      pauseClocks();
      study(held.view);
      clockFor(replays, studyFor(focus, held.view, id), false)?.seek(held.phase);
      return;
    }
    if (depth?.portalReturn && next === depth.parent) {
      const held = depth.portalReturn;
      pauseClocks();
      choose("vessels");
      study(held.view);
      pick("portalInsulin");
      clockFor(replays, studyFor("vessels", held.view, id), false)?.seek(held.phase);
      return;
    }
    if (depth?.kind === "vessel-wall" && heldCircuit(next)) {
      const back = heldCircuit(next)!;
      clip?.pause();
      study(back.view);
      clockFor(replays, studyFor("vessels", back.view, id), false)?.seek(back.at);
      return;
    }
    if (depth?.kind === "water-crossing" && !next.startsWith("water-crossing~")) clip?.pause();
    if (depth?.kind === "collecting" && next.startsWith("water-crossing~")) {
      pauseClocks();
      const crossing = studyFor("kidneys", next, id);
      if (crossing?.replay) clockFor(replays, crossing, false)?.seek(crossing.replay.start);
    }
    if (depth?.kind === "adh-release" && next.startsWith("v2~")) {
      pauseClocks();
      const cell = studyFor("kidneys", next, id);
      if (cell?.replay) clockFor(replays, cell, false)?.seek(cell.replay.start);
      select("kidneys");
      pick("adh");
      study(next);
      return;
    }
    if (depth?.kind === "v2" && next.startsWith("adh-release~")) {
      pauseClocks();
      select("pituitary");
      pick(siteTrace(studyFor("pituitary", next, id)) ?? "adh");
      study(next);
      return;
    }
    if (depth?.isletBurst && next.startsWith("beta-release~") && contactAt !== undefined) {
      run(false);
      animate(false);
      clockFor(replays, studyFor("pancreas", next, id), false)?.seek(contactAt);
    }
    if (depth?.carbonLoop && next.startsWith("gas-cell~")) {
      clip?.pause();
      run(false);
      animate(false);
      const cell = studyFor("vessels", next, id);
      const clock = clockFor(replays, cell, false);
      clock?.seek(contactAt ?? cell?.replay?.start ?? 0);
      pick(cell?.gasToAir ? "clearance" : "muscleCarbon");
      study(next);
      return;
    }
    if (depth?.kind === "gas-cell" && next.startsWith("gas-cell~")) {
      const cell = studyFor("vessels", next, id);
      if (cell?.gasToAir !== depth.gasToAir) {
        clip?.pause();
        pick(cell?.gasToAir ? "clearance" : "muscleCarbon");
      }
    }
    if (depth?.mucusStep) clip?.pause();
    if (depth?.kind === "colon-wall" && !depth.mucusStep && next.endsWith("~~secrete")) {
      passage.seek(passage.minute);
      const cell = studyFor("gut", next, id);
      if (cell?.mucusStep) clockFor(replays, cell, false)?.replay();
    }
    if (depth?.kind === "villus" && depth.crossingPart === "mitochondria" && next.startsWith("crista~")) {
      const fold = studyFor("gut", next, id, mixed);
      if (fold?.cellFuel?.cell) {
        pauseClocks();
        clockFor(replays, fold, false)?.seek(fold.replay!.start);
      }
    }
    if (depth?.fuelStep && (next === depth.parent || next.startsWith("crista~"))) {
      clip?.pause();
      if (next.startsWith("crista~")) {
        const d = studyFor("gut", next, id);
        if (d?.cellFuel) clockFor(replays, d, false)?.seek(d.replay!.start);
      }
    }
    if (depth?.cellFuel) {
      if (depth.kind === "synthase" && depth.cellFuel.cell?.pump === next && !depth.noGradient) {
        // This is an explicit jump to the pump's work stroke.
        // Back to fold / cell still restores the original phase.
        const pump = studyFor("gut", next, id, mixed);
        if (pump?.crossingPart === "sodium") {
          pauseClocks();
          clockFor(replays, pump, false)?.seek(0.37);
          study(next);
          return;
        }
      }
      if (next === depth.parent && depth.kind === "crista") {
        clip?.pause();
        const cell = depth.cellFuel.cell;
        clockFor(replays, studyFor("gut", cell?.view ?? next, id, mixed), false)?.seek(depth.cellFuel.at);
        if (cell) {
          study(cell.view);
          return;
        }
      } else if (next.startsWith("synthase~") || next.startsWith("crista~")) clip?.pause();
    }
    if (
      depth?.kind === "colon-path" &&
      depth.targetGroup === "fibre" &&
      next.startsWith("flora~") &&
      next.endsWith("~~product")
    ) {
      passage.seek(passage.minute);
      const edge = studyFor("gut", next, id);
      if (edge?.replay) clockFor(replays, edge, false)?.seek(edge.replay.start);
    }
    if (depth?.kind === "flora" && !depth.fuelStep && next.endsWith("~~product"))
      passage.seek(passage.minute);
    if (depth?.kind === "filter-wall" && next.startsWith("proximal~")) {
      clip?.pause();
      run(false);
      const coil = studyFor(focus, next, id, mixed);
      if (coil?.replay) clockFor(replays, coil, false)?.seek(coil.replay.start);
    }
    if (depth?.kind === "proximal" && next.startsWith("filter-wall")) clip?.pause();
    if (depth?.kind === "bile-route") clip?.pause();
    if (depth?.kind === "bile-pouch") {
      if (depth.lumen) clip?.pause();
      else if (next.startsWith("bile-pouch~bile-pouch!")) {
        run(false);
        const through = studyFor(focus, next, id, mixed);
        if (through?.replay) clockFor(replays, through, false)?.seek(through.replay.start);
      }
    }
    if (depth?.kind === "sinusoids" && next.startsWith("canaliculus~")) {
      clip?.pause();
      run(false);
      const channel = studyFor("liver", next, id);
      if (channel?.replay) clockFor(replays, channel, false)?.seek(channel.replay.start);
    }
    if (
      (depth?.kind === "canaliculus" && (next === depth.parent || next.startsWith("bsep~"))) ||
      (depth?.kind === "bsep" && next === depth.parent)
    )
      clip?.pause();
    if (depth?.kind !== "foam-cell" && next.startsWith("foam-cell~")) {
      if (!focus) choose("heart");
      const close = studyFor("heart", next, id);
      if (!close) return;
      run(false);
      animate(false);
      expand(false);
      clockFor(replays, close, false)?.seek(close.replay!.start);
      study(next);
      if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
      return;
    }
    if (depth?.kind === "foam-cell" && next === depth.parent) {
      clip?.pause();
      if (next.startsWith("artery-pair")) {
        returnToBodyOnOverview();
        pick("branchSupply");
        return;
      }
    }
    // Following uptake from storage starts a crossing. Back to the same
    // channel must keep the held moment, even if the minute has changed.
    if (depth?.kind === "lobule" && next !== depth.parent && next.startsWith("sinusoid-wall~")) {
      if (!data || !cargoAt("glucose", data.frames[i]).direction) return;
      const through = studyFor("liver", next, id, mixed);
      const crossing = clockFor(replays, through, false);
      run(false);
      if (moving) crossing?.replay();
      else crossing?.seek(0.1);
    }
    if (depth?.liverSugar && next === depth.parent) {
      clip?.pause();
      clockFor(replays, studyFor("liver", depth.parent, id, mixed), false)?.seek(depth.liverSugar);
    }
    if (depth?.kind === "sinusoid-wall" && next.startsWith("store-glucose~")) {
      const story = studyFor("liver", next, id, mixed);
      if (!story?.liverSugar || !clip || clip.current < 0.91 || !data || !canStoreLiverSugar(data.frames[i]))
        return;
      clip.pause();
      run(false);
      animate(false);
      clockFor(replays, story, false)?.seek(story.replay!.start);
    }
    if (depth?.kind === "uptake" && next.startsWith("uptake~")) animate(false);
    if (depth?.kind === "uptake" && next.startsWith("store-glucose~")) {
      const story = studyFor("muscle", next, id);
      if (!data || !story?.storeRing || !reachesStorage(data.frames[i], story.storeRing)) return;
      clockFor(replays, story, false)?.seek(story.replay!.start);
    }
    if (depth?.kind === "reserve" && next.startsWith("uptake~")) run(false);
    if (depth?.storeRing && next === depth.parent) clip?.pause();
    if (depth?.iliac && clip && next.startsWith("iliac~")) {
      const mode = studyFor("vessels", next, id)?.iliac;
      if (mode) {
        if (mode.vein !== depth.iliac.vein) clip.seek(1 - clip.current);
        else if (mode.side !== depth.iliac.side) clip.seek(mode.vein ? 0.62 : 0.39);
        else clip.pause();
        study(next);
        return;
      }
    }
    if (
      id === "run" &&
      depth?.kind === "air-sac" &&
      (next.startsWith("oxygen-loop~") || next.startsWith("capacity~"))
    ) {
      const origin = circuitSource(next);
      if (origin && origin.view === view) {
        pauseClocks();
        select("vessels");
        study(next);
        if (next.startsWith("capacity~")) pick("capacity");
        else {
          pick("content");
          clockFor(replays, studyFor("vessels", next, id), false)?.seek(
            tripAtCell(origin.cell, origin.phase),
          );
        }
        return;
      }
    }
    if ((depth?.kind === "oxygen-loop" || depth?.kind === "capacity") && next === depth.parent) {
      const origin = heldSac(next);
      if (origin) {
        pauseClocks();
        animate(false);
        enterInside.current?.returnToSac(origin);
        select("lungs");
        study(origin.view);
        pick("content");
        return;
      }
    }
    const trip = id === "run" && heldCircuit(next);
    if (trip) {
      run(false);
      animate(false);
      expand(false);
      choose("vessels");
      // This is a return to the same sample, including after a reload.
      if (position?.path.label === "Oxygen" && circuitSource(trip.view)) setPathTag(currentTag);
      if (entered === "body" || (entered && circuitSource(trip.view))) rememberEntry(entered);
      study(trip.view);
      pick(studyFor("vessels", trip.view, id)?.carbonLoop ? "clearance" : "content");
      clockFor(replays, studyFor("vessels", trip.view, id), false)?.seek(trip.at);
      return;
    }
    if (id === "run" && next.startsWith("oxygen-loop") && !focus) {
      run(false);
      choose("vessels");
      if (watchHome && next === "oxygen-loop~exercise") rememberEntry("body");
      study(next);
      pick("content");
      const circuit = clockFor(replays, studyFor("vessels", next, id), false);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) circuit?.seek(0.09);
      else circuit?.replay();
      return;
    }
    if (depth?.kind === "oxygen-loop" && (next === "oxygen-map" || next === "exercise")) {
      clip?.pause();
      returnToBodyOnOverview();
      setWatch(next === "oxygen-map");
      const before = next === "oxygen-map" ? "content" : "muscleFlow";
      saveMetric(before);
      pick(before);
      return;
    }
    if (focus === "lungs" && preview && next.startsWith("pleura~")) {
      enteredPatch.current = view;
      previewAt(false);
      rememberEntry("lungs");
      study(next);
      return;
    }
    if (
      (depth?.kind === "swallow" && replay.filling && next.startsWith("gastric-fluid~swallow")) ||
      (depth?.kind === "cutaway" && next.startsWith("gastric-fluid~cutaway")) ||
      (depth?.kind === "antrum" && contactAt !== undefined && next.startsWith("gastric-fluid~antrum")) ||
      (depth?.kind === "gland" && contactAt !== undefined && next.startsWith("gastric-fluid~gland"))
    ) {
      const sample = studyFor("stomach", next, id, mixed);
      const current = clockFor(replays, sample, false);
      if (sample?.target === "flake" && contactAt === undefined) current?.replay();
      else current?.seek(contactAt ?? (depth.target === "lining" ? 0.62 : 0.39));
    }
    if (
      (depth?.kind === "bend" || depth?.kind === "pepsin") &&
      next.startsWith("gastric-fluid~") &&
      contactAt !== undefined
    )
      clockFor(replays, studyFor("stomach", next, id, mixed), false)?.seek(contactAt);
    if (depth?.byGel && next.startsWith("gastric-fluid~")) {
      const destination = studyFor("stomach", next, id, mixed);
      if (depth.mucin || destination?.mucin) {
        clip?.pause();
        const local = clockFor(replays, destination, false);
        if (!depth.mucin && destination?.mucin) local?.replay();
        if (depth.mucin && next === depth.parent) local?.seek(depth.mucin.at);
      }
    }
    if (depth?.kind === "gastric-fluid" && clip && next.startsWith("barrier~gastric-fluid")) {
      clip.pause();
      clockFor(replays, studyFor("stomach", next, id, mixed), false)?.seek(clip.current);
    }
    if (depth?.lipaseSite && clip && next !== depth.parent) {
      const chosen = studyFor(focus, next, id, mixed)?.target;
      if (chosen === "uptake" && (clip.current < 0.45 || clip.current > 0.755)) clip.seek(0.627);
      else if (chosen) clip.pause();
    }
    if (depth?.lipaseSite && next === depth.parent) {
      study(address("adipose", depth.parent, "lipase-" + depth.lipaseSite));
      pick("fatTissue");
      return;
    }
    if (
      depth?.kind === "sinusoids" &&
      depth.lobularCell &&
      depth.lumen &&
      contactAt === undefined &&
      next.endsWith("~side")
    ) {
      const inlets = depth.lobularCell.inlets;
      const at = clip?.current ?? 0;
      const near = inlets.find((j) => Math.abs(j.at - at) < 0.025);
      contactAt = near ? at : (inlets.find((j) => j.at > at) ?? inlets[0]).at;
    }
    if ((depth?.kind === "sinusoids" || depth?.kind === "sinusoid-wall") && contactAt !== undefined) {
      const entry = studyFor("liver", next, id, mixed);
      if (entry?.lobularCell || entry?.kind === "sinusoid-wall" || entry?.kind === "insulin-capture") {
        clip?.pause();
        run(false);
        animate(false);
        clockFor(replays, entry, false)?.seek(contactAt);
      }
    }
    if (
      depth?.kind === "brush" &&
      !depth.blocked &&
      contactAt !== undefined &&
      next.startsWith("villus~") &&
      inTransit(frame, "glucose")
    ) {
      const step = studyFor("gut", next, id, mixed);
      if (step?.transfer === "glucose" && entryAtCell(step.parent)) {
        pauseClocks();
        animate(false);
        pick("absorption");
        const sugar = clockFor(replays, step, false);
        sugar?.seek(contactAt);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) sugar?.toggle();
      }
    }
    if (
      depth?.kind === "villus" &&
      contactAt !== undefined &&
      next.startsWith("brush~") &&
      entryAtCell(depth.parent)?.view === next
    ) {
      pauseClocks();
      clockFor(replays, studyFor("gut", next, id, mixed), false)?.seek(contactAt);
    }
    if (depth?.kind === "mixing" && contactAt !== undefined && next.startsWith("villus~")) {
      const entry = studyFor("gut", next, id, mixed);
      if (entry?.transfer === "fat") {
        pauseClocks();
        select("gut");
        pick("fatUptake");
        clockFor(replays, entry, false)?.seek(contactAt);
      }
    }
    if (
      depth?.kind === "villus" &&
      depth.target === "uptake" &&
      !depth.transfer &&
      contactAt !== undefined &&
      next.startsWith("villus~")
    ) {
      const entry = studyFor("gut", next, id, mixed);
      if (entry?.transfer && tipCrossings(frame, depth).includes(entry.transfer)) {
        pauseClocks();
        animate(false);
        clockFor(replays, entry, false)?.seek(contactAt);
      }
    }
    if ((depth?.kind === "bend" || depth?.kind === "tunnel") && contactAt !== undefined) {
      const entry = studyFor("gut", next, id, mixed);
      if (
        (entry?.kind === depth.kind && entry.transfer) ||
        (depth.kind === "bend" && entry?.kind === "pan-amylase")
      ) {
        run(false);
        animate(false);
        const crossing = clockFor(replays, entry, false);
        crossing?.seek(contactAt);
        // Only the explicit play choice at a visible liquid edge runs
        // this example. The gut, the selected tip and the wave stay put.
        if (
          entry.wetOrigin &&
          !depth.transfer &&
          entry.transfer &&
          inTransit(frame, entry.transfer) &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          crossing?.playTo(1);
      }
    }
    if (focus === "kidneys" && next.startsWith("reservoir~surface!ureter-")) {
      select("bladder");
      pick("bladder");
    }
    if (depth?.kind === "reservoir" && next.startsWith("surface~ureter-") && next === depth.parent) {
      pauseClocks();
      select("kidneys");
      pick("urine");
    }
    if (id === "run" && !focus && next === "chambers~exercise") {
      pauseClocks();
      choose("heart");
      if (watchHome) rememberEntry("heart");
      study(next);
      animate(!matchMedia("(prefers-reduced-motion: reduce)").matches);
      pick("output");
      return;
    }
    if (next === "exercise" && depth?.kind === "chambers" && id === "run") {
      returnToBodyOnOverview();
      return;
    }
    if (
      id === "run" &&
      !focus &&
      (next === "chambers~leg~ra" || next === "chambers~leg~lv" || next.startsWith("lung-loop~leg~"))
    ) {
      pauseClocks();
      choose("heart");
      if (watchHome && next.startsWith("lung-loop~leg~")) rememberEntry("heart");
      study(next);
      pick(next.startsWith("lung-loop~leg~") ? "uptake" : "output");
      return;
    }
    if (
      !focus &&
      id === "meal" &&
      signalReplay.active &&
      signalReplay.wall?.id === portalVeinId &&
      next === portalSection
    ) {
      pauseClocks();
      choose("vessels");
      study(vein?.study.target ? veinView : next);
      pick("portalInsulin");
      veinClock?.pause();
      return;
    }
    if (id === "meal" && depth?.kind === "insulin-depot" && next.startsWith("insulin-return~")) {
      pauseClocks();
      choose("vessels");
      study(next);
      pick("release");
      const origin = tissueOrigin(unpackStudy(next).parent);
      clockFor(replays, studyFor("vessels", next, id), false)?.seek(origin.phase * 0.245);
      return;
    }
    if (id === "meal" && depth?.kind === "insulin-return" && next === depth.parent) {
      const origin = tissueOrigin(next);
      pauseClocks();
      choose("skin");
      study(origin.view);
      pick("release");
      clockFor(replays, studyFor("skin", origin.view, id), false)?.seek(origin.phase);
      return;
    }
    if (!focus && id === "meal" && signalReplay.active && next === "insulin-depot~insulin-route") {
      pauseClocks();
      choose("skin");
      study(next);
      pick("release");
      clockFor(replays, studyFor("skin", next, id), false)?.seek(0.06);
      return;
    }
    if (!focus && id === "meal" && signalReplay.active && next === insulinSplit(signalReplay.wall?.id)) {
      pauseClocks();
      choose("vessels");
      study(next);
      pick("insulin");
      clockFor(replays, studyFor("vessels", next, id), false)?.seek(0.39);
      return;
    }
    if (depth?.iliac?.insulin && next.startsWith("insulin-arrival~") && fromArtery(next)) {
      pauseClocks();
      choose("muscle");
      study(next);
      pick("insulin");
      clockFor(replays, studyFor("muscle", next, id), false)?.seek(0.135);
      return;
    }
    if (
      (depth?.kind === "insulin-arrival" || depth?.kind === "uptake") &&
      next === depth.parent &&
      fromArtery(view)
    ) {
      const prior = previousScale(next);
      if (prior) {
        const organ = prior.fork ? "vessels" : "muscle";
        const scene = studyFor(organ, prior.view, id);
        pauseClocks();
        if (organ !== focus) choose(organ);
        study(prior.view);
        pick(siteTrace(scene) ?? "insulin");
        clockFor(replays, scene, false)?.seek(prior.phase);
        return;
      }
    }
    if ((depth?.iliac?.insulin && next === insulinParent) || (depth?.portalSignal && next === portalParent)) {
      clip?.pause();
      returnToBodyOnOverview();
      return;
    }
    if (id === "run" && !focus && next.startsWith("iliac~leg~")) {
      pauseClocks();
      choose("vessels");
      study(next);
      pick("muscleFlow");
      clockFor(replays, studyFor("vessels", next, id), false)?.seek(contactAt ?? 0.39);
      return;
    }
    if (id === "run" && !focus && (next === "fibres~leg" || next === "calf-section~leg")) {
      pauseClocks();
      choose("muscle");
      study(next);
      pick(next === "fibres~leg" ? "muscleUse" : "muscleFlow");
      return;
    }
    if (depth?.kind === "lymph-valve" && next === "fat-pair") {
      returnToBodyOnOverview();
      return;
    }
    if (depth?.kind === "sinusoids" && (next === "portal-amino" || next === "portal-glucose")) {
      returnToBodyOnOverview();
      return;
    }
    if (
      next === "leg" &&
      (depth?.iliac ||
        depth?.kind === "fibres" ||
        depth?.kind === "calf-section" ||
        depth?.kind === "chambers" ||
        depth?.kind === "lung-loop")
    ) {
      returnToBodyOnOverview();
      return;
    }
    if (!focus && id === "meal" && next.startsWith("sinusoids~")) {
      const back = studyFor("liver", next, id, mixed);
      if (back?.portalCargo && back.portalCargo === (nutrient === "Protein" ? "amino" : "glucose")) {
        const m = back.portalCargo === "amino" ? "proteinPortal" : "taggedPortal";
        choose("liver");
        study(next);
        saveMetric(m);
        pick(siteTrace(back) ?? m);
        return;
      }
    }
    if (!focus && id === "meal" && contactAt !== undefined && next.startsWith("villus~blood-trip!")) {
      const sample = studyFor("gut", next, id, mixed);
      if (
        !sample?.transfer ||
        sample.transfer !== bloodMapCargo(sample.parent) ||
        !data ||
        !inTransit(data.frames[i], sample.transfer)
      )
        return;
      pauseClocks();
      choose("gut");
      if (watchHome) rememberEntry("body");
      if (currentTag) setPathTag(currentTag);
      clockFor(replays, sample, false)?.seek(contactAt);
      study(next);
      pick(uptakeKinds[sample.transfer].metric);
      return;
    }
    if (!focus && id === "meal" && next.startsWith("meal-lung~blood-trip!") && contactAt !== undefined) {
      const sample = studyFor("lungs", next, id, mixed);
      if (!sample?.bloodNutrient || !data?.frames[i].mealBlood[sample.bloodNutrient].lungs) return;
      pauseClocks();
      choose("lungs");
      if (watchHome) rememberEntry("body");
      if (currentTag) setPathTag(currentTag);
      clockFor(replays, sample, false)?.seek(contactAt);
      study(next);
      pick(sample.bloodNutrient === "aminoAcids" ? "proteinPulmonary" : "taggedPulmonary");
      return;
    }
    if (!focus && id === "meal" && next.startsWith("sinusoid-wall~blood-trip!") && contactAt !== undefined) {
      const sample = studyFor("liver", next, id, mixed);
      const cargo = sample && bloodMapCargo(sample.parent);
      if (!sample?.liverPass || !cargo || !data || !cargoAt(cargo, data.frames[i]).direction) return;
      pauseClocks();
      choose("liver");
      if (watchHome) rememberEntry("body");
      if (currentTag) setPathTag(currentTag);
      clockFor(replays, sample, false)?.seek(contactAt);
      study(next);
      pick(cargo === "amino" ? "proteinPortal" : "taggedPortal");
      return;
    }
    if (!focus && id === "meal" && /^chambers~blood-trip~(tricuspid|pulmonary|mitral|aortic)$/.test(next)) {
      pauseClocks();
      choose("heart");
      if (currentTag) setPathTag(currentTag);
      study(next);
      pick("output");
      return;
    }
    if (!focus && id === "meal" && next === "amino-exchange~blood-trip" && contactAt !== undefined) {
      const sample = studyFor("muscle", next, id, mixed);
      if (!sample || !data || !showsExchange(data.frames[i])) return;
      pauseClocks();
      choose("muscle");
      if (watchHome) rememberEntry("body");
      if (currentTag) setPathTag(currentTag);
      clockFor(replays, sample, false)?.seek(contactAt);
      study(next);
      pick("muscleAminoBlood");
      return;
    }
    if (!focus && id === "meal" && next.startsWith("uptake~blood-trip~")) {
      const site = sampleAtSite(unpackStudy(next).target);
      if (!site || !data || !fibreOutcome(data.frames[i], site).present) return;
      pauseClocks();
      choose("muscle");
      if (watchHome) rememberEntry("body");
      if (currentTag) setPathTag(currentTag);
      study(next);
      pick("mealMuscle");
      return;
    }
    if (!focus && id === "meal" && (next === "reserve~blood-trip" || next === "muscle-amino~blood-trip")) {
      run(false);
      choose("muscle");
      if (currentTag) setPathTag(currentTag);
      study(next);
      pick(next.startsWith("reserve") ? "mealMuscle" : "muscleAminoBlood");
      return;
    }
    if (
      id === "meal" &&
      ((next === "blood-trip" &&
        (depth?.kind === "reserve" ||
          depth?.kind === "muscle-amino" ||
          depth?.kind === "amino-exchange" ||
          depth?.kind === "chambers" ||
          (depth?.kind === "uptake" && depth.parent === "blood-trip"))) ||
        ((depth?.liverPass || depth?.kind === "villus" || depth?.kind === "meal-lung") &&
          next === depth.parent &&
          bloodMapCargo(next)))
    ) {
      const m =
        depth.kind === "muscle-amino" ||
        depth.kind === "amino-exchange" ||
        bloodMapCargo(next) === "amino" ||
        depth.bloodNutrient === "aminoAcids"
          ? "proteinCirculating"
          : "mealCirculating";
      choose(null);
      if (currentTag) setPathTag(currentTag);
      enterInside.current?.prepare("meal-route");
      saveMetric(m);
      pick(m);
      return;
    }
    if (!focus && id === "meal" && /^muscle-amino~protein-body(~|$)/.test(next)) {
      run(false);
      choose("muscle");
      study(next);
      pick(siteTrace(studyFor("muscle", next, id, mixed)) ?? "proteinGain");
      return;
    }
    if (
      next === "protein-body" &&
      id === "meal" &&
      (depth?.kind === "ribosome" || depth?.kind === "muscle-amino")
    ) {
      choose(null);
      saveMetric("proteinStored");
      pick("proteinStored");
      return;
    }
    if (!focus && id === "meal" && /^adipose~(transit|storage)(~|$)/.test(next)) {
      run(false);
      choose("vessels");
      study(next);
      pick(siteTrace(studyFor("vessels", next, id, mixed)) ?? "fatChange");
      return;
    }
    if (depth?.kind === "adipose" && id === "meal" && (next === "storage" || next === "transit")) {
      const m = next === "storage" ? "fatStored" : "fatCirculating";
      choose(null);
      saveMetric(m);
      pick(m);
      return;
    }
    if (!focus && id === "meal" && (next === "lobule~body" || next === "reserve~body")) {
      run(false);
      choose(next === "lobule~body" ? "liver" : "muscle");
      study(next);
      return;
    }
    if (next === "body" && (depth?.kind === "lobule" || depth?.kind === "reserve") && id === "meal") {
      choose(null);
      saveMetric("mealStored");
      pick("mealStored");
      return;
    }
    if (facial && next === facial.view) {
      enterActivity();
      return;
    }
    if (depth?.kind === "caval-return" && (next.startsWith("chambers") || next.startsWith("caval-mouths")))
      select("heart");
    if ((focus === "pancreas" || focus === "liver" || focus === "gallbladder") && next.startsWith("bend~"))
      select("gut");
    if (
      (id === "meal" || id === "drink") &&
      (depth?.kind === "villus" || depth?.kind === "lymph-valve") &&
      isDrainage(next)
    ) {
      if (id === "meal" && nutrient === "Fat" && (depth.kind === "lymph-valve" || showHome)) {
        enterInside.current?.prepare("duct-route");
      }
      inspectRoute(territoryIn(next));
      return;
    }
    if (
      ["sugar-body", "fat-body", "protein-body"].includes(next) &&
      id === "meal" &&
      (depth?.kind === "liver-cut" || depth?.kind === "lymph")
    ) {
      inspectRoute(entered === "vessels" ? territoryIn(enteredPatch.current) : undefined);
      return;
    }
    if (id === "heat" && depth?.kind === "body-water" && next.startsWith("sweat")) {
      pauseClocks();
      choose("skin");
      if (currentTag) setPathTag(currentTag);
      study(next);
      pick("runoff");
      return;
    }
    if (id === "drink" && depth?.kind === "body-water" && isDrainage(next)) {
      pauseClocks();
      inspectRoute(territoryIn(next));
      return;
    }
    if (id === "drink" && !focus && next === "body-water~body") {
      choose("vessels");
      if (watchHome) rememberEntry("body");
      study(next);
      run(false);
      pick("waterGain");
      return;
    }
    if (id === "heat" && !focus && next === "sweat~~vessel") {
      choose("skin");
      if (watchHome) rememberEntry("body");
      study(next);
      run(false);
      pick("skinFlow");
      return;
    }
    if (next === "heat-path~body" && (!focus || preview)) {
      choose("skin");
      study(next);
      run(false);
      pick("sweat");
      return;
    }
    if (next === "stride~body" && (!focus || preview)) {
      choose("muscle");
      study(next);
      run(false);
      pick("muscleUse");
      return;
    }
    if (
      (swallowing ||
        depth?.kind === "chew" ||
        depth?.kind === "stride" ||
        depth?.kind === "capacity" ||
        depth?.kind === "heat-path" ||
        depth?.kind === "body-water" ||
        depth?.kind === "sinusoids" ||
        depth?.kind === "nerves") &&
      next === "body"
    ) {
      choose(null);
      if (depth?.kind === "sinusoids" && id === "meal") {
        setWatch(true);
        const m = wholeMetric === "portalInsulin" ? "portalInsulin" : "liverInsulin";
        saveMetric(m);
        pick(m);
      }
      return;
    }
    if (next.split("~")[0] === "chew") {
      run(false);
      if (depth?.kind !== "salivary") expand(false);
      if (!focus || preview) choose("stomach");
      if (next === "chew~body" && watchHome && !focus) rememberEntry("body");
    }
    if (!hearing && next.split("~")[0] === "ear") {
      run(false);
      sound.run(moving);
    }
    if (depth?.kind === "cone-signal" && next === depth.parent) clip?.pause();
    if (["focus", "fundus", "cones", "cone-signal"].includes(next.split("~")[0])) light.seek(light.f.time);
    if (!sight && next.split("~")[0] === "eyes") {
      run(false);
      light.start();
    }
    if (!involuntary && next.split("~")[0] === "tap") {
      knee.seek(knee.f.flexion);
      tap.start();
    }
    if (
      [
        "amylase",
        "reflux",
        "pept1",
        "principal",
        "balance",
        "canals",
        "ampulla",
        "thyroid",
        "follicle",
        "thyrocyte",
        "thyroid-axis",
        "acid-gate",
        "pepsin",
        "juice-path",
        "bile-route",
        "trypsin-start",
        "amino-exchange",
        "ribosome",
        "lipase-cut",
        "lymph-valve",
        "barrier",
        "parietal",
        "chief-cell",
        "collector",
        "duplex",
        "ureter",
        "axon",
        "nerves",
        "touch",
        "fingertip",
        "drainage",
        "node",
        "thymus",
        "night",
        "pineal",
        "parathyroid",
        "distal",
        "remodel",
        "chromaffin",
        "brush",
        "glut2",
        "adh-release",
        "v2",
        "pore",
        "pan-amylase",
        "uptake",
        "colon",
        "colon-path",
        "flora",
        "colon-wall",
        "elbow",
        "knee",
        "joint",
        "menisci",
        "tap",
        "spinal",
      ].includes(next.split("~")[0])
    )
      run(false);
    if (focus === "vessels" && next.startsWith("activity~") && traceRegion(next) !== traceRegion(view))
      pick(routeMetric[traceRegion(next)]);
    const selectedTrace = siteTrace(studyFor(focus, next, id, mixed));
    if (selectedTrace) pick(selectedTrace);
    backTo(next);
  }
  function backTo(next: string) {
    if (depth?.kind === "swallow" && next === "surface~esophagus~body") {
      replay.rejoin(depth.target);
      previewAt(true);
      rememberEntry(null);
      pick(wholeMetric);
      study("surface~esophagus");
      return;
    }
    if (depth?.kind === "air-entry" && next === depth.parent && next.endsWith("~FJ2541~body")) {
      previewAt(true);
      rememberEntry(null);
      pick(wholeMetric);
      study(next.slice(0, -5));
      return;
    }
    if (depth?.kind === "pleura" && next === depth.parent && ribTarget(next) !== undefined) {
      previewAt(true);
      rememberEntry(null);
      pick(wholeMetric);
      study(next);
      return;
    }
    const selectedMove =
      depth?.kind === "elbow" && next.endsWith("~body") && inArm(next.slice(0, -5))
        ? next.slice(0, -5)
        : (focus === "muscle" || focus === "bones") && (depth?.kind === "knee" || depth?.kind === "joint")
          ? bodyMuscle(next)
          : "";
    if (selectedMove) {
      previewAt(true);
      rememberEntry(null);
      pick(wholeMetric);
      study(selectedMove);
      return;
    }
    if (depth && fromFace(next)) {
      clip?.pause();
      const whole = next.endsWith("~body");
      select("face");
      previewAt(whole);
      if (whole) rememberEntry(null);
      pick(wholeMetric);
      study(whole ? next.slice(0, -5) : next);
      return;
    }
    if (focus === "lungs" && next.startsWith("lung-loop~")) {
      select("heart");
      pick("venousContent");
    }
    if (
      depth?.kind === "lung-loop" &&
      ((fromBronchus(depth.parent) && next === depth.parent) || next.startsWith("air-entry~"))
    ) {
      select("lungs");
      pick("ventilation");
    }
    if ((depth?.kind === "lung-loop" || depth?.kind === "lung-outlet") && next.startsWith("air-sac~")) {
      select("lungs");
      pick("uptake");
    }
    if (depth?.kind === "air-sac" && next.startsWith("lung-outlet")) {
      select("heart");
      pick("venousContent");
    }
    if (depth?.kind === "head-supply" && (next.startsWith("surface~") || next === "activity")) {
      if (next === depth.parent && next.endsWith("~body") && fromBrainInlet(next)) {
        select("brain");
        previewAt(true);
        rememberEntry(null);
        pick(wholeMetric);
        study(next.slice(0, -5));
        return;
      }
      fromSupply.current = next === depth.parent ? "" : view;
      select("brain");
      pick("brainDelivery");
    }
    if (focus === "brain" && next.startsWith("head-supply~")) {
      select("heart");
      pick("brainDelivery");
    }
    if (depth?.kind === "villus" && next.startsWith("bend~") && next.includes("~leaf-")) {
      run(false);
      animate(false);
    }
    if ((depth?.kind === "chambers" || depth?.kind === "caval-mouths") && next.startsWith("caval-return"))
      select(next.startsWith("caval-return~surface!renalIVC") ? "kidneys" : "liver");
    if (
      depth?.kind === "reservoir" &&
      (next.startsWith("ureter~kidney") || next.startsWith("ureter~surface!ureter-"))
    )
      select("kidneys");
    if (depth?.kind === "thymus" && next.split("~")[0] === "node") select("vessels");
    if (depth?.kind === "node" && next.split("~")[0] === "thymus") select("thymus");
    if (depth?.kind === "parathyroid" && next.split("~")[0] === "remodel") select("bones");
    if (depth?.kind === "remodel" && next.split("~")[0] === "parathyroid") select("parathyroids");
    if (depth?.kind === "parathyroid" && next.split("~")[0] === "distal") select("kidneys");
    if (depth?.kind === "distal" && next.split("~")[0] === "parathyroid") select("parathyroids");
    if (depth?.kind === "thyroid" && next.split("~")[0] === "parathyroid") select("parathyroids");
    if (depth?.kind === "parathyroid" && next.split("~")[0] === "thyroid") select("thyroid");
    if (depth?.kind === "pituitary" && next.split("~")[0] === "thyroid-axis") select("thyroid");
    if (depth?.kind === "thyroid" && next.split("~")[0] === "pituitary") select("pituitary");
    if (depth?.kind === "adrenal" && next.startsWith("sweat")) select("skin");
    if (depth?.kind === "nephron" && next.startsWith("adrenal")) select("adrenals");
    if (depth?.kind === "rhythm" && next.startsWith("chromaffin")) select("adrenals");
    if (next.split("~")[0] === "bend" && focus === "stomach") {
      select("gut");
      if (guidedPassage && (depth?.kind === "antrum" || id === "drink") && !depth?.target)
        enterInside.current?.prepare(next, true);
    }
    if (depth?.kind === "bend" && next.startsWith("surface~pancreaticBend")) select("pancreas");
    if (
      depth?.kind === "bend" &&
      (next.startsWith("biliary") || next.startsWith("juice-path") || next.startsWith("bile-route"))
    ) {
      const start = (["pancreas", "liver", "gallbladder"] as const).find((k) => next.endsWith("~" + k));
      if (start) {
        select(start);
        next = next.slice(0, -start.length - 1);
      }
    }
    if (focus === "stomach" && depth?.kind === "cutaway" && next.startsWith("mixing~")) {
      pauseClocks();
      select("gut");
      pick("dispersedFat");
    }
    if (depth?.kind === "villus" && next.startsWith("mixing~")) {
      const home = (["pancreas", "liver", "gallbladder"] as const).find((k) => next.endsWith("~" + k));
      if (home) {
        next = next.slice(0, -home.length - 1);
        select(home);
      }
      pick(siteTrace(studyFor(home ?? "gut", next, id, mixed)) ?? "fatSplit");
    }
    if (depth?.kind === "mixing" && next.startsWith("cutaway~")) {
      pauseClocks();
      select("stomach");
      pick("stomachFat");
    }
    if (
      depth?.kind === "bend" &&
      ["cutaway", "antrum", "activity", "gastric-fluid"].includes(next.split("~")[0])
    )
      select("stomach");
    if (
      ((depth?.kind === "brush" && next.startsWith("pan-amylase~")) ||
        (depth?.kind === "pept1" && next.startsWith("proteolysis~"))) &&
      next.endsWith("~pancreas")
    ) {
      select("pancreas");
      next = next.slice(0, -"~pancreas".length);
    }
    if (depth?.kind === "nephron" && next.split("~")[0] === "pituitary") select("pituitary");
    if (depth?.kind === "pan-amylase" && next.split("~")[0] === "amylase") select("stomach");
    if (depth?.kind === "marrow" && next.split("~")[0] === "iron-export") select("spleen");
    study(next);
  }
  function openExample() {
    if (!focus || !offer || pending || !source) return;
    if (!original)
      saveOriginal({
        config,
        source,
        i,
        emptyAt,
        emptyMode,
        fromHome: !!homeOffer,
        watch,
        metric,
        wholeMetric,
        focus,
        preview,
        entered,
        view,
      });
    pauseClocks();
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
    expand(false);
    empty(0);
    setWatch(false);
    pick(offer.view === view ? metric : null);
    saveMetric(null);
    previewAt(false);
    if (preview) rememberEntry(focus);
    set({ id: offer.id, dose: offer.dose, index: offer.index, trial: null, recipe: offer.recipe });
    seek(offer.index);
    study(offer.view);
  }
  function restoreExample() {
    if (!original || pending) return;
    pauseClocks();
    expand(false);
    setStage(-1);
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
    set(original.config);
    load(original.source);
    seek(original.i);
    empty(original.emptyAt, original.emptyMode);
    setWatch(original.watch);
    pick(original.metric);
    saveMetric(original.wholeMetric);
    previewAt(original.preview);
    rememberEntry(original.entered);
    select(original.focus);
    study(original.view);
    saveOriginal(undefined);
  }
  // Follow the highlighted route even when the experiment's next organ
  // lies along a different nutrient path.
  function digestiveStep() {
    if (depth?.kind === "beta-release" && !depth.blocked && id === "meal")
      return { label: "See route to liver", view: "body" };
    if (depth?.kind === "acinus")
      return { label: "Follow to ducts", view: address("biliary", view, "juice") };
    if (depth?.kind === "pancreas-cut" || depth?.kind === "liver-cut") return fromSection(depth, view);
    if (depth?.kind === "bile-pouch" && depth.lumen) return { label: depth.back, view: depth.parent };
    if (depth?.kind === "bile-pouch")
      return {
        label: "See duct route",
        view: depth.parent === "surface" ? address("biliary", "", "reservoir") : depth.parent,
      };
    if (depth?.kind === "bsep") return { label: depth.back, view: depth.parent };
    if (depth?.kind === "canaliculus")
      return { label: "Inside the pump", view: pumpStructure(view, depth.blocked) };
    if (depth?.canal !== undefined && !depth.replay)
      return { label: "Trace bile", view: variant(depth, "trace", depth.target) };
    if (depth?.canal !== undefined)
      return { label: "Follow the bile", view: address("biliary", view, "hepatic") };
    if (depth?.kind === "sinusoids" && depth.portalCargo && depth.target !== "bile")
      return {
        label: depth.portalCargo === "amino" ? "Track amino acid" : "Track glucose",
        view: address("sinusoid-wall", view),
      };
    if (depth?.liverPass && unpackStudy(depth.parent).name === "lobule")
      return { label: depth.back, view: depth.parent };
    if (depth?.liverPass)
      return depth.liverPass.kind === "glucose"
        ? { label: "See sugar storage", view: address("lobule", view) }
        : { label: depth.back, view: depth.parent };
    if (depth?.kind === "sinusoids" && id === "meal" && ["portal", "artery", "blood"].includes(depth.target))
      return {
        label: "Open blood channel",
        view: address("sinusoid-wall", view),
      };
    if (
      depth?.kind === "sinusoids" &&
      id === "meal" &&
      depth.target !== "bile" &&
      (depth.parent === "body" || depth.target === "tissue")
    )
      return { label: "See insulin uptake", view: address("insulin-capture", view) };
    if (depth?.kind === "sinusoids")
      return depth.target === "bile"
        ? { label: "Follow the bile", view: address("biliary", view, "hepatic") }
        : { label: "See sugar storage", view: address("lobule", view) };
  }
  const inGland =
    depth?.kind === "reservoir" &&
    depth.target.endsWith("-inlet") &&
    !depth.parent.startsWith("ureter~") &&
    !depth.parent.startsWith("surface~ureter-")
      ? { label: "See " + depth.target.split("-")[0] + " ureter", view: address("ureter", view) }
      : depth?.kind === "ureter"
        ? {
            label: "Follow into bladder",
            view: focus === "bladder" ? depth.parent : address("reservoir", view, ureterDestination(depth)),
          }
        : depth?.patch
          ? { label: "Follow to pore", view: address("sweat", view) }
          : depth?.kind === "sweat-coil" ||
              (depth?.kind === "sweat" &&
                depth.target === "passage" &&
                !depth.parent.startsWith("sweat-duct"))
            ? { label: "Follow sweat into duct", view: address("sweat-duct", view) }
            : depth?.kind === "sweat" && depth.target === "coil" && !depth.parent.startsWith("sweat-duct")
              ? { label: "Enter secretory coil", view: address("sweat-coil", view) }
              : digestiveStep();
  const applyOutflow = !!(depth?.outflow?.volume && !emptyAt && i > 0 && !pending);
  // Inside PepT1 returns to its own cell. The independent carrier
  // on the protein guide has a separate onward step.
  const proteinLiver =
    position?.path.label === "Protein" &&
    !position.detour &&
    position.path.stops[position.index].key === "liver";
  const beyondLiver =
    proteinLiver && depth?.liverPass?.kind === "amino" ? position.path.stops[position.index + 1] : undefined;
  const pairedCell = depth?.kind === "pept1" && heldBrush(depth.parent)?.pair;
  const fromCarrier =
    depth?.kind === "pept1" &&
    !pairedCell &&
    position?.path.label === "Protein" &&
    !position.detour &&
    !depth.blocked &&
    position.path.stops[position.index + 1]?.key === "contact";
  // Stay at the held link when switching from a carbohydrate guide.
  // The first mouthful still belongs to its own pre-meal replay.
  const atProteinCut = mixed && depth?.kind === "pepsin" && !poolSample;
  const startProtein =
    atProteinCut && position?.path.label !== "Protein" ? readPath(id, mixed, "Protein.pepsin") : undefined;
  const afterProtein =
    atProteinCut && position?.path.label === "Protein" && !position.detour
      ? position.path.stops[position.index + 1]
      : undefined;
  function follow() {
    if (beyondLiver && position)
      return takeStop({ path: position.path, index: position.index + 1 }, false, true);
    if (afterProtein && position)
      return takeStop({ path: position.path, index: position.index + 1 }, false, true);
    if (startProtein) {
      takeStop(startProtein, true);
      saveMetric("proteinUptake");
      expand(false);
      return;
    }
    if (id === "heat" && !focus && !position && !watch) {
      return takeStop(readPath("heat", false, "Cooling.signal")!);
    }
    if (depth?.musclePower !== undefined) {
      expand(false);
      if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
      return navigateStudy(
        depth.kind === "synthase"
          ? motorAddress(depth, !depth.noGradient)
          : address(depth.kind === "crista" ? "synthase" : "crista", view),
      );
    }
    if (depth?.kind === "blood-ride") {
      inspectCircuit(false);
      return;
    }
    if (depth?.kind === "oxygen-loop") {
      if (branchKey(depth.target)) study(address("oxygen-loop", depth.parent));
      else inspectCircuit(true);
      return;
    }
    if (
      depth &&
      (heldCircuit(depth.parent) || (depth.iliac && (depth.iliac.insulin || depth.parent === "leg")))
    ) {
      navigateStudy(depth.parent);
      return;
    }
    if (depth?.kind === "lymph-valve") {
      clip?.pause();
      study(address("adipose", depth.parent === "fat-pair" ? "transit" : depth.parent));
      pick("fatReserve");
      expand(false);
      return;
    }
    if ((id === "meal" || id === "drink") && depth?.transfer) {
      // A local replay is explanatory. Join the full route at the current
      // experiment minute, independent of the phase of this one crossing.
      clip?.pause();
      const route = mealRoute(id === "drink" ? "Water" : following);
      run(false);
      rememberCrossing({ view, entered, patch: enteredPatch.current, wholeMetric });
      if (depth.transfer === "fat") enterInside.current?.prepare("duct-route");
      setWatch(false);
      inspect("vessels", true);
      if (position?.path.label === (id === "drink" ? "Water" : following)) {
        setPathTag(pathAt(position));
        if (
          id === "meal" &&
          depth.transfer !== "fat" &&
          !position.detour &&
          inTransit(frame, depth.transfer)
        ) {
          animate(!matchMedia("(prefers-reduced-motion: reduce)").matches);
        }
      }
      saveMetric(route.trace);
      pick(route.trace);
      study(branchView(uptakeSource(view)));
      return;
    }
    if (depth?.kind === "fingertip") {
      clip?.pause();
      const parent = studyFor("brain", depth.parent, id);
      clockFor(replays, parent, false)?.replay();
      study(parent?.target ? targetAddress(parent, parent.target) : depth.parent);
      expand(false);
      return;
    }
    if (depth?.kind === "axon") {
      clip?.pause();
      const parent = studyFor("brain", depth.parent, id);
      clockFor(replays, parent, false)?.seek(0.977);
      study(depth.parent);
      expand(false);
      return;
    }
    if (depth?.kind === "nerves") {
      clip?.pause();
      study(address("touch", view) + (depth.foot === "right" ? "~~right" : ""));
      expand(false);
      return;
    }
    if (depth?.kind === "touch" && depth.target === "finger") {
      clip?.pause();
      study(address("fingertip", view));
      expand(false);
      return;
    }
    if (depth?.kind === "touch") {
      clip?.pause();
      study(depth.hand === "right" ? "surface~FJ1797" : "surface~FJ1798");
      expand(false);
      return;
    }
    if (depth?.motion) {
      clip?.pause();
      study(variant(depth, depth.motion === "slide" ? "" : "slide", depth.target));
      expand(false);
      return;
    }
    if (depth?.outflow) {
      run(false);
      clip?.pause();
      expand(false);
      if (applyOutflow) empty(i, depth.outflow.mode);
      if (entered === "bladder" && enteredPatch.current === depth.parent) returnToBody();
      else study(depth.parent);
      pick("bladder");
      return;
    }
    if (inGland) {
      // The prominent action and the in-scene control should enter
      // the same selected portal branch at the same phase.
      if (
        proteinLiver &&
        (inGland.view.startsWith("sinusoids~") || inGland.view.startsWith("sinusoid-wall~"))
      )
        return navigateStudy(inGland.view);
      if (position?.path.label === "Cooling" && !position.detour) {
        const index = position.index + 1;
        const next = position.path.stops[index];
        if (
          next &&
          next.view.split("~")[0] === inGland.view.split("~")[0] &&
          ["coil", "duct", "pore"].includes(next.key ?? "")
        )
          return takeStop({ path: position.path, index }, false, true, true);
      }
      if (depth?.kind === "beta-release") {
        if (!position && !step && signalOrigin(view, clip?.current)) return followFromPancreas();
        pauseClocks();
        choose(null);
        setWatch(true);
        setPaired(false);
        saveMetric("portalInsulin");
        pick("portalInsulin");
        if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
        return;
      }
      if (depth?.kind === "ureter") {
        if (guidedWater && focus === "kidneys")
          enterInside.current?.prepare(inGland.view, false, "urine-arrival");
        select("bladder");
        pick("bladder");
        expand(false);
      }
      clip?.pause();
      if (depth?.kind === "ureter" && entered === "bladder" && inGland.view === enteredPatch.current)
        returnToBody();
      else study(inGland.view);
      return;
    }
    if (depth?.kind === "thyrocyte") {
      clip?.pause();
      study(
        releaseAddress(
          depth.parent,
          depth.releaseDay!,
          !depth.blocked,
          depth.target === "t4" ? "" : depth.target,
        ),
      );
      return;
    }
    if (depth?.kind === "acid-gate") {
      clip?.pause();
      study(acidGateAddress(depth, !depth.blocked));
      expand(false);
      return;
    }
    if (depth?.kind === "barrier") {
      clip?.pause();
      study(variant(depth, depth.blocked ? "" : "low", depth.target));
      expand(false);
      return;
    }
    if (depth?.kind === "gland" && depth.target === "mucus") {
      run(false);
      study(address("barrier", view));
      return;
    }
    if (depth?.kind === "parietal") {
      clip?.pause();
      study(variant(depth, depth.blocked ? "" : "locked", depth.target));
      expand(false);
      return;
    }
    if (depth?.kind === "gland" && ["chief", "parietal"].includes(depth.targetGroup ?? depth.target)) {
      run(false);
      study(address((depth.targetGroup ?? depth.target) === "chief" ? "chief-cell" : "parietal", view));
      return;
    }
    if (depth?.kind === "collector") {
      clip?.pause();
      study(variant(depth, depth.leak ? "" : "leak", depth.target));
      expand(false);
      return;
    }
    if (depth?.patrol) {
      clip?.pause();
      study(variant(depth, depth.patrol === "enter" ? "pass" : "", depth.target));
      expand(false);
      return;
    }
    if (depth?.selection) {
      clip?.pause();
      study(
        variant(
          depth,
          depth.selection === "survives" ? "strong" : depth.selection === "strong" ? "miss" : "",
          depth.target,
        ),
      );
      expand(false);
      return;
    }
    if (depth?.evening) {
      clip?.pause();
      study(variant(depth, depth.evening === "room" ? "" : "room", depth.target));
      expand(false);
      return;
    }
    if (depth?.kind === "ovarian") {
      clip?.pause();
      study(variant(depth, depth.blocked ? "" : "absent", depth.target));
      expand(false);
      return;
    }
    if (depth?.refill) {
      clip?.pause();
      study(variant(depth, depth.refill === "full" ? "limited" : "", depth.target));
      expand(false);
      return;
    }
    if (depth?.calcium) {
      clip?.pause();
      study(variant(depth, depth.calcium === "responsive" ? "fixed" : "", depth.target));
      expand(false);
      return;
    }
    if (depth?.thyroid) {
      clip?.pause();
      study(variant(depth, depth.thyroid === "reduced" ? "steady" : "", depth.target));
      expand(false);
      return;
    }
    if (depth?.kind === "ampulla") {
      clip?.pause();
      const canals = studyFor("brain", depth.parent, id)!;
      study(turnAddress(studyFor("brain", canals.parent, id)!, depth.turn!, undefined, ""));
      expand(false);
      return;
    }
    if (depth?.kind === "canals") {
      clip?.pause();
      study(turnAddress(depth, depth.turn!, !depth.earLeft));
      expand(false);
      return;
    }
    if (depth?.kind === "balance") {
      clip?.pause();
      light.start();
      study("eyes");
      expand(false);
      return;
    }
    if (saltPore) {
      select("adrenals");
      study(address("adrenal", view, "salt"));
      pick("aldoRelease");
      expand(false);
      return;
    }
    if (depth?.kind === "rhythm") {
      study(depth.parent.startsWith("activity") ? depth.parent : "activity");
      pick("heartRate");
      expand(false);
      return;
    }
    if (depth?.kind === "bend") {
      if (depth.targetGroup === "villi" && !depth.atTip) study(variant(depth, "open", depth.target));
      else if (depth.targetGroup === "villi" || depth.target === "villi") study(address("villus", view));
      else if (depth.target === "papilla" || depth.target === "pancreas" || depth.target === "bile") {
        study(
          address(
            "biliary",
            view,
            depth.target === "papilla" ? "outlet" : depth.target === "pancreas" ? "juice" : depth.target,
          ),
        );
      } else study(depth.parent.startsWith("passage") ? depth.parent : address("passage", view));
      expand(false);
      return;
    }
    if (depth?.kind === "principal") {
      clip?.pause();
      if (depth.blocked) study(address("principal", depth.parent, depth.target));
      else
        study(
          depth.parent.startsWith("collecting") ? depth.parent : address("collecting", depth.parent, "cell"),
        );
      return;
    }
    if (depth?.kind === "collecting" && depth.target === "cell") {
      run(false);
      study(address("principal", view));
      return;
    }
    if (depth?.kind === "pept1") {
      if (depth.blocked) {
        study(address("pept1", depth.parent, depth.target));
        return;
      }
      if (pairedCell) return navigateStudy(depth.parent);
      if (fromCarrier && position) return takeStop({ path: position.path, index: position.index + 1 });
      clip?.pause();
      study(depth.parent.startsWith("villus") ? depth.parent : "villus~passage~uptake");
      pick("proteinUptake");
      return;
    }
    if (depth?.kind === "juice-path" || depth?.kind === "bile-route") {
      clip?.pause();
      const destination = address(
        "bend",
        view + (focus !== "gut" ? "~" + focus : ""),
        depth.kind === "bile-route" ? "bile" : "pancreas",
      );
      enterInside.current?.prepare(destination);
      navigateStudy(destination);
      expand(false);
      return;
    }
    if (depth?.kind === "trypsin-start") {
      clip?.pause();
      study(
        depth.blocked
          ? variant(depth, "", depth.target)
          : depth.parent.startsWith("proteolysis")
            ? depth.parent
            : address("proteolysis", view),
      );
      expand(false);
      return;
    }
    if (depth?.kind === "proteolysis") {
      run(false);
      expand(false);
      if (focus === "pancreas") select("gut");
      study(address("pept1", view + (focus === "pancreas" ? "~pancreas" : "")));
      pick("proteinUptake");
      return;
    }
    if (depth?.kind === "reflux") {
      clip?.pause();
      study(depth.parent.startsWith("cutaway") ? depth.parent : "cutaway~~entry");
      return;
    }
    if (depth?.kind === "collecting" && depth.targetGroup === "gate") {
      navigateStudy(address("water-crossing", view));
      return;
    }
    if (depth?.kind === "water-crossing") {
      navigateStudy(depth.blocked ? depth.parent : address("pore", view));
      return;
    }
    if (depth?.kind === "v2") {
      clip?.pause();
      study(address("pore", view));
      return;
    }
    if (
      depth?.kind === "collecting" &&
      ((depth.targetGroup ?? depth.target) === "gate" || depth.target === "cell" || depth.target === "return")
    ) {
      run(false);
      study(address("pore", view));
      return;
    }
    if (
      depth?.kind === "nephron" &&
      (depth.target === "gate" || depth.target === "duct" || depth.targetGroup === "gate")
    ) {
      study(address("collecting", view, depth.targetGroup === "gate" ? depth.target : ""));
      return;
    }
    if (depth?.kind === "chromaffin") {
      if (depth.blocked) {
        study(address("chromaffin", depth.parent, depth.target));
        return;
      }
      clip?.pause();
      select("heart");
      study(address("rhythm", view));
      pick("heartRate");
      expand(false);
      return;
    }
    if (depth?.kind === "adrenal") {
      const kidneys = depth.metrics.includes("aldo");
      select(kidneys ? "kidneys" : "heart");
      study(kidneys ? address("nephron", view, "duct") : "activity");
      pick(kidneys ? "kidneySodium" : "heartRate");
      expand(false);
      return;
    }
    if (depth?.kind === "pituitary") {
      if (position?.path.label === "Cooling" && !position.detour)
        return takeStop(readPath("heat", false, "Cooling.recovery")!, false, true);
      select("kidneys");
      study(address("nephron", view, "gate"));
      pick("adh");
      expand(false);
      return;
    }
    if (depth?.kind === "amylase") {
      clip?.pause();
      select("gut");
      study(address("pan-amylase", view));
      return;
    }
    if (depth?.kind === "pan-amylase") {
      clip?.pause();
      if (depth.blocked) {
        study(enzymeAddress(depth, false));
        return;
      }
      if (focus === "pancreas") select("gut");
      study(address("brush", view + (focus === "pancreas" ? "~pancreas" : "")));
      return;
    }
    if (depth?.kind === "glut2") {
      navigateStudy(depth.parent);
      return;
    }
    if (depth?.kind === "brush") {
      clip?.pause();
      if (depth.blocked) {
        study(sodiumAddress(depth, false));
        return;
      }
      if (heldBrush(depth.parent)) {
        navigateStudy(depth.parent);
        return;
      }
      study(address("villus", view, "uptake"));
      pick("absorption");
      return;
    }
    if (depth?.kind === "smell-contact" || depth?.kind === "smell-bulb" || depth?.kind === "smell-relay") {
      clip?.pause();
      study(depth.parent);
      return;
    }
    if (depth?.kind === "taste-bud") {
      clip?.pause();
      study(address("taste-path", view));
      return;
    }
    if (depth?.kind === "taste-path" || depth?.kind === "smell-cells") {
      clip?.pause();
      study(depth.parent);
      return;
    }
    if (depth?.kind === "air-entry") {
      if (depth.parent.startsWith("lung-loop~") || depth.parent.endsWith("~FJ2541~body")) {
        backTo(depth.parent);
        return;
      }
      if (depth.bronchus) study("activity~" + (depth.target || depth.bronchus));
      else if (depth.target === "left-main" || depth.target === "right-main")
        study("activity~" + (depth.target === "left-main" ? "FJ2450" : "FJ2539"));
      else study(depth.parent.startsWith("activity") ? depth.parent : "activity");
      return;
    }
    if (depth?.kind === "flavor") {
      clip?.pause();
      backTo(
        !depth.target || depth.target === "tongue"
          ? address("taste-bud", view)
          : depth.target === "smell" || depth.target === "nerve"
            ? address("smell-cells", view)
            : depth.parent,
      );
      return;
    }
    if (depth?.kind === "salivary") {
      const first = studyFor("stomach", depth.parent, id, mixed);
      clip?.pause();
      if (first?.kind === "chew") navigateStudy(chewAddress(first, "cheek", "saliva"));
      else navigateStudy(depth.parent);
      return;
    }
    if (depth?.kind === "chew") {
      clip?.pause();
      startSwallow(view);
      return;
    }
    if (depth?.kind === "heme") {
      study(address("hemoglobin", view));
      return;
    }
    if (depth?.kind === "island") {
      study(address("heme", view));
      return;
    }
    if (depth?.kind === "marrow") {
      study(address("island", view));
      return;
    }
    if (depth?.kind === "iron-export") {
      if (depth.blocked) {
        study(exportAddress(depth, false));
        return;
      }
      clip?.pause();
      select("bones");
      study(address("marrow", view));
      return;
    }
    if (depth?.kind === "clearance") {
      study(address("iron-export", view));
      return;
    }
    if (depth?.kind === "slit") {
      study(address("clearance", view));
      return;
    }
    if (depth?.kind === "splenic") {
      study(address("slit", view));
      return;
    }
    if (landmarkView) {
      if (preview) choose(null);
      else if (focus === "thymus") study(address("thymus", view));
      else if (focus === "pineal") study(address("night", view));
      else if (focus === "parathyroids") study(address("parathyroid", view, glandTarget(view)));
      else if (focus === "thyroid") study(address("thyroid", view, glandTarget(view)));
      else if (focus === "pituitary") study(address("pituitary", view));
      else if (focus === "adrenals") study(address("adrenal", view));
      else if (focus === "spleen") study(address("splenic", view));
      else if (focus === "gallbladder") study(address("biliary", view, "reservoir"));
      else inspect(focus, true);
      return;
    }
    if ((bending || leg || sight || hearing) && depth) {
      backTo(depth.parent);
      expand(false);
      return;
    }
    if (later && depth) {
      // Leave the later experiment from any scale. Back in the scene
      // still moves one level at a time and retains the later clock.
      let next = depth.parent;
      while (
        next.startsWith("crista~") ||
        next.startsWith("colon-wall~") ||
        next.startsWith("flora~") ||
        next.startsWith("colon~") ||
        next.startsWith("colon-path~") ||
        next === "colon" ||
        next === "colon-path"
      ) {
        next = studyFor(focus, next, id, mixed)?.parent || "large";
      }
      study(next);
      expand(false);
      return;
    }
    if (swallowing) {
      const target = replay.filling ? (depth?.target ?? "") : "";
      const outside = target ? address("cutaway", "", target) : "cutaway";
      if (replay.inside && depth) {
        const destination = variant({ ...depth, kind: "cutaway", parent: outside }, "pool", target);
        enterInside.current?.prepare(destination);
        study(destination);
      } else study(outside);
      seek(0);
      pick(id === "drink" ? "water" : "stomach");
      expand(false);
      return;
    }
    if (depth?.kind === "lipase-cut") {
      if (toLipids) {
        const destination = toLipids.path.stops[toLipids.index].view;
        takeStop(toLipids);
        enterInside.current?.prepare(destination);
        clockFor(replays, studyFor("gut", destination, id, mixed), false)?.seek(0.075);
        expand(false);
        return;
      }
      const drop = studyFor(focus, depth.parent, id, mixed);
      if (drop) study(targetAddress(drop, "products"));
      expand(false);
      return;
    }
    if (secretions && !mixed) {
      choose("gut");
      study("passage");
      expand(false);
      return;
    }
    if (depth?.kind === "biliary" && mixed) {
      study(address("mixing", view));
      pick("fatSplit");
      expand(false);
      return;
    }
    if (atGuidedDrop) {
      takeStop({ path: position.path, index: position.index + 1 }, false, true);
      return;
    }
    if (secretions && mixed) {
      choose("gut");
      saveMetric("fatUptake");
      study("villus~passage~lymph");
      pick("fatUptake");
      expand(false);
      return;
    }
    if (fatPath) {
      study(address(fatPath, view));
      pick(fatPath === "lymph" ? "lymphOutflow" : "fatReserve");
      expand(false);
      return;
    }
    if (depth?.kind === "adipose") {
      choose(null);
      return;
    }
    if (!next) {
      returnToBodyOnOverview();
      return;
    }
    // Follow starts at this minute. First sip and direct organ
    // inspection remain independent of the guide.
    if ((id === "meal" || id === "drink") && !focus && !position && !watch && next[0] === "stomach") {
      const start = pathSelection(id, mixed, "stomach", "cutaway", following, false);
      if (start.index >= 0) {
        takeStop(start);
        return;
      }
    }
    choose(next[0]);
    if (id === "heat" && next?.[0] === "skin") study("sweat");
    if (id === "run" && next?.[0] === "vessels") study("delivery");
    if (id === "run" && (next?.[0] === "heart" || next?.[0] === "lungs")) study("activity");
    if (next?.[0] === "stomach") study("cutaway");
    if (next?.[0] === "gut") {
      if (following === "Protein") saveMetric("proteinUptake");
      study(
        following === "Fat"
          ? "villus~passage~lymph"
          : following === "Protein"
            ? "villus~passage~uptake"
            : "passage",
      );
    }
    if (next?.[0] === "kidneys") study("kidney");
    if (next?.[0] === "bladder") study("reservoir");
    if (id === "meal" && next?.[0] === "pancreas") study("islet");
    if (id === "meal" && next?.[0] === "liver") study("lobule");
    if (id === "meal" && next?.[0] === "muscle") study("reserve~inside");
    pick(next[1]);
  }
  const shares = depth
    ? []
    : inPlace?.kind === "reservoir"
      ? bladderAmounts
      : balance(
          id,
          preview && !(id === "drink" && inPlace?.kind === "kidney") ? null : focus,
          data.frames[i],
          wholeMetric,
        );
  const pickingOnBody = !focus || preview;
  const linked = !focus && (id !== "heat" || waterOverview);
  const labels = usual ? ["Usual sensitivity", "Half sensitivity"] : comparison(data);
  const foldMetric =
    depth?.mealSample &&
    !depth.transfer &&
    (depth.targetGroup === "villi" ||
      depth.target === "villi" ||
      depth.target === "uptake" ||
      depth.target === "blood")
      ? uptakeKinds[depth.mealSample].metric
      : undefined;
  const sampleReading =
    (foldMetric && depth?.metrics.includes(foldMetric) ? foldMetric : undefined) ??
    (selectedSection?.key === "filter" && waterRate(wholeMetric) ? wholeMetric : selectedSection?.metric) ??
    (sample?.study.target ? siteTrace(sample.study) : undefined);
  const gutHere =
    preview && bowel && !position && !selectedSection ? bowelNow(view, data.frames[i], bowel) : undefined;
  const k = releaseChart
      ? releaseChart.release
      : sampleReading
        ? sampleReading
        : gutHere && (watchHome || maximized || !metric || !keys.includes(metric))
          ? gutHere.metric
          : (delivery || pouchSurface) && metric === wholeMetric
            ? keys[0]
            : metric &&
                ((recordShown && metric === "glucose") ||
                  keys.includes(metric) ||
                  (!waterOverview && shares.some(([key]) => metric === key)))
              ? metric
              : oxygenOverview
                ? "content"
                : linked
                  ? keys.includes(p.focus)
                    ? p.focus
                    : keys[0]
                  : keys[0],
    frame = data.frames[i],
    ref = data.reference[i],
    normal = usual ? frame : ref,
    reduced = usual ? ref : frame,
    desc = readings[k];
  const storePair =
    depth?.kind === "insulin-stores" && data.peripheral?.trial === data.trial
      ? data.peripheral.frames
      : undefined;
  const muscleRing = onMuscle && !pairMode ? pairedRing(normal, reduced, heldGlucose) : undefined;
  // At the muscle stop compare the same address in the two membrane
  // patches. Preserve a deliberately picked ring across meal minutes.
  const routeSugar =
    signalReplay.active && signalReplay.stage.metric === "action" && compareInsulin
      ? (sampleAtSite(signalReplay.site ?? "") ?? pairedRing(normal, reduced))
      : undefined;
  const ringHere = !!muscleRing && heldGlucose?.id === muscleRing.id;
  const urineCharts =
    waterBalance === "kidneys" && data.trial === "filtration" && (k === "urine" || k === "bladder");
  const waterRates = !urineCharts && !step && !focus && !watch && id === "drink" && k === "urine";
  const bilePair =
    (pouchSurface || depth?.kind === "bile-pouch" || depth?.kind === "biliary") &&
    (k === "bileStore" || k === "bileRelease");
  const portalPair = id === "meal" && (k === "portal" || k === "taggedPortal");
  const pumpSplit = !step && !focus && !oxygenOverview && showPump(data, k);
  const samplesShown = recordShown && k === "glucose" && !pending;
  const currentSample = samplesShown ? sampledTimes(data).find((s) => s.index === i) : undefined;
  const insideBeat = usesHeartbeat(depth?.kind);
  const destination = replayHome && replayTo && i < replayTo.until ? replayTo.until : undefined;
  const replayTime = timeLabel(data.frames[destination ?? i].time);
  const replayAction =
    destination !== undefined ? "Return to " + replayTime : "Replay from start to " + replayTime;
  const selectedBite =
    !pending &&
    !preview &&
    id === "meal" &&
    (depth?.kind === "cutaway" || depth?.kind === "antrum") &&
    depth.targetGroup === "meal";
  // At the end of filling the meal is at minute zero. Let the
  // visitor watch the food separate without changing seats or losing
  // a selected bite. The local contraction has its own play control.
  // Show the selected bite's own breakup from either viewing distance.
  // Keep a running whole-meal preview on its original clock even as the
  // selected bite crosses the first frame of its shorter interval.
  const biteInterval =
    selectedBite &&
    ((depth.kind === "antrum" && !depth.submerged) ||
      (depth.kind === "cutaway" && depth.lumen && depth.arrival === undefined))
      ? breakupInterval(data.frames, depth.target)
      : undefined;
  const earlyMeal =
    id === "meal" &&
    !pending &&
    !preview &&
    i < mixingStop &&
    (!biteInterval || i < biteInterval.from || breakup?.wave !== undefined) &&
    (!play || !!breakup) &&
    ((depth?.kind === "cutaway" &&
      depth.lumen &&
      depth.arrival === undefined &&
      (!depth.target || selectedBite)) ||
      (depth?.kind === "antrum" && !depth.submerged && !depth.target));
  const splitTime = earlyMeal ? { from: 0, to: mixingStop, ms: 258 } : biteInterval;
  const moments =
    depth?.biteProtein && selectedBite
      ? [0, 12, 24, 45, 70].map((minute) => {
          const at = Math.round((steps * minute) / experiments.meal.minutes);
          return {
            at,
            name: minute === 0 ? "Start" : minute + " min",
            clock: "",
            note: "Compare the protein left in the stomach at this minute.",
          };
        })
      : selectedBite
        ? biteMoments(data.frames, depth.target)
        : insideBeat && id !== "run" && data.trial !== "walk"
          ? [0, steps / 2, steps].map((at) => ({
              at,
              clock: timeLabel(data.frames[at].time),
              name: at === 0 ? "Start" : (experiments[data.id].minutes * at) / steps + " min",
              note: "",
            }))
          : (pouchSurface || (!focus && !watch && !step)) && !pending
            ? experimentMoments(data, k)
            : [];
  const momentNote = !insideBeat && !play ? moments.find((m) => m.at === i)?.note : undefined;
  const readingName = (m: Metric) =>
    m === "content" && (depth?.kind === "air-sac" || depth?.kind === "alveoli" || depth?.lungCell)
      ? "O₂ leaving lungs"
      : delivery && (m === "taggedPortal" || m === "proteinPortal")
        ? "Portal vein"
        : transfer && m === "mealLiver"
          ? "Stored in liver"
          : transfer && m === "mealMuscle"
            ? "Stored in muscle"
            : gutHere?.metric === m && m === bowel?.crossing
              ? "Whole gut uptake"
              : m === bowel?.incoming
                ? "From stomach"
                : m === bowel?.crossing
                  ? m === "fatUptake"
                    ? "Into lymph"
                    : "Across lining"
                  : hormoneOverview && m === "mealMuscle"
                    ? "Meal sugar in muscle"
                    : mixed && m === "emptying"
                      ? "Carbs leaving"
                      : mixed && m === "absorption"
                        ? "Carb uptake"
                        : depth && focus === "gut" && (m === "drinkOutflow" || m === "emptying")
                          ? "From stomach"
                          : readings[m][0];
  const noInterval = intervalMetric(k) && i === 0;
  const delta = Number(display(frame, k)) - Number(display(ref, k)),
    n = Number(delta.toFixed(desc[2]));
  const massGap = desc[1] === "g" ? frame[k] - ref[k] : undefined;
  const pauseClocks = () => {
    run(false);
    enterInside.current?.pauseRoute();
    clip?.pause();
    if (swallowing || swallowSample) replay.seek(replay.frame);
    if (hearing) sound.run(false);
    if (sight) light.seek(light.f.time);
    if (involuntary) tap.seek(tap.f.time);
    else if (bending) armCurl.seek(armCurl.bend);
    else if (leg) knee.seek(knee.f.flexion);
    if (later) passage.seek(passage.minute);
  };
  function changeEmptying(scan: boolean | null) {
    pauseClocks();
    compare(scan === null ? null : scan ? "retention" : "free-emptying");
  }
  // An example can include a fictional finding. A local visit keeps the
  // observations and selected anatomy already under inspection.
  function visitAddress(d: Destination) {
    if (d.preset === "airway-tree" && focus === "lungs") {
      if (view.startsWith("activity~") && view.split("~")[2] === "wall") return view;
      const branch = airwayOrigin(view);
      if (branch) return "activity~" + branch + "~wall";
    }
    if (d.preset === "pituitary-release") {
      if (depth?.kind === "adh-release") return view;
      const chosen =
        depth?.kind === "pituitary" && depth.targetGroup === "axon" ? view : "pituitary~~neuron-3";
      return endingView(chosen, frame);
    }
    if (d.preset === "water-uptake") {
      if (depth?.kind === "water-crossing") return view;
      if (depth?.kind === "collecting")
        return address(
          "water-crossing",
          depth.targetGroup === "gate" ? view : address("collecting", depth.parent, "aqp2-20"),
        );
      if (depth?.kind === "pore" && depth.parent.startsWith("water-crossing~")) return depth.parent;
    }
    if (d.preset === "renal-adh") {
      if ((depth?.kind === "adh-release" && !depth.blocked) || depth?.kind === "collecting")
        return address("v2", view);
      if (depth?.kind === "v2") return view;
    }
    if (d.preset === "living-bend" && id !== "meal") return "tunnel~passage";
    if (d.preset === "villus-glucose") return referenceView(d)!;
    if (d.preset === "cheek-opening") return sameBite(depth, referenceView(d)!);
    if (d.preset === "fundus") {
      if (depth?.kind === "focus") return address("fundus", view);
      if (depth?.kind === "cones") return depth.parent;
      if (depth?.kind === "cone-signal") return studyFor("brain", depth.parent, id)?.parent ?? d.view;
    }
    if (d.preset === "cones") {
      if (depth?.kind === "fundus") return address("cones", view);
      if (depth?.kind === "cone-signal") return depth.parent;
    }
    if (d.preset === "cone-signal" && depth?.kind === "cones") return enterCone(view);
    if (focus === "lungs" && (d.preset === "pleura" || d.preset === "film")) {
      const here = depth?.kind === "pleural-film" ? depth.parent : view;
      const root = here.startsWith("pleura~") ? studyFor("lungs", here, id)?.parent : here;
      if (root && ribTarget(root) !== undefined)
        return d.preset === "pleura"
          ? address("pleura", root)
          : address("pleural-film", address("pleura", root, "film"));
    }
    if (depth?.kind === "gastric-fluid" && d.view.startsWith("gastric-fluid~")) {
      if (d.preset === "mucus-pulse")
        return depth.byGel ? view : variant({ ...depth, parent: view }, "gel", "");
      return depth.byGel ? depth.parent : view;
    }
    if (depth?.kind === "flora" && d.view.startsWith("flora~")) {
      if (d.preset === "fibre-fuel")
        return depth.fuelStep ? view : variant({ ...depth, parent: view }, "product", "");
      return depth.fuelStep ? depth.parent : view;
    }
    if (depth?.kind === "filter-wall" && d.view.startsWith("filter-wall~")) {
      if (d.preset === "renal-glucose")
        return depth.filterTrack === "glucose" ? view : variant(depth, "glucose", "");
      return depth.filterTrack ? variant(depth, "", depth.target) : view;
    }
    if (focus === "gallbladder" && depth?.kind === "bile-pouch") {
      if (d.preset === "inside-bile") return depth.lumen ? view : address("bile-pouch", view);
      if (d.preset === "bileStore") return depth.lumen ? depth.parent : view;
      if (d.preset === "bileRoute" && depth.lumen) return address("bile-route", view);
    }
    if (d.preset === "bile-channel" || d.preset === "cellBile" || d.preset === "pumpBile") {
      if (depth?.kind === "bsep" && d.preset !== "bile-channel")
        return d.preset === "cellBile" ? depth.parent : view;
      const trace =
        depth?.kind === "canaliculus"
          ? depth.parent
          : depth?.kind === "sinusoids"
            ? variant(depth, "trace", "canal-" + (depth.canal ?? 2))
            : address(
                "sinusoids",
                depth?.kind === "liver-cut" ? view : id === "meal" ? "portal-glucose" : "liver-cut",
                "canal-2",
              ) + "~trace";
      if (d.preset === "bile-channel") return trace;
      const groove = depth?.kind === "canaliculus" ? view : address("canaliculus", trace);
      return d.preset === "pumpBile"
        ? pumpStructure(groove, depth?.kind === "canaliculus" && !!depth.blocked)
        : groove;
    }
    if (d.preset === "sinusoid-current") {
      if (depth?.kind === "sinusoids")
        return variant(
          depth,
          "inside",
          depth.lobularCell
            ? "cell-" + depth.lobularCell.index
            : depth.target === "artery"
              ? "cell-1"
              : "cell-0",
        );
      const from =
        depth?.kind === "liver-cut"
          ? view
          : id !== "meal" || nutrient === "Fat"
            ? "liver-cut"
            : nutrient === "Protein"
              ? "portal-amino"
              : "portal-glucose";
      return address("sinusoids", from, "cell-0") + "~inside";
    }
    if (focus === "muscle" && d.region === "muscle") {
      const source = muscleSource(view);
      if (d.view.startsWith("fibres~")) {
        const from = depth?.kind === "fibres" ? depth.parent : source;
        const target =
          d.preset === "muscle-passage" ? "carrier-" + (carrierId(depth?.target ?? "") || 1) : "";
        if (from) return address("fibres", from, target);
      }
      const local = muscleDestination(d.view, source);
      if (local) return local;
    }
    if (focus === "lungs" && d.region === "lungs" && /^(bronchiole|alveoli)(~|$)/.test(d.view)) {
      // Keep the chosen side of the bronchial tree and the existing
      // cilia setting when changing scale in this airway.
      const here = depth?.kind === "air-sac" ? depth.parent : view;
      const duct = here.startsWith("alveoli") ? studyFor("lungs", here, id) : null;
      const source = duct?.parent ?? here;
      const local = source.startsWith("bronchiole") ? studyFor("lungs", source, id) : null;
      const branch =
        local?.parent ?? (source.startsWith("activity~") || source.startsWith("air-entry~") ? source : "");
      if (branch) {
        const target = d.preset === "riding-dust" ? "dust-33" : "";
        const tube = local
          ? variant(local, ciliaSetting(local.ciliaAt), target)
          : address("bronchiole", branch, target);
        if (d.view.startsWith("bronchiole")) return tube;
        const from = local ? source : tube;
        const pocket = d.preset === "pocket-rim" ? "pocket-" + (pocketId(duct?.target ?? "") || 17) : "";
        return address("alveoli", from, pocket);
      }
    }
    if (d.preset === "toMuscle" && focus === "muscle") return address("muscle-amino", view || "activity");
    if (d.preset === "proteinLink" && focus === "muscle") return address("ribosome", view || "activity");
    if (d.preset === "palm" || d.preset === "elbow") {
      if (depth?.elbow?.turn !== undefined) return depth.parent;
      const src = (focus === "muscle" || focus === "bones") && inArm(movingAttachment(view, pullSite));
      const from = src
        ? address("elbow", view + (preview ? "~body" : ""), src.target)
        : depth?.elbow
          ? view
          : address("elbow", "inside");
      return d.preset === "palm" ? address("elbow", from) + "~~turn" : from;
    }
    if (d.preset === "crossing" && depth?.kind === "colon-wall" && !depth.waterStep && !depth.mucusStep)
      return variant({ ...depth, parent: view }, "cross", "");
    if (d.preset === "colonWall" && (depth?.waterStep || depth?.mucusStep)) return depth.parent;
    if (d.preset === "drops" && depth?.kind === "mixing") return variant(depth, "pair", "");
    if (d.preset === "split" && depth?.kind === "mixing") return address("lipase-cut", view);
    if (d.preset === "valveJoin" && depth?.kind === "lymph") return address("lymph-valve", view);
    if (
      d.preset === "submerged" &&
      depth &&
      !depth.submerged &&
      (depth.kind === "antrum" || (depth.kind === "cutaway" && depth.lumen))
    )
      return variant({ ...depth, kind: "antrum", parent: view }, "below", "");
    if (depth?.submerged && d.preset === "cavity" && depth.parent.startsWith("cutaway~")) return depth.parent;
    if (d.preset === "stream" || d.preset === "perfusion") {
      const current = depth?.kind === "coronary-bed" ? studyFor("heart", depth.parent, id) : depth;
      const section =
        current?.kind === "coronary-slice"
          ? current
          : studyFor("heart", address("coronary-slice", focus === "heart" ? view : "surface~lad"), id)!;
      if (d.preset === "stream") return coronaryAddress(section, true);
      return address("coronary-bed", coronaryAddress(section));
    }
    if (d.view.startsWith("reflux~")) {
      const wall = d.preset === "coating";
      const active = depth?.esophagus;
      const origin =
        focus === "stomach" && ["swallow", "cutaway", "esophagus"].includes(view.split("~")[0])
          ? view
          : "cutaway~~entry";
      const section = depth && active ? depth : studyFor("stomach", address("reflux", origin), id)!;
      return variant(
        section,
        (active?.kind ?? "probe") + (wall ? "-wall" : ""),
        section.target === "break" ? "lining" : section.target,
      );
    }
    if (depth?.kind === "colon-path" && d.preset === "ride" && !depth.lumen)
      return variant({ ...depth, parent: view }, "inside", "");
    if (depth?.kind === "colon-path" && depth.lumen && d.view === "colon-path~large") return depth.parent;
    return nerveVisit(depth, sameBite(depth, d.view));
  }
  function visitScene(d: Destination, here: boolean) {
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
    const preserveBones = focus === "bones" && (d.preset === "elbow" || d.preset === "palm");
    choose(preserveBones ? "bones" : d.region);
    // An inspection reached directly from a response has no intermediate
    // body selection. A related view inherits that same way back.
    if (here && (!watch || preview || entered)) {
      rememberEntry(entered ?? focus);
      if (preview) enteredPatch.current = bodySelection;
    }
    const next = visitAddress(d);
    study(next);
    if (d.preset === "sinusoid-current" && !depth?.lobularCell) {
      const entry = studyFor("liver", next, id, mixed);
      const cell = entry?.lobularCell;
      if (cell) {
        // Start a new visit at a join. Reopening the same route must
        // keep its own position, even when the artery was chosen.
        const join = cell.inlets.reduce((a, b) => (Math.abs(a.at - 0.48) < Math.abs(b.at - 0.48) ? a : b));
        clockFor(replays, entry, false)?.seek(join.at);
      }
    }
    enterInside.current?.prepare(next, false, sceneKey(d));
    if (d.preset === "filling") replay.arrive();
    else if (d.view === "swallow") {
      replay.lookAt("throat");
      if (!swallowing) replay.seek(42);
    }
  }
  function takeStop(place: PathPosition, alreadyHere = false, resume = false, ride = false) {
    const { path, index } = place,
      label = path.label;
    const { region, metric } = path.stops[index];
    let destination = path.stops[index].view;
    pauseClocks();
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
    if (!alreadyHere && label === "Oxygen") {
      if (throughHeart && destination === "delivery") return rideFromHeart(false);
      if (depth?.musclePower !== undefined && destination.startsWith("fibres~")) {
        let fibre = depth.parent;
        for (let n = 0; n < 2 && !fibre.startsWith("fibres~"); n++) fibre = unpackStudy(fibre).parent;
        if (fibre.startsWith("fibres~") && carrierId(unpackStudy(fibre).target)) {
          animate(false);
          return navigateStudy(fibre);
        }
      }
      if (depth?.kind === "fibres" && carrierId(depth.target) && destination.startsWith("mitochondrion~")) {
        animate(false);
        return navigateStudy(address("mitochondrion", view, "water"));
      }
      if (
        destination === "delivery" &&
        depth?.kind === "fibres" &&
        heldCircuit(depth.parent) &&
        circuitSource(view)
      )
        return navigateStudy(depth.parent);
      if (guidedBlood && clip) {
        if (region === "heart") {
          if (bloodLocation !== "left") clip.seek(atriumAt);
          return inspectCircuit(false);
        }
        if (destination.startsWith("fibres~")) {
          if (bloodLocation !== "muscle") clip.seek(thighAt);
          return inspectCircuit(false);
        }
      }
    }
    if (alreadyHere) {
      setPathTag(pathAt(place));
      return;
    }
    // Enter a guided meal scene on a held frame. The short replay and
    // the experiment clock can then be played separately.
    if (label === "Carbs" || label === "Protein" || label === "Water" || label === "Cooling") animate(false);
    const saved = resume ? lastStop.current.get(pathAt(place)) : undefined;
    choose(saved?.region ?? region);
    setPathTag(pathAt(place));
    const response =
      label === "ADH" ||
      label === "Insulin" ||
      label === "Oxygen" ||
      (label === "Cooling" && ["response", "release", "recovery"].includes(path.stops[index].key ?? ""));
    setWatch(response);
    const record =
      label === "Protein"
        ? "proteinUptake"
        : label === "Fat"
          ? "fatUptake"
          : response
            ? label === "Oxygen"
              ? "content"
              : label === "Insulin"
                ? "insulin"
                : "adh"
            : label === "Carbs"
              ? "absorption"
              : null;
    if (path.stops[index].key === "delivery" && metric) {
      saveMetric(metric);
      pick(metric);
      enterInside.current?.openBlood(ride);
      return;
    }
    if (destination === "absorption-route" && metric) {
      if (label === "Fat" && !saved) enterInside.current?.prepare("duct-route");
      const site =
        label === "Water" && depth?.kind === "body-water"
          ? territoryIn(depth.parent)
          : saved
            ? territoryIn(saved.view)
            : undefined;
      previewAt(true);
      saveMetric(metric);
      pick(metric);
      study(branchView(site));
      return;
    }
    saveMetric(record);
    if (cellStop?.path === path && cellStop.index === index && clip) {
      animate(false);
      const inside = studyFor("gut", cellStop.view, id, mixed);
      const arrival = clockFor(replays, inside, false);
      if (ride && rideVillus && arrival) {
        arrival.seek(outflowStart);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) arrival.playTo(1, outflowSpeed);
      } else arrival?.seek(clip.current);
      enterInside.current?.prepare(cellStop.view, false, "track-absorption");
      study(cellStop.view);
      pick(metric ?? record);
      return;
    }
    if (region) {
      if (destination === "swallow~body") replay.start();
      // Next from the moving blood map and Enter muscle should agree.
      // Return to that same replay even after a detour into a chamber.
      const arrival =
        region === "muscle" &&
        position?.path === path &&
        path.stops[position.index].key === "delivery" &&
        index === position.index + 1;
      let prior =
        saved?.view ??
        (arrival ? (label === "Protein" ? "muscle-amino~blood-trip" : "reserve~blood-trip") : undefined);
      if (label === "Cooling") {
        const stop = path.stops[index];
        if (
          ((position?.path === path && !position.detour) || (!position && stop.key === "balance")) &&
          depth
        ) {
          const target = sweatDestination(view, stop, prior);
          const fresh = (position?.index ?? -1) < index && target !== prior;
          prior = target;
          if (fresh && (stop.key === "coil" || stop.key === "duct")) {
            const flow = clockFor(replays, studyFor("skin", target, id, mixed), false);
            flow?.seek(stop.key === "coil" ? 0.067 : 0.088);
            if (ride && !matchMedia("(prefers-reduced-motion: reduce)").matches) flow?.playTo(0.94);
          }
          if (fresh && stop.key === "pore") enterInside.current?.prepare(target, false, "pore-arrival");
          const fate = unpackStudy(target).sample;
          if (fresh && (fate === "drying" || fate === "sliding")) {
            const play = ride && !matchMedia("(prefers-reduced-motion: reduce)").matches;
            enterInside.current?.prepare(target, false, play ? "bead-start" : "bead-held");
            if (play) animate(true);
          }
        }
        if (metric === "skinFlow") enterInside.current?.prepare(prior ?? destination, false, "skin-supply");
        if (destination === "sweat") enterInside.current?.prepare(prior ?? destination, false, "skin-gland");
      }
      if (label === "Water" && position?.path === path && !position.detour && depth) {
        // Carry the actual section forward. An illustrative nephron
        // has no known side, so its route reaches the inlet pair.
        const throughKidney = destination === "kidney" && depth.kind === "nephron";
        const throughTube = path.stops[index].key === "ureter" && depth.kind === "kidney";
        if (throughKidney || throughTube) {
          const section = depth.parent.split("~")[0] === "kidney" ? depth.parent : "kidney";
          destination = throughTube
            ? address("ureter", view)
            : renalIllustration()
              ? section
              : (atCup && enterInside.current?.drainageView()) || drainageAddress(section);
          if (prior !== destination) prior = undefined;
          const trip = studyFor("kidneys", destination, id, mixed);
          const walk = clockFor(replays, trip, false);
          if (walk) {
            const until = throughTube ? 0.91 : 0.883;
            if (!prior || (ride && walk.current >= until))
              walk.seek(throughTube ? 0.14 : trip?.renalTrip?.duct ? 0.26 : 0.105);
            if (ride) walk.playTo(until);
          }
          animate(false);
        } else if (destination === "reservoir" && depth.kind === "ureter") {
          destination = address("reservoir", view, ureterDestination(depth));
          if (!prior || unpackStudy(prior).parent !== view)
            enterInside.current?.prepare(destination, false, "urine-arrival");
          if (!prior || unpackStudy(prior).parent !== view) prior = undefined;
        } else if (destination.startsWith("nephron~") && depth.kind === "kidney") {
          if (depth.renalTrip?.duct) {
            enterInside.current?.restoreTip();
            prior = depth.parent;
          } else if (!prior) destination = address("nephron", depth.renalTrip ? depth.parent : view);
        } else if (
          (destination === "kidney" && depth.kind === "ureter" && depth.parent.startsWith("kidney")) ||
          (path.stops[index].key === "ureter" &&
            depth.kind === "reservoir" &&
            depth.parent.startsWith("ureter~"))
        ) {
          prior = depth.parent;
        }
      }
      if (label === "Water" && path.stops[index].key === "pool" && isDrainage(view)) {
        destination = address("body-water", view);
        if (prior && unpackStudy(prior).parent !== view) prior = undefined;
      }
      if (label === "Oxygen" && region === "lungs" && focus === "lungs") {
        const from =
          destination.startsWith("hemoglobin~") &&
          depth?.kind === "air-sac" &&
          depth.target === "oxygen" &&
          receivingCell
            ? variant(depth, "received", "red-" + receivingCell)
            : view;
        const visit = breathDestination(from, destination, prior);
        if (visit.startsWith("air-sac~") && visit !== prior && depth?.kind !== "hemoglobin")
          enterInside.current?.prepare(visit, false, "branch-sac");
        prior = visit;
      }
      if (label === "Carbs" && destination.startsWith("sinusoids~")) {
        if (depth?.kind === "liver-cut" && depth.portalCargo === "glucose") {
          // Follow the open branch. A stored channel from a different
          // branch must not replace the visitor's new choice.
          destination = lobuleFromSection(depth, view);
          if (prior) {
            const source = unpackStudy(prior);
            const inlet = source.name === "sinusoid-wall" ? unpackStudy(source.parent) : source;
            if (inlet.parent !== view) prior = undefined;
          }
        }
        if (!prior) enterInside.current?.prepare(destination, false, "meal-inlet");
      }
      if (
        label === "Carbs" &&
        destination.startsWith("lobule~") &&
        ((depth?.kind === "sinusoids" && depth.portalCargo === "glucose") ||
          depth?.liverPass?.kind === "glucose")
      ) {
        destination = address("lobule", view);
        if (prior && unpackStudy(prior).parent !== view) prior = undefined;
      }
      // A guided entry can use a particular wet villus in the passage.
      // The view contains its identity, local time and incoming camera.
      // If there is no visible contact, keep the ordinary example.
      if (position?.path === path && index === position.index + 1 && path.stops[index].key === "contact") {
        const site = enterInside.current?.foodSite();
        if (site) {
          lastStop.current.set(pathAt(position), { region: "gut", view: site.fold });
          destination = site.crossing;
          if (prior && unpackStudy(prior).parent !== site.fold) prior = undefined;
        }
      }
      if (!prior && path.stops[index].key === "contact") {
        const crossing = studyFor("gut", destination, id, mixed);
        if (data && crossing?.transfer && crossing.replay && inTransit(data.frames[i], crossing.transfer)) {
          animate(false);
          enterInside.current?.prepare(destination, false, "track-absorption");
          const local = clockFor(replays, crossing, false);
          // Carry sugar through the lining on a first forward visit.
          // Stop at the start of Ride with blood, keeping the meal held.
          if (
            local &&
            label === "Carbs" &&
            crossing.transfer === "glucose" &&
            position?.path === path &&
            index === position.index + 1 &&
            depth?.kind === "tunnel" &&
            !depth.transfer &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            local.seek(0);
            local.playTo(outflowStart, 0.68);
          } else
            local?.seek(
              fromCarrier && clip && crossing.transfer === "amino"
                ? pairPhase(clip.current, true)
                : crossing.atTip && crossing.transfer === "glucose"
                  ? 0.25
                  : crossing.replay.start,
            );
        }
      }
      if (!prior && destination === "tunnel~passage" && label === "Carbs" && depth?.kind === "bend")
        enterInside.current?.prepare(destination, false, "surface-current");
      if (!prior && destination === "antrum~cutaway")
        enterInside.current?.prepare(destination, false, "outlet-open");
      if (!prior && (destination === "bend~antrum!cutaway" || destination === "bend~cutaway"))
        enterInside.current?.prepare(destination, true);
      if (!prior && destination === "bend~cutaway~papilla") enterInside.current?.prepare(destination);
      study(label === "Flavor" ? sameBite(depth, prior || destination) : prior || destination);
    }
    pick(metric ?? record);
  }
  const pulse = "/pulse/?" + query + (view ? "&view=" + encodeURIComponent(view) : "");
  const breathing =
    stage === 0 || (focus === "lungs" && view.split("~")[0] === "activity" && (!preview || !watch));

  const wallTarget = focus === "lungs" && preview && !watch ? ribTarget(view) : undefined;
  const displayView =
    wallTarget ?? (breathing ? (view.split("~")[1] ?? "") : circulation ? (view.split("~")[2] ?? "") : view);
  const currentPart =
    (!step || breathing) &&
    focus &&
    (!preview ||
      (focus === "muscle" && id === "run") ||
      (isLayer(focus) && !watch) ||
      ((focus === "lungs" || focus === "heart" || !!part?.site) && !watch)) &&
    part &&
    (part.id === displayView || part.pieces?.some((p) => p.id === displayView))
      ? part
      : null;
  const attached =
    currentPart?.key === "muscle" && pullSite
      ? pullSites(currentPart.id).find((a) => a.id === pullSite)
      : undefined;
  const nextSection =
    inPlace?.target || inPlace?.kind === "reservoir" ? fromSection(inPlace, view) : undefined;
  const brainInlet = preview && focus === "brain" && currentPart ? fromBrainInlet(currentPart.id) : undefined;
  const direct = brainInlet
    ? { label: "From arch", destination: address("head-supply", view + "~body", brainInlet) }
    : nextSection
      ? { label: nextSection.short, destination: nextSection.view }
      : preview && currentPart
        ? partEntry(focus, currentPart, id, mixed)
        : undefined;
  function returnToBodyOnOverview() {
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
    const origin = homeGuide.current;
    choose(null);
    if (origin && origin.path === position?.path.label) {
      setWatch(origin.watch);
      saveMetric(origin.trace);
      pick(origin.trace);
      showWindows(origin.windows);
    }
  }
  function returnToBody() {
    if (bloodStop && preview && heldBlood !== undefined) return takeStop(position, false, true);
    if (!entered || entered === "body" || !focus) return returnToBodyOnOverview();
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
    if (entered === "stomach" && swallowing && enteredPatch.current === "surface~esophagus") {
      if (replay.arrival) {
        setShowHome(true);
        maximize(false);
      }
      replay.rejoin(depth?.target ?? "");
    }
    // Returning from the same breathing study must not resurrect a
    // discarded belt sample or switch back to the other lung.
    if (
      entered === "lungs" &&
      (signalView(view) || (signalView(enteredPatch.current) && view === "activity"))
    )
      enteredPatch.current = view;
    inspect(entered, true);
    pinSection(pin);
  }
  const emission = preview && focus === "skin" ? chosenSkin(view) : undefined;
  const onVessel = preview && focus === "heart" && !watch ? heartWallId(view) : undefined;
  const siteAction =
    onVessel && branches?.bodySection?.(onVessel)
      ? {
          label: "Open wall",
          open: () => {
            pauseClocks();
            animate(false);
            enter();
            enteredPatch.current = view;
            study(address("vessel-wall", view));
          },
        }
      : emission?.source !== undefined && emission.point
        ? {
            label: "Follow bead",
            open: () => {
              enter();
              study(atEmission(emission.point!, emission.source!, true));
            },
          }
        : emission?.point && onForehead(emission.point) && id === "run"
          ? {
              label: "See beads",
              open: () => {
                enter();
                study(showSkin(view, emission.point, emission.point));
              },
            }
          : swallowSample
            ? {
                label: replay.filling ? "Watch inside" : "Follow swallow",
                open: () => {
                  run(false);
                  replay.seek(replay.frame);
                  if (replay.filling) replay.seeInside(true);
                  else replay.lookAt(replay.inspection?.part?.view ?? "route");
                  enteredPatch.current = view;
                  rememberEntry("stomach");
                  previewAt(false);
                  study(address("swallow", view + "~body", replay.inspection?.part?.id ?? replay.held));
                },
              }
            : preview &&
                id === "drink" &&
                focus === "kidneys" &&
                currentPart?.key === "ureters" &&
                frame.urine > 0
              ? {
                  label: "Ride wave",
                  open: () => {
                    const destination = view + "~activity";
                    run(false);
                    animate(false);
                    enter();
                    enterInside.current?.prepare(destination, false, "urine-ride");
                    study(destination);
                  },
                }
              : direct
                ? {
                    label: direct.label,
                    open: () => {
                      enter();
                      navigateStudy(direct.destination);
                    },
                  }
                : currentPart && facial
                  ? { label: facial.label, open: enterActivity }
                  : currentPart &&
                      focus === "muscle" &&
                      !watch &&
                      (foodAt === "glycogen" || foodAt === "proteinStore")
                    ? {
                        label: foodAt === "glycogen" ? "See glycogen" : "Build protein",
                        open: () => {
                          enter();
                          study(address(foodAt === "glycogen" ? "reserve" : "muscle-amino", view));
                          pick(foodAt === "glycogen" ? "mealMuscle" : "proteinGain");
                        },
                      }
                    : currentPart && focus === "muscle" && id === "run"
                      ? {
                          label: "See oxygen",
                          open: () => {
                            enter();
                            study(address("fibres", view));
                            pick("muscleUse");
                          },
                        }
                      : undefined;
  const bodySelection =
    inPlace ||
    (focus === "skin" && aboutSkin(view)) ||
    (focus === "muscle" && muscleAddress(view)) ||
    (currentPart && (isLayer(focus) || currentPart.site)) ||
    ((focus === "lungs" || focus === "heart") && !watch && (currentPart || view.split("~")[0] === "activity"))
      ? view
      : "";
  const pumping =
    stage === 2 || (focus === "heart" && !step && (!preview || !watch) && view.split("~")[0] === "activity");
  const draining =
    focus === "stomach" &&
    !step &&
    !preview &&
    !depth &&
    view.split("~")[0] === "activity" &&
    (id === "meal" || id === "drink");
  const skinSite = focus === "skin" && !depth ? aboutSkin(view) : undefined;
  const localInfo = swallowSample
    ? replay.inspection?.part
      ? { name: replay.inspection.part.name, text: replay.inspection.part.note }
      : replay.bites?.selected
        ? {
            name: "Bite " + replay.bites.selected,
            text:
              (replay.bites.selected > replay.bites.settled
                ? "These pieces are arriving together through the inlet. Move the slider forward to see where they settle. "
                : "The highlighted pieces arrived in the same mouthful. Watch them shift as another bite joins the pool. ") +
              "Choose Watch inside to inspect this group from the lining. The number marks its order in this example.",
          }
        : {
            name: replay.filling
              ? "Stomach"
              : replay.sequence && replay.phase.place < 0
                ? replay.phase.place < -63
                  ? "Mouth"
                  : "Throat"
                : "Esophagus",
            text: replay.filling
              ? "Each arrival adds to the contents. The replay compresses the intervals between 12 example mouthfuls. It runs before minute zero, keeping your experiment at the selected minute. Choose Watch inside to follow the same arrival at the surface."
              : replay.sequence && replay.phase.place < 0
                ? "Watch the tongue press up against the roof of the mouth. As the airway closes in front, the " +
                  (id === "drink" ? "sip" : "bite") +
                  " passes behind it. Choose Follow swallow for the side view. The experiment clock stays where you left it."
                : "A squeeze follows the " +
                  (id === "drink" ? "sip" : "bite") +
                  " down. The folds flatten ahead of it. The lower ring opens to receive it. Scrub this single swallow before minute zero. Your experiment stays at the selected minute.",
          }
    : (skinSite ??
      (draining
        ? emptyingNote(view, id === "drink")
        : carrying
          ? passageText(view.split("~")[1], frame)
          : pumping
            ? pumpName(view.split("~")[1])
            : whatIsSelected(focus, displayView)));
  const activeView =
    preview || stage >= 0
      ? ""
      : depth?.elbow?.turn !== undefined
        ? "palm"
        : depth?.oilPair
          ? "drops"
          : depth?.cellFuel
            ? depth.cellFuel.cell
              ? "villus"
              : "flora"
            : depth?.waterStep
              ? "crossing"
              : depth?.kind === "tunnel" && depth.transfer === "fat"
                ? "fat-uptake"
                : depth?.submerged
                  ? "submerged"
                  : depth?.esophagus?.wall
                    ? "reflux-wall"
                    : depth?.kind === "coronary-slice" && !depth.lumen
                      ? "coronary-section"
                      : depth?.arrival !== undefined
                        ? "filling"
                        : depth?.kind === "cutaway" && depth.lumen
                          ? "cavity"
                          : depth?.kind === "colon-path" && depth.lumen
                            ? "ride"
                            : (depth?.kind ?? view.split("~")[0]);
  const siteName = swallowing
    ? swallowLocation(replay.zone, replay.phase)
    : (portionPlace(ride) ?? viewedAt(activeView));
  const fermenting = later && passage.f.breakdown > 0;
  const activityCount =
    focus && stage < 0
      ? destinations.filter(
          (d) =>
            nearOrgan(d, focus, activeView) &&
            available(d, id, mixed, trial === "lipase", fermenting) &&
            activeAt(d, frame),
        ).length
      : 0;
  // Uptake on a selected fold names the route. During the crossing the
  // changing step explains what the visitor sees on narrow screens.
  const tracingFold = depth?.transfer && (depth.kind !== "villus" || depth.target === "uptake");
  const inspecting = !tracingFold && !!(depth?.target || currentPart || localInfo || preview || landmarkView);
  const locationInfo =
    !focus && !watch && !step && stage < 0
      ? id === "meal"
        ? mealLocationNote(k, frame)
        : id === "drink" && k === "absorbed"
          ? {
              title: "From gut to blood",
              note:
                frame.absorbed > 0
                  ? display(frame, "absorbed") +
                    " mL have crossed the intestinal wall so far. That water mixes with the water already in your body. The kidneys draw from this whole supply."
                  : "No water from this drink has crossed into blood yet. Advance the time to see uptake begin.",
            }
          : undefined
      : undefined;
  const patchCount =
    branch.tip && currentPart?.key === "bronchi" && !depth ? tissueSites(currentPart).length : 0;
  const airPatch = patchCount ? (selectedPatch(view, patchCount) ?? pinnedPatch(view, patchCount)) : -1;
  const title =
    locationInfo?.title ??
    (airPatch >= 0 ? "Patch " + (airPatch + 1) + " · Air sacs" : undefined) ??
    tissueMatch?.title ??
    transfer?.title ??
    (atStop ? step?.heading : depth?.title) ??
    inPlace?.title ??
    attached?.title ??
    (preview && focus === "lungs" && currentPart?.id.endsWith("FJ2541")
      ? "Nose to windpipe"
      : currentPart?.name) ??
    (wallTarget !== undefined ? (layerName(wallTarget) ?? "Chest wall") : undefined) ??
    localInfo?.name ??
    step?.heading ??
    (focus
      ? organs[focus][0]
      : oxygenOverview
        ? sameTransfer
          ? "How much oxygen is left?"
          : "How much oxygen reaches muscle?"
        : waterOverview
          ? "When do the kidneys save water?"
          : hormoneOverview
            ? signalReplay.active
              ? "Where does insulin go?"
              : k === "portalInsulin" && !pairMode
                ? "How does insulin reach the liver?"
                : k === "liverInsulin" && !pairMode
                  ? "How much insulin gets through?"
                  : "How does insulin affect muscle?"
            : pending
              ? p.question
              : (question(data, frame) ?? p.question));
  // Keep a direct way to the lining after highlighting a local
  // drainage territory. The small-bowel selection and its vessels
  // share the same body pose, meal and time.
  const sourceWall = transfer && territory && !position ? territory : undefined;
  const contextNow =
    gutHere ??
    (sourceWall && transfer
      ? {
          note: transfer.note(frame),
          cue: "From this lining",
          next: "gut" as const,
        }
      : undefined) ??
    (!delivery &&
    preview &&
    focus &&
    !view &&
    !watch &&
    !step &&
    !position &&
    !currentPart &&
    !localInfo &&
    !inPlace
      ? organNow(id, focus, frame, nutrient)
      : undefined);
  const atOrgan = delivery ?? contextNow;
  const relatedOrgan = sourceWall
    ? sectionName[sourceWall]
    : atOrgan &&
      (atOrgan.next === "vessels"
        ? mealRoute(id === "drink" ? "Water" : nutrient).pin
        : gutHere?.nextView
          ? sectionName[gutHere.nextView]
          : organs[atOrgan.next][0]);
  const openRelated = () => {
    if (sourceWall) {
      inspect("gut", true);
      study("surface~" + sourceWall + "~activity");
    } else if (atOrgan?.next === "vessels") inspectRoute(gutHere?.nextView);
    else if (gutHere?.nextView) navigateStudy("surface~" + gutHere.nextView + "~activity");
    else if (atOrgan) inspect(atOrgan.next);
  };
  const branchPatches = !!branch.tip && /~(?:tips(?:-\d+)?|spot-\d+)$/.test(view);
  const extraNote = pairSite === "extra" ? extraReleaseNote(normal, reduced, tissueMatch) : undefined;
  const patchNote =
    airPatch >= 0
      ? "Watch this cluster fill and empty with each breath. It sits beyond the " +
        currentPart!.name.toLowerCase() +
        ". Drag through the breath to compare the patch with the chest. Filling is relative to one full breath with the airway open. This is an illustrated patch."
      : "Each pink cluster represents air spaces beyond a branch. Pick one and drag through a breath. A narrower airway can leave the patch filling as the chest begins to empty. Filling is relative to one full breath with the airway open. The clusters are illustrative.";
  const note = extraNote
    ? extraNote
    : branchPatches
      ? patchNote
      : tissueMatch
        ? matchNote(tissueMatch, normal, reduced, k === "mealMuscle")
        : transfer
          ? transfer.note(frame)
          : oxygenOverview
            ? sameTransfer
              ? "Same effort, same point in a muscle capillary. Gold oxygen leaves each red cell. Blue stays in blood. Slide both cells to Out, then open either sample."
              : oxygenNote(frame)
            : waterOverview
              ? regulationNote(frame, k)
              : selectedMuscle
                ? muscleResponseNote(frame, showingStores) +
                  (ringHere ? " " + muscleRing!.name + " · " + fibreOutcome(frame, muscleRing!).note : "")
                : hormoneOverview
                  ? signalReplay.active
                    ? signalReplay.stage.metric === "mealMuscle" && !addingMealSugar(frame)
                      ? "No new addition is visible at this minute. Move the meal clock to see muscle store sugar. The route slider only moves through the illustrated steps."
                      : signalReplay.stage.metric === "action" && !recruitment(frame, 1).active
                        ? "The purple carriers already at the surface can work at rest. Move the meal clock forward to check when an additional response begins."
                        : signalReplay.stage.metric === "action" && !recruitment(frame, 1).sugar
                          ? "A signal can bring more carriers to the surface before the model shows meal sugar going into muscle storage. The extra gold rings are absent at this minute."
                          : signalReplay.stage.note
                    : compareInsulin
                      ? responseNote(normal, reduced, k, pairMode)
                      : k === "action"
                        ? "Insulin in blood and its effect can differ. Half sensitivity halves the change in action above baseline for a given signal. Blood insulin itself can change."
                        : k === "portalInsulin"
                          ? "Insulin reaches the liver first. The liver removes some of it. Both blood readings use the same reference, the resting arterial level."
                          : "Watch the pancreas release insulin into blood. Compare the signal with muscle’s response. Gold marks sugar. Tap either sample to locate it on the body."
                  : depth || inPlace
                    ? (depth ?? inPlace)?.kind === "reservoir" && emptyAt && !(depth ?? inPlace)?.target
                      ? (emptyMode === "open"
                          ? "Both runs empty at "
                          : (emptyMode === "weak" ? "Weak squeeze" : "Narrow passage") +
                            " leaves " +
                            data.frames[emptyAt].bladder.toFixed(1) +
                            " mL at ") +
                        timeLabel(data.frames[emptyAt].time) +
                        ". Scrub across the mark to see filling resume. Undo removes this event."
                      : (depth ?? inPlace)!.note
                    : currentPart
                      ? wallTarget !== undefined
                        ? ribWork(currentPart.name, wallTarget)
                        : currentPart.key === "muscle" && preview && !watch && foodAt === "glycogen"
                          ? "Gold marks glycogen made from this meal. Open a muscle fibre to follow sugar into a growing branch. The reading combines all skeletal muscles."
                          : currentPart.key === "muscle" && preview && !watch && foodAt === "proteinStore"
                            ? "Gold tracks amino acids from this meal joining muscle protein. Open a fibre to follow them in from blood. The rate covers all skeletal muscles."
                            : focus === "vessels"
                              ? (vesselRoute(currentPart.id)?.wall.note ?? functionOf(currentPart))
                              : (attached?.note ??
                                airwayNote(currentPart, breathing) ??
                                functionOf(currentPart))
                      : wallTarget !== undefined
                        ? ribWork("", wallTarget)
                        : preview && focus === "stomach" && !watch && (id === "drink" || id === "meal")
                          ? swallowSample
                            ? localInfo!.text
                            : "Open the wall and watch the stomach squeeze. Tap the bend at its exit to follow " +
                              (id === "drink" ? "the water" : "a portion of food") +
                              " into the intestine."
                          : focus === "gut" &&
                              (preview || view === "activity") &&
                              (id === "drink" || id === "meal")
                            ? !frame.time
                              ? "The stomach still holds this " +
                                (id === "meal" ? "meal" : "drink") +
                                ". Move the clock forward to see what arrives in the folds."
                              : id === "drink"
                                ? "Blue pockets show water from the drink. Watch the rings mix it, then compare how much remains with how much has crossed the wall."
                                : "Rings of muscle mix the meal against the folds. The cut shows the mixture. The readings follow " +
                                  (bowel?.element ?? "food") +
                                  " across the small intestine."
                            : (localInfo?.text ??
                              (carrying ? deliveryIntro : pumping ? pumpIntro : step?.note) ??
                              (breathing
                                ? preview
                                  ? (signalNote(view) ??
                                    "Blue travels in and amber travels out. Drag through a breath and pick a branch. The volume covers both lungs.")
                                  : view.split("~")[2] === "wall"
                                    ? "Each pink cut follows a lobe. Touch it to find its airways, or pick an exposed branch and enter it. The fine tips and tissue grain are illustrations."
                                    : (signalNote(view) ??
                                      "Watch the diaphragm descend as the lungs fill. Drag through a breath to reverse the flow. Tap an airway to follow its movement.")
                                : brainBlood
                                  ? "Fade the surface and pick an artery. The pulse follows each heartbeat. Brighter pulses mean more oxygen delivered to the whole brain."
                                  : focus === "heart" && preview && !watch
                                    ? "Touch the wall or one of the large vessels. Try Flow to see which side receives blood from the lungs. The small clock slows down one beat."
                                    : focus === "kidneys" &&
                                        !preview &&
                                        !depth &&
                                        (!view || view === "surface")
                                      ? "Slide toward Drainage and touch a gold branch. The striped tissue around each cup is illustrated. Section opens a separate reference kidney."
                                      : focus === "lungs" &&
                                          !preview &&
                                          !depth &&
                                          (!view || view === "surface")
                                        ? "Drag the lower slider to uncover the airways. Pause on a breath with the upper slider, then follow an exposed branch toward an air sac."
                                        : focus === "lungs" && preview && !watch
                                          ? "Tap a lobe. Choose Branches to see air move through it, or drag through one breath to see the lungs expand."
                                          : circulation
                                            ? flowNote(traceRegion(view))
                                            : focus === "skin" &&
                                                !preview &&
                                                (!view ||
                                                  view.startsWith("surface") ||
                                                  view.startsWith("activity"))
                                              ? "Tap the skin to inspect this spot. Droplets show sweat leaving the surface. Warm color follows blood flow to the skin. Open Gland to see how sweat forms."
                                              : studyText(focus, view)) ??
                              (id === "meal" && focus === "muscle"
                                ? "Muscles store sugar as glycogen and use fuel when working. Compare what came from this meal with all muscle glycogen."
                                : undefined) ??
                              (id === "drink" && focus === "gut"
                                ? "Water moves from the intestine into plasma. The absorbed amount is the running total that has crossed over."
                                : id === "drink" && focus === "kidneys"
                                  ? "Select a kidney or a branch. Activity shows blood entering in red, blood returning in blue and urine in gold. The readings combine both kidneys."
                                  : focus
                                    ? organs[focus][1]
                                    : pending
                                      ? "Updating the body and comparison…"
                                      : (explain(data, i, k) ?? p.note)));
  const readingScope =
    (gutHere?.metric === k ? gutHere.scope : undefined) ??
    (transfer ? (id === "drink" ? "Whole intestine" : "From this meal") : undefined) ??
    depth?.scope ??
    inPlace?.scope ??
    currentPart?.site?.scope ??
    (skinSite ? "Whole skin and body" : undefined) ??
    (releaseChart
      ? "Both readings use their own resting value. Blood is sampled in the arteries."
      : pouchSurface
        ? "Gallbladder"
        : landmarkView
          ? "Entire experiment"
          : undefined) ??
    (focus === "muscle"
      ? "All skeletal muscles"
      : focus === "lungs"
        ? "Both lungs"
        : currentPart
          ? "Whole body"
          : undefined);
  const thyroidAction =
    depth?.kind === "acid-gate"
      ? depth.blocked
        ? "Clear gate"
        : "Block gate"
      : depth?.kind === "parietal"
        ? depth.blocked
          ? "Turn pumps on"
          : "Turn pumps off"
        : depth?.kind === "gland" && ["chief", "parietal"].includes(depth.targetGroup ?? depth.target)
          ? "Inside this cell"
          : depth?.kind === "collector"
            ? depth.leak
              ? "Seal inlet"
              : "Leaky inlet"
            : depth?.kind === "drainage"
              ? depth.patrol === "enter"
                ? "Compare veins"
                : "Compare lymph"
              : depth?.patrol
                ? depth.patrol === "enter"
                  ? "Let it pass"
                  : "Allow entry"
                : depth?.selection
                  ? depth.selection === "survives"
                    ? "Try strong response"
                    : depth.selection === "strong"
                      ? "Try no match"
                      : "Try survival"
                  : landmarkView && !preview && focus === "thymus"
                    ? "Track a T cell"
                    : depth?.evening
                      ? depth.evening === "dim"
                        ? "Light at 21:00"
                        : "Keep room dim"
                      : landmarkView && !preview && focus === "pineal"
                        ? "Day & night"
                        : depth?.kind === "ovarian"
                          ? depth.blocked
                            ? "Restore LH surge"
                            : "Remove LH surge"
                          : depth?.refill
                            ? depth.refill === "full"
                              ? "Partial refill"
                              : "Full refill"
                            : depth?.calcium
                              ? depth.calcium === "responsive"
                                ? "Hold PTH"
                                : "Allow PTH"
                              : landmarkView && !preview && focus === "parathyroids"
                                ? "Calcium response"
                                : depth?.kind === "thyrocyte"
                                  ? depth.blocked
                                    ? "Allow cleavage"
                                    : "Hold cleavage"
                                  : depth?.thyroid
                                    ? depth.thyroid === "reduced"
                                      ? "Usual capacity"
                                      : "Half capacity"
                                    : landmarkView && !preview && focus === "thyroid"
                                      ? "Open thyroid"
                                      : undefined;
  const surfaceAction =
    depth?.kind === "barrier"
      ? depth.blocked
        ? "Restore buffer"
        : "Less bicarbonate"
      : depth?.kind === "gland" && depth.target === "mucus"
        ? "Test the lining"
        : undefined;
  const localAction =
    depth?.musclePower !== undefined
      ? depth.kind === "mitochondrion"
        ? depth.musclePower
          ? "Open fold " + depth.musclePower
          : "Open one fold"
        : depth.kind === "crista"
          ? "Follow rotor"
          : depth.noGradient
            ? "Restart motor"
            : "Stop motor"
      : depth?.kind === "blood-ride"
        ? "Inspect this step"
        : depth?.kind === "oxygen-loop"
          ? bloodLocation === "left" && !depth.target
            ? "Enter left heart"
            : bloodLocation === "muscle" && !depth.target
              ? "Enter muscle fibre"
              : branchKey(depth.target)
                ? "Clear branch"
                : depth.target
                  ? "Enter " + stopName(depth.target)
                  : "Inspect this step"
          : depth?.iliac && (depth.iliac.insulin || depth.parent === "leg")
            ? depth.back
            : depth && heldCircuit(depth.parent)
              ? "Back to trip"
              : depth?.kind === "juice-path" || depth?.kind === "bile-route"
                ? "At opening"
                : depth?.kind === "trypsin-start"
                  ? depth.blocked
                    ? "Allow the cut"
                    : "Cut food protein"
                  : depth?.kind === "lymph-valve"
                    ? "See fat storage"
                    : depth?.kind === "air-entry"
                      ? "Inspect lungs"
                      : depth &&
                          fromFace(depth.parent) &&
                          (sight || hearing || (depth.kind === "flavor" && depth.target === "palate"))
                        ? "Back to face"
                        : depth?.kind === "smell-contact"
                          ? "Whole relay"
                          : depth?.kind === "smell-relay"
                            ? "See whole bulb"
                            : depth?.kind === "smell-bulb"
                              ? "Back to the lining"
                              : depth?.kind === "taste-bud"
                                ? "Follow taste nerve"
                                : depth?.kind === "taste-path"
                                  ? "Return to taste bud"
                                  : depth?.kind === "smell-cells"
                                    ? "Return to the bite"
                                    : depth?.kind === "flavor"
                                      ? !depth.target || depth.target === "tongue"
                                        ? "Inside taste bud"
                                        : depth.target === "smell" || depth.target === "nerve"
                                          ? "Smell receptors"
                                          : "Back to bite"
                                      : depth?.transfer
                                        ? id === "meal"
                                          ? depth.transfer === "fat"
                                            ? "See lymph route"
                                            : "See portal route"
                                          : id === "drink"
                                            ? "See gut veins"
                                            : next?.[2]
                                        : depth?.kind === "fingertip"
                                          ? "Follow touch"
                                          : depth?.kind === "axon"
                                            ? "See body effect"
                                            : depth?.kind === "nerves"
                                              ? "Follow finger"
                                              : depth?.kind === "touch" && depth.target === "finger"
                                                ? "Open fingertip"
                                                : depth?.kind === "touch"
                                                  ? depth.hand === "right"
                                                    ? "Find left fold"
                                                    : "Find right fold"
                                                  : depth?.motion
                                                    ? depth.motion === "slide"
                                                      ? "Compare tilt"
                                                      : "Compare slide"
                                                    : depth?.outflow
                                                      ? applyOutflow
                                                        ? "Apply emptying"
                                                        : "Back to filling"
                                                      : (inGland?.label ??
                                                        surfaceAction ??
                                                        thyroidAction ??
                                                        (depth?.kind === "ampulla"
                                                          ? "Follow to head"
                                                          : depth?.kind === "canals"
                                                            ? "Compare ears"
                                                            : depth?.kind === "balance"
                                                              ? "See pupil reflex"
                                                              : saltPore
                                                                ? "See salt control"
                                                                : depth?.kind === "rhythm"
                                                                  ? "See the pump"
                                                                  : depth?.kind === "chromaffin"
                                                                    ? depth.blocked
                                                                      ? "Restore calcium"
                                                                      : "At the heart"
                                                                    : depth?.kind === "adrenal"
                                                                      ? depth.metrics.includes("aldo")
                                                                        ? "At the kidneys"
                                                                        : "At the heart"
                                                                      : landmarkView &&
                                                                          !preview &&
                                                                          focus === "adrenals"
                                                                        ? "Open gland"
                                                                        : depth?.kind === "bend"
                                                                          ? depth.targetGroup === "villi" ||
                                                                            depth.target === "villi"
                                                                            ? depth.atTip ||
                                                                              depth.target === "villi"
                                                                              ? "Example section"
                                                                              : "Open selected tip"
                                                                            : [
                                                                                  "bile",
                                                                                  "pancreas",
                                                                                  "papilla",
                                                                                ].includes(depth.target)
                                                                              ? "Trace the ducts"
                                                                              : "Continue to folds"
                                                                          : depth?.kind === "principal"
                                                                            ? depth.blocked
                                                                              ? "Restore ATP"
                                                                              : "See the duct"
                                                                            : depth?.kind === "collecting" &&
                                                                                depth.target === "cell"
                                                                              ? "Salt pump"
                                                                              : depth?.kind === "pept1"
                                                                                ? depth.blocked
                                                                                  ? "Release the pair"
                                                                                  : "See the villus"
                                                                                : depth?.kind ===
                                                                                    "proteolysis"
                                                                                  ? "Reach the lining"
                                                                                  : depth?.kind === "reflux"
                                                                                    ? "Stomach entry"
                                                                                    : depth?.kind ===
                                                                                          "collecting" &&
                                                                                        depth.targetGroup ===
                                                                                          "gate"
                                                                                      ? "Follow water"
                                                                                      : depth?.kind ===
                                                                                          "water-crossing"
                                                                                        ? depth.blocked
                                                                                          ? "Back to duct"
                                                                                          : "Inside AQP2"
                                                                                        : depth?.kind === "v2"
                                                                                          ? "Inside AQP2"
                                                                                          : depth?.kind ===
                                                                                                "collecting" &&
                                                                                              ((depth.targetGroup ??
                                                                                                depth.target) ===
                                                                                                "gate" ||
                                                                                                depth.target ===
                                                                                                  "cell" ||
                                                                                                depth.target ===
                                                                                                  "return")
                                                                                            ? "Inside AQP2"
                                                                                            : depth?.kind ===
                                                                                                  "nephron" &&
                                                                                                (depth.target ===
                                                                                                  "gate" ||
                                                                                                  depth.target ===
                                                                                                    "duct")
                                                                                              ? "Open collecting duct"
                                                                                              : depth?.kind ===
                                                                                                  "pituitary"
                                                                                                ? "At the kidneys"
                                                                                                : depth?.kind ===
                                                                                                    "amylase"
                                                                                                  ? "Later in the intestine"
                                                                                                  : depth?.kind ===
                                                                                                      "glut2"
                                                                                                    ? depth.back
                                                                                                    : depth?.kind ===
                                                                                                        "brush"
                                                                                                      ? depth.blocked
                                                                                                        ? "Restore sodium"
                                                                                                        : heldBrush(
                                                                                                              depth.parent,
                                                                                                            )
                                                                                                              ?.close
                                                                                                          ? "Return to cell"
                                                                                                          : "See the villus"
                                                                                                      : depth?.kind ===
                                                                                                          "pan-amylase"
                                                                                                        ? depth.blocked
                                                                                                          ? "Restore the cut"
                                                                                                          : "Follow maltose"
                                                                                                        : depth?.kind ===
                                                                                                              "salivary" ||
                                                                                                            depth?.kind ===
                                                                                                              "chew"
                                                                                                          ? depth.kind ===
                                                                                                            "salivary"
                                                                                                            ? "See the cheek duct"
                                                                                                            : "Swallow this bite"
                                                                                                          : depth?.kind ===
                                                                                                              "heme"
                                                                                                            ? "Carry oxygen"
                                                                                                            : depth?.kind ===
                                                                                                                "island"
                                                                                                              ? "Make heme"
                                                                                                              : depth?.kind ===
                                                                                                                  "marrow"
                                                                                                                ? "Inside marrow"
                                                                                                                : depth?.kind ===
                                                                                                                    "iron-export"
                                                                                                                  ? depth.blocked
                                                                                                                    ? "Try free gate"
                                                                                                                    : "To red marrow"
                                                                                                                  : depth?.kind ===
                                                                                                                      "clearance"
                                                                                                                    ? "Trace iron export"
                                                                                                                    : depth?.kind ===
                                                                                                                        "slit"
                                                                                                                      ? "Iron recycling"
                                                                                                                      : depth?.kind ===
                                                                                                                          "splenic"
                                                                                                                        ? "Follow a red cell"
                                                                                                                        : landmarkView
                                                                                                                          ? preview
                                                                                                                            ? "Whole body"
                                                                                                                            : focus ===
                                                                                                                                "pituitary"
                                                                                                                              ? "ADH release"
                                                                                                                              : focus ===
                                                                                                                                  "spleen"
                                                                                                                                ? "Open section"
                                                                                                                                : focus ===
                                                                                                                                    "gallbladder"
                                                                                                                                  ? "See bile flow"
                                                                                                                                  : "Locate in body"
                                                                                                                          : undefined));
  const locateAction =
    pairedCell && !depth?.blocked
      ? "Return to cell"
      : fromCarrier
        ? "See in cell"
        : startProtein
          ? "Follow protein"
          : (afterProtein?.name ?? beyondLiver?.name ?? localAction);
  const offer =
    step || clip || locateAction || fatAction || next || coronary
      ? undefined
      : exampleHere(id, focus, view, depth?.kind);
  // A whole-body selection may have no activity in this experiment.
  // Keep Enter in the current run. Only the named example changes it.
  const homeOffer =
    watchHome &&
    preview &&
    !watch &&
    !view &&
    !position &&
    !selectedSection &&
    !currentPart &&
    !siteAction &&
    !inPlace
      ? offer
      : undefined;
  // An anatomy-only selection leaves the experiment chart running.
  // Don't present that fallback trace as a measurement of the part.
  const experimentOnly = !!(
    watchHome &&
    preview &&
    !watch &&
    !view &&
    !position &&
    !selectedSection &&
    !currentPart &&
    keys === defaults[id]
  );
  const restore = original && (
    <button
      type="button"
      className={"restoreRun" + (original.fromHome ? (watchHome ? " startPath" : " toBody") : "")}
      onClick={restoreExample}
      disabled={pending}
      title={
        "Restore " +
        experiments[original.config.id].name +
        " at " +
        timeLabel(original.source.frames[original.i].time)
      }
      aria-label={"Restore " + experiments[original.config.id].name}
    >
      <ArrowLeft size={14} />
      {experiments[original.config.id].name}
    </button>
  );
  const backInQuick =
    !signalReplay.active &&
    !offer &&
    !!focus &&
    !entered &&
    !swallowing &&
    !step &&
    !fatAction &&
    (!next || depth?.kind === "adipose");
  function inspectEffect(key: Condition) {
    const target = investigation(key);
    pauseClocks();
    compare(key);
    choose(key === "filtration" ? "kidneys" : key === "runoff" ? "skin" : null);
    if (key === "filtration") study("nephron");
    if (key === "runoff") study("sweat");
    setWatch(bloodInput(key) || key === "sensitivity");
    setPaired(key === "sensitivity");
    if (arteryInput(key)) {
      // Finding and blood supply share the current exercise instant.
      setShowHome(true);
      maximize(false);
      showWindows(true);
      enterInside.current?.showBody("run");
    }
    pick(target.result);
    saveMetric(target.result);
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
  }
  function showTransfer(show: boolean) {
    pauseClocks();
    animate(false);
    transferClock.pause();
    if (show) {
      if (focus) choose(null);
      setWatch(true);
      compare("hemoglobin");
      saveMetric("content");
      pick("content");
    }
    pairTransfer(show);
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
  }
  function compareBlood() {
    openBloodSample("capacity~body");
  }
  function openBloodSample(target: string) {
    pauseClocks();
    choose("vessels");
    study(target);
    const reading = target.endsWith("~return") ? "venousContent" : "content";
    pick(reading);
    if (!watch) saveMetric(reading);
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
  }
  const selectedExample = condition(data.trial);
  const brainRoute = split && traceRegion(view) === "brain";
  const glucoseSample = id === "drink" ? "filtration" : "sensitivity";
  const glucoseLabel =
    id === "drink"
      ? trial === "filtration"
        ? "Restore filtration"
        : "Less filtration"
      : trial === "sensitivity"
        ? "Usual response"
        : "Half insulin response";
  const toggleGlucose = () => {
    clip?.pause();
    compare(trial === glucoseSample ? null : glucoseSample);
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
  };
  function followFromPancreas() {
    const origin = signalOrigin(view, depth?.kind === "beta-release" ? clip?.current : undefined);
    if (!origin) return;
    clip?.pause();
    choose(null);
    setPaired(false);
    setWatch(true);
    setShowHome(true);
    signalReplay.follow(origin);
    // A return from the same stop must also restore the blood reading.
    pick("portalInsulin");
    saveMetric("portalInsulin");
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
  }
  function openSignalStudy() {
    const { organ, view, metric } = signalReplay.stage.inside;
    run(false);
    animate(false);
    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
    choose(organ);
    study(view);
    pick(metric);
  }
  const effectAction =
    !focus && signalReplay.suspended ? (
      <button className="launch" disabled={pending} onClick={() => compare(config.trial)}>
        Back to route
        <ChevronRight size={15} />
      </button>
    ) : !focus && pairMode ? (
      <button
        className="launch"
        disabled={pending}
        onClick={() => trace(k === "action" ? "mealMuscle" : "action")}
      >
        {k === "action" ? "See stores" : "See carriers"} <ChevronRight size={15} />
      </button>
    ) : !focus && signalReplay.active ? (
      <button className="launch" disabled={pending} onClick={openSignalStudy}>
        {signalReplay.stage.inside.label}
        <ChevronRight size={15} />
      </button>
    ) : brainBlood || brainRoute ? (
      <button
        className="launch"
        disabled={pending}
        onClick={() => {
          pauseClocks();
          if (brainBlood && fromSupply.current) {
            backTo(fromSupply.current);
            return;
          }
          choose(brainRoute ? "brain" : "vessels");
          study(brainRoute ? "activity" : flowView("brain", "", true));
          pick(brainRoute ? "brainDelivery" : "brainFlow");
          if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
        }}
      >
        {brainRoute ? "Brain arteries" : fromSupply.current ? "Back to arch routes" : "Trace supply"}
        <ChevronRight size={15} />
      </button>
    ) : blood && !focus && !step ? (
      <button className="launch" disabled={pending} onClick={compareBlood}>
        Compare blood <ChevronRight size={15} />
      </button>
    ) : selectedExample && !focus && !step && !watch && !coronary ? (
      <button className="launch" disabled={pending} onClick={() => inspectEffect(selectedExample)}>
        {investigation(selectedExample).action} <ChevronRight size={15} />
      </button>
    ) : null;
  const nextInPath =
    position &&
    !position.detour &&
    (cellStop ||
      // The free-explore action opens an outside section. While
      // following material, stay inside the passage to reach the wall.
      (depth?.kind === "bend" &&
        !depth.target &&
        (position.path.label === "Water" ||
          position.path.label === "Carbs" ||
          position.path.label === "Protein")) ||
      // The molecular replay still belongs to the liver storage stop.
      // Its main exit should follow the blood rather than jump upstream.
      (position.path.label === "Carbs" && position.path.stops[position.index].metric === "mealLiver") ||
      (!locateAction && !fatAction && !clip))
      ? position.path.stops[position.index + 1]
      : null;
  const deliveryStop = guidedPassage && bloodStop;
  const breathStop =
    !!position &&
    !position.detour &&
    position.path.label === "Oxygen" &&
    focus === "lungs" &&
    !preview &&
    (view === "activity" || depth?.kind === "air-entry");
  // Keep Next in the path bar as a shortcut. The prominent action plays
  // through the intervening organs before offering a look inside muscle.
  const bloodExample =
    deliveryStop && nutrientRide === "waiting"
      ? data.frames.findIndex(
          (f) =>
            f.time >= 24 * 60 &&
            f.mealBlood[position.path.label === "Protein" ? "aminoAcids" : "glucose"].muscle > 0,
        )
      : -1;
  const watchRelease =
    id === "run" &&
    depth?.kind === "fibres" &&
    carrierId(depth.target) > 0 &&
    frame.content > frame.muscleOutlet;
  const guidedWater = position?.path.label === "Water" && !position.detour && !preview;
  const atDrinkOutlet =
    guidedWater && (depth?.kind === "cutaway" || depth?.kind === "antrum" || depth?.kind === "bend");
  const waterExample =
    atDrinkOutlet && !followingAllowed(entryAt(frame, 0))
      ? data.frames.findIndex((f) => f.time >= 12 * 60 && followingAllowed(entryAt(f, 0)))
      : -1;
  const throughCups = guidedWater && depth?.kind === "nephron" && !renalIllustration();
  const followWave = guidedWater && depth?.kind === "kidney";
  const joinCooling = id === "heat" && depth?.kind === "heat-path" && !position && !preview;
  const continueSugar =
    clip && depth
      ? depth.liverPass?.kind === "glucose" && canStoreLiverSugar(frame)
        ? () => {
            const source = diverted ?? view;
            navigateStudy(address("store-glucose", source) + "~~entered" + Math.round(100 * clip.current));
          }
        : depth.storeRing && /^reserve~(body|blood-trip)(~|$)/.test(unpackStudy(depth.parent).parent)
          ? () => {
              clip.pause();
              run(false);
              animate(false);
              navigateStudy(
                address("reserve", unpackStudy(unpackStudy(depth.parent).parent).parent, "glycogen"),
              );
            }
          : depth.liverSugar
            ? () => {
                clip.pause();
                run(false);
                animate(false);
                const origin = unpackStudy(depth.parent).parent;
                if (unpackStudy(origin).name === "lobule") {
                  const location = studyFor("liver", origin, id, mixed);
                  if (location) {
                    navigateStudy(variant(location, location.cellPair ? "pair" : "", "glycogen"));
                    return;
                  }
                }
                const source = address("lobule", view, liverCells[3]);
                navigateStudy(address("lobule", source, "glycogen"));
              }
            : undefined
      : undefined;
  // Follow the same sugar while the route still has a possible
  // storage event. The path arrows remain an explicit shortcut.
  const guidedSugar = !!(
    depth &&
    clip &&
    continueSugar &&
    !maximized &&
    !position?.detour &&
    position?.path.label === "Carbs" &&
    (!depth.liverPass || depth.liverPass.direction > 0)
  );
  const primarySugar =
    guidedSugar && depth && clip && continueSugar ? (
      <SugarAction d={depth} clock={clip} proceed={continueSugar} />
    ) : null;
  const pathAction =
    primarySugar ??
    (id === "heat" && depth?.skinFate && !position ? (
      <button
        className="launch"
        disabled={pending}
        onClick={() => takeStop(readPath("heat", false, "Cooling.balance")!, false, true)}
      >
        Trace water loss <ChevronRight size={15} />
      </button>
    ) : joinCooling ? (
      <button
        className="launch"
        disabled={pending}
        onClick={() => takeStop(readPath("heat", false, "Cooling.2")!)}
      >
        Follow cooling
        <ChevronRight size={15} />
      </button>
    ) : waterExample >= 0 ? (
      <button
        className="launch"
        disabled={pending}
        onClick={() => {
          pauseClocks();
          animate(false);
          seek(waterExample);
        }}
      >
        See flow at {timeLabel(data.frames[waterExample].time)}
      </button>
    ) : position && (throughCups || followWave) ? (
      throughCups && !atCup && frame.urine > 0 ? (
        <button className="launch" disabled={pending} onClick={() => enterInside.current?.watchOutlet()}>
          <Play size={14} fill="currentColor" />
          Watch duct empty
        </button>
      ) : (
        <button
          className="launch"
          disabled={pending}
          onClick={() => takeStop({ path: position.path, index: position.index + 1 }, false, true, true)}
        >
          {followWave ? "Follow the wave" : "Trace through cups"} <ChevronRight size={15} />
        </button>
      )
    ) : watchRelease && depth ? (
      <button
        className="launch"
        disabled={pending}
        onClick={() => {
          pauseClocks();
          if (depth.release === "receiver") {
            if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
            animate(false);
            navigateStudy(address("mitochondrion", view, "water"));
          } else enterInside.current?.releaseOxygen();
        }}
      >
        {depth.release === "receiver" ? (
          <>
            Inside mitochondrion <ChevronRight size={14} />
          </>
        ) : depth.release === "arrived" ? (
          <>
            Inspect receiver <ChevronRight size={14} />
          </>
        ) : depth.release === "offload" && moving ? (
          <>
            <Pause size={14} fill="currentColor" /> Pause release
          </>
        ) : (
          <>
            <Play size={14} fill="currentColor" />{" "}
            {depth.release === "offload" ? "Continue release" : "Watch release"}
          </>
        )}
      </button>
    ) : throughHeart ? (
      <button className="launch" disabled={pending} onClick={() => rideFromHeart(true)}>
        <Play size={14} fill="currentColor" /> Ride to thigh
      </button>
    ) : nextInPath?.region === "heart" &&
      position?.path.label === "Oxygen" &&
      depth?.kind === "hemoglobin" &&
      depth.parent.startsWith("air-sac~") ? (
      <button className="launch" disabled={pending} onClick={rideToHeart}>
        <Play size={14} fill="currentColor" /> Ride to heart
      </button>
    ) : nextInPath &&
      position?.path.label === "Oxygen" &&
      depth?.kind === "air-sac" &&
      (!depth.target || depth.target === "oxygen") &&
      frame.uptake > 0 ? (
      <button
        className="launch"
        data-air-ride=""
        disabled={pending}
        onClick={() => {
          pauseClocks();
          enterInside.current?.crossOxygen();
        }}
      >
        {receivingCell === null ? (
          <>
            <Play size={14} fill="currentColor" /> Watch O₂ cross
          </>
        ) : receivingCell > 0 ? (
          <>
            Inspect cell {receivingCell}
            <ChevronRight size={14} />
          </>
        ) : moving ? (
          <>
            <Pause size={14} fill="currentColor" /> Pause crossing
          </>
        ) : (
          <>
            <Play size={14} fill="currentColor" /> Continue crossing
          </>
        )}
      </button>
    ) : breathStop && airRide === "fork" ? (
      <div className="pickBronchus" role="group" aria-label="Ride into a lung">
        {(["right-main", "left-main"] as const).map((side) => {
          const chosen = depth?.target === "right-main" || depth?.target === "left-main";
          if (chosen && side !== depth.target) return null;
          return (
            <button
              key={side}
              className="launch"
              data-air-ride=""
              disabled={pending}
              onClick={() => enterInside.current?.rideAir(side)}
            >
              <Play size={13} fill="currentColor" />
              Ride {side === "right-main" ? "right" : "left"}
              {chosen ? " branch" : ""}
            </button>
          );
        })}
      </div>
    ) : breathStop && airRide === "tip" ? (
      <button
        className="launch"
        data-air-ride=""
        disabled={pending}
        onClick={() => enterInside.current?.rideAir("tube")}
      >
        Into small airway <ChevronRight size={14} />
      </button>
    ) : breathStop ? (
      <button
        className="launch"
        data-air-ride=""
        disabled={pending}
        onClick={() => enterInside.current?.rideAir()}
      >
        {airRide === "running" ? (
          <>
            <Pause size={14} fill="currentColor" />
            Pause ride
          </>
        ) : (
          <>
            <Play size={14} fill="currentColor" />
            {airRide === "paused" ? "Continue ride" : depth?.bronchus ? "Ride branch" : "Ride a breath"}
          </>
        )}
      </button>
    ) : deliveryStop && nutrientRide === "closed" ? (
      <button className="launch" disabled={pending} onClick={() => takeStop(position, false, true)}>
        Show blood route
      </button>
    ) : deliveryStop && bloodExample >= 0 ? (
      <button className="launch" disabled={pending} onClick={() => seek(bloodExample)}>
        See blood at {timeLabel(data.frames[bloodExample].time)}
      </button>
    ) : deliveryStop && (nutrientRide === "ready" || nutrientRide === "riding") ? (
      <button className="launch" disabled={pending} onClick={() => enterInside.current?.toggleBlood()}>
        {nutrientRide === "riding" ? (
          <>
            <Pause size={14} fill="currentColor" /> Pause ride
          </>
        ) : (
          <>
            <Play size={14} fill="currentColor" /> Ride to muscle
          </>
        )}
      </button>
    ) : nextInPath && position ? (
      <button
        className="launch"
        data-air-ride={position.path.label === "Oxygen" && depth?.kind === "air-sac" ? "" : undefined}
        disabled={pending}
        onClick={() =>
          takeStop(
            { path: position.path, index: position.index + 1 },
            false,
            true,
            rideVillus ||
              nextInPath.key === "coil" ||
              (position.path.label === "Cooling" &&
                (nextInPath.view === "sweat~~mist" || nextInPath.view === "sweat~~drop")),
          )
        }
      >
        {rideVillus ? "Ride with blood" : nextInPath.name} <ChevronRight size={15} />
      </button>
    ) : null);
  const description = (
    <>
      <h1 aria-live="polite">{title}</h1>
      <p className={atOrgan ? "organNow" : undefined}>
        {deliveryStop && nutrientRide !== "closed"
          ? nutrientRide === "waiting"
            ? "There is no meal tracer in blood yet. Move the meal clock forward to see it arrive."
            : "Follow what remains in blood after the liver. Tap the round window to look inside a working valve, an air sac or the muscle. Each reading samples the same meal minute."
          : (atOrgan?.note ?? locationInfo?.note ?? momentNote ?? note)}
      </p>
    </>
  );
  const nearMeal = depth?.kind === "cutaway" || depth?.kind === "antrum" || depth?.kind === "bend";
  const foodProtein =
    mixed && depth?.target === "meal" && (depth.kind === "cutaway" || depth.kind === "antrum");
  const splitProtein =
    foodProtein && frame.stomachProtein > 0.01
      ? Math.round((100 * frame.intactProtein) / (frame.intactProtein + frame.stomachPeptides))
      : null;
  const showExperiments = !focus && !step && !restore && !clip && !pathAction && !expanded;
  function toggleControls() {
    expand(!expanded);
    if (!expanded) {
      requestAnimationFrame(() =>
        document.getElementById("experiment")?.scrollIntoView({ block: "nearest" }),
      );
    } else if (!clip) window.scrollTo(0, 0);
  }
  const visitingFromHome = liveStage && (entered || watch) && !!focus && !preview;
  const bodyInputs = (
    <Inputs
      showMarker={() => {
        choose(null);
        setShowHome(true);
        maximize(false);
        setWatch(false);
        showWindows(true);
        overlaySamples(false);
        saveMetric("stomach");
        pick("stomach");
        seek(Math.round((steps * 60) / experiments.meal.minutes));
        compare("retention");
        if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
      }}
      breath={{
        reading: focus === "lungs" && !depth ? signalView(view) : undefined,
        inOrgan: focus === "lungs" && !preview,
        show: (target) => {
          if (focus === "lungs" && !step && (!preview || !watch)) study(target);
          else {
            // An explicit request from an abdominal experiment should
            // include the chest. Selecting inside a lung keeps the camera.
            if (id === "meal" || id === "drink") enterInside.current?.showBody(id);
            locate("lungs", target);
          }
        },
      }}
      probe={{
        current: depth?.esophagus?.kind,
        moment: depth?.esophagus ? clip?.current : undefined,
        open:
          id === "meal" || id === "drink"
            ? (kind, t) => {
                const same = depth?.kind === "reflux";
                const parent = same
                  ? depth.parent
                  : focus === "stomach" && ["cutaway", "swallow", "esophagus"].includes(view.split("~")[0])
                    ? view
                    : "cutaway~~entry";
                const next = variant(
                  same ? depth : studyFor("stomach", address("reflux", parent), id)!,
                  kind + (same && depth.esophagus?.wall ? "-wall" : ""),
                  same && !(depth.target === "sensor" && kind === "symptom") ? depth.target : "",
                );
                const d = studyFor("stomach", next, id);
                clockFor(replays, d, false)?.seek(t);
                if (!same) {
                  choose("stomach");
                  enterInside.current?.prepare(next);
                  pick(id === "drink" ? "water" : "stomach");
                }
                study(next);
                if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
              }
            : undefined,
      }}
      record={{
        shown: recordShown,
        localClock: !!(
          clip ||
          swallowing ||
          hearing ||
          sight ||
          involuntary ||
          bending ||
          leg ||
          later ||
          insideBeat
        ),
        show: (index) => {
          overlaySamples(index !== null);
          if (index !== null) {
            seek(index);
            pick("glucose");
            saveMetric("glucose");
          }
        },
      }}
      duplex={depth?.duplex}
      collection={
        depth?.kind === "salivary"
          ? studyFor("stomach", depth.parent, id, mixed)?.collection
          : depth?.collection
      }
      index={i}
      inspect={inspectEffect}
      pending={pending}
      series={data}
      pause={pauseClocks}
      change={(next) => {
        if (arteryInput(next) && !arteryInput(data.trial) && !focus && !watch)
          enterInside.current?.showBody("run");
        compare(next);
        if (!focus) {
          pick(null);
          saveMetric(null);
        }
      }}
    />
  );
  const onStage = !!(maximized || watchHome || visitingFromHome);
  const pickedReading =
    phoneReading &&
    !onStage &&
    !step &&
    !nearMeal &&
    inspecting &&
    (depth?.target || (currentPart && !preview && !watch)) ? (
      <PickedReading key={view} title={title}>
        {description}
      </PickedReading>
    ) : null;
  const nearbyEntry =
    onStage &&
    preview &&
    !position &&
    !watch &&
    !step &&
    !view &&
    (isLandmark(focus) ||
      focus === "bones" ||
      focus === "face" ||
      focus === "vessels" ||
      (homeOffer && (focus === "stomach" || focus === "gut")) ||
      (focus === "liver" && id === "meal" && nutrient !== "Fat" && contextNow))
      ? organEntries(focus, id, mixed, frame, nutrient)[0]
      : undefined;
  const organDoors = preview &&
    focus &&
    wallTarget === undefined &&
    !inPlace &&
    !currentPart &&
    !skinSite &&
    !transfer &&
    !position &&
    !step && (
      <EntryViews
        selected={focus}
        frame={frame}
        nutrient={nutrient}
        mixed={mixed}
        id={id}
        trial={trial}
        watch={watch}
        enter={(d) => {
          pauseClocks();
          visitScene(d, true);
        }}
      />
    );
  // One route into the current moment. Leave free selection and the
  // separate first-bite and first-sip replays where they are.
  // Fills precede time zero. Use the first actual movement of this
  // meal, even if the visitor started at a much later or empty frame.
  const afterFilling =
    swallowSample && replay.sequence && replay.sequence.at === replay.sequence.end && !pending
      ? data.frames.findIndex((f) => followingAllowed(entryAt(f, 0)))
      : -1;
  const investigationStart =
    watchHome && !swallowSample && !poolSample
      ? id === "run"
        ? readPath("run", false, "Oxygen.2")
        : id === "heat"
          ? readPath("heat", false, "Cooling.signal")
          : pathSelection(id, mixed, "stomach", "cutaway", following, false)
      : undefined;
  function beginInvestigation(start: PathPosition, at?: number) {
    homeGuide.current = { path: start.path.label, watch, trace: wholeMetric, windows };
    if (at !== undefined) seek(at);
    takeStop(start);
    // Starting from home or completed arrivals can play one wave.
    // A return trip and a link retain their held phase.
    if (start.path.stops[start.index].view === "cutaway")
      enterInside.current?.prepare("cutaway", false, at !== undefined ? "first-outflow" : "first-wave");
  }
  const revealControls = () => {
    setShowHome(false);
    maximize(false);
  };
  return (
    <div
      className={
        "lab whole" + (watchHome ? " watchHome" : "") + (step ? " journey" : "") + (clip ? " localScene" : "")
      }
      data-live-visit={
        (onStage &&
          !clip &&
          !step &&
          !watch &&
          depth &&
          ["liver-cut", "pancreas-cut", "sinusoids", "sinusoid-wall", "islet", "lobule"].includes(
            depth.kind,
          )) ||
        (visitingFromHome &&
          !watch &&
          (depth
            ? ["chambers", "air-sac", "bronchiole", "cutaway", "villus", "nephron", "sweat"].includes(
                depth.kind,
              )
            : focus &&
              ["lungs", "stomach", "heart", "kidneys", "gut", "skin", "liver", "muscle"].includes(focus))) ||
        undefined
      }
      data-experiment={id}
      data-blood-walk={(bloodStop && (deliveryStop || (preview && heldBlood !== undefined))) || undefined}
      data-updating={pending || drawing}
      data-switching={preparing}
      data-drawing={drawing || undefined}
      onClickCapture={(e) => {
        // A new action on the current scene supersedes a slow switch.
        if (
          switchTo &&
          e.target instanceof Element &&
          !e.target.closest(".watchExperiments [role=group], .cases, .mobileExperiments")
        )
          requestSwitch(undefined);
        const heartSurface = focus === "heart" && !depth && (preview ? !watch : !pumping);
        if (
          (!pumping &&
            !heartSurface &&
            depth?.kind !== "rhythm" &&
            depth?.kind !== "chambers" &&
            depth?.kind !== "aorta" &&
            depth?.kind !== "myocyte" &&
            depth?.kind !== "heart-band" &&
            depth?.kind !== "coronary-bed" &&
            depth?.kind !== "coronary-slice" &&
            depth?.kind !== "head-supply" &&
            depth?.kind !== "lung-loop" &&
            depth?.kind !== "vein-mouths" &&
            depth?.kind !== "caval-mouths" &&
            depth?.kind !== "lung-outlet") ||
          !bookmark.current ||
          !(e.target instanceof Element)
        )
          return;
        const anchor = e.target.closest("a");
        if (!anchor || anchor.pathname !== "/pulse/" || anchor.closest(".inputsPanel")) return;
        const url = new URL(anchor.href);
        const values = new URLSearchParams(bookmark.current());
        values.forEach((value, k) => url.searchParams.set(k, value));
        if (
          (heartSurface ||
            depth?.kind === "rhythm" ||
            depth?.kind === "chambers" ||
            depth?.kind === "aorta" ||
            depth?.kind === "myocyte" ||
            depth?.kind === "heart-band" ||
            depth?.kind === "coronary-bed" ||
            depth?.kind === "coronary-slice" ||
            depth?.kind === "head-supply" ||
            depth?.kind === "lung-loop" ||
            depth?.kind === "vein-mouths" ||
            depth?.kind === "caval-mouths" ||
            depth?.kind === "lung-outlet") &&
          values.has("orbit")
        ) {
          url.searchParams.set("pose", values.get("orbit")!);
          url.searchParams.set("still", "1");
        }
        anchor.href = url.href;
      }}
    >
      {preparing && (
        <div className="changingExperiment" role="status">
          Preparing {experiments[preparing].name}…
        </div>
      )}
      <header>
        <div className="home">
          <button className="brand" onClick={reset} title="Reset body" aria-label="BioSim">
            <img alt="" src={new URL("../../web/pulse/mark.svg", import.meta.url).href} />
            BioSim
            {watchHome && <small>Synthetic body</small>}
          </button>
          <Explore
            frame={frame}
            selected={focus}
            partId={currentPart?.id}
            activeView={activeView}
            viewpoint={() => enterInside.current?.viewpoint()}
            comparingLipase={trial === "lipase"}
            fermenting={fermenting}
            mixed={mixed}
            ref={localBrowser}
            id={id}
            clock={timeLabel(frame.time)}
            pause={pauseClocks}
            pulse={pulse}
            locate={locate}
            enter={visitScene}
          />
          <Paths
            data={data}
            i={i}
            seek={seek}
            focus={focus}
            view={depth ? view : preview ? "" : (guided ?? view)}
            portion={nutrient}
            watch={watch}
            pause={pauseClocks}
            pending={pending}
            position={position}
            open={(place, same, ride) => takeStop(place, same, false, ride)}
          />
          {watchHome && bodyInputs}
        </div>
        {watchHome && (
          <div className="watchExperiments">
            <div role="group" aria-label="Live experiments">
              {ids.map((c, j) => {
                const Icon = icons[j];
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={id === c}
                    onClick={() => {
                      if (id !== c) startCase(c);
                      else if (switchTo) requestSwitch(undefined);
                    }}
                  >
                    <Icon size={16} aria-hidden />
                    {experiments[c].name}
                  </button>
                );
              })}
            </div>
            <span className="demoStatus">Synthetic body</span>
            {original?.fromHome ? (
              restore
            ) : homeOffer ? (
              <button
                className="startPath"
                type="button"
                disabled={pending}
                title={homeOffer.why}
                onClick={openExample}
              >
                {homeOffer.label}
                <ChevronRight size={14} aria-hidden />
              </button>
            ) : hormoneOverview && !pairMode ? (
              <button
                className="startPath"
                type="button"
                disabled={pending}
                title={
                  !signalReplay.active
                    ? "Follow insulin released by the pancreas"
                    : signalReplay.paths
                      ? "Compare muscle response with and without an added signal"
                      : "See insulin enter blood from under the skin"
                }
                aria-label={signalReplay.active && signalReplay.paths ? "Compare added insulin" : undefined}
                onClick={() => {
                  if (signalReplay.active) {
                    navigateStudy(
                      signalReplay.paths ? "insulin-effect~insulin-route" : "insulin-depot~insulin-route",
                    );
                  } else {
                    enterInside.current?.frameInsulin();
                    if (matchMedia("(prefers-reduced-motion: reduce)").matches) signalReplay.seek(0);
                    else signalReplay.toggle();
                  }
                }}
              >
                {!signalReplay.active
                  ? "Follow insulin"
                  : signalReplay.paths
                    ? "Compare effect"
                    : "Injected insulin"}
                <ChevronRight size={14} aria-hidden />
              </button>
            ) : (
              investigationStart &&
              investigationStart.index >= 0 && (
                <button
                  className="startPath"
                  type="button"
                  disabled={pending}
                  title={investigationStart.path.title}
                  onClick={() => beginInvestigation(investigationStart)}
                >
                  {
                    {
                      run: "Follow a breath",
                      meal: "Follow this meal",
                      drink: "Follow the water",
                      heat: "Follow cooling",
                    }[id]
                  }
                  <ChevronRight size={14} aria-hidden />
                </button>
              )
            )}
            <button
              type="button"
              className="allControls"
              aria-label="All controls"
              onClick={revealControls}
              title="Inspect readings, adjust inputs and show all body layers"
            >
              <SlidersHorizontal size={16} aria-hidden /> <span>All controls</span>
            </button>
          </div>
        )}
        {step ? (
          <nav className="steps" aria-label="Oxygen journey">
            {journey.map((stop, n) => (
              <button key={stop.name} aria-pressed={n === stage} onClick={() => visit(n)}>
                {stop.name}
              </button>
            ))}
          </nav>
        ) : position ? (
          <PathBar
            position={position}
            heldAt={clip && !play ? frame.time : undefined}
            pending={pending}
            detour={position.detour}
            open={(p) => takeStop(p, false, true)}
            leave={() => setPathTag(null)}
          />
        ) : (
          <nav aria-label="Body layers">
            {layers.map((l, j) => {
              const Icon = layerIcons[j],
                r = ([null, "vessels", "muscle", "bones"] as const)[j];
              return (
                <button
                  key={l}
                  aria-pressed={
                    j === 0
                      ? depth?.kind !== "nerves" &&
                        depth?.kind !== "axon" &&
                        !["bones", "muscle", "vessels"].includes(focus ?? "")
                      : focus === r
                  }
                  onClick={() => choose(r)}
                >
                  <Icon size={18} />
                  {l}
                </button>
              );
            })}
            <button
              aria-pressed={depth?.kind === "nerves" || depth?.kind === "axon"}
              onClick={() => {
                run(false);
                choose("brain");
                setWatch(false);
                study("nerves~body");
              }}
            >
              <Waypoints size={18} />
              Nerves
            </button>
          </nav>
        )}
        <div className="tools">
          <a href={pulse}>
            <HeartPulse size={17} />
            Heart
          </a>
          {!watchHome && bodyInputs}
          <button
            aria-label="Guide"
            onClick={() => {
              pauseClocks();
              dialog.current?.showModal();
            }}
          >
            <Info size={18} />
            <span>Guide</span>
          </button>
        </div>
      </header>
      <main>
        <section
          className={
            "intro" +
            (currentPart || depth || wallTarget !== undefined ? " inspected" : "") +
            (inspecting ? " selectedNote" : "") +
            (backInQuick ? " backInQuick" : "")
          }
        >
          {focus ? (
            <button className="back" onClick={returnToBody}>
              <ArrowLeft size={15} />
              {bloodVisit
                ? "Back to blood map"
                : entered
                  ? "Back to body"
                  : !preview && signalReplay.active
                    ? "Back to insulin route"
                    : "Whole body"}
            </button>
          ) : (
            <div className="eyebrow">
              <i />
              Synthetic body ·{" "}
              {hormoneOverview && pairMode
                ? "Same meal"
                : usual && hormoneOverview
                  ? "Usual"
                  : phase(data.id, data.trial, frame)}
            </div>
          )}
          {step && (
            <div className="routeTitle">
              Oxygen · {stage + 1} of {journey.length}
            </div>
          )}
          {depth && (
            <div className="partOrigin">
              {tubeOrigin ? (
                tubeOrigin.name + " · " + tubeOrigin.region + " · Example"
              ) : depth.kind === "air-sac" ? (
                fromTube ? (
                  "Air sacs · branch example"
                ) : (
                  "Air sacs · enlarged vessel"
                )
              ) : inTube ? (
                depth.kind === "alveoli" ? (
                  "Duct · branch example"
                ) : (
                  "Bronchiole · local example"
                )
              ) : hearing ? (
                sound.micro ? (
                  "Organ of Corti · " + sound.f.siteHz + " Hz patch"
                ) : sound.duct ? (
                  "Cochlea · " + Math.round(sound.f.site * 100) + "% from base"
                ) : depth.kind === "cochlea" ? (
                  "Cochlea · enlarged response"
                ) : (
                  "Middle ear · slow vibration"
                )
              ) : focusing ? (
                depth.scope
              ) : sight ? (
                depth.kind === "optic" ? (
                  "Visual pathway · atlas and illustration"
                ) : (
                  "Pupils · light response"
                )
              ) : involuntary ? (
                depth.kind === "spinal" ? (
                  "Stretch reflex · enlarged circuit"
                ) : (
                  "Right leg · slow motion"
                )
              ) : bending ? (
                (depth?.elbow?.left ? "Left" : "Right") +
                (armCurl.turning ? " forearm · guided turn" : " elbow · guided movement")
              ) : leg ? (
                depth.kind === "sarcomere" ? (
                  "Quadriceps · sample geometry"
                ) : knee.step ? (
                  "Right knee · walking"
                ) : (
                  "Right knee · guided movement"
                )
              ) : later ? (
                depth.kind === "colon-path" ? (
                  depth.lumen ? (
                    "Inside · illustrative transit"
                  ) : (
                    "Large intestine · illustrated transit"
                  )
                ) : depth.cellFuel ? (
                  depth.scope
                ) : depth.kind === "flora" || depth.kind === "colon-wall" ? (
                  "Colonic lining · magnified"
                ) : passage.f.passed > 0.9999 ? (
                  "Rectum · sample at exit"
                ) : (
                  "Large intestine · later sample"
                )
              ) : depth.kind === "ureter" ? (
                (depth.kidneySide === "right" ? "Right" : "Left") + " ureter · enlarged segment"
              ) : depth.kind === "thymus" ? (
                (depth.glandSide === "left" ? "Left" : "Right") + " thymic lobe · one lineage"
              ) : depth.kind === "adrenal" && depth.glandSide === "right" ? (
                "Right adrenal · illustrated layers"
              ) : depth.kind === "kidney" ? (
                <KidneyLabel right={depth.kidneySide === "right"} />
              ) : depth.carbonLoop || depth.cellFuel?.cell ? (
                depth.scope
              ) : (
                (locationCaptions[depth.kind] ??
                (focus ? organs[focus][0] + " · " : "") + "Representative tissue")
              )}
            </div>
          )}
          {transfer && (
            <div className="partOrigin">
              {transfer.fat ? "Illustrated lymph vessels" : "Atlas veins · small branches illustrated"}
            </div>
          )}
          {inPlace?.kind === "reservoir" ? (
            <div className="partOrigin">Bladder · illustrated section</div>
          ) : inPlace?.kind === "kidney" ? (
            <div className="partOrigin">
              <KidneyLabel right={inPlace.kidneySide === "right"} />
            </div>
          ) : (
            (currentPart || inPlace?.target) &&
            focus && (
              <div className="partOrigin">
                {wallTarget !== undefined ? "Chest wall" : organs[focus][0]} · Selected
              </div>
            )
          )}
          {pickedReading ? (
            clip && depth ? null : (
              pickedReading
            )
          ) : nearMeal ? (
            <div className="mealCaption">{description}</div>
          ) : (
            description
          )}
          {!focus &&
            !step &&
            !deliveryStop &&
            (compareInsulin ? (
              !pending &&
              (!pairMode && (k === "portalInsulin" || k === "liverInsulin") ? (
                <LiverMix
                  frame={frame}
                  metric={k}
                  open={(part) => {
                    pauseClocks();
                    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
                    choose("liver");
                    study(address("sinusoids", "body", part));
                    pick(
                      part === "portal" ? "portalInsulin" : part === "central" ? "liverInsulin" : "liverIn",
                    );
                  }}
                />
              ) : (
                <InsulinResponse usual={normal} half={reduced} metric={k} trace={trace} />
              ))
            ) : (
              <EntryViews
                together={
                  !watch && !coronary && (!mealLocation(k) || mealLocation(k) === "digesting")
                    ? () => {
                        showWindows(true);
                        maximize(true);
                      }
                    : undefined
                }
                reading={k}
                frame={frame}
                nutrient={nutrient}
                id={id}
                trial={trial}
                watch={watch}
                enter={(d) => {
                  pauseClocks();
                  visitScene(d, false);
                }}
              />
            ))}
          {!clip &&
            !swallowing &&
            !later &&
            !bending &&
            !leg &&
            !sight &&
            !hearing &&
            !landmarkView &&
            (depth || inPlace || currentPart || skinSite) && (
              <div className="readingScope">
                {readingScope} · {depth?.referenceReadings ? "reference readings" : "current readings"}
              </div>
            )}
          {landmarkView && <div className="readingScope">Anatomy · {locations[focus][1]}</div>}
          {transfer && (
            <div className="readingScope">
              {id === "drink"
                ? "Whole intestine and plasma"
                : transfer.fat
                  ? "From this meal · intestinal lymph"
                  : "From this meal · portal blood"}
            </div>
          )}
          {preview && focus && (
            <div className="organActions">
              <button className="enterOrgan" onClick={enter}>
                {onward?.action ?? transfer?.action ?? "Enter " + organs[focus][0].toLowerCase()}{" "}
                <ChevronRight size={16} />
              </button>
              {siteAction && (
                <button className="organScenes" onClick={siteAction.open}>
                  {siteAction.label} <ChevronRight size={14} />
                </button>
              )}
              {activityCount > 0 && (
                <button
                  aria-haspopup="dialog"
                  className="organScenes"
                  aria-label={"Explore " + organs[focus][0] + " activities"}
                  onClick={() => localBrowser.current?.open()}
                >
                  <Grid2x2 size={14} />
                  <span>
                    {activityCount} {activityCount === 1 ? "view" : "views"}
                  </span>
                </button>
              )}
              {atOrgan && relatedOrgan && (
                <button
                  className="alsoInspect"
                  aria-label={"Select " + relatedOrgan.toLowerCase() + " in place"}
                  title={"Select " + relatedOrgan.toLowerCase() + " in place"}
                  onClick={openRelated}
                >
                  <MapPin size={15} aria-hidden="true" />
                  {relatedOrgan}
                </button>
              )}
            </div>
          )}
          {!onStage && organDoors}
          {clip && restore}
          {clip && depth?.kind === "proximal" && (
            <div
              className="renalRate"
              aria-label="Glucose entering the tubules"
              role="group"
              aria-busy={pending}
            >
              <span>Both kidneys · estimate</span>
              <div>
                <b>{display(frame, "filteredGlucose")} mg/min</b>
                {data.trial && <small>from {display(ref, "filteredGlucose")}</small>}
              </div>
              <div className="rateTrack" aria-hidden>
                <i style={{ width: Math.min(100, (100 * frame.filteredGlucose) / 310) + "%" }} />
                {data.trial && (
                  <em style={{ left: Math.min(100, (100 * ref.filteredGlucose) / 310) + "%" }} />
                )}
              </div>
              <div className="renalHint">Glucose entering the tubules</div>
              {(id === "meal" || id === "drink") && (
                <button className="coilCompare" disabled={pending} onClick={toggleGlucose}>
                  {glucoseLabel}
                </button>
              )}
            </div>
          )}
          {clip && depth?.kind === "filter-wall" && (
            <div className="renalRate" aria-label="Combined filtration" role="group" aria-busy={pending}>
              <span>Both kidneys · mL/min</span>
              <div>
                <b>{display(frame, "gfr")} filtered</b>
                {data.trial === "filtration" && <small>from {display(ref, "gfr")}</small>}
              </div>
              <div className="rateTrack" aria-hidden>
                <i style={{ width: Math.min(100, (100 * frame.gfr) / 160) + "%" }} />
                {data.trial === "filtration" && (
                  <em style={{ left: Math.min(100, (100 * ref.gfr) / 160) + "%" }} />
                )}
              </div>
              {id === "drink" && (
                <button
                  disabled={pending}
                  onClick={() => {
                    clip.pause();
                    compare(trial === "filtration" ? null : "filtration");
                    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
                  }}
                >
                  {data.trial === "filtration" ? "Restore filtration" : "Less filtration"}
                </button>
              )}
              {data.trial === "filtration" && (
                <div className="renalHint">
                  70% capacity · example.{" "}
                  {frame.urine > ref.urine && frame.adh < ref.adh
                    ? " Lower ADH means less water returns to blood. At this minute urine output rises despite less filtration."
                    : " This changes the amount filtered. The tissue stays the same."}
                </div>
              )}
            </div>
          )}
          {depth?.kind === "lobule" && !pending && (
            <LiverTurnover
              frame={frame}
              frames={data.frames}
              selection={depth.target}
              inspect={(name) => study(targetAddress(depth, name))}
              seek={seek}
            />
          )}
          {clip &&
            (depth?.kind === "oxygen-loop" || depth?.kind === "blood-ride") &&
            !maximized &&
            !visitingFromHome && <CircuitPanel f={frame} clock={clip} carbon={depth.carbonLoop} />}
          {clip && depth?.kind === "cone-signal" && <ConeStatus d={depth} clock={clip} />}
          {clip && depth?.patch && <SweatPatchReading mode={depth.patch} />}
          {clip && depth?.duplex && <DuplexTrace mode={depth.duplex} clock={clip} />}
          {clip && depth?.motion && <MotionTrace clock={clip} mode={depth.motion} />}
          {clip && depth?.outflow && <OutTrace clock={clip} {...depth.outflow} />}
          {clip && depth?.kind === "ovarian" && <CycleTrace clock={clip} held={!!depth.blocked} />}
          {clip && depth?.refill && <RemodelTrace clock={clip} mode={depth.refill} />}
          {clip && depth?.evening && <EveningTrace clock={clip} mode={depth.evening} />}
          {clip && depth?.calcium && (
            <CalciumTrace clock={clip} mode={depth.calcium} distal={depth.kind === "distal"} />
          )}
          {clip && depth?.thyroid && <ThyroidTrace clock={clip} mode={depth.thyroid} />}
          {clip && depth?.esophagus && <AcidTrace input={depth.esophagus} clock={clip} />}
          {clip ? (
            <div className="heldBody">
              <span>Local replay</span>
              <b>
                {holdingPool
                  ? "Filling paused"
                  : depth?.kind === "thyrocyte"
                    ? "Thyroid paused on day " + Math.floor(56 * depth.releaseDay!)
                    : p.name + " paused at " + timeLabel(frame.time)}
              </b>
            </div>
          ) : landmarkView ? (
            <section className="around">
              <span>Find nearby</span>
              {nearby[focus].map((other) => (
                <button key={other} onClick={() => inspect(other, true)}>
                  {organs[other][0]}
                  <ChevronRight size={14} />
                </button>
              ))}
            </section>
          ) : hearing ? (
            <EarStatus s={sound} />
          ) : focusing ? (
            <FocusStatus s={lens} cone={depth?.kind === "cones" ? depth.target : undefined} />
          ) : sight ? (
            <PupilStatus s={light} />
          ) : involuntary ? (
            <ReflexStatus s={tap} />
          ) : bending ? (
            <ElbowStatus s={armCurl} />
          ) : leg ? (
            <KneeStatus s={knee} pads={depth?.kind === "menisci"} />
          ) : later ? (
            <ColonStatus s={passage} />
          ) : swallowing ? (
            <SwallowStatus s={replay} />
          ) : (
            <div
              aria-busy={pending}
              className={"measures" + (linked ? " linked" : "")}
              aria-label="Choose a trace"
            >
              {keys.map((m) => (
                <button key={m} aria-pressed={m === k} onClick={() => trace(m)} title={readingName(m)}>
                  <span>
                    {linked
                      ? hormoneOverview && m === "mealMuscle"
                        ? "In muscle"
                        : (links[m]?.[1] ?? readingName(m))
                      : readingName(m)}
                  </span>
                  {linked && <Trend data={data} k={m} i={i} />}
                  {readings[m][1] === "g" ? (
                    <b>{quantityLabel(depth?.referenceReadings ? ref : frame, m)}</b>
                  ) : (
                    <b>
                      {intervalMetric(m) && frame.time === 0
                        ? "—"
                        : display(depth?.referenceReadings ? ref : frame, m)}{" "}
                      <small>{linked && readings[m][1].startsWith("×") ? "×" : readings[m][1]}</small>
                    </b>
                  )}
                </button>
              ))}
            </div>
          )}
          {linked && (
            <div className="mobileCompare">
              {pending ? (
                "Updating…"
              ) : (
                <>
                  {phase(id, trial, frame)} · {readingName(k)}{" "}
                  {desc[1] === "g" ? (
                    <>
                      <b>{quantityLabel(frame, k)}</b> vs {quantityLabel(ref, k)}
                    </>
                  ) : (
                    <>
                      <b>{display(frame, k)}</b> vs {display(ref, k)} {desc[1]}
                    </>
                  )}{" "}
                  ({labels[1]})
                </>
              )}
            </div>
          )}
          {step && (
            <div className="stepper">
              <button onClick={() => visit(stage - 1)} aria-label="Previous step">
                <ArrowLeft size={17} />
              </button>
              <button className="launch" onClick={() => visit(stage + 1)}>
                {
                  [
                    "Enter an air sac",
                    "Follow to the heart",
                    "Follow the artery",
                    "Enter the muscle",
                    "See recovery",
                    "Finish",
                  ][stage]
                }{" "}
                <ChevronRight size={16} />
              </button>
            </div>
          )}
          {stage === 5 && (
            <button className="flip" onClick={() => seek(i <= 120 ? 123 : 112)}>
              {i <= 120 ? "Jump to recovery" : "Jump to exercise"}
            </button>
          )}
          {focus === "heart" && depth?.kind !== "foam-cell" && (
            <a className="into" href={pulse}>
              Inspect this heartbeat <ChevronRight size={15} />
            </a>
          )}
          {!step && (pickingOnBody || focus !== "heart") && (
            <select
              value={siteName ? "location" : (focus ?? "")}
              aria-label="Inspect an organ"
              onChange={(e) => {
                const next = e.target.value as Region | "";
                // The menu is often below the fold. Return to the same
                // camera, as if selecting the label in the scene.
                if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
                if (pickingOnBody && next && !isLayer(next)) inspect(next, true);
                else choose(next || null);
              }}
            >
              <option value="">{focus ? "Whole body" : "Inspect an organ"}</option>
              {siteName && (
                <option value="location" disabled hidden>
                  {siteName}
                </option>
              )}
              <optgroup label={pickingOnBody ? "Select in place" : "Enter another organ"}>
                {regions
                  .filter((r) => !isLayer(r))
                  .map((r) => (
                    <option key={r} value={r}>
                      {organs[r][0]}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Open a body layer">
                {regions.filter(isLayer).map((r) => (
                  <option key={r} value={r}>
                    {organs[r][0]}
                  </option>
                ))}
              </optgroup>
            </select>
          )}
        </section>
        <BodyView
          switchingTo={switchTo}
          drawing={drawing}
          presented={notePresented}
          watchingHome={!!watchHome}
          followFinding={
            selectedExample &&
            watchHome &&
            !watch &&
            !focus &&
            !recordShown &&
            !position &&
            selectedExample !== "runoff"
              ? {
                  key: selectedExample,
                  metric:
                    bloodInput(selectedExample) && k === "venousContent"
                      ? "venousContent"
                      : investigation(selectedExample).result,
                  inspect: () =>
                    bloodInput(selectedExample)
                      ? openBloodSample(k === "venousContent" ? "capacity~body~~return" : "capacity~body")
                      : inspectEffect(selectedExample),
                }
              : undefined
          }
          maximized={onStage}
          nearbyEntry={
            nearbyEntry
              ? {
                  label: nearbyEntry.label,
                  open: () => {
                    pauseClocks();
                    visitScene(nearbyEntry.place, true);
                  },
                }
              : undefined
          }
          exampleNote={homeOffer?.why}
          returnExample={original?.fromHome && onStage && !watchHome ? restore : null}
          selectionViews={
            onStage && !watch && !selectedSection && !sample?.study.target && !view ? organDoors : null
          }
          maximize={watchHome || visitingFromHome ? revealControls : maximize}
          windows={windows}
          showWindows={showWindows}
          changeCondition={
            position || recordShown
              ? undefined
              : emptyingPair(trial)
                ? () => changeEmptying(trial !== "retention")
                : id === "meal"
                  ? toggleComposition
                  : () => compare(trial !== null ? null : id === "heat" ? "runoff" : dose)
          }
          selectedSection={selectedSection}
          activeSample={
            sample && focus
              ? {
                  ...sample,
                  pick: (target: string) => {
                    pauseClocks();
                    animate(false);
                    pinSection(
                      target && sample.study.target !== target ? sample.study.kind + "." + target : "",
                    );
                  },
                  enter: () => {
                    pauseClocks();
                    animate(false);
                    choose(focus);
                    pinSection(sample.pin);
                    enteredPatch.current = "";
                    rememberEntry(focus);
                    study(sample.view);
                    pick(siteTrace(sample.study) ?? null);
                  },
                }
              : undefined
          }
          onBodyLink={
            contextNow && relatedOrgan
              ? {
                  title: relatedOrgan,
                  cue: contextNow.cue,
                  open: openRelated,
                }
              : undefined
          }
          inspectWindow={(section: LiveSection) => {
            const isNew = selectedSection?.key !== section.key;
            if (fatWindows) {
              pauseClocks();
              animate(false);
            } else inspect(section.region, isNew);
            pinSection(isNew ? section.key : "");
          }}
          visitWindow={({ region, kind, key }, sample, junctionAt) => {
            pauseClocks();
            choose(region);
            pinSection(key);
            if (key === "evaporation") pick("cooling");
            enteredPatch.current = "";
            rememberEntry(
              (waterBalance === "kidneys" && selectedSection?.key !== key) || fatWindows ? "body" : region,
            );
            if (key === "filter" && waterRate(wholeMetric)) pick(wholeMetric);
            if (fatWindows) {
              animate(false);
              const target = address(kind, view) + (kind === "villus" && sample ? "~~fat" : "");
              const detail = studyFor(region, target, id, mixed);
              const phase = kind === "villus" ? sample?.position : junctionAt;
              if (phase !== undefined) clockFor(replays, detail, false)?.seek(phase);
              study(target);
              pick(kind === "villus" ? "fatUptake" : "lymphOutflow");
              return;
            }
            if (kind === "villus" && sample && inTransit(data.frames[i], sample.material)) {
              const view = "villus~~~" + sample.material;
              const detail = studyFor("gut", view, id, mixed);
              if (detail?.transfer) {
                clockFor(replays, detail, false)?.seek(sample.position);
                study(view);
                return;
              }
            }
            if (kind === "lymph-valve" && junctionAt !== undefined) {
              const view = address(kind, "fat-pair");
              const detail = studyFor("vessels", view, id, mixed);
              clockFor(replays, detail, false)?.seek(junctionAt);
              study(view);
              pick("lymphOutflow");
              return;
            }
            if (kind === "sinusoids") {
              const amino = nutrient === "Protein";
              study(address(kind, amino ? "portal-amino" : "portal-glucose"));
              pick(amino ? "proteinPortal" : "taggedPortal");
              return;
            }
            study(kind);
          }}
          signalReplay={hormoneOverview && !pairMode ? signalReplay : undefined}
          returnSignal={
            focus && (signalReplay.active || (watch && visitingFromHome)) ? returnToBodyOnOverview : undefined
          }
          locate={locate}
          openMap={() => localBrowser.current?.map()}
          related={
            focus && !preview && activityCount
              ? {
                  count: activityCount,
                  label: siteName ?? organs[focus][0],
                  open: () => localBrowser.current?.open(),
                }
              : undefined
          }
          otherRun={labels[1]}
          seekExperiment={seek}
          changeArtery={compare}
          waterBalance={waterBalance}
          changeFilter={(lower) => {
            if (!waterRate(wholeMetric)) trace("gfr");
            compare(lower ? "filtration" : null);
          }}
          openBloodSample={openBloodSample}
          changeBlood={(known) => compare(known ? "hemoglobin" : "ferritin")}
          experiment={experiment}
          visits={{
            here: {
              focus,
              stage,
              preview,
              entered,
              view,
              watch,
              metric,
              wholeMetric,
              name:
                !focus && !step && !watch
                  ? "Whole body"
                  : preview
                    ? "In body · " + title
                    : focus && title !== organs[focus][0]
                      ? (siteName ?? organs[focus][0]) + " · " + title
                      : title,
              kind: depth?.kind,
            },
            available: (v) =>
              v.stage >= 0 || !v.kind || studyFor(v.focus, v.view, id, mixed)?.kind === v.kind,
            returnTo: (v) => {
              pauseClocks();
              if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
              expand(false);
              previewAt(v.preview);
              rememberEntry(v.entered);
              setStage(v.stage);
              select(v.focus);
              study(v.view);
              setWatch(v.watch);
              pick(v.metric);
              saveMetric(v.wholeMetric);
            },
          }}
          watch={
            !step
              ? {
                  active: watch && (!focus || preview),
                  match:
                    oxygenOverview && !step && !position && (trial === null || trial === "hemoglobin")
                      ? {
                          clock: transferClock,
                          active: sameTransfer && data.trial === "hemoglobin",
                          pending,
                          toggle: showTransfer,
                          enter(lower) {
                            pauseClocks();
                            animate(false);
                            transferClock.pause();
                            choose("muscle");
                            compare(lower ? "hemoglobin" : null);
                            study(address("fibres", "oxygen-match", "carrier-1"));
                            pick("muscleUse");
                            if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
                          },
                        }
                      : undefined,
                  blood:
                    (oxygenOverview ||
                      (id === "run" &&
                        !preview &&
                        (depth?.kind === "air-sac" || depth?.kind === "fibres"))) &&
                    !position &&
                    (trial === null || trial === "hemoglobin" || trial === "ferritin")
                      ? {
                          pending,
                          example: trial,
                          change(next) {
                            if (depth) animate(false);
                            compare(next);
                          },
                          inspect: compareBlood,
                        }
                      : undefined,
                  replay: signalReplay.active ? signalReplay : undefined,
                  vein,
                  effect: showingEffect,
                  glucose: routeSugar
                    ? {
                        sample: routeSugar,
                        picked: signalReplay.site === routeSugar.id,
                        pick: () => signalReplay.chooseSite(routeSugar.id),
                        follow() {
                          openSignalStudy();
                          study(address("uptake", "reserve~inside", routeSugar.id));
                        },
                      }
                    : muscleRing
                      ? {
                          sample: muscleRing,
                          picked: ringHere,
                          pick() {
                            animate(false);
                            run(false);
                            if (!ringHere) inspect("muscle", true);
                            selectPair(ringHere ? "" : "uptake." + muscleRing.id);
                          },
                        }
                      : undefined,
                  liver:
                    id !== "meal"
                      ? undefined
                      : wholeMetric === "portalInsulin"
                        ? "in"
                        : wholeMetric === "liverInsulin"
                          ? "out"
                          : undefined,
                  signal: id === "run" ? "oxygen" : id === "meal" ? "insulin" : "adh",
                  switch(show: boolean) {
                    if (!show && !watch && id === "meal") return;
                    if (!show) {
                      setPaired(false);
                      pairTransfer(false);
                      transferClock.pause();
                    }
                    if (preview) choose(null);
                    setWatch(show);
                    // From the live meal, show what insulin does at the muscle first.
                    // Keep an explicit blood pool or storage choice on the same reading.
                    const insulin = !watchHome
                      ? "insulin"
                      : wholeMetric &&
                          ["insulin", "liverInsulin", "portalInsulin", "mealMuscle"].includes(wholeMetric)
                        ? wholeMetric
                        : "action";
                    const next = show
                      ? id === "run"
                        ? "content"
                        : id === "meal"
                          ? insulin
                          : "adh"
                      : p.focus;
                    saveMetric(next);
                    pick(next);
                  },
                  fromIslet: id === "meal" && !position && !step ? followFromPancreas : undefined,
                  releasePacket() {
                    if (signalReplay.stage.metric !== "release") return;
                    openSignalStudy();
                    study(address("beta-release", signalReplay.stage.inside.view));
                  },
                  addSugar() {
                    openSignalStudy();
                    study(address("branch-tip", signalReplay.stage.inside.view));
                  },
                  open(organ, half, uptake) {
                    const valve = signalReplay.chest;
                    if (
                      signalReplay.active &&
                      !valve &&
                      half === undefined &&
                      signalReplay.stage.organ === organ
                    ) {
                      openSignalStudy();
                      return;
                    }
                    if (signalReplay.active) {
                      run(false);
                      animate(false);
                      if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
                    }
                    if (valve === "aortic" && organ === "muscle") {
                      choose("muscle");
                      study("insulin-arrival~reserve!inside");
                      pick("insulin");
                      return;
                    }
                    if (valve && (organ === "heart" || organ === "lungs" || organ === "liver")) {
                      choose(organ === "liver" ? "liver" : "heart");
                      if (organ === "heart") study(address("chambers", "", signalPart(valve, organ)));
                      else if (organ === "lungs")
                        study(address("lung-loop", "chambers", signalPart(valve, organ)));
                      else study(address("caval-return", "draining~activity", "hepatic"));
                      pick(organ === "liver" ? "liverInsulin" : "heartRate");
                      return;
                    }
                    if (
                      organ === "pancreas" &&
                      signalReplay.active &&
                      (signalReplay.release || signalReplay.source) &&
                      signalReplay.stage.metric === "portalInsulin"
                    ) {
                      choose("pancreas");
                      const packet = signalReplay.release;
                      if (packet) {
                        clockFor(replays, studyFor("pancreas", packet.view, id), false)?.seek(packet.phase);
                        study(packet.view);
                      } else if (signalReplay.source) study(signalReplay.source.view);
                      pick("release");
                      return;
                    }
                    if (half !== undefined) set({ ...config, trial: half ? "sensitivity" : null });
                    if (uptake && organ === "muscle") return openDelivery();
                    choose(organ);
                    if (id === "run") {
                      if (organ === "vessels") {
                        study("delivery");
                        pick("delivery");
                      } else if (organ === "lungs") {
                        study("air-sac~FJ2458");
                        pick("uptake");
                      } else {
                        study("fibres~FJ1433M");
                        pick("muscleUse");
                      }
                      return;
                    }
                    if (organ === "pituitary" || organ === "kidneys" || organ === "bladder") {
                      study(
                        organ === "pituitary"
                          ? "pituitary"
                          : organ === "kidneys"
                            ? "collecting~nephron!kidney!gate"
                            : "reservoir",
                      );
                      pick(organ === "pituitary" ? "adhRelease" : organ === "kidneys" ? "urine" : "bladder");
                      return;
                    }
                    if (organ === "liver") {
                      const inlet = wholeMetric === "portalInsulin";
                      study(inlet ? "sinusoids~body~portal" : "sinusoids~body");
                      pick(inlet ? "portalInsulin" : "liverInsulin");
                      return;
                    }
                    const kind = organ === "pancreas" ? "islet" : "reserve";
                    study(
                      tissueMatch?.kind === kind
                        ? address(kind, kind === "islet" ? "" : "inside", tissueMatch.id)
                        : organ === "pancreas"
                          ? pairMode || signalReplay.active
                            ? "islet"
                            : "islet~~~network"
                          : "reserve~inside",
                    );
                    pick(organ === "pancreas" ? "release" : "mealMuscle");
                  },
                }
              : undefined
          }
          constrict={branch.constrict}
          airwayTip={branch.tip}
          share={{
            mark: markedView,
            coilAt: viaSkin.coil ? replays.get("sweat-coil")?.current : undefined,
            sweatDuctAt: viaSkin.duct ? replays.get("sweat-duct")?.current : undefined,
            ureterAt: viaUrine.ureter ? replays.get("ureter")?.current : undefined,
            cupsAt: viaUrine.kidney ? replays.get("kidney")?.current : undefined,
            query: query + (view ? "&view=" + encodeURIComponent(view) : ""),
            pause: pauseClocks,
          }}
          bookmark={bookmark}
          enterInside={enterInside}
          guidedPassage={guidedPassage}
          guidedSugar={guidedSugar}
          reportCup={reportCup}
          reportRide={reportRide}
          breathStop={breathStop}
          reportAirRide={reportAirRide}
          reportCrossing={reportCrossing}
          guidedFold={
            !!position &&
            !position.detour &&
            position.path.label === "Carbs" &&
            position.path.stops[position.index + 1]?.key === "contact"
          }
          guidedCrossing={
            !!cellStop ||
            (!!position &&
              !position.detour &&
              depth?.kind === "villus" &&
              position.path.stops[position.index - 1]?.key === "contact")
          }
          foodRide={foodRide}
          atrialWallView={atrialWallView}
          resumeBeat={resumeBeat}
          returnOrbit={returnOrbit}
          breathDot={breathDot}
          selectionInfo={
            sample?.study.target
              ? { title: sample.study.title, note: sample.study.note, scope: sample.study.scope }
              : selectedSection
                ? sectionInfo(selectedSection, k)
                : inspecting || depth
                  ? {
                      title,
                      tubeOrigin,
                      note:
                        !depth && branch.tip?.unit
                          ? "A smaller opening slows air moving through this passage. Early in exhalation, the sacs it supplies can still be filling. Switch between narrow and open at the same instant to see which way the air moves."
                          : homeOffer && focus === "stomach"
                            ? "The stomach mixes food with gastric juice and pushes small portions into the intestine."
                            : homeOffer && focus === "gut"
                              ? "Folds line the intestine. Their tiny projections take up nutrients from the passing meal."
                              : (atOrgan?.note ?? note),
                      experimentOnly,
                      scope:
                        !depth && branch.tip?.unit
                          ? "One illustrated airway. The volume reading covers both lungs."
                          : readingScope,
                      protein: !pending ? (splitProtein ?? undefined) : undefined,
                    }
                  : undefined
          }
          knee={leg && !involuntary ? knee : undefined}
          sound={hearing ? sound : undefined}
          lensControl={focusing ? lens : undefined}
          light={sight ? light : undefined}
          reflex={involuntary ? tap : undefined}
          colon={later ? passage : undefined}
          startSwallow={startSwallow}
          firstMouthful={() => {
            run(false);
            inspect("stomach", true);
            study("surface~esophagus");
            replay.playArrival();
          }}

          seeDigestion={(region) => {
            run(false);
            choose(region === "absorption" ? "gut" : region);
            if (watchHome && !focus) rememberEntry("body");
            study(region === "absorption" ? "villus~passage" : region === "gut" ? "tunnel" : "activity");
            if (region === "absorption") pick("absorption");
            if (region === "gut")
              pick(
                id === "drink"
                  ? "intestinalWater"
                  : nutrient === "Protein"
                    ? "gutProtein"
                    : nutrient === "Fat"
                      ? "gutFat"
                      : "gut",
              );
          }}
          swallow={swallowing || swallowSample ? replay : undefined}
          bodySection={inPlace}
          depth={depth}
          follow={follow}
          view={diverted ?? guided ?? view}
          inspectWalkingKnee={(part, t) => {
            pauseClocks();
            knee.walk.seek(Math.round(t * 1000));
            enter();
            study(address("joint", part + "~body") + "~~stride");
          }}
          study={navigateStudy}
          inspectCircuit={() => inspectCircuit(false)}
          pulse={pulse}
          stage={stage}
          shares={shares}
          metric={k}
          trace={(m, onBody) => {
            if (onBody && preview && id === "meal" && !position && !watch && mealLocation(m)) {
              // Leaving a pinned vessel for a meal share must change the
              // anatomy as well as the plot. Keep the current minute and pose.
              choose(null);
              pick(m);
              saveMetric(m);
              return;
            }
            if (
              preview &&
              id === "meal" &&
              ((!watch && !transfer) ||
                (watch && focus === "muscle" && (m === "action" || m === "mealMuscle")))
            ) {
              pick(m);
              saveMetric(m);
            } else if (preview && (watch || (id === "drink" && drinkIntake(m)))) {
              choose(null);
              saveMetric(m);
              pick(m);
            } else if (
              (entered === "body" || entered === "kidneys") &&
              depth?.kind === "nephron" &&
              pin === "filter" &&
              waterRate(m)
            ) {
              pick(m);
              saveMetric(m);
            } else trace(m);
          }}
          id={data.id}
          frame={
            holdingPool
              ? atArrival(data.frames[0], replay.frame / lastSwallowFrame)
              : swallowing && replay.filling
                ? data.frames[0]
                : frame
          }
          series={data}
          comparisonTime={peripheral !== undefined ? seek : undefined}
          exerciseSample={data.id === "run" ? seek : undefined}
          bladderAction={{
            disabled: pending || (!emptyAt && !i),
            title: emptyAt ? "Undo · " + timeLabel(data.frames[emptyAt].time) : "Empty now",
            trigger: () => {
              run(false);
              empty(emptyAt ? 0 : i);
              pick("bladder");
            },
          }}
          reference={ref}
          evaporation={
            id === "heat"
              ? {
                  limited: trial === "runoff",
                  change: (limited: boolean) => compare(limited ? "runoff" : null),
                  pending: pending || trial === "aldosterone",
                }
              : undefined
          }
          acid={
            id === "meal"
              ? {
                  higher: trial === "acidity",
                  addFood: () => {
                    run(false);
                    expand(false);
                    set({ ...config, recipe: "mixed" });
                  },
                  time: (minute: number) => seek(Math.round((steps * minute) / experiments.meal.minutes)),
                  change: (higher: boolean) => compare(higher ? "acidity" : null),
                  pending,
                }
              : undefined
          }
          clip={clip}
          localMotion={{
            enabled: moving && !play,
            start: () => {
              run(false);
              animate(true);
            },
          }}
          breakup={
            splitTime
              ? {
                  mixUntil: earlyMeal ? data.frames[splitTime.to].time : undefined,
                  next: breakup?.view === view && i < splitTime.to ? data.frames[i + 1] : undefined,
                  ms: splitTime.ms,
                  end: timeLabel(data.frames[splitTime.to].time),
                  toggle: () => {
                    animate(false);
                    if (breakup) {
                      run(false);
                      return;
                    }
                    const from = i > splitTime.from && i < splitTime.to ? i : splitTime.from;
                    move(from);
                    run({
                      view,
                      to: splitTime.to,
                      ms: splitTime.ms,
                      wave: earlyMeal ? !matchMedia("(prefers-reduced-motion: reduce)").matches : undefined,
                    });
                  },
                }
              : undefined
          }
          freeze={() => {
            run(false);
            animate(false);
          }}
          digestion={{
            showStore(n, release) {
              seek(n);
              pick(release ? "bileRelease" : "bileStore");
            },
            mixed,
            chooseSample:
              mixed && !position
                ? (sample) => {
                    const rate = uptakeKinds[sample].metric;
                    pick(rate);
                    saveMetric(rate);
                  }
                : undefined,
            half: depth?.kind === "proteolysis" ? trial === "protease" : trial === "lipase",
            pending,
            action: (half) => {
              if (mixed) compare(half ? (depth?.kind === "proteolysis" ? "protease" : "lipase") : null);
              else {
                run(false);
                expand(false);
                empty(0);
                set({ ...config, id: "meal", dose: id === "meal" ? dose : 75, recipe: "mixed", trial: null });
                if (id !== "meal") {
                  restart((n) => n + 1);
                  seek(48);
                }
              }
            },
          }}
          sensitivity={
            id === "meal" && (trial === "sensitivity" || trial === null)
              ? {
                  half: trial === "sensitivity",
                  both: pairMode && !focus && data.trial === "sensitivity",
                  match: tissueMatch,
                  site: pairSite,
                  compareRing(site, fixed) {
                    if (!sampleAtSite(site)) return;
                    run(false);
                    animate(false);
                    choose(null);
                    // Compare the same ring without discarding the path's
                    // return address or the held crossing.
                    if (position?.path.label === "Carbs") setPathTag(currentTag);
                    setWatch(true);
                    setPaired(true);
                    setPairLens(fixed ? "" : site);
                    selectPair("uptake." + site);
                    pick("action");
                    saveMetric("action");
                    if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
                  },
                  magnify(site) {
                    run(false);
                    animate(false);
                    setPairLens(site);
                    if (site === "granule") selectPair("reserve.glycogen");
                    else if (site && site !== "extra") selectPair("uptake." + site);
                  },
                  inspectTissue(key) {
                    if (key.startsWith("islet.") && pairSite !== "extra") setPairLens("");
                    selectPair(key === tissueMatch?.key ? "" : key);
                  },
                  pair: () => {
                    if (preview) choose(null);
                    setPaired(true);
                    run(false);
                    if (signalReplay.active) {
                      if (routeSugar && signalReplay.site === routeSugar.id)
                        selectPair("uptake." + routeSugar.id);
                      signalReplay.seek(signalReplay.clock.current);
                    } else
                      trace(
                        showingEffect
                          ? "action"
                          : wholeMetric === "mealMuscle" || wholeMetric === "release"
                            ? wholeMetric
                            : "glucose",
                      );
                  },
                  change: (half: boolean) => compare(half ? "sensitivity" : null),
                  pending,
                }
              : undefined
          }
          rest={data.resting[i]}
          toggleMotion={() => {
            if (insideBeat) run(false);
            toggleMotion();
          }}
          moving={
            hearing
              ? sound.playing
              : sight
                ? light.playing
                : involuntary
                  ? tap.playing
                  : bending
                    ? armCurl.playing
                    : leg
                      ? knee.playing
                      : swallowing
                        ? replay.playing
                        : moving
          }
          focus={preview ? null : focus}
          preview={preview ? focus : null}
          inspect={(r, site) => {
            inspect(r, !!site);
            if (site) study(site);
          }}
          nutrient={nutrient}
          bloodVisit={bloodVisit}
          routeActive={!!transfer}
          changeEmptying={
            transfer && !position && !recordShown && (trial === null || emptyingPair(trial))
              ? changeEmptying
              : undefined
          }
          territory={transfer ? territory : undefined}
          inspectRoute={inspectRoute}
          followBlood={followBlood}
          uptakeJump={pickup}
          musclePreview={(muscle) => {
            if (preview && focus === "muscle") study(muscle);
            else {
              inspect("muscle", true);
              study(muscle);
            }
          }}
          skinPreview={(spot) => {
            if (!spot) {
              choose(null);
              return;
            }
            inspect("skin", true);
            study(spot);
          }}
          enter={enter}
          siteAction={siteAction}
          returnToBody={entered && focus && !preview ? returnToBody : undefined}
          pullSite={attached?.id ?? ""}
          choosePull={(id) => setPull({ muscle: view, site: pullSite === id ? "" : id })}
          onPart={setPart}
          onBranches={onBranches}
          select={choose}
        />
        <div
          className={
            "quick" + (restore ? " withReturn" : "") + (!preview && (offer || restore) ? " tryHere" : "")
          }
        >
          {restore}
          {showExperiments ? (
            <div className="mobileExperiments" role="group" aria-label="Experiments">
              {ids.map((c, j) => {
                const Icon = icons[j],
                  name = experiments[c].name;
                const amount = dose + " " + p.unit;
                return c === id ? (
                  <button
                    key={c}
                    aria-label={
                      name +
                      " settings · " +
                      (mixed ? "Mixed meal · " : "") +
                      amount +
                      (c === "meal" ? " carbs" : "")
                    }
                    aria-pressed={true}
                    aria-expanded={false}
                    aria-controls="experiment"
                    onClick={toggleControls}
                  >
                    <strong>{mixed ? "Mixed meal" : name}</strong>
                    <span>{amount} ▾</span>
                  </button>
                ) : (
                  <button
                    key={c}
                    aria-pressed={false}
                    aria-label={"Start " + name}
                    onClick={() => startCase(c)}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{name}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <button aria-expanded={expanded} aria-controls="experiment" onClick={toggleControls}>
              {clip ? (
                expanded ? (
                  "Hide steps"
                ) : depth?.kind === "proximal" && (id === "meal" || id === "drink") ? (
                  <>
                    <span className="coilLabel">Steps ▾ · filtered</span>
                    <b className="coilFigure">~{display(frame, "filteredGlucose")} mg/min</b>
                  </>
                ) : (
                  "All steps ▾"
                )
              ) : expanded ? (
                "Hide controls"
              ) : later ? (
                "Fibre & transit ▾"
              ) : (
                (mixed ? "Mixed · " + dose + " g carbs" : p.name + " · " + dose + " " + p.unit) + " ▾"
              )}
            </button>
          )}
          {step ? (
            <button onClick={() => seek(i <= 120 ? 123 : 48)}>
              {i <= 120 ? "Compare recovery" : "Compare exercise"}
            </button>
          ) : pathAction ? (
            pathAction
          ) : depth?.kind === "proximal" && (id === "meal" || id === "drink") ? (
            <button className="launch" disabled={pending} onClick={toggleGlucose}>
              {glucoseLabel}
            </button>
          ) : effectAction ? (
            effectAction
          ) : depth?.kind === "foam-cell" ? (
            <button className="launch" onClick={() => navigateStudy(depth.parent)}>
              {depth.back}
              <ChevronRight size={14} />
            </button>
          ) : coronary ? (
            <a className="launch" href={pulse + "#artery"}>
              {localArtery ? "Vary narrowing" : "Open artery"} <ChevronRight size={14} />
            </a>
          ) : id === "run" && !focus ? (
            <button className="launch" onClick={() => visit(0)}>
              Follow oxygen <ChevronRight size={14} />
            </button>
          ) : (
            <button className="launch" disabled={pending} onClick={offer ? openExample : follow}>
              {offer?.label ??
                locateAction ??
                (hearing
                  ? (depth?.back ?? "Back to brain")
                  : focusing
                    ? (depth?.back ?? "Back to pupils")
                    : sight
                      ? "Back to brain"
                      : involuntary
                        ? "Back to knee"
                        : bending
                          ? depth?.back
                          : leg
                            ? depth?.kind === "knee" || depth?.kind === "joint" || depth?.kind === "menisci"
                              ? depth.back
                              : focus === "bones"
                                ? "Back to bones"
                                : "Back to muscles"
                            : later
                              ? "Back to meal"
                              : swallowing
                                ? "Stomach · 0:00"
                                : (fatAction ??
                                  (depth?.kind === "adipose" ? undefined : next?.[2]) ??
                                  "Whole body"))}
            </button>
          )}
        </div>
        <aside id="experiment" className={"experiment" + (expanded ? " open" : "")}>
          {clip && depth ? (
            <ReplaySteps
              sugar={guidedSugar ? continueSugar : undefined}
              d={depth}
              clock={clip}
              reading={depth.reading(frame, k)}
              next={
                followWave
                  ? "Follow the wave"
                  : cellStop
                    ? rideVillus
                      ? "Ride with blood"
                      : cellStop.path.stops[cellStop.index].name
                    : (locateAction ?? (depth.kind === "lipase-cut" ? fatAction : undefined))
              }
              follow={() => {
                expand(false);
                if (cellStop) takeStop(cellStop, false, false, rideVillus);
                else if (followWave && position)
                  takeStop({ path: position.path, index: position.index + 1 }, false, true, true);
                else follow();
              }}
              close={() => {
                if (depth.target && depth.musclePower === undefined)
                  study(targetAddress(depth, depth.target));
                expand(false);
                if (matchMedia("(max-width:960px)").matches) window.scrollTo(0, 0);
              }}
            />
          ) : (
            <>
              <div className="part">
                <div className="heading">
                  <h2>{step ? "Exercise" : "Experiment"}</h2>
                  {restore ?? (
                    <button onClick={reset}>
                      <RotateCcw size={14} />
                      Reset
                    </button>
                  )}
                </div>
                {!step && (
                  <div className="cases">
                    {ids.map((c, j) => {
                      const Icon = icons[j];
                      return (
                        <button
                          key={c}
                          aria-pressed={c === id}
                          onClick={() => {
                            startCase(c);
                          }}
                        >
                          <Icon size={18} />
                          {experiments[c].name}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="narrow">
                  <label htmlFor="dose">{p.control}</label>
                  <output>
                    {dose} {p.unit}
                  </output>
                </div>
                <input
                  id="dose"
                  type="range"
                  min={p.lo}
                  max={p.hi}
                  step={p.step}
                  value={dose}
                  onChange={(e) => {
                    set({ ...config, dose: +e.target.value });
                    run(false);
                  }}
                  style={{ backgroundSize: (100 * (dose - p.lo)) / (p.hi - p.lo) + "% 100%" }}
                />
                <div className="ends">
                  <span>
                    {p.lo} {p.unit}
                  </span>
                  <span>
                    {p.hi} {p.unit}
                  </span>
                </div>
                {id === "meal" && !step && (
                  <button className="recipe" aria-pressed={recipe === "mixed"} onClick={toggleComposition}>
                    <i aria-hidden="true">{recipe === "mixed" ? "✓" : "+"}</i>
                    {additions.protein} g protein & {additions.fat} g fat
                  </button>
                )}
                {!step && saltTrial && (
                  <div className="try">
                    <button
                      disabled={pending}
                      onClick={() => {
                        compare(trial === "aldosterone" ? null : "aldosterone");
                        if (saltControl || !focus) pick("kidneySodium");
                      }}
                    >
                      {trial === "aldosterone" ? "Undo · usual response" : "Hold kidney response"}
                    </button>
                  </div>
                )}
                {!step && !saltTrial && id === "heat" && depth?.kind !== "sweat" && (
                  <div className="try">
                    <button disabled={pending} onClick={() => compare(trial === "runoff" ? null : "runoff")}>
                      {trial === "runoff" ? "Back to 75% evaporation" : "Try 25% evaporation"}
                    </button>
                  </div>
                )}
                {!step &&
                  !swallowing &&
                  !later &&
                  !bending &&
                  !leg &&
                  !sight &&
                  !hearing &&
                  !saltTrial &&
                  id !== "heat" && (
                    <div className="try">
                      {trial !== null ? (
                        <>
                          {arteryInput(trial) && (
                            <button onClick={() => compare(trial === "ldl" ? "scan" : "ldl")}>
                              {trial === "ldl" ? "Add scan" : "LDL only"}
                            </button>
                          )}
                          <button onClick={() => compare(null)}>
                            {trial === "sensitivity" ? (
                              "Restore usual sensitivity"
                            ) : (
                              <>
                                Undo ·{" "}
                                {trial === "adrenaline"
                                  ? "usual release"
                                  : emptyingPair(trial)
                                    ? "remove scan"
                                    : trial === "protease"
                                      ? "usual protease"
                                      : trial === "lipase"
                                        ? "usual lipase"
                                        : arteryInput(trial) || bloodInput(trial) || trial === "filtration"
                                          ? "reference inputs"
                                          : typeof trial === "number"
                                            ? "back to " + trial + " " + p.unit
                                            : trial === "acidity"
                                              ? "back to pH 2"
                                              : "meal only"}
                              </>
                            )}
                          </button>
                        </>
                      ) : id === "meal" ? (
                        <>
                          <button onClick={() => compare("walk")}>Add a walk</button>
                          <button onClick={() => compare("sensitivity")}>Weaker insulin action</button>
                        </>
                      ) : (
                        <>
                          {adrenalTrial ? (
                            <button
                              onClick={() => {
                                compare("adrenaline");
                                pick(focus === "heart" ? "heartRate" : "epinephrineRelease");
                              }}
                            >
                              Hold release steady
                            </button>
                          ) : (
                            <button onClick={() => compare(dose)}>
                              {id === "run"
                                ? dose <= p.lo
                                  ? "Try harder effort"
                                  : "Try lighter effort"
                                : dose <= p.lo
                                  ? "Try a larger drink"
                                  : "Try a smaller drink"}
                            </button>
                          )}
                          <button onClick={() => compare(id === "run" ? "hemoglobin" : "filtration")}>
                            {id === "run" ? "Less hemoglobin" : "Less filtration"}
                          </button>
                        </>
                      )}
                    </div>
                  )}
              </div>
              {carrying && stage === 3 ? (
                <OxygenBalance
                  f={frame}
                  wait={pending}
                  lower={trial === "hemoglobin"}
                  jump={seek}
                  switchHb={
                    trial === null || trial === "hemoglobin"
                      ? () => compare(trial === "hemoglobin" ? null : "hemoglobin")
                      : undefined
                  }
                />
              ) : depth?.kind === "heat-path" ? (
                <HeatOutput f={frame} other={ref}>
                  {pathAction}
                </HeatOutput>
              ) : (inTube || (fromTube && depth?.kind === "air-sac")) && branch.unit ? (
                <UnitCompare unit={branch.unit} marker={breathDot} atSac={fromTube} />
              ) : sound.micro ? (
                <HairPanel s={sound} />
              ) : hearing && depth ? (
                <EarCompare
                  s={sound}
                  coil={depth.kind === "cochlea"}
                  view={() =>
                    study(address(depth.kind === "cochlea" || sound.duct ? "hair" : "cochlea", view))
                  }
                />
              ) : focusing ? (
                <FocusCompare s={lens} cones={depth?.kind === "cones"} />
              ) : sight && depth ? (
                <PupilCompare
                  s={light}
                  inside={depth.kind === "optic"}
                  view={() => study(address(depth.kind === "eyes" ? "optic" : "eyes", depth.parent))}
                />
              ) : involuntary && depth ? (
                <ReflexCompare
                  s={tap}
                  inside={depth.kind === "spinal"}
                  view={() => study(address(depth.kind === "tap" ? "spinal" : "tap", depth.parent))}
                />
              ) : bending && depth ? (
                <ElbowCompare d={depth} study={navigateStudy} />
              ) : leg ? (
                <KneeCompare
                  s={knee}
                  sarcomere={depth?.kind === "sarcomere"}
                  pads={depth?.kind === "menisci"}
                />
              ) : later ? (
                <ColonCompare s={passage} back={follow} />
              ) : swallowing ? (
                <SwallowCompare s={replay} open={follow} collect={showFilling} />
              ) : (
                <div className="part comparison" aria-busy={pending}>
                  <div className="heading">
                    <h3>{readingName(k)}</h3>
                    <strong>
                      {pending
                        ? "Updating…"
                        : noInterval
                          ? "—"
                          : massGap !== undefined
                            ? (massGap > 0 ? "+" : massGap < 0 ? "−" : "") + massLabel(Math.abs(massGap), k)
                            : (n > 0 ? "+" : "") + n.toFixed(desc[2]) + " " + desc[1]}
                    </strong>
                  </div>
                  {data.trial === "adrenaline" && k === "heartRate" && !step ? (
                    <RateComparison held={frame} usual={ref} />
                  ) : (
                    ([frame, ref] as const).map((f, j) => (
                      <div className={pumpSplit ? "bar pumpSplit" : "bar"} key={j}>
                        <div className="ends">
                          <span>{labels[j]}</span>
                          <span>
                            {pumpSplit ? (
                              <>
                                {display(f, k)} of {f.output.toFixed(2)} L/min{" "}
                                <b>{Math.round(muscleShare(f))}%</b>
                              </>
                            ) : (
                              <>{noInterval ? "—" : quantityLabel(f, k)}</>
                            )}
                          </span>
                        </div>
                        <div>
                          <i
                            style={{
                              width:
                                (pumpSplit
                                  ? muscleShare(f)
                                  : (100 * f[k]) / Math.max(0.001, frame[k], ref[k])) + "%",
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                  {saltDetail && <SodiumBalance f={frame} />}
                  {blood && (depth?.sample || k === "saturation" || k === "content" || k === "bound") && (
                    <BloodScale current={frame} other={ref} sample={depth?.sample} tripAt={depth?.tripAt} />
                  )}
                  <p className={foodProtein ? "proteinReading" : undefined}>
                    {splitProtein !== null && !pending && <ChainShare long={splitProtein} />}
                    {pending
                      ? "Calculating both runs…"
                      : focus === "liver" &&
                          !depth &&
                          (view === "secreting~activity" ||
                            view.startsWith("surface~pancreaticPouch") ||
                            view.startsWith("surface~ducts") ||
                            view.startsWith("surface~pancreaticBend"))
                        ? "The gallbladder has " +
                          display(frame, "bileStore") +
                          "% of its starting store. The release reading excludes bile arriving directly from the liver."
                        : focus === "liver" && !depth && ["activity", "draining~activity"].includes(view)
                          ? display(frame, "gutFlow") +
                            " L/min from the gut plus " +
                            display(frame, "hepaticArtery") +
                            " L/min in the artery gives about " +
                            display(frame, "hepaticOut") +
                            " L/min leaving the liver."
                          : brainBlood
                            ? display(frame, "brainFlow") +
                              " L/min × " +
                              display(frame, "content") +
                              " mL/L gives about " +
                              display(frame, "brainDelivery") +
                              " mL of oxygen reaching the brain each minute. Only part of it is used."
                            : focus === "brain" && !depth
                              ? "Brain flow is the blood reaching the whole brain. It cannot show which region is active."
                              : bowel
                                ? bowel.describe(frame, data.frames[i - 1])
                                : transfer
                                  ? transfer.reading(frame)
                                  : split && k === routeMetric[traceRegion(view)]
                                    ? splitReading(traceRegion(view), frame, ref, labels[1])
                                    : offer
                                      ? offer.why
                                      : data.trial === "aldosterone" && saltControl
                                        ? "Aldosterone can still rise or fall. Hold the kidney’s response to it at baseline and compare how much sodium reaches urine each minute."
                                        : data.trial === "adrenaline" && !step && (!focus || adrenalTrial)
                                          ? adrenalComparison(frame, ref)
                                          : depth && !atStop
                                            ? depth.reading(frame, k)
                                            : step
                                              ? step.explain(frame, ref, labels[1])
                                              : oxygenOverview
                                                ? sameTransfer
                                                  ? "Blood leaves muscle with " +
                                                    display(ref, "muscleOutlet") +
                                                    " mL/L at the usual hemoglobin level and " +
                                                    display(frame, "muscleOutlet") +
                                                    " mL/L at the lower level. Compare the same position, independent of flow speed."
                                                  : oxygenExplanation(
                                                      frame,
                                                      data.trial === "hemoglobin" ? ref : undefined,
                                                    )
                                                : hormoneOverview && compareInsulin
                                                  ? responseDifference(normal, reduced, k)
                                                  : pumpSplit
                                                    ? "Each bar shows the heart’s full output. The filled part goes to skeletal muscle."
                                                    : delivery
                                                      ? "The readings track " +
                                                        (nutrient === "Protein" ? "amino acids" : "glucose") +
                                                        " from this meal. Each concentration describes a whole blood compartment at the same instant."
                                                      : ((!focus ? insight(data, i, k) : undefined) ??
                                                        (watch && preview && focus === "pituitary"
                                                          ? regulationNote(frame, k)
                                                          : landmarkView
                                                            ? "The graph follows the current experiment. This surface shows anatomy."
                                                            : observation(
                                                                id,
                                                                focus,
                                                                frame,
                                                                data.resting[i],
                                                                dose,
                                                              )))}
                  </p>
                  {step ? (
                    <div className="during">
                      <button aria-pressed={i <= 120} onClick={() => seek(48)}>
                        Exercise
                      </button>
                      <button aria-pressed={i > 120} onClick={() => seek(123)}>
                        Recovery
                      </button>
                    </div>
                  ) : pathAction ? (
                    pathAction
                  ) : effectAction ? (
                    effectAction
                  ) : coronary ? (
                    <a className="launch" href={pulse + "#artery"}>
                      {localArtery ? "Vary narrowing" : "Open artery"} <ChevronRight size={14} />
                    </a>
                  ) : id === "run" && !focus ? (
                    <button className="launch" onClick={() => visit(0)}>
                      Follow oxygen <ChevronRight size={16} />
                    </button>
                  ) : (
                    <button
                      className={offer ? "launch" : "follow"}
                      disabled={pending}
                      onClick={offer ? openExample : follow}
                    >
                      {offer?.label ??
                        locateAction ??
                        fatAction ??
                        (depth?.kind === "adipose" ? undefined : next?.[2]) ??
                        "Return to the body"}{" "}
                      <ChevronRight size={15} />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </aside>
      </main>
      {clip && depth ? (
        <ReplayPlayer
          pickedReading={pickedReading}
          d={depth}
          liverExchange={
            depth.lobularCell && depth.portalCargo === "glucose"
              ? exchangeCaption(frame, depth.lumen, depth.targetGroup === "lining")
              : undefined
          }
          clock={clip}
          onRelease={
            afterExit
              ? {
                  label: "At vessel wall",
                  note: "The ring still has to enter blood.",
                  open: () => {
                    clip.pause();
                    const next = studyFor("gut", afterExit, id, mixed);
                    const contact = clockFor(replays, next, false);
                    if (!contact) return;
                    contact.seek(capillaryEntry);
                    enterInside.current?.prepare(afterExit, false, "capillary-entry");
                    study(afterExit);
                  },
                }
              : id === "meal" && !position && !step && depth.kind === "beta-release" && !depth.blocked
                ? { open: followFromPancreas, label: "Follow to liver", note: "Insulin is in the blood." }
                : depth.kind === "insulin-capture" &&
                    signalReplay.active &&
                    (signalReplay.stage.metric === "portalInsulin" ||
                      signalReplay.stage.metric === "liverInsulin")
                  ? {
                      label: "Follow blood out",
                      note: frame.insulinBalance
                        ? "Liver removed " + display(frame, "removedInsulin") + "% of inflow."
                        : "This insulin stays in the cell.",
                      open: () => {
                        clip.pause();
                        returnToBodyOnOverview();
                        signalReplay.jump("venousInsulin");
                      },
                    }
                  : undefined
          }
          continueSugar={guidedSugar ? undefined : continueSugar}
        />
      ) : hearing ? (
        <EarPlayer s={sound} />
      ) : focusing ? (
        <LensPlayer s={lens} cone={depth?.kind === "cones" ? depth.target : undefined} />
      ) : sight ? (
        <PupilPlayer s={light} />
      ) : involuntary ? (
        <ReflexPlayer s={tap} />
      ) : bending ? (
        <ElbowPlayer s={armCurl} left={!!depth?.elbow?.left} />
      ) : leg ? (
        <KneePlayer s={knee} pads={depth?.kind === "menisci"} />
      ) : later ? (
        <ColonPlayer
          fermentation={
            depth?.kind === "flora" ||
            (depth?.kind === "colon-path" &&
              !!depth.lumen &&
              (depth.target === "gas" || depth.target === "fibre" || depth.targetGroup === "fibre"))
          }
          s={passage}
          moving={moving}
          freeze={() => animate(!moving)}
        />
      ) : swallowing ? (
        <SwallowPlayer s={replay} water={id === "drink"} collect={showFilling} target={depth?.target} />
      ) : swallowSample && replay.sequence ? (
        <footer>
          <FirstMouthful
            s={replay}
            water={id === "drink"}
            clock={frame.time}
            onward={
              afterFilling >= 0
                ? {
                    at: timeLabel(data.frames[afterFilling].time),
                    open: () =>
                      beginInvestigation(
                        pathSelection(id, mixed, "stomach", "cutaway", following, false),
                        afterFilling,
                      ),
                  }
                : undefined
            }
            finish={(fromStart) => {
              replay.seek(replay.frame);
              choose(null);
              if (fromStart) {
                seek(0);
                run(true);
                animate(true);
              }
            }}
          />
        </footer>
      ) : (
        <footer className={insideBeat ? "bodyDuringBeat" : undefined}>
          <div
            className="transport"
            role="group"
            aria-label="Experiment clock"
            data-replay-clock={replayHome || undefined}
          >
            <button
              className="pause"
              aria-label={play ? "Pause timeline" : "Play timeline"}
              aria-describedby="bodyClockHint"
              title={
                play
                  ? "Hold this experiment time. Body motion has its own control."
                  : "Advance the experiment. Body motion has its own control."
              }
              onClick={() => {
                if (i === steps) move(0);
                if (insideBeat) animate(false);
                enterInside.current?.pauseRoute();
                run(replayTo ? { ...replayTo, paused: !replayTo.paused } : !play);
              }}
            >
              {play ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            </button>
            {replayHome && (destination !== undefined || (!play && i > 0)) ? (
              <button
                className="replayTime"
                aria-label={replayAction}
                aria-describedby="bodyClockHint"
                title={replayAction + (destination === undefined ? " and stop here" : " now")}
                onClick={() => {
                  if (destination !== undefined) return seek(destination);
                  enterInside.current?.pauseRoute();
                  run({ until: i, paused: false });
                  move(0);
                }}
              >
                <b>
                  {timeLabel(frame.time)}
                  <em className="msUnit">m:s</em>
                </b>
                <small>
                  {destination !== undefined ? (
                    <>
                      <span>→</span> {replayTime}
                    </>
                  ) : (
                    <>
                      <RotateCcw size={12} /> Replay
                    </>
                  )}
                </small>
              </button>
            ) : (
              <div>
                <b>
                  {timeLabel(frame.time)}
                  {!insideBeat && <em className="msUnit">m:s</em>}
                </b>
                <small>
                  {insideBeat ? (
                    <>
                      <span>Body</span> · m:s
                    </>
                  ) : play ? (
                    "Time running"
                  ) : (
                    "Time paused"
                  )}
                </small>
              </div>
            )}
          </div>
          <Plot
            destination={destination}
            marker={
              emptyingPair(data.trial) &&
              (focus === "stomach" || focus === "gut" || transfer || focus === "liver" || portalPair) &&
              !pending
                ? changeEmptying
                : undefined
            }
            waterRates={waterRates}
            gland={releaseChart}
            urineCharts={urineCharts}
            portalPair={portalPair}
            samples={samplesShown}
            moments={storePair ? [] : moments}
            data={storePair ? { ...data, reference: storePair } : data}
            k={storePair ? "mealMuscle" : k}
            i={i}
            seek={
              insideBeat || selectedBite
                ? (n) => {
                    animate(false);
                    seek(n);
                  }
                : seek
            }
            mouthful={
              id === "meal" &&
              focus === "stomach" &&
              !preview &&
              (!view ||
                view === "surface" ||
                draining ||
                depth?.kind === "cutaway" ||
                depth?.kind === "antrum")
            }
          />
          <div
            className={
              "readout" +
              (samplesShown
                ? " withSamples"
                : waterRates || portalPair || bilePair || releaseChart
                  ? " rateKey"
                  : "")
            }
          >
            {storePair ? (
              <div className="storedPair" role="group" aria-label="Meal sugar stored in all skeletal muscles">
                <span>
                  Meal <b>{mealStoreLabel(frame.mealMuscle)}</b>
                </span>
                <span>
                  – – Added <b>{mealStoreLabel(storePair[i].mealMuscle)}</b>
                </span>
              </div>
            ) : (
              <>
                {urineCharts ? (
                  <UrineCharts frame={frame} reference={ref} metric={k} choose={trace} />
                ) : releaseChart ? (
                  <div
                    className="rateLegend glandRates"
                    role="group"
                    aria-label={releaseChart.label + " relative to rest"}
                  >
                    <b>
                      Release <strong>{display(frame, releaseChart.release)}×</strong>
                    </b>
                    <b className="intoBlood">
                      Blood <strong>{display(frame, releaseChart.blood)}×</strong>
                    </b>
                    <small>
                      {releaseChart.label}
                      <br />
                      vs rest
                    </small>
                  </div>
                ) : bilePair ? (
                  <div
                    className="rateLegend bilePair"
                    role="group"
                    aria-label="Stored bile and release per minute"
                  >
                    <b aria-current={k === "bileStore"}>
                      Stored <strong>{display(frame, "bileStore")}%</strong>
                    </b>
                    <b aria-current={k === "bileRelease"}>
                      Out <strong>{display(frame, "bileRelease")}%/min</strong>
                    </b>
                  </div>
                ) : portalPair ? (
                  <div
                    className="rateLegend portalPair"
                    role="group"
                    aria-label="Portal glucose including glucose from this meal"
                  >
                    <b className="portal">
                      Portal glucose <strong>{display(frame, "portal")}</strong>
                    </b>
                    <b className="taggedPortal">
                      From meal <strong>{display(frame, "taggedPortal")}</strong>
                    </b>
                    <small>mg/dL blood</small>
                  </div>
                ) : waterRates ? (
                  <div className="rateLegend">
                    <b className="intoBlood">
                      Into blood <strong>{display(frame, "waterUptake")}</strong>
                    </b>
                    <b className="toUrine">
                      Urine <strong>{display(frame, "urine")}</strong>
                    </b>
                    <small>mL/min</small>
                  </div>
                ) : samplesShown ? (
                  <b>
                    Model{" "}
                    <strong>
                      {display(frame, k)} {desc[1]}
                    </strong>
                  </b>
                ) : (
                  <>
                    <b>
                      {depth?.cellPair && "Half · "}
                      {experimentOnly
                        ? p.name + " · " + (k === "muscleUse" ? "Muscle O₂" : readingName(k))
                        : depth?.branch && k === "uptake"
                          ? "O₂ · both lungs"
                          : readingName(k)}
                    </b>
                    <strong>{noInterval ? "—" : quantityLabel(frame, k)}</strong>
                  </>
                )}
                {samplesShown && (
                  <span className="testedNow">
                    ◆{" "}
                    {currentSample
                      ? currentSample.glucose === null
                        ? "Missing"
                        : "Test " + currentSample.glucose
                      : "Samples"}
                  </span>
                )}
                <span>
                  – –{" "}
                  {releaseChart
                    ? "Release · "
                    : waterRates
                      ? "Urine · "
                      : portalPair
                        ? k === "portal"
                          ? "Total · "
                          : "Meal · "
                        : ""}
                  {labels[1]}
                </span>
                {insideBeat ? (
                  <span>{play ? "Beat held" : moving ? "Beat in slow motion" : "Beat paused"}</span>
                ) : (
                  <button
                    className="bodyMotion"
                    data-active={moving}
                    aria-describedby="bodyMotionHint"
                    title={
                      moving
                        ? "Stop the repeating motion without changing the experiment clock"
                        : "See the repeating motion at this time in the experiment"
                    }
                    onClick={toggleMotion}
                  >
                    {moving ? (
                      <Pause size={12} fill="currentColor" aria-hidden />
                    ) : (
                      <Play size={12} fill="currentColor" aria-hidden />
                    )}
                    {moving ? "Freeze motion" : "Resume motion"}
                  </button>
                )}
              </>
            )}
          </div>
        </footer>
      )}
      <span id="bodyClockHint" hidden>
        Move through minutes of the experiment. The shorter movements in the body have their own control.
      </span>
      <span id="bodyMotionHint" hidden>
        Repeat or hold the movements at the current time. This leaves the experiment clock alone.
      </span>
      <dialog ref={dialog}>
        <article>
          <div className="heading">
            <h2>Explore a synthetic body</h2>
            <button aria-label="Close" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <p>
            Choose an experiment. Drag the timeline or play through it. On the overview, pause and tap Replay
            to watch from the start to this minute. The body can keep moving while time is paused. Tap a label
            to select an organ in place. Choose Enter to move closer. Select any reading to draw its curve.
            Follow the links below the comparison to move between organs without changing the time. In Meal,
            “From this meal” counts only carbohydrate currently stored as glycogen in that organ from this
            particular meal. The dashed line follows the comparison printed beside it.
          </p>
          <p>
            Use the coral play button to advance the experiment by minutes. Pause it to study one moment.
            Breaths, heartbeats and other short movements can repeat while time is paused. Use
            <strong> Freeze motion</strong> to hold those still, too. The cutaway heart has its own beat
            control. Surface changes and warm highlights are illustrations. Marks along vessel paths show flow
            at display speed. Some routes are inferred. The number of marks has no relation to cell count.
          </p>
          <p>
            Exercise ends at 20 minutes. The 4 km/h example repeats during effort. Tap the footprints to
            switch between a walking and a standing pose. The effort control changes circulation independently
            of the example stride. Selecting a muscle holds that step. Play Stride replays the movement at
            quarter speed without advancing the exercise clock. Meal starts with carbohydrate alone. You can
            add {additions.protein} g protein and {additions.fat} g fat. The dashed line then compares the
            same carbohydrate dose alone. A walk or sensitivity comparison keeps the selected composition in
            both runs. Heat changes the air temperature for one hour. The water experiment starts with one
            drink.
          </p>
          <h3>What shapes this run?</h3>
          <p>
            Open Inputs to see the assumptions. The example measured values are fictional. In Exercise,
            compare oxygen per litre with saturation. The width of each outline shows how much oxygen can bind
            to hemoglobin per litre. The colored part shows how much is bound. Total oxygen content also
            includes dissolved oxygen.{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK525974/" target="_blank" rel="noreferrer">
              About oxygen content
            </a>
          </p>
          <h3>What changes in a comparison?</h3>
          <p>
            Choose a reading to light its label on the body. Each small curve has its own scale. The dot
            follows the same time on every curve. In Water, the green curve follows uptake from the intestine
            and the gold curve follows urine production. Both use mL/min. The dashed line shows urine in the
            comparison. For Muscle flow on the exercise overview, the filled part of each bar is the fraction
            of the heart’s output going to skeletal muscle. Other label bars use the largest reading across
            both runs. White ticks, the dashed line and the lower bar show the comparison at the same instant.
            Try a different effort or drink to keep the old amount fixed while you adjust the slider. Activity
            colors still compare with rest.
          </p>
          <p>
            Add a walk models 25% effort from minute 20 to 40. Weaker insulin action halves tissue
            sensitivity. Both compare with the same amount of carbohydrate without the change. The insulin and
            ADH readings are multiples of a starting signal. The model cannot predict a person’s response.
          </p>
          <h3>What supports these explanations?</h3>
          <p>
            The numbers and timing come from the simulation. These references explain the underlying
            mechanisms. They do not validate the curves.
          </p>
          <p>
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4818249/" target="_blank" rel="noreferrer">
              Breathing during exercise
            </a>{" "}
            ·{" "}
            <a
              href="https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse/"
              target="_blank"
              rel="noreferrer"
            >
              Pulse and recovery
            </a>
          </p>
          <p>
            <a
              href="https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works"
              target="_blank"
              rel="noreferrer"
            >
              Digestion
            </a>{" "}
            ·{" "}
            <a
              href="https://diabetes.org/health-wellness/fitness/blood-glucose-and-exercise"
              target="_blank"
              rel="noreferrer"
            >
              Exercise and glucose
            </a>{" "}
            ·{" "}
            <a
              href="https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/prediabetes-insulin-resistance"
              target="_blank"
              rel="noreferrer"
            >
              Insulin sensitivity
            </a>
          </p>
          <p>
            <a href="https://medlineplus.gov/genetics/gene/avp/" target="_blank" rel="noreferrer">
              ADH and water balance
            </a>{" "}
            ·{" "}
            <a
              href="https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work"
              target="_blank"
              rel="noreferrer"
            >
              Kidney filtration
            </a>
          </p>
          <p>
            In Pituitary choose ADH release. The brain makes vasopressin (ADH) and nerve endings release it in
            the back lobe. Try a water load, then Heat. Amber flashes and green terminals represent the
            model’s release drive. Timing, fibre size, lobe boundary and small vessels are illustrative. Fluid
            concentration is an estimate from sodium and water in the model. Blood ADH includes transport and
            clearance. See{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK279157/" target="_blank" rel="noreferrer">
              Endotext on the posterior pituitary
            </a>
            .
          </p>
          <p>
            ADH binding puts two sides of a duct cell close together. Compare the blood-facing V2 receptor at
            the bottom with vesicle fusion at the top. The{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8324844/" target="_blank" rel="noreferrer">
              bound structure
            </a>{" "}
            shows ADH and part of its receptor complex. The warm glow summarizes{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5243240/" target="_blank" rel="noreferrer">
              the signal that moves channels
            </a>
            . Watch a single illustrated delivery. Switching off binding has no effect outside this replay.
          </p>
          <p>
            Inside AQP2 follows one water molecule through a channel already at the surface. Each protein unit
            has its own pore. The ribbon and markers follow the{" "}
            <a href="https://www.rcsb.org/structure/4NEF" target="_blank" rel="noreferrer">
              4NEF structure
            </a>
            . See{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4035913/" target="_blank" rel="noreferrer">
              Frick and colleagues
            </a>
            . The membrane, water trajectory, timing and no-gradient example are illustrative.
          </p>
          <p>
            Choose Open collecting duct in a nephron to inspect the water channels in a principal cell. The
            gold core encodes urine output. The blue streams and parked sacs show how relative ADH changes
            channel availability. The surrounding osmotic gradient is assumed. These drawings do not predict
            water flux in individual cells. See{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4284417/" target="_blank" rel="noreferrer">
              Collecting duct transport
            </a>
            .
          </p>
          <p>
            In Kidneys choose Section. The Human Reference Atlas (HRA) shows the selected side using a
            different reference body. The left side opens by default. Choose a striped pyramid to see its tip,
            cup and outlet. The gold wave indicates relative flow. If the atlas cannot load, a diagram shows
            the groups instead. One nephron opens an enlarged illustration. Choose Glomerulus to open a
            reference filter and select a podocyte or the loops near it. The 15 cell numbers identify this HRA
            example only. The cup, motion and blue fluid are illustrations. In Filter wall, choose At the slit
            to see the lining, basement membrane and podocyte feet. Pores and slits are enlarged differently
            from red cells. The 70% example changes the filtration rate without assigning a cause. See{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK554544/" target="_blank" rel="noreferrer">
              glomerular structure
            </a>
            . In the unfolded nephron, slide the wall open, then select Tubule and compare the two limbs of
            the loop. Blue spreading toward the surrounding vessels illustrates water recovery. Rings on the
            gold duct show the effect of ADH on water channels. The gold stream widens as more urine leaves.
            Choose Duct and Slow exit to see it enter a small cup. The duct is enlarged and the replay time is
            illustrative. The rates cover both kidneys together. See{" "}
            <a href="https://pubmed.ncbi.nlm.nih.gov/34238461/" target="_blank" rel="noreferrer">
              ADH and kidney water channels
            </a>
            .
          </p>
          <p>
            In Bladder → Filling, the dome grows as urine collects and the folds flatten. Empty now sets the
            stored amount to zero at that time in both runs. The event stays when you rewind, change the drink
            or reopen a shared link. Undo removes it. Outlet replay starts from the current volume. Compare a
            narrower passage with a weaker squeeze. The two examples leave the same fraction of urine behind.
            Apply emptying records the final result at the current instant. The illustration limits the
            stretch for long runs. The experiment has no automatic urge or capacity limit.{" "}
            <a
              href="https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works"
              target="_blank"
              rel="noreferrer"
            >
              Urine storage and release
            </a>
          </p>
          <p>
            Choose Salt pump to see a principal cell take up sodium from the duct fluid and return it toward
            the blood. The channel and pump use{" "}
            <a href="/ATTRIBUTION.md" target="_blank" rel="noreferrer">
              human protein structures
            </a>
            . The paths, timing and distances are illustrative. The membrane on the left faces the duct. The
            membrane on the right faces the fluid around the cell. A pump uses one ATP, exports three sodium
            ions and takes in two potassium ions. This replay has no effect on the modeled kidneys.
          </p>
          <p>
            In Heat and Water → Paths → Salt, sodium leaves in urine and in sweat. This illustration sets
            sweat sodium to 25 mmol/L. The wet rim dries on the skin. The crystals are enlarged. Actual sweat
            composition varies. The model uses a fraction of the filtered sodium load and a slow response to{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4386267/" target="_blank" rel="noreferrer">
              aldosterone
            </a>{" "}
            for both kidneys combined. It omits potassium balance and any direct effect of aldosterone on
            sweat. Hold kidney response fixes only this renal adjustment at baseline. These are teaching
            assumptions.
          </p>
          <p>
            In Heat → Skin → Gland, 75% and 25% are hypothetical fractions of sweat that evaporate. Runoff
            still costs water. Only evaporated sweat contributes to the displayed cooling power. We use about
            2,426 joules per gram evaporated. The core responds gradually to temperature, effort and cooling
            in a simplified model. It cannot predict a person's response or heat safety. There is no
            measurement of skin temperature, humidity or wind in these scenarios. See{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6773238/" target="_blank" rel="noreferrer">
              sweat gland function
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6397408/" target="_blank" rel="noreferrer">
              evaporative heat loss
            </a>
            .
          </p>
          <h3>Exploring anatomy</h3>
          <p>
            Surface shows anatomy. Activity adds the selected experiment’s signal. A multiple compares the
            reading with rest at the same time. The stomach shows contents directly. In Heat, skin color
            reflects blood flow to the skin. Fine blue mist represents evaporation and falling drops show
            runoff.
          </p>
          <p>
            Open Inside, Connections or Sections. Pause the pointer over a structure or hold a finger still to
            see its name. Tap the structure or its name in the list to highlight it in place, then tap again
            to restore its surroundings. Use the slider to fade the outer surface. The heart opens a single
            beat. In Muscles, Bones and Vessels, tap a part or search in Parts. Explore in the header finds
            activities throughout the body. In Lungs, choose Inside and tap an airway or find one by name.
            Close-up moves to the selected part. Back to position restores the previous view. The numbers
            still refer to the wider system.
          </p>
          <p>
            In Vessels → Activity, choose a destination to highlight its blood supply. Red and blue indicate
            relative oxygenation. The pulses are slowed and the brightness reflects model flow through the
            available branches. Shared trunks serve several regions. Dim, unconnected vessels still show their
            anatomy. A region’s flow covers all of its tissue, including routes outside this atlas.
          </p>
          <p>
            Read about the{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK537353/" target="_blank" rel="noreferrer">
              bronchial tree
            </a>
            ,{" "}
            <a
              href="https://openstax.org/books/anatomy-and-physiology/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs"
              target="_blank"
              rel="noreferrer"
            >
              arm and shoulder muscles
            </a>{" "}
            and{" "}
            <a
              href="https://openstax.org/books/anatomy-and-physiology/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs"
              target="_blank"
              rel="noreferrer"
            >
              leg and hip muscles
            </a>
            .
          </p>
          <p>
            Drag to rotate. Use two fingers or a right drag to pan. The left and right arrows beside Zoom out
            revisit the previous and next views. They keep your latest experiment time and inputs. Use the
            diagonal arrows to expand the model. Press Escape to restore the panels. Choose{" "}
            <b>Link to this view</b> beside the zoom controls to reopen the same angle, section, experiment
            and selected structure. Replays reopen paused at the saved step. On a different screen the image
            fits the available space. Continuous tissue motion may restart.
          </p>
          <p>
            The outer surfaces are smoothed from atlas parts. Shading, fat distribution and deformation are
            illustrations. The brain view shows anatomy and aggregate blood flow only. The liver branches
            share the original atlas coordinates. This viewer is not a clinical scan.
          </p>
          <h3>Insulin and storage</h3>
          <p>
            In Meal → Insulin response, the two circles show magnified samples at the selected time. Teal
            follows insulin from the pancreas through portal blood to the liver. Arterial and portal insulin
            share the same reference, the resting arterial level. Release is relative to resting secretion.
            Gold in muscles shows carbohydrate stored from this meal across all skeletal muscles. The coloured
            current uses a shared blood compartment for each route and does not quantify flow through a
            particular branch. Read about the{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6734066/" target="_blank" rel="noreferrer">
              liver’s role
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6170977/" target="_blank" rel="noreferrer">
              insulin action
            </a>
            .
          </p>
          <p>
            In Muscles → Storage → Membrane, compare one delivery of{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2838661/" target="_blank" rel="noreferrer">
              glucose transporters
            </a>
            . Their illustrated number follows the extra insulin action above rest. Timing, sizes, fusion and
            sugar movement are illustrative. Other pathways, including contraction, can also bring
            transporters to the surface. The receptor exterior and insulin follow{" "}
            <a href="https://www.rcsb.org/structure/6PXV" target="_blank" rel="noreferrer">
              6PXV
            </a>
            . The kinase domains inside the cell use{" "}
            <a href="https://www.rcsb.org/structure/1IR3" target="_blank" rel="noreferrer">
              1IR3
            </a>
            . GLUT4 shows one inward-open shape from{" "}
            <a href="https://www.rcsb.org/structure/7WSM" target="_blank" rel="noreferrer">
              7WSM
            </a>
            . Only the resolved protein backbones are traced.
          </p>
          <p>
            Choose Meal, then open Pancreas → Islet, Liver → Storage or Muscles → Storage. Switch between
            Usual and Half sensitivity at the same minute. Under Insulin response, choose Compare both to see
            both runs together. Select Release, Carriers or New stores to highlight that step in both samples.
            Choose the same step again to clear it. Tap a structure to select it in both samples. Use the
            arrow to enter one. The pancreas releases insulin into blood. The level in blood also depends on
            transport and clearance. Half sensitivity halves the change in the model’s insulin action above or
            below baseline. In this view the dashed trace compares the other sensitivity at the same dose and
            meal composition. Switch to Digestion with usual sensitivity to compare a mixed meal with
            carbohydrate alone.
          </p>
          <p>
            Teal marks the signal. Purple marks extra glucose transporters on muscle. Gold in an islet shows
            blood glucose from all sources. In the storage views gold follows this meal only. Moving gold
            across the surface represents a net increase in storage over the last interval. The clusters
            magnify new stores separately from older reserves. Shapes, movement, counts and cell sizes are
            illustrative. Read about{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK6433/" target="_blank" rel="noreferrer">
              beta cell release
            </a>
            ,{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6448667/" target="_blank" rel="noreferrer">
              liver structure
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6170977/" target="_blank" rel="noreferrer">
              insulin action
            </a>
            .
          </p>
          <h3>Tracking food and water</h3>
          <p>
            In Stomach Activity, stop one wave on Open and Close. The circular views show an enlarged passage
            and a straightened view from inside the stomach. Select a circle to locate the organ or choose its
            name to go in. Amounts cover the whole stomach and small intestine. The experiment clock and
            nutrient stay separate from this illustrative squeeze. Select Stomach in the body and drag from
            Wall to Contents to look through the wall without moving the camera. Its shape comes from the
            atlas. The amount remaining sets the level. The mixed pieces, currents and lining are an
            illustration. There is no measurement of meal volume. See{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8539055/" target="_blank" rel="noreferrer">
              meal contents on MRI
            </a>
            . Choose Carbs, Protein or Fat below a mixed meal. Gold and peach follow sugar and amino acids
            through the mesenteric and portal veins. Pale branches follow packages of long-chain fat into
            lymph and then a vein near the left collarbone. Select Portal vein or Lymph duct to look at what
            has crossed. Choose Blood + tissue, then Beyond the liver to follow tagged glucose or amino acids.
            The five readings show the same moment. Liver out is blood leaving the liver. Heart in is blood
            mixing on its return to the right heart. Each reading counts only this meal. Liver fluid means the
            fluid between its cells. The duct is an enlarged illustration. See{" "}
            <a
              href="https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works"
              target="_blank"
              rel="noreferrer"
            >
              how nutrients travel
            </a>
            . Open Liver → Inside → Gut veins to see which branches the atlas includes. Some small branches
            are absent. Direction is approximate and pulse speed is illustrative.
          </p>
          <p>
            Knee → Tap tendon shows a slowed{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK551629/" target="_blank" rel="noreferrer">
              stretch reflex
            </a>
            . Each trial uses the same starting bend without a cuff. The first 20 milliseconds are expanded to
            separate the sensory and motor steps. Muscle activation near 16 ms and movement near 118 ms
            illustrate observations from{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3903356/" target="_blank" rel="noreferrer">
              one human study
            </a>
            . Each signal timing, swing angle and the isolated spinal view are simplified. Switching the relay
            off is a thought experiment. The circuit shows the direct excitatory connection only.
          </p>
          <p>
            In Brain → Hearing, separate the last joint between the small bones. Follow the{" "}
            <a href="https://www.nidcd.nih.gov/health/how-do-we-hear" target="_blank" rel="noreferrer">
              route into the inner ear
            </a>
            . Open the cochlea and compare where different tones peak. The{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2432090/" target="_blank" rel="noreferrer">
              Greenwood relation
            </a>{" "}
            gives a place along the hearing organ. Motion, wave shape and colour on the fitted ribbon are
            illustrative. One cycle takes the same screen time at every pitch. The speaker plays only the
            input. This example isolates the chain of bones and cannot predict hearing.
          </p>
          <p>
            In Hair cells, keep one patch in view while changing pitch. In <b>Tips</b>, follow potassium entry
            through the{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK538335/" target="_blank" rel="noreferrer">
              mechanically gated channels
            </a>
            . In <b>Synapse</b>, blue marks calcium entry, amber shows glutamate and green shows drive to one
            nerve ending. This is an enlarged{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8127127/" target="_blank" rel="noreferrer">
              ribbon synapse
            </a>
            . Switch off release to isolate its role. The nerve colour does not count spikes.
          </p>
          <p>
            In Brain → Pupils, a light shines in one eye. Interrupt the right input, then the right return. At
            the same instant, switch which eye receives light. Read about the{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK553169/" target="_blank" rel="noreferrer">
              two-sided reflex
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6634360/" target="_blank" rel="noreferrer">
              its timing
            </a>
            . The orbits and main nerve paths use atlas anatomy. The moving irises, smaller connections and
            changes in colour illustrate the mechanism. This sample uses a fixed 250 ms delay and a diameter
            change from 5.4 to 2.7 mm.
          </p>
          <p>
            Inside the right eye, the light bundle shows where rays from one point meet. When focusing up
            close, the{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK11079/" target="_blank" rel="noreferrer">
              lens changes curvature
            </a>
            . Here the lens slider isolates that change. It keeps the chosen pupil opening and uses two ideal
            planes to calculate geometric blur. The E and stripes are a magnified approximation of sharpness.
            Even a reading of zero geometric blur leaves out effects such as diffraction.
          </p>
          <p>
            Select a biceps, triceps or forearm bone to open Elbow. Both arms use their own atlas surfaces.
            The guided bend uses an estimated hinge, with illustrated changes in muscle shape and tendon
            color. Rotate or fade the muscles to see where the bones meet. Read about{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK532948/" target="_blank" rel="noreferrer">
              elbow motion
            </a>
            .
          </p>
          <p>
            In Muscles or Bones, choose Knee. The seated right leg uses atlas bones, thigh and calf muscles.
            The tendon surfaces, muscle shortening and patella path are reconstructed. A 2 kg ankle cuff sits
            32 cm from the knee. Its additional torque at rest is weight times horizontal distance to the
            joint. This excludes the leg’s own weight, acceleration and other forces on the joint. Read about
            the{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK519534/" target="_blank" rel="noreferrer">
              kneecap
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5095937/" target="_blank" rel="noreferrer">
              patellar motion
            </a>
            . Tap tendon replays one{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK551629/" target="_blank" rel="noreferrer">
              spinal reflex
            </a>
            . The first muscle activity and movement times are based on{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3903356/" target="_blank" rel="noreferrer">
              one human study
            </a>
            . The degree of swing is illustrative.
          </p>
          <p>
            In Meal, choose Intestine → Colon. Open Microbes to see an illustrative patch of the lining.
            Groups of shapes represent commensal microbes and a short-chain fatty acid. Sizes, colours and
            spacing are illustrative. The rate for fibre counts the whole sample. No individual microbe count
            or butyrate quantity is known. Read about{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3063600/" target="_blank" rel="noreferrer">
              the mucus barrier
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8304699/" target="_blank" rel="noreferrer">
              butyrate and the lining
            </a>
            .
          </p>
          <p>
            {" "}
            This later sample follows a fictional 150 mL of intestinal fluid and an optional 8 g of
            fermentable fibre. They arrive with a four-hour delay after stomach emptying. The sample does not
            change the earlier body totals. Transit, contact rates, the straightened pouches and the scale of
            the strands are illustrative. The apparatus tracks fibre used and water absorbed. See{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12278992/" target="_blank" rel="noreferrer">
              large bowel function
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3270312/" target="_blank" rel="noreferrer">
              transit measurements
            </a>
            .
          </p>
          <p>
            In Intestine → Passage, the open section, the view from inside and One villus illustrate different
            scales. The timing, folds, cells and transfer markers are representative. The rate is the total
            for the intestine. See{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK597379/" target="_blank" rel="noreferrer">
              nutrient absorption
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10697212/" target="_blank" rel="noreferrer">
              intestinal vessels
            </a>
            .
          </p>
          <p>
            In a mixed meal, choose Carbs, Protein or Fat below the body. The balance counts only that
            nutrient from this meal. In one villus, gold represents sugar and peach shows amino acids entering
            small blood vessels. Cream-colored packages called chylomicrons carry fat from lining cells into
            the central lymph vessel. The model groups all fat into this long-chain route. The lymph reading
            covers the entire intestinal compartment. Glowing gold on the portal vein follows carbohydrate
            only. See{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4956471/" target="_blank" rel="noreferrer">
              intestinal absorption
            </a>
            .
          </p>
          <p>
            From the pancreatic enzyme choose <b>Follow maltose</b>. The intestinal{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4875297/" target="_blank" rel="noreferrer">
              maltase
            </a>{" "}
            releases glucose. One glucose and two sodium ions travel together via{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8308647/" target="_blank" rel="noreferrer">
              SGLT1
            </a>
            . Three reference{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10203128/" target="_blank" rel="noreferrer">
              conformations
            </a>{" "}
            anchor the opening and closing. The intervening motion, locations of ions, proportions and timing
            are illustrative. Removing sodium tests the need for local coupling. This example cannot predict
            uptake from blood sodium or dietary salt.
          </p>
          <p>
            From Chew, choose <b>Split starch</b>. Switch the chemistry off and on at the same step. A
            fragment with five linked glucose units is an example of one possible cut. The{" "}
            <a href="https://www.rcsb.org/structure/1SMD" target="_blank" rel="noreferrer">
              salivary
            </a>{" "}
            and{" "}
            <a href="https://www.rcsb.org/structure/1B2Y" target="_blank" rel="noreferrer">
              pancreatic
            </a>{" "}
            folds use Protein Data Bank structures. The sugar positions follow a bound inhibitor, with
            illustrated rings, links and water. The net reaction omits intermediate steps and many atoms. It
            does not estimate how much of this meal is starch. See{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10867469/" target="_blank" rel="noreferrer">
              starch digestion
            </a>
            .
          </p>
          <p>
            Choose <b>Chew</b> during a meal to watch one bite before swallowing. The{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2597750/" target="_blank" rel="noreferrer">
              chewing sequence
            </a>{" "}
            combines compression by the teeth, moistening with{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK237/" target="_blank" rel="noreferrer">
              saliva
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9942923/" target="_blank" rel="noreferrer">
              tongue movements
            </a>
            . Choose Jaw muscles to see the masseter and temporalis work with the moving teeth. At teeth opens
            the cheek at the same instant. The timing, muscle deformation, food breakup and saliva are
            illustrative.
          </p>
          <p>
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8565842/" target="_blank" rel="noreferrer">
              PepT1
            </a>{" "}
            shows the entry of a sample dipeptide with a proton. The inward gate is illustrated. A{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7176170/" target="_blank" rel="noreferrer">
              peptidase inside the cell
            </a>{" "}
            can release the amino acids. The experiment combines small peptides and free amino acids in one
            available pool.
          </p>
          <p>
            In the duodenum, <b>Trypsin</b> illustrates one{" "}
            <a href="https://pdb101.rcsb.org/motm/046" target="_blank" rel="noreferrer">
              peptide cut
            </a>
            . The surrounding encounters reflect aggregate protease activity. The model groups the{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6900003/" target="_blank" rel="noreferrer">
              different steps of protein digestion
            </a>{" "}
            into long chains, intermediates and absorbable fragments. The model rates and timing are
            illustrative. A cut and a transfer are separate events.
          </p>
          <p>
            In the <b>Reflux</b> example, gold marks gastric liquid and a residual film. The{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7679330/" target="_blank" rel="noreferrer">
              two phases of clearance
            </a>{" "}
            are illustrated at a compressed speed. The{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6894004/" target="_blank" rel="noreferrer">
              sensor position
            </a>{" "}
            is representative.{" "}
            <a
              href="https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/diagnosis"
              target="_blank"
              rel="noreferrer"
            >
              Endoscopy and pH monitoring
            </a>{" "}
            address different questions. Location, timings, values, local appearance and motion are fictional.
            No reflux diagnosis is made.
          </p>
          <p>
            In Meal and Water, choose Swallow to replay one representative mouthful. Scrub in seconds. Route,
            Mouth and Entry change the view, while the shortcuts under the slider move time. Compare usual and
            late opening at 8.3 seconds. The late opening is fictional. The body clock begins with the entire
            dose in the stomach. Returning from a replay preserves the experiment. See{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2597750/" target="_blank" rel="noreferrer">
              swallowing
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3889860/" target="_blank" rel="noreferrer">
              the upper and lower sphincters
            </a>
            .
          </p>
          <p>
            Choose Stomach. The first slider opens the wall. One wave shows a single accelerated contraction.
            Stop on Squeeze, Open or Close. That holds the experiment clock too. Choose Outlet view and move
            from Folds to Outlet. The passage is straightened so you can see the pylorus. When food or water
            is leaving the stomach, ride it through the ring. Choose Full bend to see where it goes. The chart
            tracks minutes, independent of the repeated motion. The amount crossing comes from the previous
            interval. More solid pieces roll back as smaller fragments pass. The folds, pieces, fill level and
            streaks of gastric juice illustrate mixing. Compare the same squeeze at 1, 12 and 45 minutes. The
            chewed bread-like pieces and oil streaks are examples. Their texture changes with mixing and time.
            Counts and fragment sizes are illustrative. The model tracks nutrient mass separately from the
            animation. No meal volume, gastric disease or microbial state is inferred. Read about{" "}
            <a
              href="https://openstax.org/books/anatomy-and-physiology-2e/pages/23-4-the-stomach"
              target="_blank"
              rel="noreferrer"
            >
              gastric glands
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10078602/" target="_blank" rel="noreferrer">
              stomach movement
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6986382/" target="_blank" rel="noreferrer">
              mixing and sieving
            </a>
            , and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8539055/" target="_blank" rel="noreferrer">
              the appearance of swallowed mouthfuls
            </a>
            .
          </p>
          <p>
            Choose One gland in the stomach. The enlarged pit belongs to the stomach body, upstream of the
            outlet. Amber shows acid secretion, violet marks pepsinogen and turquoise marks protective mucus.
            The strand shows how pepsin splits protein into shorter chains. These remain part of the original
            protein mass. Intestinal enzymes can act on both pools. Read about{" "}
            <a
              href="https://histology.oit.duke.edu/MBS/SysSci/SS-GItract/SS-GItract.html"
              target="_blank"
              rel="noreferrer"
            >
              gastric cell anatomy
            </a>{" "}
            and{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK537005/" target="_blank" rel="noreferrer">
              pepsin
            </a>
            .
          </p>
          <p>
            Meal uses a fictional stomach held at pH 2. The alternate run holds pH at 4. These are fixed
            assumptions, independent of secretion or buffering. Real stomach acidity changes after a meal. At
            pH 4 we use about 40% of the pH 2 activity for the same enzyme supply. This approximates one{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12996343/" target="_blank" rel="noreferrer">
              human pepsin assay
            </a>{" "}
            at 37 °C. Cleavage time and the combined contribution of prior gastric action and intestinal
            enzymes to uptake are teaching assumptions. No measured pH or individual absorption rate is
            predicted.
          </p>
          <p>
            Digesting combines stomach and intestine. Blood and tissue counts material outside reserves. For
            fat the bar separates intestinal lymph from material in blood and tissues. Stored includes
            reserves such as glycogen. Used counts fuel consumed or converted by the model. Totals can differ
            slightly due to rounding.
          </p>
          <p>
            In Water, the absorbed share includes all water that has crossed into plasma so far. The separate
            gold waves on the ureters show urine moving from both kidneys. In Heat, the total includes sweat,
            other vapor and urine made since the start. Surface color reflects skin blood flow uniformly.
            Paths and drops illustrate direction and relative rates.
          </p>
          <h3>Splenic filtration</h3>
          <p>
            Spleen → Section shows a view from the left. The cut follows the reference mesh. The branches,
            white pulp and small vessels illustrate the{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4479533/" target="_blank" rel="noreferrer">
              organization of human splenic tissue
            </a>
            . Follow a red cell to a slit in a collecting channel. The relaxed disc uses a{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3618864/" target="_blank" rel="noreferrer">
              measured cell profile
            </a>
            . For a clear view, the opening uses a wide example from a{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4948333/" target="_blank" rel="noreferrer">
              study of red cell mechanics
            </a>{" "}
            (1.2 × 4 µm, 1.89 µm through the wall). Many openings are smaller. The path keeps cell volume
            nearly constant. Replay time, deformation and retention are illustrative. Real passage also
            depends on cell size, membrane area and pressure.
          </p>
          <p>
            Recycle iron opens a separate example of a cell marked for removal. A macrophage surrounds it and
            fuses enzyme sacs with the sealed compartment. The near half is open so you can see the process.
            Hemoglobin breaks down. One heme from the same{" "}
            <a href="https://www.rcsb.org/structure/2DN1" target="_blank" rel="noreferrer">
              hemoglobin structure
            </a>{" "}
            is enlarged as it leaves the pocket. The enzyme heme oxygenase opens the ring. Green marks the
            remaining pigment and gold marks liberated iron. The reaction is simplified. Read about{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6316009/" target="_blank" rel="noreferrer">
              macrophages and iron
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4571939/" target="_blank" rel="noreferrer">
              heme breakdown
            </a>
            .
          </p>
          <p>
            Iron export compares{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7906036/" target="_blank" rel="noreferrer">
              two structures of ferroportin
            </a>
            . Both face outward. The bound structure includes hepcidin and used cobalt to locate metal sites.
            The front is cut away. The gold ion tracks one possible route. It remains visible through protein.
            An{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2913068/" target="_blank" rel="noreferrer">
              enzyme such as ceruloplasmin
            </a>{" "}
            helps oxidize exported iron before{" "}
            <a href="https://www.rcsb.org/structure/3V83" target="_blank" rel="noreferrer">
              transferrin
            </a>{" "}
            carries it. The enzyme and proton exchange are omitted. We hold the carrier’s shape fixed and
            compare two cases of occupancy. A single replay cannot estimate how much iron is available in
            blood.
          </p>
          <p>
            Blood can carry iron to red marrow. Bones → Marrow cuts the middle section of the breastbone. Its
            long axis runs from the head end at left to the foot end at right. The shell follows an atlas
            surface. The inside illustrates the{" "}
            <a
              href="https://www.training.seer.cancer.gov/anatomy/skeletal/tissue.html"
              target="_blank"
              rel="noreferrer"
            >
              porous structure of bone
            </a>{" "}
            and{" "}
            <a href="https://www.ncbi.nlm.nih.gov/sites/books/NBK279193/" target="_blank" rel="noreferrer">
              blood-forming tissue
            </a>
            . The individual supports, arteries, sinuses and fat were generated to explain the anatomy. Their
            distribution is not a scan.
          </p>
          <p>
            Inside the red marrow, a{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2481536/" target="_blank" rel="noreferrer">
              cluster of developing red cells
            </a>{" "}
            surrounds a macrophage. The replay compresses{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3383020/" target="_blank" rel="noreferrer">
              loss of the nucleus
            </a>
            , entry into blood and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5742207/" target="_blank" rel="noreferrer">
              later maturation
            </a>
            . The green helper and purple nuclei use explanatory colors. Sizes, motion and the opening in the
            vessel wall are illustrative. The tracked cell represents stages in a lineage. Other divisions and
            travel between sites are omitted.
          </p>
          <p>
            Inside a developing cell,{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5607108/" target="_blank" rel="noreferrer">
              iron uptake and heme synthesis
            </a>{" "}
            are condensed into one view. The extracellular receptor complex follows{" "}
            <a href="https://www.rcsb.org/structure/3S9L" target="_blank" rel="noreferrer">
              3S9L
            </a>
            . Each blue protein has only its N-lobe loaded. Stalks and membrane positions are illustrative.
            The final chain and heme use{" "}
            <a href="https://www.rcsb.org/structure/2DN1" target="_blank" rel="noreferrer">
              2DN1
            </a>
            . The empty ring uses the same geometry without iron. Sizes change between stages. The animation
            combines multiple carriers and transport steps. The route from endosome to mitochondrion is still
            under study.
          </p>
          <h3>Oxygen journey</h3>
          <p>
            Lungs → Small airway shows a representative bronchiole. The narrowing control is a local what-if.
            The model holds driving pressure and compliance fixed, with the same breathing rhythm as the body.
            It approximates the airway as short round tubes in series, uses an illustrative open time constant
            of 0.12 s and ignores dynamic collapse. The graph compares the volume swing in one downstream
            region. Both lungs and their blood gases are unchanged. See{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK542183/" target="_blank" rel="noreferrer">
              airway resistance
            </a>
            ,{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8360707/" target="_blank" rel="noreferrer">
              respiratory mechanics
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9665957/" target="_blank" rel="noreferrer">
              mucus transport
            </a>
            . Layer thickness, moving air, cilia, dust and the downstream air sacs have different
            magnifications. The short passage compresses several levels of branching.
          </p>
          <p>
            In Lungs → Activity or Breathe, blue shows air going in and amber shows it coming out. The number
            beside the slider shows the air added since the last exhalation. Air still remains in the lungs at
            zero. Each breath uses this experiment’s rate and volume. Timing within it, diaphragm travel and
            the moving highlights on individual branches are illustrative. Small branches beyond the atlas
            were generated within the approximate lung lobes. Selecting a tip identifies the larger airway
            from which the illustration grows. See{" "}
            <a
              href="https://www.nhlbi.nih.gov/health/lungs/respiratory-system"
              target="_blank"
              rel="noreferrer"
            >
              how breathing works
            </a>
            .
          </p>
          <p>
            Heart → Activity and Pump show the blood inside four chambers. A slow beat lasts four seconds on
            screen. Red shows oxygen-rich blood, blue shows blood carrying less oxygen. The chambers change
            size relative to their own fullest state. Select a chamber for its volume and pressure, or a
            vessel for the amount that passed this beat and the current flow rate. A curved arrow means brief
            backward flow. Arterial readings are taken at the valves. Moving highlights show direction along
            the vessels. The finest branches are illustrated. See{" "}
            <a href="https://www.nhlbi.nih.gov/health/heart/blood-flow" target="_blank" rel="noreferrer">
              how the heart moves blood
            </a>{" "}
            and{" "}
            <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11145885/" target="_blank" rel="noreferrer">
              pulmonary vein flow
            </a>
            .
          </p>
          <p>
            In Deliver or Vessels → O₂ route, the arteries and veins of the thighs locate one example. The
            blood samples show the combined skeletal muscle bed. Each sample averages the oxygen in blood that
            actually crossed its boundary during the preceding interval. At the start both samples use the
            initial pools. Cell color reflects saturation. Gold folds in the mitochondria brighten with total
            muscle oxygen use. A passing flash shows oxygen reaching a fold. The cells, speed and sizes are
            illustrations. A hemoglobin input changes the carrying capacity per litre. It does not specify the
            number or shape of red cells.
          </p>
          <p>
            Deliver shows amounts in mL for the last ten seconds. Blood within the muscle can gain or lose
            oxygen too. During the first seconds of exercise, cells can use oxygen already in that blood.
            During recovery it refills. The readings at left give current rates. See{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK57139/" target="_blank" rel="noreferrer">
              oxygen supply to working muscle
            </a>{" "}
            and the{" "}
            <a href="https://www.ncbi.nlm.nih.gov/books/NBK538501/" target="_blank" rel="noreferrer">
              femoral region
            </a>
            .
          </p>
          <p>
            In the enlarged air sac and muscle capillary, the departing and arriving red cells share the
            current arterial reading. The outlet uses the last sampled muscle return. The enlarged air sac and
            muscle fibre views use representative shapes. Marker counts and travel times are illustrative. The
            blue pairs mark oxygen. Amber groups in the air sac show CO₂ moving in the opposite direction.
            Both rates average the preceding interval. The first frame has no measured interval for CO₂.
            Oxygen uptake starts at an estimated resting rate. Delivery uses blood flow times arterial oxygen
            content. Use is the amount consumed by modelled muscle metabolism.
          </p>
          <p>
            Background from NHLBI on{" "}
            <a
              href="https://www.nhlbi.nih.gov/health/lungs/respiratory-system"
              target="_blank"
              rel="noreferrer"
            >
              gas exchange
            </a>{" "}
            and{" "}
            <a href="https://www.nhlbi.nih.gov/health/heart/blood-flow" target="_blank" rel="noreferrer">
              heart flow
            </a>
            .
          </p>
          <p>
            This is an educational model of one fictional adult. It cannot predict individual outcomes. A
            muscle description explains a movement it can help produce. The text alone cannot tell you if the
            muscle is active in the current pose. See the{" "}
            <a
              href="https://medicine.uams.edu/neuroscience/education/medical-school-courses/human-structure-module/anatomy-tables/muscle-tables/"
              target="_blank"
              rel="noreferrer"
            >
              UAMS muscle tables
            </a>{" "}
            for attachments and actions.
          </p>
          <p>
            The skeleton is anatomical context. BodyParts3D © The Database Center for Life Science.{" "}
            <a href="/ATTRIBUTION.md">Credits</a> · <a href="/atlas/">Original atlas</a>
          </p>
        </article>
      </dialog>
    </div>
  );
}
// A short reading lives just below the clock on phones. Keep a single
// heading and note in the DOM, including when a local replay owns the clock.
const narrowReading = "(max-width:710px) and (min-height:521px)";
function observeReadingSize(update: () => void) {
  const mq = matchMedia(narrowReading);
  mq.addEventListener("change", update);
  return () => mq.removeEventListener("change", update);
}
function PickedReading({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, set] = useState(false);
  return (
    <div
      className="pickedReading"
      data-open={open}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          set(false);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <div className="readingCopy">{children}</div>
      <button
        type="button"
        aria-label={open ? "Less about " + title : "More about " + title}
        aria-expanded={open}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          set(!open);
        }}
      >
        {open ? <X size={17} /> : <ChevronRight size={16} />}{" "}
      </button>
    </div>
  );
}

function KidneyLabel({ right }: { right: boolean }) {
  const [ready, setReady] = useState(renalReady);
  useEffect(() => {
    prepareKidneys().then(() => setReady(true));
  }, []);
  return (
    <>
      {right ? "Right" : "Left"} kidney ·{" "}
      {ready ? (renalIllustration() ? "illustrated section" : "HRA section") : "section"}
    </>
  );
}
