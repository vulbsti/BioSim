import { useState, useEffect, useRef, useMemo } from "react";
import { timeLabel } from "./model";
import {
  batches,
  biteId,
  receiving,
  fillingInlet,
  arrivalView,
  fillingFilmPhase,
  fillingRelease,
  fillingPit,
} from "./receiving";
import { cutPit, releaseAt } from "./gastricPits";
import { visibleBites } from "./bodyIntake";
import { RotateCcw, Play, Pause } from "lucide-react";
import {
  firstSwallowParts,
  lastSwallowFrame as end,
  swallowAt,
  swallowingBreath,
  wallMoments,
  wallPhase,
  sectionName,
} from "./swallow";

const oralEnd = 60;
const stride = end / (batches - 1);
const startOf = (mouthful: number) => (mouthful - 2) * stride;
export function useSwallow(
  active: boolean,
  params: URLSearchParams,
  motion: boolean,
  drink: boolean,
  inBody = false,
  inPoolSample = false,
) {
  const number = Number(params.get("swallow") ?? (inBody ? 184 : 0));
  const views = ["throat", "oral", "entrance", "follow", "under-folds", "chest", "with-bite", "at-wall"];
  const origin = params.get("wallFrom");
  const wallFrom = useRef(origin && origin !== "at-wall" && views.includes(origin) ? origin : "route");
  const spot = Number(params.get("wallAt"));
  const routeOpening = Number(params.get("swallowCut") ?? "86");
  const [anchor, setAnchor] = useState(
    active && Number.isInteger(spot) && spot >= 14 && spot <= 246 ? spot : undefined,
  );
  const previous = params.get("fillFrom") ?? "route";
  const at = Number(params.get("filling"));
  const beginFilling = active && params.has("filling") && Number.isInteger(at * 10) && at >= 0 && at <= end;
  const prior = useRef({
    frame: Number.isInteger(number) && number >= 0 && number <= end ? number : 0,
    zone: views.includes(previous) ? previous : "route",
  });
  const [frame, setFrame] = useState(beginFilling ? at : prior.current.frame);
  // Keep an off-screen mouthful at the same instant when changing level.
  const [entry, keepInstant] = useState(frame);
  function anchorAt(next: number | undefined) {
    keepInstant(frame);
    setAnchor(next);
  }
  const [late, delay] = useState(params.get("inlet") === "late");
  const [playing, play] = useState(active && !inBody && motion && !params.has("swallow") && !beginFilling);
  const [ready, setReady] = useState(false);
  const [zone, setZone] = useState(() => {
    if (beginFilling) return "filling";
    const v = params.get("angle");
    return active && v && views.includes(v) ? v : "route";
  });
  const filling = zone === "filling";
  // First mouthful is already in the pool. Each later one occupies
  // one interval on the same rail, including the final landing.
  const [single, follow] = useState(() => {
    const n = Number(params.get("followArrival"));
    return beginFilling &&
      !inBody &&
      Number.isInteger(n) &&
      n >= 2 &&
      n <= batches &&
      at >= startOf(n) &&
      at <= startOf(n) + stride
      ? n
      : 0;
  });
  const following = active && filling && !inBody ? single : 0;
  const first = following ? startOf(following) : 0,
    stop = following ? first + stride : end;
  function leaveArrival() {
    play(false);
    follow(0);
  }
  // Play one complete secretion on this same clock, including the
  // intervening arrivals. A manual seek or change of view ends the run.
  const [release, showFlow] = useState<ReturnType<typeof fillingRelease>>();
  function watchFlow(pit: number) {
    const run = fillingRelease(pit, frame);
    showFlow(run);
    slow(false);
    setFrame(run.first);
    play(true);
  }
  function watchArrival(n: number) {
    showFlow(undefined);
    slow(false);
    setFrame(startOf(n));
    follow(n);
    play(true);
  }
  // The first landing of the swallow replay is also the first batch
  // of the filling replay. Share this instant at the join in both directions.
  const [arrival, setArrival] = useState(active && params.get("arrival") === "1");
  const arrivalHere = arrival && inBody;
  const [tracked, track] = useState(() =>
    beginFilling && inBody ? biteId(params.get("mouthful") ?? "") : 0,
  );
  const { present, settled } =
    active && filling && !drink ? visibleBites(frame, late) : { present: 0, settled: 0 };
  const onBody = inBody && present > 0;
  const selected = onBody && tracked <= present ? tracked : 0;
  const held = selected ? "bite-" + selected : "";
  // Stop highlighting a bite that has not yet arrived. Never let
  // its old instance slot migrate to an earlier one on rewind.
  useEffect(() => {
    if (tracked && (!active || (inBody && !selected))) track(0);
  }, [tracked, active, inBody, selected]);
  function trackBite(name: string) {
    seek(frame);
    track(biteId(name));
  }
  // Zero on the existing arrival rail marks the neck. Extend it back
  // to the mouth while keeping every saved swallow and filling position.
  const entryFrame = 56,
    landedFrame = late ? 325 : 265;
  const join = landedFrame - entryFrame;
  function advanceToFilling(at = 0) {
    prior.current = { frame: landedFrame, zone: "route" };
    setZone("filling");
    setFrame(at);
    seeInside(false);
  }
  function arrivalAt(n: number) {
    play(false);
    slow(false);
    if (n <= join) {
      setZone("route");
      setFrame(entryFrame + n);
    } else {
      advanceToFilling(Math.min(end, n - join));
    }
  }
  const fixed = zone === "at-wall";
  // Looking back at the mouth preserves the experiment instant.
  // Use the short rail at the beginning or when replaying the push.
  const oral = zone === "oral" && frame <= oralEnd;
  const level = anchor ?? 130;
  const steps = useMemo(
    () => (fixed ? wallMoments(level, drink, late) : undefined),
    [fixed, level, drink, late],
  );
  const [inside, seeInside] = useState(
    beginFilling && (inPoolSample || params.get("angle") === "inside-filling"),
  );
  function lookAt(name: string) {
    if (name === zone) return;
    follow(0);
    if (name === "at-wall") {
      wallFrom.current = zone;
      keepInstant(frame);
      play(false);
      slow(false);
    }
    if (name === "filling") {
      prior.current = { frame, zone };
      seeInside(zone === "with-bite");
      slow(false);
      setFrame(0);
      play(motion);
    } else if (filling) {
      setFrame(prior.current.frame);
      play(false);
    }
    setZone(name);
  }
  const throat = zone === "throat" || zone === "under-folds";
  const [brief, slow] = useState(false);
  function seek(value: number) {
    showFlow(undefined);
    play(false);
    slow(false);
    setFrame(following ? Math.max(first, Math.min(stop, value)) : value);
  }
  function start(collected = false) {
    follow(0);
    seeInside(false);
    anchorAt(undefined);
    setZone(collected ? "follow" : "route");
    setFrame(0);
    slow(false);
    play(motion && !collected);
    delay(false);
  }
  function replayWall() {
    if (!steps) return;
    setFrame(steps.before);
    slow(true);
    play(true);
  }
  function replayThroat() {
    if (brief && playing) {
      play(false);
      return;
    }
    setFrame(zone === "with-bite" ? 36 : 7);
    slow(true);
    play(true);
  }
  useEffect(() => {
    if (!active) {
      setArrival(false);
      setAnchor(undefined);
      play(false);
      slow(false);
      lookAt("route");
    }
  }, [active]);
  const oneRelease = playing && filling && active && !following && !inBody && inside ? release : undefined;
  useEffect(() => {
    if (release && !oneRelease) showFlow(undefined);
  }, [release, oneRelease]);
  useEffect(() => {
    if (!playing || !active || !ready) return;
    const fps = oneRelease
        ? 11
        : following
          ? 5
          : inBody && !filling
            ? 21
            : oral
              ? 12
              : brief
                ? fixed
                  ? 10
                  : 15
                : filling
                  ? 22
                  : 30,
      last = oneRelease
        ? oneRelease.last
        : following
          ? stop
          : inBody && !filling
            ? late
              ? 325
              : 265
            : (steps?.after ?? (oral ? oralEnd : brief ? 84 : end));
    const start = performance.now() - (frame * 1000) / fps;
    let req = requestAnimationFrame(tick);
    function tick(t: number) {
      // Slow playback uses tenths of a frame so the camera
      // turns smoothly during the short fall.
      const scale = following || oneRelease ? 10 : 1;
      const i = Math.max(first, Math.round(((t - start) * fps * scale) / 1000) / scale);
      setFrame(Math.min(i, last));
      if (i >= last) {
        if (arrivalHere && !filling) {
          advanceToFilling();
          return;
        }
        play(false);
        slow(false);
      } else req = requestAnimationFrame(tick);
    }
    return () => cancelAnimationFrame(req);
  }, [active, playing, ready, brief, filling, steps, oral, inBody, late, arrivalHere, following, oneRelease]);
  const wasActive = useRef(active);
  useEffect(() => {
    if (inBody && !arrivalHere && !wasActive.current) {
      seek(184);
      delay(false);
      lookAt("route");
    }
    wasActive.current = active;
  }, [active, inBody]);
  function toggle() {
    if (following) {
      if (frame >= stop) setFrame(first);
    } else if (arrivalHere && !filling && frame >= landedFrame) {
      if (!playing) advanceToFilling();
    } else if (arrivalHere && filling && frame === end) {
      setZone("route");
      setFrame(0);
    } else if (inBody && !arrivalHere && !filling && (frame >= (late ? 325 : 265) || frame < 50))
      setFrame(56);
    else if (steps && frame >= steps.after) setFrame(steps.before);
    else if (frame === end || (oral && frame === oralEnd)) setFrame(0);
    play(!playing);
  }
  const phase = swallowAt((filling ? end : frame) / 30, late);
  const [partId, pinPart] = useState(() => (arrivalHere ? (params.get("swallowPart") ?? "") : ""));
  const sites = arrivalHere && !filling ? firstSwallowParts(phase, drink) : undefined;
  const part = sites?.find((s) => s.id === partId);
  useEffect(() => {
    // Don't resurrect a target after the mouthful has left it behind.
    if (partId && (!arrival || !active || filling || (inBody && !part))) pinPart("");
  }, [partId, part?.id, arrival, active, filling, inBody]);
  function inspect(name: string) {
    seek(frame);
    pinPart(name);
  }
  function rejoin(name: string) {
    if (filling) {
      trackBite(name);
      seeInside(false);
    } else {
      inspect(name);
      lookAt("route");
    }
  }
  const beside = Math.round(phase.place);
  return {
    frame,
    filling,
    trackBite,
    watchArrival,
    watchFlow,
    follow: following
      ? {
          item: following,
          first,
          stop,
          tilt: arrivalView((frame - first) / stride, drink, late),
          leave: leaveArrival,
        }
      : undefined,
    received: active && filling ? receiving(frame / end) : undefined,
    held,
    bites: onBody ? { selected, present, settled, trackBite } : undefined,
    inspection: sites ? { sites, part, inspect } : undefined,
    rejoin,
    playArrival() {
      pinPart("");
      setArrival(true);
      setAnchor(undefined);
      setZone("route");
      setFrame(0);
      delay(false);
      slow(false);
      seeInside(false);
      play(true);
    },
    arrival,
    arrivalViewpoint: params.get("intakeView"),
    sequence: arrivalHere
      ? {
          start: -entryFrame,
          at: filling ? join + frame : frame - entryFrame,
          end: join + end,
          join,
          seek: arrivalAt,
        }
      : undefined,
    arrive() {
      // A shortcut to the local replay must leave the body clock alone.
      if (!filling) prior.current = active ? { frame, zone } : { frame: end, zone: "route" };
      setZone("filling");
      seeInside(true);
      slow(false);
      setFrame(motion ? end / 2 - 15 : end / 2);
      play(motion);
    },
    inside: filling && inside,
    seeInside,
    previous: prior.current.zone,
    zone,
    lookAt,
    throat,
    anchorAt,
    level: fixed ? level : anchor,
    beside: beside >= 14 && beside <= 246 ? beside : 130,
    wallFrom: wallFrom.current,
    routeCut: Number.isInteger(routeOpening) && routeOpening >= 0 && routeOpening <= 100 ? routeOpening : 86,
    wall: steps && {
      ...steps,
      first: Math.min(entry, steps.before),
      last: Math.max(entry, steps.after),
      label: wallPhase(phase, level, drink),
      section: sectionName(level),
      replay: replayWall,
    },
    playing,
    brief,
    replayThroat,
    oral,
    replayPress() {
      setFrame(0);
      slow(false);
      play(true);
    },
    seek,
    start,
    late,
    compare: (delayed: boolean) => {
      delay(delayed);
      slow(false);
      play(false);
    },
    toggle,
    phase,
    setReady,
    query: active
      ? (arrival ? "&arrival=1" : "") +
        (held ? "&mouthful=" + held : "") +
        (part ? "&swallowPart=" + part.id : "") +
        "&swallow=" +
        (filling ? prior.current.frame + "&filling=" + frame + "&fillFrom=" + prior.current.zone : frame) +
        (late ? "&inlet=late" : "") +
        (following ? "&followArrival=" + following : "") +
        (fixed || anchor !== undefined ? "&wallAt=" + level : "") +
        (fixed ? "&wallFrom=" + wallFrom.current : "")
      : "",
  };
}
type Replay = ReturnType<typeof useSwallow>;
export function ArrivalGlass({ s, water }: { s: Replay; water: boolean }) {
  const seq = s.sequence!;
  const name = water ? "sip" : "bite";
  const selected = s.bites?.selected;
  const part = s.inspection?.part;
  const label = part
    ? part.name
    : selected
      ? "Bite " + selected
      : s.filling
        ? water
          ? "Water collects"
          : "Food collects"
        : s.phase.waiting
          ? "Waiting at inlet"
          : s.frame < 6
            ? "On the tongue"
            : s.phase.place < -63
              ? "Tongue lifts"
              : s.phase.place < 0
                ? "Airway closes"
                : s.phase.place < 22
                  ? "First " + name
                  : s.phase.place < 211
                    ? "Wall squeezes"
                    : s.phase.place < 272
                      ? "Through the inlet"
                      : "On the folds";
  const note = part
    ? part.action
    : selected
      ? "Clear bite"
      : !water && s.filling
        ? "Pick a piece"
        : s.playing
          ? "Pause here"
          : "Continue";
  const pick = () => {
    if (part) s.inspection?.inspect("");
    else if (selected) s.trackBite("");
    else if (s.filling && !water && s.bites) s.trackBite("bite-" + s.bites.present);
    else if (s.playing) seq.seek(seq.at);
    else s.toggle();
  };
  return (
    <div data-loupe="mouthful" className="liveTissue sampleGlass arrivalGlass" data-water={water}>
      <i aria-hidden="true" />
      <button
        type="button"
        onClick={pick}
        data-part={part?.id}
        aria-label={
          part
            ? "Clear " + part.name
            : selected
              ? "Clear bite " + selected
              : !water && s.filling
                ? "Select latest bite"
                : s.playing
                  ? "Hold this " + name
                  : "Continue this " + name
        }
      >
        <strong>{label}</strong>
        <span>{note}</span>
      </button>
    </div>
  );
}

