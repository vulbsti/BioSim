import { useRef, useState, useEffect } from "react";
import { recruitment, sampleAtSite, uptakeStop, storeStop, uptakeCue } from "./recruitment";
import { insulinSplit } from "./iliacStudy";
import { portalVeinId, portalSection, type SignalWall } from "./insulinRoute";
import { createPortal } from "react-dom";
import { usePreviews } from "./gallery";
import { ListOrdered, ChevronLeft, ChevronRight, Crosshair, Pause, Play, RotateCcw, X } from "lucide-react";
import { display, addingMealSugar, mealStoreLabel, type Frame, type Metric } from "./model";
import type { Region } from "./organs";
import type { Valve, HeartCycle } from "../simulation/heart";
import { isletAt } from "./pancreasSites";
import { pathsBookmark, type PathStop } from "./insulinReturnStudy";
import { unpackStudy } from "./studyAddress";
import { betaSteps } from "./betaReleaseStudy";
import { throughValve } from "../pulse/valveTiming";

// Positions belong to an explanatory replay at ONE meal instant.
// No clock conversion, per-branch concentrations or tracked molecules.
export const signalStops = [
  {
    at: 0,
    inside: { label: "Islet release", organ: "pancreas", view: "islet~~beta-5~burst", metric: "release" },
    metric: "release",
    organ: "pancreas",
    title: "Pancreas releases insulin",
    note: "Watch a sac at the edge of beta cell 5. The enlarged view shows teal insulin leaving it and crossing the vessel lining. This replay shows the order of events at one meal minute. Its speed is illustrative.",
  },
  {
    at: 76,
    inside: {
      label: "Liver inflow",
      organ: "liver",
      view: "sinusoids~body~portal~inflow",
      metric: "portalInsulin",
    },
    metric: "portalInsulin",
    organ: "liver",
    title: "Portal vein to liver",
    note: "Follow blood from the head of the pancreas up the portal vein. In the liver window, teal marks insulin between the red cells. Blood from a smaller artery joins it here.",
  },
  {
    at: 201,
    inside: {
      label: "Liver uptake",
      organ: "liver",
      view: "insulin-capture~sinusoids!body!tissue",
      metric: "liverInsulin",
    },
    metric: "liverInsulin",
    organ: "liver",
    title: "The liver takes some up",
    note: "Watch teal insulin bind to the red receptor. The wider view shows the surface closing around it. The other view stays with the receptor as it travels into the liver cell. The reading is for blood leaving the liver.",
  },
  {
    at: 301,
    inside: { label: "Right ventricle", organ: "heart", view: "chambers~~rv", metric: "heartRate" },
    valve: "tricuspid",
    metric: "venousInsulin",
    organ: "heart",
    title: "Veins to the right heart",
    note: "The hepatic veins empty into the large vein behind the liver. That blood mixes with the rest of the returning blood. Teal follows blood through the tricuspid valve as the right ventricle fills. The insulin level is for the mixed blood.",
  },
  {
    at: 393,
    inside: { label: "Lung arteries", organ: "heart", view: "lung-loop~chambers~trunk", metric: "heartRate" },
    valve: "pulmonary",
    metric: "venousInsulin",
    organ: "heart",
    title: "Right heart to lungs",
    note: "Follow the teal stream through the pulmonary valve. The right ventricle shrinks as it sends blood carrying insulin to both lungs. This shows part of a slowed beat.",
  },
  {
    at: 492,
    inside: { label: "Left atrium", organ: "heart", view: "lung-loop~chambers~la", metric: "heartRate" },
    valve: "mitral",
    metric: "lungInsulin",
    organ: "lungs",
    title: "Lungs to the left heart",
    note: "The pulmonary veins return blood to the left atrium. Watch blood pass through the mitral valve into the left ventricle. The insulin reading covers all the blood in the lung compartment.",
  },
  {
    at: 592,
    inside: { label: "Left ventricle", organ: "heart", view: "chambers~~lv", metric: "heartRate" },
    valve: "aortic",
    metric: "insulin",
    organ: "muscle",
    title: "Arteries reach the limbs",
    note: "Blood leaves the left ventricle through the aortic valve. Follow the arteries toward the thighs. In the right window, teal insulin leaves a capillary and reaches the muscle surface. The reading is for arterial blood.",
  },
  {
    at: uptakeStop,
    inside: { label: "Glucose uptake", organ: "muscle", view: "uptake~reserve!inside", metric: "action" },
    metric: "action",
    organ: "muscle",
    title: "Muscle takes up sugar",
    note: "Watch the limbs change with the two close-ups. Teal marks the insulin signal on the left. Purple marks carriers moving to the surface on the right. Gold marks glucose entering muscle. Tap a circled glucose and switch sensitivity to see whether it crosses at that spot.",
  },
  {
    at: storeStop,
    inside: { label: "Muscle storage", organ: "muscle", view: "reserve~inside", metric: "mealMuscle" },
    metric: "mealMuscle",
    organ: "muscle",
    title: "Sugar stored in muscle",
    note: "Gold patches now show sugar from the meal stored as glycogen across muscle. When stores build, follow one prepared glucose onto a branch. The gold sugar stays and its green carrier (UDP) leaves. The grams count sugar from this meal across all skeletal muscle.",
  },
] as const satisfies ReadonlyArray<{
  at: number;
  metric: Metric;
  valve?: Valve;
  organ: Region;
  inside: { label: string; organ: Region; view: string; metric: Metric };
  title: string;
  note: string;
}>;

