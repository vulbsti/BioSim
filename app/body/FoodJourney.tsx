import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from "lucide-react";
import type { Frame } from "./model";
import { recruitment, glucoseSamples, crossingStops, type GlucoseSample } from "./recruitment";
import { shareReading, tracerReading, type MealBlood } from "./mealBlood";
import type { Region } from "./organs";
import { unpackStudy } from "./studyAddress";

// A link from inside a cell can be several views below the map. Walk
// the encoded parent chain, leaving names in targets and samples alone.
export function fromBloodMap(parent?: string) {
  while (parent) {
    if (parent === "blood-trip" || parent === "blood-trip~glucose" || parent === "blood-trip~amino")
      return true;
    parent = unpackStudy(parent).parent;
  }
  return false;
}

// Distances on the signed vessel centerlines drive the light. The dial
// stretches the ends of short runs for inspection. All the samples belong
// to one experiment frame, regardless of this replay's position.
const stops = [
  [0, "Gut veins → liver", "vessels", "portal", "Portal blood"],
  [184, "Into liver branches", "liver", "portal", "Portal blood"],
  [285, "Liver → heart", "liver", "liver", "Liver out"],
  [376, "Into the right heart", "heart", "returning", "Venous blood"],
  [462, "Heart → lungs", "lungs", "lungs", "Lung blood"],
  [532, "At the air sac", "lungs", "lungs", "Lung blood"],
  [616, "Lungs → left heart", "heart", "lungs", "Lung blood"],
  [692, "Out through the aorta", "heart", "arterial", "Arterial blood"],
  [813, "Arteries → muscle", "muscle", "arterial", "Arterial blood"],
  [932, "At the muscle", "muscle", "muscle", "Muscle blood"],
] as const;
function foodStop(value: number) {
  return stops.reduce((best, [at], i) => (value >= at ? i : best), 0);
}
// Keep the same blood pool when a visitor picks the active organ.
// Other pins still describe their own sites, even halfway through a trip.
export function inspectedPool(organ: Region, bloodAt: number | undefined) {
  if (bloodAt === undefined) return;
  const [, , region, pool] = stops[foodStop(bloodAt * 1000)];
  return region === organ ? pool : undefined;
}
// The first stretch bridges an absorbing villus and the portal vein.
// It ends inside the descending vessel before the liver window opens.
export function gutMoment(value: number) {
  const liver = stops[1][0];
  if (!(value >= 0 && value < liver)) return;
  return 0.125 + (0.855 * value) / liver;
}

// Stretch one representative crossing over the liver portion of the
// blood replay. The two clocks express order, never transit seconds.
export function liverMoment(value: number) {
  const inlet = stops[1][0],
    heart = stops[3][0];
  if (!(value >= inlet && value < heart)) return;
  return 0.08 + (0.9 * (value - inlet)) / (heart - inlet);
}

// Spend the arterial stretch on arrival and the final stop on the swap.
export function exchangeMoment(value: number) {
  const start = stops[8][0],
    destination = stops[9][0];
  if (!(value >= start && value <= 1000)) return;
  return value < destination
    ? 0.04 + (0.2 * (value - start)) / (destination - start)
    : 0.24 + (0.73 * (value - destination)) / (1000 - destination);
}

// The trip and the membrane use different clocks. During the last
// arterial run and the stop at muscle expose one representative
// GLUT4 passage. Match a site in the usual run before changing the
// response so the half-sensitivity example cannot silently pick another.
export function arrivalSite(usual: Frame) {
  const { recruited } = recruitment(usual, 1);
  return glucoseSamples[Math.min(5, Math.max(0, recruited - 1))];
}
export function muscleMoment(value: number, ring: GlucoseSample) {
  const start = stops[8][0];
  if (value < start || value > 1000) return;
  const end = crossingStops(ring.id).at(-1)! / 100;
  return 0.76 + ((Math.min(1, end + 0.024) - 0.76) * (value - start)) / (1000 - start);
}

// The vessel front reaches the lung at .574 on the existing route.
// Use a local capillary view between ejection and the next filling.
// The two halves of this view straddle that same arrival.
export function lungMoment(value: number) {
  const start = stops[5][0],
    end = stops[6][0];
  if (!(value >= start && value < end)) return;
  return (value - start) / (end - start);
}

