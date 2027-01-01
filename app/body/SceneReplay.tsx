import { PressNow } from "./PressNow";
import { DuplexNow } from "./DuplexTrace";
import { MotionNow } from "./MotionCue";
import { OutNow } from "./VoidingTrace";
import { CycleNow } from "./OvarianTrace";
import { EveningNow } from "./EveningTrace";
import { RemodelNow } from "./RemodelTrace";
import { CalciumNow } from "./CalciumTrace";
import { ThyroidNow } from "./ThyroidTrace";
import { useSyncExternalStore, useLayoutEffect, useState, useRef } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import {
  crossingParts,
  crossingCaption,
  crossingSteps,
  entryWindow,
  outflowStart,
  outflowSpeed,
  flapWindow,
  type CrossingPart,
} from "./absorptionStudy";
import { sampleSteps } from "./juiceStudy";
import { filterSteps } from "./filterStudy";
import type { Study, StudyKind } from "./depth";
import { sampleAtSite } from "./recruitment";
import { stepsOf, stepAt } from "./replaySteps";

type Schedule = NonNullable<Study["replay"]>;

// Only visible replays advance. Each owns the phase at which we left
// it, even on a trip into a second replay. No React work for the body,
// plots or experiment worker on a local frame.
export class SceneClock {
  private at: number;
  private run: boolean;
  private end = 1;
  private rate = 1;
  get speed() {
    return this.rate;
  }
  private listeners = new Set<() => void>();
  constructor(replay: Schedule, moving: boolean) {
    this.at = replay.moment ?? (moving ? 0 : replay.start);
    this.run = moving && replay.moment === undefined;
  }
  get playing() {
    return this.run;
  }
  get current() {
    return this.at;
  }
  set current(t: number) {
    this.at = Math.max(0, Math.min(this.end, t));
    if (this.at >= this.end) {
      this.run = false;
      this.end = 1;
      this.rate = 1;
    }
    for (const f of this.listeners) f();
  }
  // A guided ride can stop for inspection. Scrubbing or replaying
  // restores the full interval, as does passing the destination.
  playTo = (t: number, speed = 1) => {
    if (t <= this.at) return this.seek(t);
    this.end = Math.min(t, 1);
    this.rate = speed;
    this.run = true;
    this.current = this.at;
  };
  seek = (t: number) => {
    this.end = 1;
    this.rate = 1;
    this.run = false;
    this.current = t;
  };
  pause = () => this.seek(this.current);
  toggle = () => {
    const restart = this.at >= 1;
    this.run = restart || !this.run;
    this.current = restart ? 0 : this.at;
  };
  replay = () => {
    this.end = 1;
    this.rate = 1;
    this.run = true;
    this.current = 0;
  };
  watch = (listen: () => void) => {
    this.listeners.add(listen);
    return () => {
      this.listeners.delete(listen);
    };
  };
  tick = () => (this.run ? 1 : -1) * (Math.round(this.at * 1000) + 1);
}
export function clockFor(
  cache: Map<StudyKind | "bile-path" | "insulin-inflow" | "portal-insulin" | "mucus-release", SceneClock>,
  d: Study | null,
  auto: boolean,
) {
  if (!d?.replay) return;
  // One replay can be viewed at two scales or from adjacent sites.
  const key = d.mucin
    ? "mucus-release"
    : d.musclePower !== undefined
      ? "mitochondrion"
      : d.portalSignal
        ? "portal-insulin"
        : d.kind === "blood-ride"
          ? "oxygen-loop"
          : d.cellFuel
            ? "crista"
            : d.insulinInflow
              ? "insulin-inflow"
              : d.kind === "bsep"
                ? "canaliculus"
                : d.canal !== undefined
                  ? "bile-path"
                  : d.kind === "salivary"
                    ? "chew"
                    : d.evening
                      ? "night"
                      : d.turn
                        ? "balance"
                        : d.thyroid
                          ? "thyroid"
                          : d.calcium
                            ? "parathyroid"
                            : d.kind;
  const cached = cache.get(key);
  if (cached) return cached;
  const clock = new SceneClock(
    d.replay,
    auto && !((d.cellFuel || d.musclePower !== undefined) && d.noGradient),
  );
  cache.set(key, clock);
  return clock;
}
type Clip = { d: Study; clock: SceneClock };
// The button on the tissue plays the same sample as the rail below.
// Subscribe to the short caption only. Seeking within one step need
// not re-render either the button or its parent.
export function ScenePlay({ d, clock, label, outflow }: Clip & { label: string; outflow?: boolean }) {
  const steps = stepsOf(d);
  const name = useSyncExternalStore(clock.watch, () =>
    clock.playing ? steps[stepAt(steps, clock.current)].name : "",
  );
  return (
    <button
      type="button"
      className="playMoment"
      aria-label={name ? "Pause this scene" : outflow ? "Ride with blood" : "Play this scene"}
      onClick={() => {
        if (!outflow || clock.playing) return clock.toggle();
        if (clock.current < outflowStart || clock.current >= 1) clock.seek(outflowStart);
        clock.playTo(1, outflowSpeed);
      }}
    >
      {name ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
      {name || (outflow ? "Ride with blood" : label)}
    </button>
  );
}
// Use the same end frame for the open and held pocket. A visitor can
// toggle the gate while comparing the pair without restarting the meal.
export function WatchPair({ d, clock, show }: Clip & { show: () => void }) {
  const playing = useSyncExternalStore(clock.watch, () => clock.playing);
  return (
    <button
      type="button"
      className="playMoment"
      onClick={() => {
        if (playing) return clock.pause();
        show();
        clock.seek(0.326);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) clock.seek(0.78);
        else clock.playTo(0.78, 1.35);
      }}
    >
      {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
      {playing ? "Pause crossing" : d.blocked ? "Watch held pair" : "Watch release"}
    </button>
  );
}
// The bottom player can still scrub this same clock or continue past
// the handoff. A visitor who pauses the close-up can resume in place.
export function WatchEntry({ d, clock }: Clip) {
  const fat = d.transfer === "fat";
  const label = fat ? "Watch flaps slowly" : "Watch pore slowly";
  const state = useSyncExternalStore(clock.watch, () =>
    clock.playing ? "playing" : clock.speed < 1 ? "paused" : "ready",
  );
  const playing = state === "playing";
  return (
    <button
      type="button"
      className="playMoment"
      data-shot="entry"
      aria-label={playing ? "Pause this scene" : state === "paused" ? "Resume this scene" : label}
      onClick={() => {
        if (state !== "ready") return clock.toggle();
        const { start, end, speed } = fat ? flapWindow : entryWindow;
        clock.seek(start);
        clock.playTo(end, speed);
      }}
    >
      {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
      {playing ? "Pause" : state === "paused" ? "Resume" : label}
    </button>
  );
}
// Subscribe only when the available action changes, so the replay
// does not re-render the body on every frame.
export function SugarAction({
  d,
  clock,
  proceed,
  wide = false,
}: Clip & { proceed: () => void; wide?: boolean }) {
  const storing = !!(d.liverSugar || d.storeRing);
  const steps = stepsOf(d);
  const last = steps[steps.length - 1].start;
  const state = useSyncExternalStore(clock.watch, () =>
    clock.current >= last ? "arrived" : clock.playing ? "playing" : "ready",
  );
  const arrived = state === "arrived";
  const label = arrived
    ? storing
      ? "See stores"
      : "Store this sugar"
    : state === "playing"
      ? storing
        ? "Pause storage"
        : "Pause crossing"
      : storing
        ? "Watch sugar attach"
        : "Follow into cell";
  return (
    <button
      type="button"
      className={wide ? "follow" : "launch"}
      data-sugar-step={state}
      onClick={arrived ? proceed : clock.toggle}
    >
      {label}
      {arrived ? (
        <ChevronRight size={15} />
      ) : state === "playing" ? (
        <Pause size={13} fill="currentColor" />
      ) : (
        <Play size={13} fill="currentColor" />
      )}
    </button>
  );
}
export function ReplaySteps({
  sugar,
  d,
  clock,
  next,
  follow,
  close,
  reading,
}: Clip & { sugar?: () => void; reading: string; next?: string; follow: () => void; close: () => void }) {
  const events = stepsOf(d);
  const n = useSyncExternalStore(clock.watch, () => stepAt(events, clock.current));
  return (
    <section className="stepList part" aria-label="Replay steps">
      <div className="heading">
        <h2>See each step</h2>
        <span>
          {n + 1} / {events.length}
        </span>
      </div>
      <ol>
        {events.map((s, j) => (
          <li key={j}>
            <button
              disabled={(!!d.cellFuel || d.musclePower !== undefined) && d.noGradient}
              aria-current={n === j ? "step" : undefined}
              onClick={() => {
                clock.seek(s.at);
                close();
              }}
            >
              <span>{j + 1}</span>
              {s.name}
            </button>
          </li>
        ))}
      </ol>
      <p>{reading}</p>
      {sugar ? (
        <SugarAction d={d} clock={clock} proceed={sugar} wide />
      ) : (
        next && (
          <button className="follow" onClick={follow}>
            {next} <ChevronRight size={16} />
          </button>
        )
      )}
    </section>
  );
}
export function StorageEnzyme({ clock, liver = false }: { clock: SceneClock; liver?: boolean }) {
  return useSyncExternalStore(clock.watch, () => {
    const t = clock.current;
    return t < 0.246
      ? liver
        ? "Glucokinase"
        : "Hexokinase II"
      : t < 0.498
        ? "Phosphoglucomutase"
        : t < 0.715
          ? "UGP2 · activation"
          : liver
            ? "Liver synthase · predicted"
            : "Glycogen synthase";
  });
}
// The filter can narrate the same instant from either side of the
// membrane. Reserve the same caption space before a visitor taps a solute.
const filterCaptions = ["", "albumin", "glucose"].flatMap((id) =>
  filterSteps(id).map((moment) => (
    <div aria-hidden="true" key={id + "-" + moment.start}>
      <strong>{moment.name}</strong>
      <p>{moment.what}</p>
    </div>
  )),
);
// The same current carries food, juice and microbes. Reserve room
// for the other captions before selecting a different passenger.
const currentCaptions = ["passing", "near", "flake"].map(sampleSteps).map((steps) => ({
  steps,
  labels: steps.map((moment) => (
    <div aria-hidden="true" key={moment.name}>
      <strong>{moment.name}</strong>
      <p>{moment.what}</p>
    </div>
  )),
}));
// A change of nutrient should keep the cell steady on a narrow screen.
// Size this grid for the other meal routes before the switch.
const villusCaptions = (["glucose", "fat", "amino", "packing"] as const).map((kind) => ({
  kind,
  labels: (kind === "packing" ? crossingSteps("fat", false, "packing") : crossingSteps(kind)).map(
    (segment) => (
      <div aria-hidden="true" key={kind + "-" + segment.start}>
        <strong>{segment.name}</strong>
        <p>{segment.what}</p>
      </div>
    ),
  ),
}));
// Selecting either the pump or the exit changes the pauses, not the clock.
// Reserve the space before selection so the cell stays under the finger.
const uptakeCaptions = ([undefined, "sodium", "base"] as const).map((part) =>
  crossingSteps("glucose", true, part).map(({ start, name, what }) => (
    <div aria-hidden="true" key={`other-${part}-${start}`}>
      <strong>{name}</strong>
      <p>{what}</p>
    </div>
  )),
);
export function ReplayPlayer({
  pickedReading,
  d,
  liverExchange,
  clock,
  continueSugar,
  onRelease,
}: Clip & {
  pickedReading?: React.ReactNode;
  liverExchange?: string;
  continueSugar?: () => void;
  onRelease?: { note: string; label: string; open: () => void };
}) {
  useSyncExternalStore(clock.watch, clock.tick);
  const event = stepsOf(d),
    index = stepAt(event, clock.current);
  const previous = event[index - 1],
    next = event[index + 1];
  const atLining = d.transfer && (d.kind === "tunnel" || d.kind === "bend" || d.kind === "villus");
  const selected = atLining ? d.crossingPart : undefined;
  const beside = d.lobularCell?.held !== undefined;
  const sideBranch = d.kind === "oxygen-loop" && d.branches?.has(d.target);
  const siteCaptions = d.kind === "vessel-wall" || d.kind === "insulin-depot" || d.kind === "insulin-return";
  // Prefer the moving event while the selected part already has an
  // explanation. A closed information panel needs its inline fallback.
  const rail = useRef<HTMLElement>(null);
  const [described, markDescribed] = useState(false);
  const hasSubject = !pickedReading && (siteCaptions || !!d.effect) && !!d.target;
  useLayoutEffect(() => {
    const root = rail.current?.closest(".whole");
    if (!hasSubject || !root) return;
    const update = () => {
      const panels = root.querySelectorAll<HTMLElement>(".intro > p, .spotInfo[open] > section > p");
      markDescribed(Array.from(panels).some((node) => node.offsetHeight > 0));
    };
    update();
    root.addEventListener("toggle", update, true);
    const observer = new ResizeObserver(update);
    for (const el of root.querySelectorAll(".intro, .bodyScene")) observer.observe(el);
    return () => {
      root.removeEventListener("toggle", update, true);
      observer.disconnect();
    };
  }, [hasSubject, d.kind, d.target, d.parent]);
  const explainSelection = hasSubject && !described;
  // Keep the time control about the travelling sample. The selected
  // structure already has a title and can span several replay steps.
  const label = d.replay!.label(clock.current);
  const position = clock.current * 100;
  const stopped = (!!d.cellFuel || d.musclePower !== undefined) && d.noGradient;
  return (
    <footer ref={rail} className="scenePlayer" aria-label="Local replay">
      <div className="localKeys">
        <button
          className="pause"
          disabled={stopped}
          aria-label={clock.playing ? "Pause replay" : "Play replay"}
          onClick={clock.toggle}
        >
          {clock.playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
        <button disabled={stopped} aria-label="Replay" title="Restart replay" onClick={clock.replay}>
          <RotateCcw size={19} />
        </button>
      </div>
      <div className="localTrack">
        <div>
          <span>
            {sideBranch ? "Trip" : "Step"} {index + 1} of {event.length}
          </span>
          <strong title={label} data-repeated={!selected && event[index].name === label}>
            {label}
          </strong>
        </div>
        <button
          className="stepArrow"
          aria-label="Previous replay step"
          disabled={!previous}
          title={previous?.name}
          onClick={() => clock.seek(previous.at)}
        >
          <ChevronLeft size={17} />
        </button>
        <div className="localRail">
          <i style={{ width: position + "%" }} />
          {event.slice(1).map((s) => (
            <b key={s.start} style={{ left: s.start * 100 + "%" }} />
          ))}
          <input
            type="range"
            min={0}
            max={d.evening ? 1440 : 100}
            step={d.motion || d.kind === "ovarian" ? 0.1 : 1}
            disabled={stopped}
            aria-label={d.replay!.name}
            aria-valuetext={label}
            value={
              d.evening
                ? Math.round(1440 * clock.current)
                : d.motion || d.kind === "ovarian"
                  ? Math.round(position * 10) / 10
                  : Math.round(position)
            }
            onChange={(e) => clock.seek(Number(e.currentTarget.value) / Number(e.currentTarget.max))}
          />
        </div>
        <button
          className="stepArrow"
          aria-label="Next replay step"
          disabled={!next}
          title={next?.name}
          onClick={() => clock.seek(next.at)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
      {d.kind === "fingertip" && <PressNow time={clock.current} />}
      {d.duplex && <DuplexNow time={clock.current} mode={d.duplex} />}
      {d.motion && <MotionNow clock={clock} mode={d.motion} />}
      {d.outflow && <OutNow clock={clock} {...d.outflow} />}
      {d.kind === "ovarian" && <CycleNow clock={clock} held={!!d.blocked} />}
      {d.refill && <RemodelNow clock={clock} mode={d.refill} />}
      {d.evening && <EveningNow time={clock.current} mode={d.evening} />}
      {d.calcium && <CalciumNow time={clock.current} mode={d.calcium} distal={d.kind === "distal"} />}
      {d.thyroid && <ThyroidNow time={clock.current} mode={d.thyroid} />}
      {pickedReading}
      {/* Share a grid cell so changes of line count during playback
          never move the rail or resize the camera. */}
      <div className="stepCaption" aria-live={clock.playing ? "off" : "polite"} aria-atomic="true">
        {d.lobularCell?.besideNote && !d.lumen && (
          <div className={beside ? "currentStep" : undefined} aria-hidden={!beside}>
            <strong>Beside the channel</strong>
            <p>{liverExchange ?? d.lobularCell.besideNote}</p>
          </div>
        )}
        {d.kind === "filter-wall" && filterCaptions}
        {d.kind === "gastric-fluid" &&
          !d.byGel &&
          currentCaptions.map(({ steps, labels }) => steps !== sampleSteps(d.target) && labels)}
        {d.kind === "villus" &&
          d.transfer &&
          d.transfer !== "water" &&
          villusCaptions.map(
            ({ kind, labels }) =>
              (kind !== (selected === "packing" ? "packing" : d.transfer) || selected === "sodium") && labels,
          )}
        {atLining &&
          d.kind !== "villus" &&
          d.transfer === "fat" &&
          selected !== "packing" &&
          villusCaptions.find(({ kind }) => kind === "packing")?.labels}
        {atLining &&
          d.transfer === "glucose" &&
          (d.kind === "villus"
            ? selected !== "sodium" && uptakeCaptions[1]
            : uptakeCaptions.filter(
                (_, i) => i !== (selected === "sodium" ? 1 : selected === "base" ? 2 : 0),
              ))}
        {atLining &&
          (Object.keys(crossingParts) as CrossingPart[])
            .filter(
              (part) =>
                (part !== "sodium" || d.transfer === "glucose") &&
                (part !== "mitochondria" || d.kind === "villus") &&
                (part !== "packing" || d.transfer === "fat"),
            )
            .map((part) => (
              <div
                key={part}
                className={part === selected ? "currentStep" : undefined}
                aria-hidden={part !== selected}
              >
                <strong>
                  {(part === "sodium" && d.kind === "villus") || part === "packing"
                    ? label
                    : crossingParts[part]}
                </strong>
                <p>{crossingCaption(part, d.transfer!, clock.current, d.kind === "villus")}</p>
              </div>
            ))}
        {d.effect && d.target && (
          <div className={explainSelection ? "currentStep" : undefined} aria-hidden={!explainSelection}>
            <strong>{d.title}</strong>
            <p>
              {d.effectNote &&
              (sampleAtSite(d.target) || (d.kind === "insulin-feedback" && d.targetGroup === "beta"))
                ? d.effectNote
                : d.note}
            </p>
          </div>
        )}
        {siteCaptions &&
          d.sites.map((site) => (
            <div
              key={site.id}
              className={explainSelection && site.id === d.target ? "currentStep" : undefined}
              aria-hidden={!explainSelection || site.id !== d.target}
            >
              <strong>{site.name}</strong>
              <p>{d.kind === "insulin-depot" && site.id === "insulin" ? event[index].what : site.note}</p>
            </div>
          ))}
        {d.kind === "oxygen-loop" && (
          <div className={sideBranch ? "currentStep" : undefined} aria-hidden={!sideBranch}>
            <strong>Sample on the trip</strong>
            <p>The sample follows the main route. The selected branch is shown separately.</p>
          </div>
        )}
        {event.map((moment, i) => (
          <div
            key={moment.start}
            className={
              !beside && !explainSelection && !sideBranch && !selected && i === index
                ? "currentStep"
                : undefined
            }
            aria-hidden={beside || explainSelection || !!sideBranch || !!selected || i !== index}
          >
            <strong>{moment.name}</strong>
            {(continueSugar || onRelease) && i === event.length - 1 ? (
              <div className="sugarHandoff">
                <p>
                  {onRelease
                    ? onRelease.note
                    : d.liverSugar || d.storeRing
                      ? "UDP leaves. The sugar stays on the chain."
                      : "The ring is inside. It could join glycogen."}
                </p>
                <button
                  type="button"
                  tabIndex={i === index ? 0 : -1}
                  onClick={onRelease?.open ?? continueSugar}
                >
                  {onRelease
                    ? onRelease.label
                    : d.liverSugar || d.storeRing
                      ? "See stores"
                      : "Store this sugar"}
                  <ChevronRight size={14} aria-hidden />
                </button>
              </div>
            ) : (
              <p>{d.effectNote || (liverExchange && i === 1 ? liverExchange : moment.what)}</p>
            )}
          </div>
        ))}
      </div>
    </footer>
  );
}