// The two origins share only the stages downstream of venous mixing.
export const firstShared = signalStops.findIndex((s) => "valve" in s && s.valve === "tricuspid");
export const sharedAt = signalStops[firstShared].at;
const positionInRoute = (at: number, shared: boolean) => {
  const start = shared ? sharedAt : 0;
  return (100 * (at - start)) / (1000 - start) + "%";
};
export function signalIndex(at: number) {
  let i = 0;
  while (i + 1 < signalStops.length && at >= signalStops[i + 1].at) i++;
  return i;
}
// A single replay carries a succession of representative stretches of a
// beat. Follow the actual opening intervals solved for this body even
// when one of those intervals wraps around the end of the sampled beat.
function valveAt(index: number) {
  const stop = signalStops[index];
  return stop && "valve" in stop ? stop.valve : undefined;
}
export function signalPart(valve: Valve, organ: "heart" | "lungs" | "liver") {
  if (organ === "liver") return "hepatic";
  if (organ === "lungs") return valve === "pulmonary" ? "trunk" : "la";
  return valve === "tricuspid" || valve === "pulmonary" ? "rv" : "lv";
}
// One local event fits between two route stops. Keep the held
// progress on entry, then let the visitor scrub the detail independently.
export function signalProgress(index: number, position: number) {
  const start = signalStops[index].at;
  const end = signalStops[index + 1]?.at ?? 1000;
  return Math.min(1, Math.max(0, (position - start) / (end - start)));
}
export function signalBeat(c: HeartCycle, index: number, position: number) {
  const valve = valveAt(index);
  if (!valve) return;
  return throughValve(c, valve, signalProgress(index, position));
}
export function signalBookmark(params: URLSearchParams) {
  // A close-up keeps its own phase, beat and cut. Its parent position
  // only applies when the visitor returns to the body.
  const raw = params.get(params.has("organ") ? "signalFrom" : "signalAt");
  if (
    params.get("case") !== "meal" ||
    params.get("watch") !== "insulin" ||
    params.get("pair") === "1" ||
    (params.has("signalFrom") && (!params.get("organ") || params.has("signalAt"))) ||
    !raw ||
    !/^\d{1,4}$/.test(raw) ||
    Number(raw) > 1000
  )
    return;
  return Number(raw);
}

// A whole islet can supply a named vein. A release may also come from
// the general islet example, where no particular branch was selected.
type Origin = {
  source?: NonNullable<ReturnType<typeof isletAt>> & { view: string };
  release?: { view: string; phase: number };
};