export function FirstMouthful({
  s,
  water,
  clock,
  onward,
  finish,
}: {
  s: Replay;
  water: boolean;
  clock: number;
  onward?: { at: string; open: () => void };
  finish: (play: boolean) => void;
}) {
  const seq = s.sequence!;
  const count = s.received ? Math.floor(s.received.landed) + 1 : 0;
  const name = water ? "sip" : "bite";
  const label = s.bites?.selected
    ? s.bites.selected > s.bites.settled
      ? "Bite " + s.bites.selected + " arriving"
      : "Bite " + s.bites.selected + " in pool"
    : s.filling
      ? seq.at === seq.end
        ? "All " + batches + " received"
        : count + " of " + batches + " received"
      : s.phase.place < -63
        ? "Mouth"
        : s.phase.place < 0
          ? "Throat"
          : s.phase.place < 14
            ? "First " + name
            : s.phase.place < 244
              ? "Squeezing"
              : s.phase.place < 279
                ? "Opening"
                : s.phase.place < 317
                  ? "Landing"
                  : "First " + name + " in";
  return (
    <div className="firstMouthful" role="group" aria-label="Before minute zero">
      <div className="arrivalControls">
        <button
          type="button"
          onClick={s.toggle}
          aria-label={s.playing ? "Pause arrivals" : seq.at === seq.end ? "Replay arrivals" : "Play arrivals"}
        >
          {s.playing ? (
            <Pause size={15} />
          ) : seq.at === seq.end ? (
            <RotateCcw size={15} />
          ) : (
            <Play size={15} />
          )}
        </button>
        <input
          aria-label="First swallow through filling"
          aria-valuetext={label + " before minute zero"}
          type="range"
          min={seq.start}
          max={seq.end}
          step={Number.isInteger(seq.at) ? 1 : 0.1}
          value={seq.at}
          onChange={(e) => seq.seek(+e.target.value)}
        />
        <output>
          {label}
          <small>Before 0:00</small>
        </output>
      </div>
      <div className="arrivalStops">
        <button type="button" onClick={() => seq.seek(seq.start)}>
          First {name}
        </button>
        {onward ? (
          <button type="button" className="firstMix" onClick={onward.open}>
            {water ? "Flow" : "Mix"} at {onward.at}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => seq.seek(s.filling && seq.at < seq.end ? seq.end : seq.join + 166)}
          >
            {s.filling && seq.at < seq.end ? (water ? "Full drink" : "Full meal") : "Filling"}
          </button>
        )}
        <button type="button" onClick={() => finish(true)}>
          Play from 0:00
        </button>
        <button type="button" onClick={() => finish(false)}>
          Back to {timeLabel(clock)}
        </button>
      </div>
    </div>
  );
}
export function BodySwallow({ s, water }: { s: Replay; water: boolean }) {
  const full = water ? "drink" : "meal",
    single = water ? "sip" : "bite";
  const arrived = receiving(s.frame / end);
  const where = s.filling
    ? s.frame === end
      ? "Full " + full
      : 1 + Math.floor(arrived.landed) + " of " + batches
    : s.phase.waiting
      ? "Waiting"
      : s.phase.place < 14
        ? "Throat"
        : s.phase.place < 244
          ? "Squeezing"
          : s.phase.place < 279
            ? "Entry"
            : s.phase.place < 317
              ? "Settling"
              : "Received";
  return (
    <div role="group" aria-label="Before minute zero" className="sampleSwallow">
      <button
        onClick={s.toggle}
        aria-label={(s.playing ? "Pause " : "Play ") + (s.filling ? "filling on body" : "swallow")}
      >
        {s.playing ? <Pause size={14} /> : <Play size={14} />} {s.filling ? "Fill" : water ? "Sip" : "Bite"}
      </button>
      <input
        type="range"
        min={s.filling ? 0 : Math.min(56, s.frame)}
        max={s.filling ? end : Math.max(s.late ? 325 : 265, s.frame)}
        value={s.frame}
        aria-label={s.filling ? "Stomach filling in the body" : "One swallow in the body"}
        aria-valuetext={
          s.filling ? where + " before minute zero" : (s.frame / 30).toFixed(1) + " seconds, " + where
        }
        onChange={(e) => s.seek(+e.target.value)}
      />
      <output>
        {s.filling ? where : (s.frame / 30).toFixed(1) + " s"}{" "}
        <small>{s.filling ? "Before 0:00" : where}</small>
      </output>
      <button
        type="button"
        onClick={() => s.lookAt(s.filling ? "route" : "filling")}
        aria-label={s.filling ? "Back to one " + single : "Fill stomach on body"}
      >
        {s.filling ? "One " + single : "Fill up"}
      </button>
    </div>
  );
}
type PlayerProps = { s: Replay; water: boolean; collect: () => void; target?: string };