// These are representative beats along the same illustrated trip.
// Stay on the heart's clock for the local opening, never advance meal time.
const valves = ["tricuspid", "pulmonary", undefined, "mitral", "aortic"] as const;
export function foodPassage(value: number) {
  const stop = foodStop(value);
  const valve = valves[stop - 3];
  if (!valve) return;
  const start = stops[stop][0];
  return {
    valve,
    fraction: (value - start) / (stops[stop + 1][0] - start),
    chamber: valve === "tricuspid" || valve === "pulmonary" ? ("rv" as const) : ("lv" as const),
    filling: valve === "tricuspid" || valve === "mitral",
  };
}
export type RideState = "closed" | "waiting" | "ready" | "riding" | "arrived";

export function useFoodJourney(
  visible: boolean,
  blood: MealBlood,
  initial: number | undefined,
  freeze: () => void,
  bloodFrom?: string,
) {
  const [origin, setOrigin] = useState(bloodFrom);
  const [open, setOpen] = useState(initial !== undefined);
  const [playing, play] = useState(false);
  const clock = useRef((initial ?? 0) * 1000);
  const slider = useRef<HTMLInputElement>(null);
  const [index, setIndex] = useState(() => foodStop(clock.current));
  const active = visible && open;
  const available = Object.values(blood).some((value) => value > 0);
  // A different experiment frame or nutrient replaces the readings.
  // Hold the same location so those two samples can be compared.
  const starting = useRef(false);
  useEffect(() => {
    if (!starting.current) play(false);
  }, [blood]);
  // A path can change the nutrient while starting its replay. Check the
  // newly selected blood pool before deciding whether playback can run.
  useEffect(() => {
    if (!starting.current) return;
    starting.current = false;
    play(active && available && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  });
  useEffect(() => {
    if (!active || !available) play(false);
  }, [active, available]);
  function locate(value: number) {
    clock.current = Math.max(0, Math.min(value, 1000));
    const next = foodStop(clock.current);
    if (next !== index) setIndex(next);
    if (slider.current) {
      slider.current.value = String(Math.round(clock.current));
      slider.current.style.setProperty("--at", clock.current / 10 + "%");
    }
  }
  function start(fromLobule?: string) {
    freeze();
    setOpen(true);
    setOrigin(fromLobule);
    // A visitor leaving the lobule has already seen both inlets. Hold
    // this very same outlet sample before following the venous return.
    locate(fromLobule ? stops[2][0] : 0);
    play(!fromLobule && available && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  // The main action in the meal guide reflects this same local replay.
  // Visitors can pause, scrub or enter a tissue without moving meal time.
  const ride: RideState = !active
    ? "closed"
    : !available
      ? "waiting"
      : playing
        ? "riding"
        : stops[index][3] === "muscle"
          ? "arrived"
          : "ready";
  return {
    active,
    ride,
    origin,
    playing,
    available,
    clock,
    slider,
    index,
    start,
    enterPath(ride: boolean) {
      if (ride) {
        starting.current = true;
        start();
      } else if (!open) {
        freeze();
        setOpen(true);
        setOrigin(undefined);
        locate(stops[2][0]);
        play(false);
      } else play(false);
    },
    region: stops[index][2],
    sample: stops[index][3],
    close() {
      play(false);
      setOrigin(undefined);
      setOpen(false);
    },
    pause() {
      play(false);
    },
    seek(value: number) {
      freeze();
      play(false);
      locate(value);
    },
    toggle() {
      freeze();
      if (!playing && clock.current >= 1000) locate(0);
      play(!playing);
    },
    advance(dt: number) {
      if (!active) return -1;
      if (playing && available) {
        locate(clock.current + Math.min(0.1, dt) * 64);
        if (clock.current >= 1000) play(false);
      }
      return clock.current / 1000;
    },
  };
}
type Trip = ReturnType<typeof useFoodJourney>;
export function MealOrigin({ share }: { share: number }) {
  return (
    <span className="originBar" aria-hidden="true">
      <span style={{ width: 100 * share + "%" }} />
    </span>
  );
}

function LocalShare({ share, protein }: { share: number; protein: boolean }) {
  return (
    <div className="localShare">
      <MealOrigin share={share} />
      <span>
        {protein ? "Amino acids" : "Glucose"} · {shareReading(share)} of total
      </span>
    </div>
  );
}
export function FoodJourney({
  trip,
  blood,
  protein,
  origin,
}: {
  trip: Trip;
  blood: MealBlood;
  protein: boolean;
  origin: MealBlood;
}) {
  const { clock, playing, slider, index, available } = trip;
  const [, title, , pool, where] = stops[index];
  // Stop inside the named stretch. At a boundary a valve may be
  // closed or the sample still upstream of the tissue in the window.
  function step(i: number) {
    trip.seek(Math.round((stops[i][0] + (stops[i + 1]?.[0] ?? 1000)) / 2));
  }

  const amount = blood[pool];
  return (
    <div
      className="balance foodJourney"
      role="group"
      aria-label="Nutrient route replay"
      data-protein={protein}
    >
      <button
        type="button"
        disabled={!available}
        className="playNutrient"
        aria-label={playing ? "Pause nutrient route" : "Play nutrient route"}
        onClick={trip.toggle}
      >
        {playing ? <Pause /> : clock.current >= 1000 ? <RotateCcw /> : <Play />}
      </button>
      <div className="tripReadout" aria-live="polite">
        <strong>{available ? title : "No meal tracer in blood"}</strong>
        <span>
          {available ? where + " " + tracerReading(amount) + " from meal" : "Move ahead on the meal clock"}
        </span>
        {available && <LocalShare protein={protein} share={origin[pool]} />}
      </div>
      <button type="button" aria-label="Close nutrient replay" onClick={trip.close}>
        <X />
      </button>
      <button
        type="button"
        aria-label="Previous nutrient stop"
        title={stops[index - 1]?.[1]}
        disabled={!available || !index}
        onClick={() => step(index - 1)}
      >
        <ChevronLeft />
      </button>
      <label>
        <span aria-hidden="true">
          {stops.slice(1).map(([at]) => (
            <i key={at} style={{ left: at / 10 + "%" }} />
          ))}
        </span>
        <input
          style={{ "--at": clock.current / 10 + "%" } as React.CSSProperties}
          ref={slider}
          type="range"
          min="0"
          max="1000"
          defaultValue={Math.round(clock.current)}
          aria-label="Scrub nutrient route"
          disabled={!available}
          aria-valuetext={available ? title : "No meal tracer in blood"}
          onInput={(e) => trip.seek(+e.currentTarget.value)}
        />
      </label>
      <button
        type="button"
        aria-label="Next nutrient stop"
        title={stops[index + 1]?.[1]}
        disabled={!available || index === stops.length - 1}
        onClick={() => step(index + 1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
}
export type BloodVisit = { at: number; brief: string; sample: keyof MealBlood };

export function HeldSample({
  visit,
  blood,
  origin,
  protein,
  leave,
}: {
  visit: BloodVisit;
  blood: MealBlood;
  origin: MealBlood;
  protein: boolean;
  leave: () => void;
}) {
  return (
    <div
      className="balance heldSample"
      role="group"
      aria-label="Selected blood sample"
      data-protein={protein}
    >
      <div>
        <button type="button" aria-label="Back to blood map" onClick={leave}>
          <ChevronLeft size={15} aria-hidden /> Blood map
        </button>
        <span>
          From meal <b>{tracerReading(blood[visit.sample])}</b>
        </span>
      </div>
      <LocalShare protein={protein} share={origin[visit.sample]} />
      <p>{visit.brief}</p>
    </div>
  );
}

export function FoodStop({
  trip,
  inspect,
  portal,
  villus,
  lobule,
  muscle,
}: {
  trip: Trip;
  inspect: (organ: Region) => void;
  portal: () => void;
  villus?: () => void;
  lobule?: () => void;
  muscle: () => void;
}) {
  const gut = trip.region === "vessels" && villus;
  const organ = trip.region === "vessels" ? "liver" : trip.region;
  return (
    <>
      <button type="button" className="toUptake" onClick={lobule ?? portal}>
        {lobule ? "Back to lobule" : "Portal branches"}
      </button>
      <button
        type="button"
        className="inspectStop"
        onClick={gut || (() => (organ === "muscle" ? muscle() : inspect(organ)))}
      >
        {gut ? "Enter villus" : organ === "muscle" ? "Enter muscle" : "Select " + organ}{" "}
        <ChevronRight size={13} />
      </button>
    </>
  );
}