export function signalOrigin(view: string, phase?: number): Origin | undefined {
  const d = unpackStudy(view);
  const sampleAt = (section: string) => {
    const part = unpackStudy(section);
    const sample = part.name === "pancreas-cut" ? isletAt(part.target) : undefined;
    return sample ? { ...sample, view: section } : undefined;
  };
  if (d.name === "pancreas-cut" && phase === undefined) {
    const source = sampleAt(view);
    return source ? { source } : undefined;
  }
  if (
    d.name !== "beta-release" ||
    d.sample ||
    phase === undefined ||
    !Number.isFinite(phase) ||
    phase < betaSteps(false).at(-1)!.start ||
    phase > 1
  )
    return;
  const islet = unpackStudy(d.parent || "islet");
  if (islet.name !== "islet") return;
  return { release: { view, phase }, source: sampleAt(islet.parent) };
}

function signalSite(id?: string | null) {
  return id === "receptor" || id === "carrier" ? id : sampleAtSite(id ?? "")?.id;
}
export function useSignalReplay(
  initial: number | undefined,
  enabled: boolean,
  visible: boolean,
  moving: boolean,
  metric: Metric | null,
  select: (k: Metric) => void,
  motion: (run: boolean) => void,
  comparing: boolean,
  params: URLSearchParams,
  insideSplit: boolean,
) {
  const initialWall = params.get("signalWall"),
    initialSite = params.get("signalSite"),
    veinCut = initialWall === portalVeinId ? params.get("veinCut") : null;
  const [origin, from] = useState(() => {
    if (initial === undefined) return;
    const release = params.get("releaseView");
    if (release) return signalOrigin(release, Number(params.get("releasePhase")));
    return signalOrigin("pancreas-cut~~cluster-" + params.get("islet"));
  });
  const source = origin?.source;
  const [paths, join] = useState(() =>
    initial !== undefined && initial >= sharedAt ? pathsBookmark(params) : undefined,
  );
  const [index, show] = useState(initial === undefined ? -1 : signalIndex(initial));
  const [running, play] = useState(false);
  const [site, selectSite] = useState(
    signalStops[index]?.metric === "action" ? signalSite(initialSite) : undefined,
  );
  const [wall, setWall] = useState<SignalWall>();
  const wallAt = params.get("signalPickAt");
  const restoreAt =
    initial === undefined &&
    enabled &&
    visible &&
    initialWall &&
    wallAt &&
    /^\d{2,3}$/.test(wallAt) &&
    +wallAt >= 78 &&
    +wallAt < 816
      ? Number(wallAt)
      : undefined;
  const restore = useRef(
    (initial !== undefined || restoreAt !== undefined) &&
      initialWall &&
      (visible || (insideSplit && (insulinSplit(initialWall) || initialWall === portalVeinId)))
      ? initialWall
      : "",
  );
  const nearest = useRef<((id?: string) => SignalWall | undefined) | null>(null);
  const clock = useRef(initial ?? 0),
    dial = useRef<HTMLInputElement>(null);
  const current = signalStops[index];
  const stage =
    paths && index === firstShared
      ? {
          ...current,
          title: "Into the right ventricle",
          note: "Both paths reach the right atrium. Teal now shows their common route through the tricuspid valve. The readings still describe the original meal.",
        }
      : source && current?.metric === "portalInsulin"
        ? {
            ...current,
            title: source.x > 0 ? "Splenic vein to liver" : "Pancreas to liver",
            note:
              source.label +
              ". Follow teal insulin into " +
              (source.x > 0
                ? "the splenic vein behind the pancreas"
                : "a vein near the head of the pancreas") +
              ", then through the portal vein to the liver. The reading covers portal blood before it divides.",
          }
        : current;
  const active = enabled && !!stage && !comparing;
  const playing = active && visible && moving && running;
  useEffect(() => {
    if (!enabled || (visible && stage && metric !== stage.metric)) {
      show(-1);
      join(undefined);
      from(undefined);
      play(false);
    }
    if (!visible) play(false);
    if (!active || (!visible && !insideSplit)) setWall(undefined);
    if (!enabled || stage?.metric !== "action") selectSite(undefined);
  }, [visible, enabled, metric, stage?.metric, insideSplit]);

  const place = (at: number) => {
    clock.current = Math.max(0, Math.min(1000, at));
    const next = signalIndex(clock.current);
    if (next !== index) selectSite(undefined);
    if (next !== index) {
      show(next);
      select(signalStops[next].metric);
    }
    const bar = dial.current;
    if (bar) {
      bar.value = String(Math.floor(clock.current));
      bar.style.setProperty("--position", positionInRoute(clock.current, !!paths));
    }
  };
  const seek = (at: number) => {
    if (at < sharedAt) join(undefined);
    restore.current = "";
    setWall(undefined);
    motion(false);
    play(false);
    place(at);
  };
  return {
    active,
    paths,
    throughHeart(mark: PathStop) {
      join(mark);
      selectSite(undefined);
      seek(sharedAt);
      select(signalStops[firstShared].metric);
    },
    leaveHeart() {
      join(undefined);
      if (paths?.before !== undefined) seek(paths.before);
      else {
        show(-1);
        play(false);
        setWall(undefined);
      }
    },
    site: active && stage?.metric === "action" ? site : undefined,
    chooseSite(next?: string) {
      motion(false);
      play(false);
      selectSite(next === site ? undefined : signalSite(next));
    },
    wall,
    veinCut: veinCut && /^\d{1,3}$/.test(veinCut) && +veinCut <= 100 ? +veinCut : undefined,
    wallId: wall?.id || (insideSplit ? restore.current : ""),
    nearest,
    restore,
    restoreAt,
    // The next-stop arrow lands on a pancreatic tributary. Let people
    // stop on the main vein without guessing a position on the slider.
    findPortal() {
      const vein = nearest.current?.(portalVeinId);
      seek(143);
      if (vein) setWall(vein);
      else restore.current = portalVeinId;
    },
    followWall() {
      if (wall?.station === undefined) return;
      seek(wall.station);
      setWall(wall);
    },
    chooseWall(next?: SignalWall) {
      motion(false);
      play(false);
      setWall(next?.id === wall?.id ? undefined : next);
    },
    suspended: enabled && !!stage && comparing,
    chest: active ? valveAt(index) : undefined,
    source,
    release: origin?.release,
    follow(start: Origin) {
      from(start);
      setWall(undefined);
      place(signalStops[1].at);
      // The release hands off at a held meal instant. Let the visitor
      // find the outlet before continuing towards the liver.
      const go = moving && !start.release;
      play(go);
      motion(go);
    },
    playing,
    stage,
    index,
    clock,
    dial,
    seek,
    jump: (key: Metric) => {
      const step = signalStops.find((s) => s.metric === key);
      if (!step) return false;
      seek(step.at);
      return true;
    },
    end: () => {
      join(undefined);
      from(undefined);
      show(-1);
      play(false);
    },
    toggle: () => {
      setWall(undefined);
      if (!active || clock.current >= 1000) place(paths ? sharedAt : 0);
      motion(!playing);
      play(!playing);
    },
    advance: (seconds: number) => {
      if (playing) {
        // Hold the meal minute while the short cellular steps play
        // slowly enough to see one carrier arrive and one link form.
        place(
          clock.current +
            seconds *
              (stage?.metric === "portalInsulin"
                ? 22
                : stage?.metric === "release"
                  ? 13
                  : stage?.metric === "action" && signalProgress(index, clock.current) < 0.27
                    ? 7
                    : stage?.metric === "liverInsulin" ||
                        stage?.metric === "action" ||
                        stage?.metric === "mealMuscle"
                      ? 16
                      : 41),
        );
        if (clock.current >= 1000) play(false);
      }
      return active ? clock.current / 1000 : -1;
    },
  };
}
export type SignalReplay = ReturnType<typeof useSignalReplay>;