function FillingPlayer({ s, water, collect, target }: PlayerProps) {
  const item = water ? "sip" : "bite",
    full = water ? "drink" : "meal";
  const { batch, through, landed } = s.received!;
  const count = 1 + Math.floor(landed);
  // Bite 1 lands in the first swallow. This replay starts with it
  // already in the pool and has one arrival interval for each later bite.
  const selected = water ? 0 : biteId(target ?? "");
  const flowPit = s.inside && !s.follow ? (target === "juice" ? fillingPit : cutPit(target ?? "")) : 0;
  const stage = releaseAt(flowPit, fillingFilmPhase(s.frame / end));
  const flowLabel = flowPit
    ? "Pit " +
      flowPit +
      " · " +
      (stage > 0.78 ? "At opening" : stage < 0.11 ? "Bead forms" : stage < 0.615 ? "Down fold" : "Into pool")
    : "";
  const revisit = selected > 1 && selected <= count;
  const follow = s.follow,
    number = follow?.item ?? batch + 2;
  const name = (water ? "Sip " : "Bite ") + number;
  const { phase, travel } = fillingInlet(through, s.late);
  const finished = s.frame === (follow?.stop ?? end);
  const label =
    finished || through >= 0.94
      ? follow
        ? name + " in pool"
        : count === batches
          ? "Full " + full
          : name + " in pool"
      : phase.waiting
        ? name + " waits"
        : through >= 0.65
          ? name + " lands"
          : travel > 0.26
            ? name + " falls"
            : travel > 0.083
              ? name + " enters"
              : phase.open > 0.03
                ? "Inlet opens"
                : "Inlet closed";
  const next = (Math.floor(s.frame / stride + 0.5) + 0.5) * stride;
  const PlayIcon = s.playing ? Pause : finished ? RotateCcw : Play;
  return (
    <footer className="swallowPlayer" data-filling role="group" aria-label="Filling before minute zero">
      <div className="transport">
        <button
          className="pause"
          title={
            follow
              ? (s.playing ? "Pause " : finished ? "Replay " : "Play ") + name
              : s.playing
                ? "Pause filling"
                : "Play filling"
          }
          onClick={s.toggle}
        >
          <PlayIcon fill={finished ? "none" : "currentColor"} />
        </button>
        <div>
          <b>
            {count}/{batches}
          </b>
          <small>{water ? "Sips" : "Bites"} in pool</small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          type="range"
          min={follow?.first ?? 0}
          max={follow?.stop ?? end}
          step={follow || !Number.isInteger(s.frame) ? 0.1 : 1}
          aria-label={follow ? name + " arrival" : "Stomach filling"}
          value={s.frame}
          aria-valuetext={
            (flowLabel ? flowLabel + ". " : "") +
            label +
            ". " +
            count +
            " of " +
            batches +
            " in the pool before minute zero."
          }
          onChange={(e) => s.seek(+e.target.value)}
        />
        <div>
          {follow ? (
            <>
              <button onClick={() => s.seek(follow.first)}>Start</button>
              <button onClick={() => s.seek(follow.first + stride * 0.2)}>At inlet</button>
              <button onClick={() => s.seek(follow.first + stride * 0.5)}>Falling</button>
              <button onClick={() => s.seek(follow.stop)}>Landed</button>
            </>
          ) : (
            <>
              <button onClick={() => s.seek(0)}>One {item}</button>
              <button
                className="followArrival"
                onClick={() => {
                  if (!revisit) collect();
                  s.watchArrival(revisit ? selected : number);
                }}
              >
                {revisit ? "Replay" : "Follow"} {item} {revisit ? selected : number}
              </button>
              <button onClick={() => s.seek(end)}>Full {full}</button>
            </>
          )}
        </div>
      </div>
      <div className="readout">
        <b>{flowLabel || label}</b>
        {follow ? (
          <>
            <button aria-pressed={s.late} onClick={() => s.compare(!s.late)}>
              {s.late ? "Try usual" : "Try late"}
            </button>
            <button onClick={follow.leave}>All arrivals</button>
          </>
        ) : flowPit ? (
          <button
            className="lagToggle"
            title={"Follow juice from Pit " + flowPit + " into the pool"}
            onClick={() => s.watchFlow(flowPit)}
          >
            Replay flow
          </button>
        ) : (
          <button className="lagToggle" onClick={() => s.seek(next < end ? next : stride / 2)}>
            {next < end ? "Next" : "First"} arrival
          </button>
        )}
      </div>
    </footer>
  );
}