// Seek within this experiment. The pictures are examples only and never
// supply a replacement dose, origin, trial or route.
const insulinPictures = [
  [42, "pancreas-beta-release", "Pancreas", "A beta cell releases insulin."],
  [143, "path-meal-liver-sinusoids-portal", "Portal vein", "Follow the signal into the liver."],
  [255, "liver-insulin-capture", "Liver cell", "See the membrane fold around insulin."],
  [334, "liver-caval-return", "Blood leaving the liver", "The remaining insulin travels to the heart."],
  [451, "heart-lung-loop", "Right heart", "Blood moves toward the lungs."],
  [551, "heart-chambers", "Left heart", "Blood returns from the lungs."],
  [748, "insulin-arrival", "Muscle blood supply", "Insulin reaches a muscle cell."],
  [902, "muscle-uptake", "Glucose entry", "Look for a carrier at the cell surface."],
  [978, "muscle-reserve", "Muscle stores", "See how glucose can join glycogen."],
] as const;

function ChooseStop({ replay }: { replay: SignalReplay }) {
  const dialog = useRef<HTMLDialogElement>(null),
    resume = useRef(false);
  const [open, reveal] = useState(false);
  const images = usePreviews(open, false);
  const first = replay.paths ? firstShared : 0;
  const stops = insulinPictures.slice(first);
  useEffect(() => {
    if (!open || !dialog.current) return;
    const sheet = dialog.current;
    sheet.showModal();
    const current = sheet.querySelector<HTMLElement>('[aria-current="step"]');
    if (current) {
      current.focus({ preventScroll: true });
      current.scrollIntoView({ block: "nearest" });
    }
  }, [open]);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label="Choose insulin stop"
        title="Choose a stop on the insulin route"
        className={replay.active ? "chooseSignalStop" : "chooseSignalStop openSignal"}
        onClick={() => {
          resume.current = replay.playing;
          if (replay.playing) replay.toggle();
          reveal(true);
        }}
      >
        <ListOrdered aria-hidden="true" size={16} />
        {replay.active ? "Stops" : stops.length + " stops"}
      </button>
      {open &&
        createPortal(
          <dialog
            className="insulinStopSheet"
            ref={dialog}
            aria-label="Insulin route stops"
            onClick={(e) => {
              if (e.target === dialog.current) dialog.current?.close();
            }}
            onClose={() => {
              reveal(false);
              if (resume.current) {
                resume.current = false;
                replay.toggle();
              }
            }}
          >
            <div>
              <header>
                <div>
                  <h2>{replay.paths ? "Shared insulin route" : "Follow insulin"}</h2>
                  <p>Pick a moment. The meal clock stays put.</p>
                </div>
                <button
                  type="button"
                  aria-label="Close insulin stops"
                  onClick={() => dialog.current?.close()}
                >
                  <X size={18} />
                </button>
              </header>
              <ol>
                {stops.map(([at, image, name, what], i) => {
                  const current = replay.active && replay.index === i + first;
                  const shared = !!replay.paths && i === 0;
                  const picture = shared ? "heart-chambers" : image;
                  const label = shared ? "Shared return" : name;
                  return (
                    <li key={at}>
                      <button
                        type="button"
                        aria-label={"Jump to " + label}
                        aria-current={current ? "step" : undefined}
                        onClick={() => {
                          resume.current = false;
                          dialog.current?.close();
                          replay.seek(shared ? 371 : at);
                        }}
                      >
                        <b>{i + 1}</b>
                        {images[picture] && <img src={images[picture]} alt="" />}
                        <span>
                          <strong>{label}</strong>
                          <small>{shared ? "Both routes meet before the right heart." : what}</small>
                        </span>
                        <ChevronRight aria-hidden="true" size={16} />
                      </button>
                    </li>
                  );
                })}
              </ol>
              <footer>Illustrated sequence{Object.keys(images).length > 0 && " · Example images"}</footer>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}

export function RouteToggle({
  replay,
  metric,
  study,
}: {
  replay: SignalReplay;
  metric: Metric;
  study: (view: string) => void;
}) {
  if (replay.active && replay.paths)
    return (
      <button
        className="openSignal"
        aria-label="Back to insulin paths"
        onClick={() => study("back-to-paths")}
      >
        <ChevronLeft size={15} />
        Paths
      </button>
    );
  if (!replay.active && replay.wall) return null;
  const pool = metric === "insulin" || metric === "portalInsulin" || metric === "liverInsulin";
  return (
    <>
      {!replay.active && pool && !replay.wall && (
        <button
          type="button"
          className="pickSignal"
          title="Inspect a highlighted vessel"
          aria-label="Inspect lit vessel"
          onClick={() => replay.chooseWall(replay.nearest.current?.())}
        >
          <Crosshair size={17} />
        </button>
      )}
      <button
        className={replay.active ? "openSignal" : "openSignal launchSignal"}
        title={replay.active ? "End route" : "Play insulin route"}
        aria-label={replay.active ? "Close insulin route" : "Play insulin route"}
        onClick={replay.active ? replay.end : replay.toggle}
      >
        {replay.active ? <X size={15} /> : <Play size={14} fill="currentColor" />}
        {replay.active ? "End route" : null}
      </button>
      {!replay.active && <ChooseStop replay={replay} />}
    </>
  );
}

export function RoutePlayer({
  followSugar,
  nearPortal,
  portalFit,
  liveHeader,
  linkSlot,
  vein,
  replay,
  frame,
  inspect,
  study,
}: {
  study: (view: string) => void;
  liveHeader: boolean;
  followSugar: () => void;
  nearPortal: boolean;
  portalFit: () => void;
  linkSlot: (el: HTMLDivElement | null) => void;
  vein?: import("./depth").Study;
  replay: SignalReplay;
  frame: Frame;
  inspect: (r: Region) => void;
}) {
  const { stage, index, playing, dial, clock, seek, toggle } = replay;
  const first = replay.paths ? firstShared : 0;
  const fork = stage.metric === "insulin" && insulinSplit(replay.wall?.id);
  const inside =
    fork || (stage.metric === "portalInsulin" && replay.wall?.id === portalVeinId && portalSection);
  const state = stage.metric === "action" ? recruitment(frame, 1) : undefined;
  const selectedSugar = sampleAtSite(replay.site ?? "");
  const cue = state ? uptakeCue(frame, signalProgress(index, clock.current)) : undefined;
  const title =
    stage.metric === "mealMuscle" && !addingMealSugar(frame)
      ? frame.mealMuscle
        ? "No visible addition now"
        : "Waiting for meal sugar"
      : state && !state.active
        ? "No extra carriers"
        : state && !state.sugar
          ? "Carriers without meal sugar"
          : stage.title;
  const done = index === signalStops.length - 1 && !playing && clock.current >= 1000;
  return (
    <div
      className="liveReadings signalReplay"
      role="group"
      aria-label="Insulin route"
      data-stop={stage.metric}
    >
      {(index === 1 || index === 3) && !replay.paths && !replay.wall && (
        <button
          type="button"
          className="depotStart portalFit"
          onClick={portalFit}
          aria-description={
            nearPortal
              ? index === 3
                ? "Insulin leaving the liver is " +
                  display(frame, "liverInsulin") +
                  " times resting arterial insulin."
                : "Teal folds show enlarged insulin."
              : undefined
          }
        >
          {nearPortal && (
            <span aria-hidden="true">
              {index === 3
                ? "Leaving liver " + display(frame, "liverInsulin") + "×"
                : "Teal insulin · Enlarged"}
            </span>
          )}
          {nearPortal ? "Return to route view" : index === 3 ? "See blood leaving liver" : "See portal flow"}{" "}
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      )}
      {!(liveHeader && replay.paths) &&
        (stage.metric === "action" || stage.metric === "mealMuscle") &&
        !replay.site && (
          <button type="button" className="depotStart" onClick={() => study("insulin-effect~insulin-route")}>
            Compare added insulin <ChevronRight size={15} aria-hidden="true" />
          </button>
        )}
      {!liveHeader && index === 0 && (
        <button className="depotStart" onClick={() => study("insulin-depot~insulin-route")}>
          Injected insulin <ChevronRight size={15} aria-hidden="true" />
        </button>
      )}
      {replay.site && (
        <div className="signalWall" role="status">
          <div>
            <strong>
              {selectedSugar?.name ?? (replay.site === "receptor" ? "Insulin receptor" : "GLUT4 carriers")}
            </strong>
            <span>
              {selectedSugar
                ? !state?.sugar
                  ? "No meal glucose is shown here at this minute."
                  : selectedSugar.index < state.recruited
                    ? "A purple carrier can take this glucose into the muscle cell."
                    : "No extra carrier arrives here. This glucose stays outside."
                : replay.site === "receptor"
                  ? !state?.active
                    ? "The receptor spans the membrane. This minute shows no extra insulin response."
                    : "Teal insulin stays outside. The receptor passes its signal into the muscle cell."
                  : !state?.active
                    ? "Only background carriers are shown. Move the meal clock forward to check for a response."
                    : "A sac delivers purple carriers to the surface. Each lets glucose through the membrane."}
            </span>
          </div>
          {selectedSugar && state?.sugar && (
            <button className="openFork" onClick={followSugar}>
              Follow glucose <ChevronRight size={14} />
            </button>
          )}
          <button aria-label="Clear membrane selection" onClick={() => replay.chooseSite()}>
            <X size={16} />
          </button>
        </div>
      )}
      {replay.wall && (
        <div className="signalWall" role="status">
          <div>
            <strong>{vein?.target ? vein.title : replay.wall.name}</strong>
            <span>
              {fork ? "Blood carries insulin toward both legs." : vein?.target ? vein.note : replay.wall.note}
            </span>
          </div>
          {inside && (
            <button className="openFork" onClick={() => study(inside)}>
              Go inside <ChevronRight size={14} />
            </button>
          )}
          <div className="signalActions">
            <button aria-label="Clear vessel selection" onClick={() => replay.chooseWall()}>
              <X size={16} />
            </button>
            <div ref={linkSlot} />
          </div>
        </div>
      )}
      <div className="signalHeadline">
        <button
          aria-label={
            playing ? "Pause insulin route" : done ? "Replay insulin route" : "Resume insulin route"
          }
          className="startSignal"
          onClick={toggle}
        >
          {playing ? (
            <Pause size={16} fill="currentColor" />
          ) : done ? (
            <RotateCcw size={16} />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
        {stage.metric === "portalInsulin" && replay.wall?.id !== portalVeinId ? (
          <div className="signalAt veinStop">
            <small>
              {index + 1} of {signalStops.length} · Illustrated sequence
            </small>
            <div>
              <button type="button" aria-label="Find portal vein" onClick={replay.findPortal}>
                Portal vein
              </button>
              <ChevronRight size={13} aria-hidden="true" />
              <button type="button" aria-label="Select liver on route" onClick={() => inspect("liver")}>
                Liver
              </button>
            </div>
          </div>
        ) : (
          <button
            className="signalAt"
            aria-label={"Select " + stage.organ + " on route"}
            onClick={() => inspect(stage.organ)}
            title="Select in place"
          >
            <small>
              {index + 1 - first} of {signalStops.length - first} ·{" "}
              {replay.paths ? (
                "Shared path · meal only"
              ) : nearPortal && index === 3 ? (
                "Teal insulin · enlarged"
              ) : cue ? (
                <span data-limb-cue={cue.name} style={{ color: cue.colour }}>
                  {cue.name}
                </span>
              ) : stage.metric === "mealMuscle" && frame.mealMuscle > 0 ? (
                <span style={{ color: "#ffd279" }}>Stored glucose</span>
              ) : (
                "Illustrated sequence"
              )}
            </small>
            <strong>{nearPortal && index === 3 ? "Mixed return" : title}</strong>
          </button>
        )}
        <b>
          {stage.metric === "mealMuscle"
            ? mealStoreLabel(frame.mealMuscle)
            : display(frame, stage.metric) + "×"}
        </b>
        {index > 0 && index < 7 && !replay.wall && (
          <button
            className="pickSignal"
            title="Inspect the lit vessel"
            aria-label="Inspect lit vessel"
            onClick={() => replay.chooseWall(replay.nearest.current?.())}
          >
            <Crosshair size={17} />
          </button>
        )}
      </div>
      <div className="signalDial">
        <button
          disabled={index === first}
          aria-label="Previous signal stop"
          onClick={() => seek(signalStops[index - 1].at)}
        >
          <ChevronLeft size={17} />
        </button>
        <input
          type="range"
          min={replay.paths ? sharedAt : 0}
          max={1000}
          step={1}
          aria-label="Follow insulin through blood"
          aria-valuetext={title}
          ref={dial}
          style={{ "--position": positionInRoute(clock.current, !!replay.paths) } as React.CSSProperties}
          defaultValue={Math.floor(clock.current)}
          onInput={(e) => seek(Number(e.currentTarget.value))}
        />
        <button
          disabled={index === signalStops.length - 1}
          aria-label="Next signal stop"
          onClick={() => seek(signalStops[index + 1].at)}
        >
          <ChevronRight size={17} />
        </button>
        <ChooseStop replay={replay} />
      </div>
    </div>
  );
}