export function SwallowPlayer({ s, water, collect, target }: PlayerProps) {
  const ride = water && s.zone === "with-bite";
  const byGate = ride && s.frame >= 36 && s.frame <= 84;
  const last = s.wall?.after ?? (s.oral ? oralEnd : end);
  const atEnd = s.frame >= last;
  const PlayIcon = s.playing ? Pause : atEnd ? RotateCcw : Play;
  if (s.filling) return <FillingPlayer s={s} water={water} collect={collect} target={target} />;
  return (
    <footer
      className="swallowPlayer"
      data-wall={s.wall ? true : undefined}
      data-mouth={s.oral || undefined}
      data-breathing={s.zone === "chest" || s.zone === "route" ? s.phase.breathing.label : undefined}
    >
      <div className="transport">
        <button className="pause" title={s.playing ? "Pause swallow" : "Play swallow"} onClick={s.toggle}>
          <PlayIcon fill={atEnd ? "none" : "currentColor"} />
        </button>
        <div>
          <b>{(s.frame / 30).toFixed(1)} s</b>
          <small>
            {s.oral
              ? "Slow replay"
              : s.brief
                ? s.wall
                  ? "Slow replay"
                  : "Half speed"
                : s.wall
                  ? "At wall"
                  : "One swallow"}
          </small>
        </div>
      </div>
      <div className="swallowRail">
        <input
          type="range"
          min={s.wall?.first ?? 0}
          max={s.wall?.last ?? last}
          aria-label="Swallow time"
          value={s.frame}
          aria-valuetext={(s.frame / 30).toFixed(1) + " seconds · " + (s.wall?.label ?? s.phase.phase)}
          onChange={(e) => s.seek(Number(e.target.value))}
        />
        <div>
          {(s.wall
            ? ([
                ["Before", s.wall.before],
                ["Passing", s.wall.passing],
                ["Squeeze", s.wall.squeeze],
                ["After", s.wall.after],
              ] as const)
            : s.oral
              ? ([
                  ["Rest", 0],
                  ["Front", 16],
                  ["Back", 31],
                  ["Release", oralEnd],
                ] as const)
              : ([
                  ["Mouth", 12],
                  ride ? (["Air ring", 58] as const) : (["Throat", 42] as const),
                  ["Wave", 131],
                  ["Entry", 249],
                  ["Arrival", 330],
                ] as const)
          ).map(([title, i]) => (
            <button
              key={title}
              aria-current={(s.wall || s.oral) && s.frame === i ? "step" : undefined}
              aria-label={"Jump to " + title.toLowerCase()}
              onClick={() => s.seek(i)}
            >
              {title}
            </button>
          ))}
        </div>
      </div>
      <div className="readout">
        <b>
          {s.wall
            ? s.wall.label
            : byGate && s.frame >= 50 && s.frame <= 62
              ? "Water around air"
              : s.phase.phase}
        </b>
        {s.wall ? (
          <>
            <strong>{s.wall.section}</strong>
            <button className="lagToggle" onClick={s.playing ? s.toggle : s.wall.replay}>
              {s.playing ? "Pause here" : "Slow replay"}
            </button>
          </>
        ) : s.zone === "oral" ? (
          <>
            <strong>
              {!s.oral || s.frame >= 49
                ? "Released"
                : s.frame < 12
                  ? "On tongue"
                  : s.frame < 26
                    ? "Front lifts"
                    : "Back lifts"}
            </strong>
            <button className="lagToggle" onClick={s.playing ? s.toggle : s.replayPress}>
              {s.playing ? "Pause" : "Replay push"}
            </button>
          </>
        ) : byGate ? (
          <>
            <strong>Upper gate</strong>
            <button className="lagToggle" onClick={s.replayThroat}>
              {s.brief && s.playing ? "Pause" : "Slow replay"}
            </button>
          </>
        ) : s.zone === "chest" ? (
          <>
            <strong>{s.phase.breathing.label === "Paused" ? "Breath held" : s.phase.breathing.label}</strong>
            <button
              className="lagToggle"
              onClick={() => s.seek(s.phase.breathing.label === "Paused" ? 84 : 42)}
            >
              {s.phase.breathing.label === "Paused" ? "After swallow" : "Breathing pause"}
            </button>
          </>
        ) : s.throat ? (
          <>
            <strong>{s.phase.cords > 0.99 ? "Folds together" : "Folds apart"}</strong>
            <button className="lagToggle" onClick={() => s.seek(s.phase.cords > 0.99 ? 7 : 42)}>
              {s.phase.cords > 0.99 ? "Before closure" : "During closure"}
            </button>
          </>
        ) : (
          <>
            <strong>
              {s.zone === "route" && s.phase.breathing.label === "Paused"
                ? "Breath held"
                : s.late
                  ? "Late opening"
                  : "Usual opening"}
            </strong>
            {s.frame === end ? (
              <button className="lagToggle" onClick={collect}>
                See filling →
              </button>
            ) : (
              <button className="lagToggle" onClick={() => s.compare(!s.late)}>
                {s.late ? "Try usual" : "Try late opening"}
              </button>
            )}
          </>
        )}
      </div>
    </footer>
  );
}
export function SwallowStatus({ s }: { s: Replay }) {
  const k = s.phase;
  if (s.wall)
    return (
      <div className="swallowStatus">
        <div>
          At this level<b>{s.wall.label}</b>
        </div>
        <div>
          Location<b>{s.wall.section}</b>
        </div>
      </div>
    );
  if (s.filling)
    return (
      <div className="swallowStatus">
        <div>
          Stomach<b>{s.frame === end ? "Received" : s.frame ? "Filling" : "First mouthful"}</b>
        </div>
        <div>
          Outlet flow<b>Starts later</b>
        </div>
      </div>
    );
  return (
    <div className="swallowStatus">
      {(
        [
          [
            "Airway",
            k.airway > 0.7 ? "Protected" : k.cords > 0 ? (s.frame < 30 ? "Closing" : "Opening") : "Open",
          ],
          ...(s.zone === "route" || s.zone === "chest" ? [["Breathing", k.breathing.label]] : []),
          [
            "Upper gate",
            k.upper > 0.9 ? "Open" : k.upper > 0.05 ? (s.frame < 52 ? "Opening" : "Closing") : "Closed",
          ],
          s.throat
            ? ["Vocal folds", k.cords > 0.99 ? "Together" : "Apart"]
            : ["Stomach inlet", k.open > 0.5 ? "Relaxed" : "Closed"],
        ] as const
      ).map(([title, value]) => (
        <div key={title}>
          <span>{title}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}
const airHeight = (frame: number) => 35 - 31 * swallowingBreath(frame / 30).fill;
const volumeLine = Array.from(
  { length: end + 1 },
  (_, i) => (i ? "L" : "M") + i + " " + airHeight(i).toFixed(2),
).join("");
function BreathTrace({ frame }: { frame: number }) {
  return (
    <div className="heldBreath">
      <span>Lung expansion</span>
      <span>Pause</span>
      <svg
        aria-label="Illustrated lung expansion with a pause during the swallow"
        role="img"
        viewBox="0 0 330 40"
      >
        <rect x="24.6" width="37.05" y="0" height="40" rx="4" fill="#fbb67d" opacity=".21" />
        <path d={volumeLine} fill="none" stroke="currentColor" strokeWidth="2.5" />
        <line x1={frame} y1="0" x2={frame} y2="40" stroke="#ebfffd" opacity=".65" />
        <circle cx={frame} cy={airHeight(frame)} r="4.7" fill="#fff" />
      </svg>
    </div>
  );
}
export function SwallowCompare({ s, open, collect }: { s: Replay; open: () => void; collect: () => void }) {
  if (s.filling)
    return (
      <div className="part comparison">
        <div className="heading">
          <h3>Making room</h3>
        </div>
        <p>
          Watch the upper wall expand as each portion enters. Tap the folds or contents to pause and inspect
          them.
        </p>
        <p>
          The gaps between swallows are compressed. The size and number of portions are illustrative. The full
          amount enters the experiment once at 0:00.
        </p>
        <button className="follow" onClick={open}>
          Open stomach at 0:00 →
        </button>
      </div>
    );
  const k = s.phase;
  if (s.wall)
    return (
      <div className="part comparison">
        <div className="heading">
          <h3>One stretch of wall</h3>
        </div>
        <p>
          The amber seam stays at the same level. The pale lining opens around the mouthful. The ring of
          muscle just behind it tightens.
        </p>
        <p>
          Compare Passing with Squeeze, or watch in slow motion. The thicknesses and timing are illustrated.
        </p>
      </div>
    );
  if (s.zone === "chest")
    return (
      <div className="part comparison">
        <div className="heading">
          <h3>Air and food</h3>
        </div>
        <div className="try">
          <button aria-pressed={s.frame === 6} onClick={() => s.seek(6)}>
            Before
          </button>
          <button aria-pressed={s.frame === 42} onClick={() => s.seek(42)}>
            During
          </button>
          <button aria-pressed={s.frame === 84} onClick={() => s.seek(84)}>
            After
          </button>
        </div>
        <p>
          {k.breathing.label === "Paused"
            ? "The airway closes briefly. Watch the diaphragm hold still while the mouthful passes behind the windpipe."
            : s.frame < 30
              ? "Air flows out along the branching tubes. Watch for a brief pause as the mouthful reaches the throat."
              : "The airway opens again. In this example breathing resumes before the mouthful reaches the stomach."}
        </p>
        <button className="entryMoment" onClick={s.replayThroat}>
          {s.brief && s.playing ? "Pause here" : "Replay slowly"}
        </button>
        <BreathTrace frame={s.frame} />
        <button className="follow" onClick={open}>
          Open stomach at 0:00 →
        </button>
      </div>
    );
  if (s.throat)
    return (
      <div className="part comparison">
        <div className="heading">
          <h3>Protecting the airway</h3>
        </div>
        <div className="try">
          <button aria-pressed={s.frame === 7} onClick={() => s.seek(7)}>
            Before
          </button>
          <button aria-pressed={s.frame === 42} onClick={() => s.seek(42)}>
            During
          </button>
          <button aria-pressed={s.frame === 84} onClick={() => s.seek(84)}>
            After
          </button>
        </div>
        <p>
          {s.frame < 12
            ? "The airway is open. The upper gate behind it is closed."
            : s.frame < 30
              ? "The vocal folds draw together as the voice box rises."
              : s.frame < 57
                ? "The epiglottis bends over the voice box and the vocal folds meet. The mouthful passes behind them."
                : s.frame < 75
                  ? "The upper gate lets the mouthful through. The folds part again as the voice box lowers."
                  : "Air can pass again. Choose Slow replay to see the closure at half speed."}
        </p>
        <button className="entryMoment" onClick={() => s.seek(31)}>
          See the folds meet
        </button>
        <p>Timing and tissue motion are illustrative.</p>
        <button className="follow" onClick={s.replayThroat}>
          {s.brief && s.playing ? "Pause here" : "Replay closure slowly"}
        </button>
      </div>
    );
  return (
    <div className="part comparison">
      <div className="heading">
        <h3>Stomach inlet</h3>
      </div>
      <div className="try">
        <button aria-pressed={!s.late} onClick={() => s.compare(false)}>
          Usual
        </button>
        <button aria-pressed={s.late} onClick={() => s.compare(true)}>
          Late opening
        </button>
      </div>
      <p>
        {k.waiting
          ? "The mouthful waits above the inlet. Compare with usual opening at this second."
          : k.arrived
            ? "The mouthful has arrived. Compare the two inlet settings at Entry."
            : k.place < 0
              ? "The windpipe sits in front of the esophagus. Watch the throat as the airway closes."
              : s.late
                ? "This example delays opening. Watch the wall stretch above the inlet."
                : "The inlet relaxes in advance. The contents can pass straight through."}
      </p>
      <button className="entryMoment" onClick={() => s.seek(249)}>
        Compare at 8.3 s
      </button>
      <p>One mouthful before minute zero. The dose counts once.</p>
      <button className="entryMoment" onClick={collect}>
        Watch the stomach fill →
      </button>
      <button className="follow" onClick={open}>
        Open stomach at 0:00 →
      </button>
    </div>
  );
}
