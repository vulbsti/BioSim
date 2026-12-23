import { selectedBranch } from "../body/coronaryLink";
import { coronaryFinding } from "../simulation/prepared";
import { ArteryPanel } from "./ArteryPanel";
import { parseArtery, type Angle, type ArteryPart } from "./coronary";
import { type HeartPart } from "./section";
import { heads, isHead } from "./supports";
import { beatAt } from "../body/beat";
import { valveFor } from "./chambers";
import { ValvePressures } from "./ValvePressures";
import { across, midpoint } from "./valveTiming";
import { ValveDetails } from "./ValveDetails";
import { ValvePanel } from "./ValvePanel";
import type { Snapshot } from "./model";
import { useState, useEffect, useRef, useMemo, type RefObject } from "react";
import {
  ArrowUpRight,
  Info,
  X,
  Pause,
  Play,
  RotateCcw,
  HeartPulse,
  Droplets,
  ChevronRight,
  Activity,
  ArrowRightLeft,
} from "lucide-react";
import { atPhase, VALVES, type Chamber, type HeartCycle, type Valve } from "../simulation/heart";
import { heartPhaseName } from "../physical/heart-motion";
import {
  activities,
  circulation,
  initial,
  drift,
  rooms,
  type View,
  type Settings,
  type Circulation,
} from "./model";
import { Scene, type Clock } from "./Scene";

function ScaleIcon({ name }: { name: View }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {name === "Chest" ? (
        <path d="M8 2v3L3 7l-1 5 3 1 1 8h12l1-8 3-1-1-5-5-2V2M7 9l5 1 5-1m-5 1v5" />
      ) : name === "Chambers" ? (
        <path d="M12 8C8 0 1 7 3 13s8 9 9 9 8-4 9-10-6-10-9-4Zm0 0v13M3 12q4 2 9 0t9 0" />
      ) : name === "Heart" ? (
        <path d="M9 6C4 5 2 10 4 15c2 4 10 7 14 6 4-1 2-11-2-13l1-4-3-1-1 4-1-5-4 1 1 3Zm1 2c1 3-2 4-2 7m3-5c3 1 3 4 5 6m-3-4 4-1" />
      ) : (
        <>
          <ellipse cx="7" cy="16" rx="5.7" ry="4.5" transform="rotate(45 7 16)" />
          <ellipse cx="7" cy="16" rx="2.8" ry="2" transform="rotate(45 7 16)" />
          <path d="M3 12 13 2c5-2 11 5 8 9L11 20M10 10l4-4" />
        </>
      )}
    </svg>
  );
}
function Pose({ i }: { i: number }) {
  return (
    <svg
      viewBox="0 0 32 34"
      width="30"
      height="32"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      strokeWidth="2.3"
      aria-hidden="true"
    >
      <circle cx={[16, 18, 22][i]} cy="5" r="2.9" fill="currentColor" stroke="none" />
      <path
        d={
          [
            "M16 11v10m-6-2v-6q0-3 6-3t6 3v6M12 31l4-10 4 10",
            "M9 19l1-6 6-3 5 6 4 1M16 10l-2 10-5 10m5-10 7 4 2 6",
            "M8 12l6-3 5 2-6 8-4 6-7-2m11-4 8 2 6 8M19 11l4 6 6-4",
          ][i]
        }
      />
    </svg>
  );
}
function Lumen({ radius }: { radius: number }) {
  return (
    <svg
      className="lumen"
      viewBox="0 0 52 52"
      aria-label={Math.round(radius * 100) + " percent diameter remaining"}
    >
      <circle cx="26" cy="26" r="24" fill="#7b342e" stroke="#e87862" strokeWidth="1.5" />
      <circle cx="26" cy="26" r="20.5" fill="#e1a45d" />
      <circle cx="26" cy={6 + 20 * radius} r={20 * radius} fill="#251216" stroke="#ff8a72" strokeWidth="2" />
    </svg>
  );
}

function Experiment({
  snapshot,
  valves,
  settings,
  set,
  model,
  reset,
  view,
  change,
  compare,
  toggle,
}: {
  snapshot?: Snapshot;
  valves?: React.ReactNode;
  settings: Settings;
  set: (s: Settings) => void;
  model: Circulation;
  reset: () => void;
  view: View;
  change: (v: View) => void;
  compare: boolean;
  toggle: () => void;
}) {
  const { demand, supply, capacity, met } = model;
  const short = met < 0.9999;
  const note = short
    ? settings.effort === 0
      ? "Even at rest, this opening limits the modelled supply. Widen it or compare with an open artery."
      : "The muscle needs more blood than this narrowed branch can deliver. Watch the gap to the white mark."
    : capacity < 3 && settings.effort === 0
      ? "Enough blood gets through at rest. Try running to see how much extra flow is available."
      : settings.effort > 0
        ? "The heart needs more blood as it works harder. Try narrowing the artery to limit its supply."
        : "Small vessels can open wider to supply more blood when the heart works harder.";
  return (
    <aside className="experiment">
      <div className="part">
        <div className="heading">
          <h2>Experiment</h2>
          <button title="Reset experiment" aria-label="Reset experiment" onClick={reset}>
            <RotateCcw size={15} />
            Reset
          </button>
        </div>
        <h3>Activity</h3>
        <div className="poses">
          {activities.map((a, i) => (
            <button
              key={a.name}
              aria-pressed={settings.effort === i}
              onClick={() => set({ ...settings, effort: i })}
            >
              <Pose i={i} />
              {a.name}
            </button>
          ))}
        </div>
        {snapshot && (
          <button
            className="snapshot"
            aria-pressed={settings.effort === 3}
            onClick={() => set({ ...settings, effort: 3 })}
          >
            Body · {snapshot.name}
          </button>
        )}
        {valves ?? (
          <>
            {local && (
              <div className="finding">
                <b>{local.name} · what-if</b>
                <span>
                  Straight model. Body returns to the{" "}
                  {local.loss ? local.loss + "% narrowing" : "open branch"}.
                </span>
                {Math.round((1 - model.radius) * 100) !== local.loss && (
                  <button type="button" onClick={() => set({ ...settings, narrowing: local.loss })}>
                    Restore original
                  </button>
                )}
              </div>
            )}
            {example && (
              <div className="finding">
                <b>Fictional LDL {example.ldl} mg/dL</b>
                <span>
                  {example.loss === null
                    ? "No scan. Open by assumption."
                    : "Scan · " + example.loss + "% diameter loss."}{" "}
                  {Math.round((1 - model.radius) * 100) !== exampleLoss
                    ? "Showing a what-if."
                    : "Shape illustrated."}
                </span>
                {Math.round((1 - model.radius) * 100) !== exampleLoss && (
                  <button type="button" onClick={() => set({ ...settings, narrowing: exampleLoss })}>
                    {example.loss === null ? "Restore assumption" : "Restore scan"}
                  </button>
                )}
              </div>
            )}
            <div className="narrow">
              <label htmlFor="narrow">Artery narrowing</label>
              <output>{Math.round((1 - model.radius) * 100)}%</output>
            </div>
            <div className="rangeRow">
              <Lumen radius={model.radius} />
              <div>
                <input
                  id="narrow"
                  type="range"
                  min="0"
                  max="80"
                  step="1"
                  value={Math.round((1 - model.radius) * 100)}
                  aria-valuetext={Math.round((1 - model.radius) * 100) + " percent diameter loss"}
                  onChange={(e) => {
                    if (view !== "Artery") change("Artery");
                    set({ ...settings, narrowing: Number(e.target.value) });
                  }}
                  style={{ backgroundSize: (1 - model.radius) * 125 + "% 100%" }}
                />
                <div className="ends">
                  <span>Open</span>
                  <span>Narrow</span>
                </div>
              </div>
            </div>
            {settings.narrowing > 0 ? (
              <button className="link" onClick={toggle} aria-pressed={compare}>
                <ArrowRightLeft size={15} />
                {compare ? "Return to " + settings.narrowing + "% narrowing" : "Compare with open artery"}
              </button>
            ) : (
              <button className="link" onClick={() => change(view === "Artery" ? "Heart" : "Artery")}>
                {view === "Artery" ? "Back to heart" : "Look inside the artery"}
                <ChevronRight size={15} />
              </button>
            )}
          </>
        )}
      </div>
      {!valves && (
        <div className={"part supply " + (short ? "short" : "")}>
          <div className="heading">
            <h3>Blood supply</h3>
            <strong>{short ? Math.min(99, Math.round(100 * met)) + "% of need" : "Meets need"}</strong>
          </div>
          <div className="meter" title="Blood delivered (bar) and demand (white mark), relative to rest">
            <div style={{ width: (supply / 4) * 100 + "%" }} />
            <i style={{ left: (demand / 4) * 100 + "%" }} />
          </div>
          <div className="ends">
            <span>Flow {supply.toFixed(1)}×</span>
            <span>Need {demand.toFixed(1)}×</span>
          </div>
          <p aria-live="polite">
            {compare ? "Same activity, with the artery fully open. Switch back to compare the supply." : note}
          </p>
        </div>
      )}
    </aside>
  );
}

function Wave({ data }: { data: Float32Array }) {
  const max = Math.max(...data),
    min = Math.min(...data);
  const d = Array.from(
    { length: data.length + 1 },
    (_, i) =>
      (i ? "L" : "M") +
      ((1000 * i) / data.length).toFixed(1) +
      " " +
      (49 - (43 * (data[i % data.length] - min)) / (max - min)).toFixed(1),
  ).join(" ");
  return (
    <svg className="wave" viewBox="0 0 1000 56" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="under" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".24" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + "V56H0Z"} fill="url(#under)" />
      <path d={d} strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor" />
    </svg>
  );
}
function direction(trace: Float32Array, pos: number) {
  const delta = atPhase(trace, pos + 0.015) - atPhase(trace, pos);
  return Math.abs(delta) < 0.05 ? "Holding" : delta > 0 ? "Filling up" : "Emptying";
}
function Transport({
  room,
  clock,
  cycle,
  model,
  speed,
  setSpeed,
  paused,
  setPaused,
}: {
  room: Chamber;
  clock: Clock;
  cycle: HeartCycle;
  model: Circulation;
  speed: number;
  setSpeed: (n: number) => void;
  paused: boolean;
  setPaused: (p: boolean) => void;
}) {
  const rail = useRef<HTMLInputElement>(null),
    reading = useRef<HTMLElement>(null),
    phaseName = useRef<HTMLSpanElement>(null);
  const [volume, setVolume] = useState(true);
  const trace = volume ? cycle.volume[room] : cycle.pressure[room];
  const plot = useMemo(() => <Wave data={trace} />, [trace]);
  useEffect(() => {
    let last = performance.now(),
      id = 0;
    const draw = (now: number) => {
      if (document.hidden) {
        last = now;
        id = requestAnimationFrame(draw);
        return;
      }
      const dt = paused ? 0 : Math.max(0, Math.min(0.12, (now - last) / 1000)) * speed;
      last = now;
      const next = clock.phase + (dt * model.point.heartRate) / 60;
      clock.travel += drift(clock.phase, next, cycle, model);
      clock.phase = next % 1;
      clock.breath = (clock.breath + (dt * model.point.breaths) / 60) % 1;

      const pos = clock.phase;
      if (rail.current) rail.current.value = String(Math.round(pos * 1000));
      if (reading.current)
        reading.current.textContent = Math.round(atPhase(trace, pos)) + (volume ? " mL" : " mmHg");
      if (phaseName.current) {
        const stage = heartPhaseName(cycle, pos);
        phaseName.current.textContent =
          room === "lv"
            ? {
                "Isovolumic contraction": "Building pressure",
                Ejection: "Pumping out",
                "Isovolumic relaxation": "Relaxing",
                Filling: "Filling up",
                "Atrial contraction": "Finishing the fill",
              }[stage]
            : direction(cycle.volume[room], pos);
      }
      // Advance the beat once, then sample the surfaces, valves and
      // numbers together. Independent animation loops can differ by a frame.
      id = requestAnimationFrame(draw);
      clock.listeners.forEach((render) => render());
    };
    draw(last);
    return () => cancelAnimationFrame(id);
  }, [paused, speed, clock, model, cycle, trace, volume, room]);
  function pauseAt(v: number) {
    setPaused(true);
    const phase = Math.min(0.999, v / 1000);
    clock.travel += drift(clock.phase, phase, cycle, model);
    clock.breath =
      (1 + clock.breath + ((phase - clock.phase) * model.point.breaths) / model.point.heartRate) % 1;
    clock.phase = phase;
  }
  return (
    <footer>
      <div className="transport">
        <button className="pause" title={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)}>
          {paused ? <Play fill="currentColor" /> : <Pause fill="currentColor" />}
        </button>
        <div className="speeds">
          {[0.1, 0.5, 1].map((n) => (
            <button key={n} aria-pressed={n === speed} onClick={() => setSpeed(n)}>
              {n}×
            </button>
          ))}
        </div>
      </div>
      <div className="timeline">
        <div className="plot">
          {plot}
          <input
            type="range"
            aria-label="Scrub one heartbeat"
            min="0"
            max="1000"
            step="1"
            ref={rail}
            onPointerDown={() => setPaused(true)}
            onChange={(e) => pauseAt(Number(e.target.value))}
          />
        </div>
        <div className="ends">
          <span>0 s</span>
          <span>One heartbeat · drag to inspect</span>
          <span>{(60 / model.point.heartRate).toFixed(2)} s</span>
        </div>
      </div>
      <div className="readout">
        <button title="Switch between volume and pressure" onClick={() => setVolume(!volume)}>
          {rooms[room].label} <ArrowRightLeft size={12} />
        </button>
        <b ref={reading} />
        <span ref={phaseName} />
      </div>
    </footer>
  );
}
function About({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  return (
    <dialog
      ref={dialog}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <article>
        <div className="heading">
          <h2>How this works</h2>
          <button autoFocus onClick={() => dialog.current?.close()} aria-label="Close">
            <X />
          </button>
        </div>
        <p>
          Explore a fictional adult at three levels. Drag the anatomy to turn it. Switch to slow motion or
          drag the curve to freeze the pump mid-beat. Press Space to play or pause.
        </p>
        <h3>Try the same artery at rest and on a run</h3>
        <p>
          Set narrowing to 60%. Start at rest, then run. The white line marks the heart muscle’s need. The bar
          shows what one branch can deliver, in multiples of resting flow. Compare with the open artery at the
          same effort.
        </p>
        <h3>What is simulated?</h3>
        <p>
          Three synthetic steady activity settings drive a four-chamber pressure and volume model. The line
          follows the selected chamber, starting with the left ventricle. Click its label to switch between
          volume and pressure. Move the cut from the filling valves toward the outlets and the outer surface.
          Select a structure to keep it in place and fade the rest. Blood volumes shows the changing shapes of
          the four blood spaces separately. In the cut, the red left side and burgundy right side stay filled
          even when the valves close. Watch for a brighter current through an open valve. Its brightness
          follows the pressure difference. The readout gives the model volume. Wall motion, local swirls,
          paths and colors are illustrations. The inner ridges, called trabeculae carneae, illustrate the
          different textures of the two ventricles. Use the magnifier beside a valve. Look down from the
          atrium for a filling valve, or back into the ventricle from the artery for an outlet. The leaflet
          edges, cords and short surrounding passage are reconstructed from atlas landmarks. Tap a structure
          to fade its neighbors and temporarily clear the current. The edges meet in the closed pose. A short
          transition inside each flow interval illustrates motion. The pressure difference sets the valve
          state in this model. Pressures are rounded for display. See the{" "}
          <a
            href="https://www.heart.org/en/health-topics/heart-valve-problems-and-disease/about-heart-valves"
            target="_blank"
            rel="noreferrer"
          >
            American Heart Association guide to valves
          </a>
          . The 2D fallback shows simplified shapes. The dark region on the heart is an illustrative
          territory.
        </p>
        <p>
          This is an enlarged, hypothetical segment. Drag the wall slider to reveal the layers. Cross section
          opens the tightest point. From inside looks down the channel. The speed ratio compares mean speeds
          at two areas along the same branch. Cells are enlarged and any cells in the removed half are hidden.
          See{" "}
          <a href="https://www.ncbi.nlm.nih.gov/books/NBK534258/" target="_blank" rel="noreferrer">
            artery wall and plaque
          </a>
          .
        </p>
        <p>
          Narrowing means loss of diameter. Flow can rise to four times resting flow in the open example. A
          simplified resistance model caps delivery, while pump output stands in for demand. Cells are
          enlarged and slowed. Their speed through a tight spot can rise even as total delivery falls.
        </p>
        <p>
          This is an educational model with illustrative constants. It cannot predict symptoms or diagnose
          disease. Local supply does not feed back into the pump.{" "}
          <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5856234/" target="_blank" rel="noreferrer">
            Read about coronary flow reserve ↗
          </a>
        </p>
        <p>
          Reference anatomy adapted from BodyParts3D, © The Database Center for Life Science.{" "}
          <a href="/ATTRIBUTION.md" target="_blank" rel="noreferrer">
            Credits and licences ↗
          </a>
        </p>
      </article>
    </dialog>
  );
}
const intro = {
  Heart: [
    "The heart",
    "Each squeeze sends blood around the body. The heart muscle needs its own blood supply, too.",
  ],
  Chambers: [
    "Inside the heart",
    "Blue shows blood headed for the lungs. Red shows blood returning to the heart for its next trip around the body.",
  ],
  Chest: [
    "The chest",
    "The heart sits between the lungs. Watch the rhythm of a breath against the much faster heartbeat.",
  ],
  Artery: [
    "Coronary artery",
    "This branch feeds the heart muscle. Watch blood cells move through the opening as you narrow it.",
  ],
};
function AnatomyNote({ focus, room }: { focus: HeartPart; room: Chamber }) {
  let label = "Inside the heart",
    note: string = rooms[room].note;
  if (focus === "wall") {
    label = "Muscle wall";
    note = "The wall thickens inward as the ventricles squeeze. The central wall separates the two pumps.";
  } else if (focus === "ridges") {
    label = "Muscle ridges";
    note =
      "Follow the ridges as the wall contracts. The right ventricle has thicker bands. The left has a finer mesh.";
  } else if (focus === "supports") {
    label = "Papillary muscles";
    note =
      "These muscles tighten the pale cords when the ventricles squeeze. They keep the filling valves from turning inside out.";
  } else if (isHead(focus)) {
    label = heads[focus].name;
    note = heads[focus].note;
  } else if (focus) {
    if (focus === "la" || focus === "ra" || focus === "lv" || focus === "rv") label = rooms[focus].label;
    else {
      label = focus[0].toUpperCase() + focus.slice(1) + " valve";
      note =
        "Blood moves from the " +
        across[focus][2].toLowerCase() +
        " to the " +
        across[focus][3].toLowerCase() +
        ". " +
        (focus === "tricuspid" || focus === "mitral"
          ? "The pale cords support the leaflets as they close."
          : "Select Inspect ejection to expose this outlet.");
    }
  }
  return (
    <>
      <h1>{label}</h1>
      <p>{note}</p>
    </>
  );
}

const inputQuery = new URLSearchParams(location.search);
const local = selectedBranch(inputQuery);
const example =
  !local && inputQuery.get("case") === "run" ? coronaryFinding(inputQuery.get("compare")) : null;
const exampleLoss = local?.loss ?? example?.loss ?? 0;
// Once a visitor changes the straight section, the Pulse hash owns it.
// The original Body link remains a way back to the chosen bend and beat.
const startVessel = parseArtery(
  local && location.hash === "#artery"
    ? "#artery/" + local.loss + "/" + (local.inside ? "inside" : "length") + "/" + local.part
    : location.hash,
);
const bodyBeat = beatAt(inputQuery);
const chamberView = inputQuery.get("view")?.split("~");
const chamberFromBody = chamberView?.[0] === "chambers" ? chamberView[2] : chamberView?.[1];
const initialValve = VALVES.find((k) => location.hash === "#" + k);
export default function Pulse() {
  const linked = new URLSearchParams(location.search).has("case");
  const [snapshot, bind] = useState<Snapshot>();
  const [view, setView] = useState<View>(
      startVessel.active ? "Artery" : initialValve || location.hash === "#chambers" ? "Chambers" : "Heart",
    ),
    [settings, setSettings] = useState<Settings>({
      effort: linked ? 3 : 0,
      narrowing:
        startVessel.active && /^#artery\/\d{1,2}(?:\/|$)/.test(location.hash)
          ? startVessel.loss
          : exampleLoss,
    }),
    [compare, toggle] = useState(false);
  const [paused, setPaused] = useState(
      () =>
        bodyBeat !== undefined || !!initialValve || matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [speed, setSpeed] = useState(location.hash === "#chambers" ? 0.1 : 1),
    [reset, setReset] = useState(0);
  const [cycles, setCycles] = useState<HeartCycle[]>([]),
    [failed, setFailed] = useState(false);
  const [room, setRoom] = useState<Chamber>(
    initialValve === "pulmonary" || initialValve === "tricuspid"
      ? "rv"
      : bodyBeat !== undefined &&
          (chamberFromBody === "ra" || chamberFromBody === "rv" || chamberFromBody === "la")
        ? chamberFromBody
        : "lv",
  );
  const [direction, changeDirection] = useState<Angle>(startVessel.angle);
  const [position, moveInside] = useState(startVessel.position ?? 0);
  const [arteryFocus, mark] = useState<ArteryPart | null>(startVessel.part);
  const loss = compare ? 0 : settings.narrowing;
  const vesselPart = loss === 0 && (arteryFocus === "plaque" || arteryFocus === "cap") ? null : arteryFocus;
  const selectVessel = (key: ArteryPart | null) => mark(key === vesselPart ? null : key);
  const [volumes, setVolumes] = useState(false);
  const [focus, setFocus] = useState<HeartPart>(null);
  const [showOpening, reveal] = useState<{ key: Valve } | null>(null);
  useEffect(() => {
    setVolumes(false);
    setFocus(null);
  }, [view, reset]);
  function select(id: HeartPart) {
    setFocus(id === focus ? null : id);
    if (!id || id === "supports" || id === "ridges" || id === "wall") return;
    if (isHead(id)) setRoom(heads[id].room);
    else if (id === "mitral" || id === "aortic") setRoom("lv");
    else if (id === "pulmonary" || id === "tricuspid") setRoom("rv");
    else setRoom(id);
  }
  function choose(id: Chamber) {
    select(id);
  }
  const [step, setStep] = useState(0);
  const [lens, enlarge] = useState<Valve | null>(null),
    [available, setAvailable] = useState(false);
  const valve = view === "Chambers" && available ? lens : null;
  const [selectedDetail, pickDetail] = useState(0);
  const detail = valve ? selectedDetail : 0;
  const selectDetail = (i: number) => pickDetail((old) => (old === i ? 0 : i));
  const cycle = cycles[settings.effort];
  const opened = useRef(false);
  useEffect(() => {
    if (initialValve && available && cycle && !opened.current) {
      opened.current = true;
      if (view === "Chambers") {
        const t = midpoint(cycle, initialValve);
        if (bodyBeat === undefined && t !== null) inspectPhase(t);
        inspectValve(initialValve);
      }
    }
  }, [available, cycle]);
  useEffect(() => {
    if (!available) return;
    const hash =
      view === "Artery"
        ? "artery/" +
          loss +
          "/" +
          direction +
          (vesselPart ? "/" + vesselPart : "") +
          (direction === "inside" && position ? "/at" + position : "")
        : (valve ?? (view === "Chambers" ? "chambers" : ""));
    if (location.hash.slice(1) !== hash)
      history.replaceState(null, "", location.pathname + location.search + (hash ? "#" + hash : ""));
  }, [valve, view, available, loss, direction, vesselPart, position]);
  function inspectValve(k: Valve) {
    setPaused(true);
    enlarge(k);
    pickDetail(0);
    setSpeed(0.1);
    if (matchMedia("(max-width:960px)").matches)
      requestAnimationFrame(() => document.querySelector(".intro")?.scrollIntoView({ block: "start" }));
  }
  function explore(n: number) {
    setStep(n);
    changeDirection("length");
    moveInside(0);
    mark(null);
    toggle(false);
    setPaused(matchMedia("(prefers-reduced-motion: reduce)").matches);
    setSpeed(1);
    setSettings({ effort: n === 1 ? 0 : 2, narrowing: n === 3 ? 0 : 60 });
    setView(n !== 1 ? "Heart" : "Artery");
    setReset((x) => x + 1);
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const clock = useRef<Clock>({
    phase: Math.min(0.999, bodyBeat ?? 0),
    travel: 0,
    breath: 0,
    listeners: new Set(),
  }).current;
  const model = useMemo(
    () =>
      circulation(
        compare ? { ...settings, narrowing: 0 } : settings,
        settings.effort === 3 ? snapshot : undefined,
      ),
    [settings, compare, snapshot],
  );

  useEffect(() => {
    const worker = new Worker(new URL("./cycles.worker.ts", import.meta.url), { type: "module" });
    worker.postMessage(location.search);
    worker.onmessage = ({ data }) => {
      if (data.point) bind(data.point);
      setCycles((old) => {
        const next = old.slice();
        next[data.i] = data.cycle;
        return next;
      });
    };
    worker.onerror = () => setFailed(true);
    function key(e: KeyboardEvent) {
      if (e.code === "Space" && !dialog.current?.open && e.target === document.body) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    }
    window.addEventListener("keydown", key);
    return () => {
      worker.terminate();
      window.removeEventListener("keydown", key);
    };
  }, []);
  function inspectPhase(phase: number) {
    setPaused(true);
    clock.travel += drift(clock.phase, phase, cycle, model);
    clock.breath =
      (1 + clock.breath + ((phase - clock.phase) * model.point.breaths) / model.point.heartRate) % 1;
    clock.phase = phase;
  }
  function seek(phase: number, k: Valve) {
    inspectPhase(phase);
    if (!valve) {
      setFocus(null);
      reveal({ key: k });
      if (matchMedia("(max-width:960px)").matches)
        requestAnimationFrame(() => document.querySelector(".scene")?.scrollIntoView({ block: "center" }));
    }
  }
  function update(next: Settings) {
    setStep(0);
    toggle(false);
    setSettings(next);
  }
  function clear() {
    if (step) setView("Heart");
    setRoom("lv");
    changeDirection("length");
    moveInside(0);
    mark(null);
    setFocus(null);
    enlarge(null);
    update(linked ? { effort: 3, narrowing: exampleLoss } : initial);
    Object.assign(clock, { phase: 0, travel: 0, breath: 0 });
    setSpeed(1);
    setReset((n) => n + 1);
  }
  return (
    <div className={"lab pulseLab" + (valve ? " enlarged" : "")}>
      <header>
        <div className="brand">
          <img src={new URL("../../web/pulse/mark.svg", import.meta.url).href} alt="" />
          BioSim
        </div>
        <nav aria-label="Scale">
          {(["Chest", "Heart", "Chambers", "Artery"] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => {
                setStep(0);
                enlarge(null);
                setView(v);
              }}
              aria-pressed={v === view}
            >
              <ScaleIcon name={v} />
              {v}
            </button>
          ))}
        </nav>
        <div className="tools">
          <a href={"/body/" + location.search}>
            Body <ArrowUpRight size={16} />
          </a>
          <button onClick={() => dialog.current?.showModal()} title="How this works">
            <Info size={19} />
            <span>Guide</span>
          </button>
        </div>
      </header>
      <main>
        <section
          className={view === "Artery" ? "intro coronary" : view === "Chambers" ? "intro inside" : "intro"}
        >
          <div className="eyebrow">
            <i />
            {view === "Artery"
              ? local
                ? "Straight model · what-if"
                : example?.loss && example.loss === loss
                  ? "Fictional scan"
                  : "Coronary · what-if"
              : "Circulation"}
          </div>
          {valve ? (
            <>
              <ValveDetails valve={valve} part={detail} select={selectDetail} />
              <button className="valveBack" onClick={() => enlarge(null)}>
                ← All chambers
              </button>
            </>
          ) : (
            <>
              {view === "Artery" ? (
                <ArteryPanel
                  position={position}
                  branch={local?.name}
                  part={vesselPart}
                  select={selectVessel}
                  mode={direction}
                  model={model}
                />
              ) : view === "Chambers" ? (
                volumes ? (
                  <>
                    <h1>Blood volumes</h1>
                    <p>
                      Each shape follows the volume of blood in that chamber. Arrows mark the open valves.
                    </p>
                  </>
                ) : (
                  <AnatomyNote focus={focus} room={room} />
                )
              ) : (
                <>
                  <h1>{intro[view][0]}</h1>
                  <p>{intro[view][1]}</p>
                </>
              )}
              {view === "Chambers" && (
                <div className="legend" aria-label="Choose a chamber">
                  {(Object.keys(rooms) as Chamber[]).map((id) => (
                    <button key={id} aria-pressed={room === id} onClick={() => choose(id)}>
                      {rooms[id].label}
                    </button>
                  ))}
                </div>
              )}
              {view === "Chambers" && available && !volumes && (
                <div className="heartParts" aria-label="Select heart structures">
                  {(["wall", "supports", "ridges", ...valveFor(room)] as const).map((key) => (
                    <button key={key} aria-pressed={focus === key} onClick={() => select(key)}>
                      {key === "supports" ? "Supports" : key === "ridges" ? "Ridges" : key}
                    </button>
                  ))}
                  {focus && (
                    <button aria-label="Clear heart selection" onClick={() => select(null)}>
                      <X size={15} />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
          {view === "Artery" ? null : valve && cycle ? (
            <ValvePressures {...{ cycle, clock, valve }} />
          ) : (
            <div className="metrics">
              <div>
                <h3>
                  <HeartPulse size={17} />
                  Heart rate
                </h3>
                <b>{model.point.heartRate}</b> bpm
              </div>
              <div>
                <h3>
                  <Droplets size={17} />
                  Blood pumped
                </h3>
                <b>{model.output.toFixed(1)}</b> L/min
              </div>
              {view === "Chest" && (
                <div>
                  <h3>
                    <Activity size={17} />
                    Breathing
                  </h3>
                  <b>{model.point.breaths}</b> /min
                </div>
              )}
            </div>
          )}
          {view === "Chambers" ? null : step === 0 ? (
            <button className="start" onClick={() => explore(1)}>
              <Play size={14} fill="currentColor" />
              Try a narrowed artery
            </button>
          ) : (
            <div className="path">
              <div className="heading">
                <small>Walkthrough {step} / 3</small>
                <button aria-label="End walkthrough" onClick={clear}>
                  <X size={16} />
                </button>
              </div>
              <p>
                {
                  [
                    "",
                    "At rest, even this smaller opening lets enough blood through. What if you run?",
                    "Demand rises. A patch on the heart darkens where the model shows a shortfall.",
                    "Same run, open artery. The branch can now meet demand.",
                  ][step]
                }
              </p>
              <button className="link" onClick={() => (step < 3 ? explore(step + 1) : clear())}>
                {["", "Start running", "Open the artery", "Finish"][step]}
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </section>
        {cycle ? (
          <Scene
            {...{ direction, changeDirection, position, moveInside, vesselPart, selectVessel }}
            valve={valve}
            detail={detail}
            selectDetail={selectDetail}
            available={setAvailable}
            room={room}
            choose={choose}
            select={select}
            focus={focus}
            showOpening={showOpening}
            volumes={volumes}
            setVolumes={setVolumes}
            model={model}
            view={view}
            clock={clock}
            cycle={cycle}
            reset={reset}
            change={(v) => {
              setStep(0);
              enlarge(null);
              setView(v);
            }}
          />
        ) : (
          <div className="waiting">
            {failed ? "Could not load the simulation. Reload to retry." : "Preparing a heartbeat…"}
          </div>
        )}
        {view === "Artery" && cycle && (
          <div className="branchQuick">
            <label htmlFor="localNarrow">
              {example && example.loss === loss
                ? "Scan"
                : example?.loss === null && loss === 0
                  ? "Assumed"
                  : "What-if"}{" "}
              · {loss}% narrower
            </label>
            <small>{Math.round(100 * model.met)}% of need</small>
            <input
              type="range"
              id="localNarrow"
              aria-label="Branch diameter loss"
              min="0"
              max="80"
              step="1"
              value={loss}
              onChange={(e) => update({ ...settings, narrowing: Number(e.target.value) })}
              style={{ backgroundSize: loss * 1.25 + "% 100%" }}
            />
            <button
              type="button"
              onClick={() => {
                setStep(0);
                if (compare) toggle(false);
                else if (loss === 0) update({ ...settings, narrowing: exampleLoss || 60 });
                else toggle(true);
              }}
            >
              {compare
                ? "Restore " + settings.narrowing + "%"
                : loss === 0
                  ? local?.loss
                    ? "Try " + local.loss + "%"
                    : exampleLoss
                      ? "Show scan"
                      : "Try 60%"
                  : "Open fully"}
            </button>
          </div>
        )}
        <Experiment
          snapshot={snapshot}
          valves={
            view === "Chambers" && cycle ? (
              <ValvePanel {...{ cycle, room, clock, seek, available, valve, inspectValve }} />
            ) : undefined
          }
          model={model}
          settings={settings}
          set={update}
          reset={clear}
          view={view}
          change={(v) => {
            setStep(0);
            enlarge(null);
            setView(v);
          }}
          compare={compare}
          toggle={() => {
            setStep(0);
            toggle(!compare);
          }}
        />
      </main>
      {cycle && (
        <Transport
          room={view === "Chambers" ? room : "lv"}
          {...{ clock, cycle, model, speed, setSpeed, paused, setPaused }}
        />
      )}
      <About dialog={dialog} />
    </div>
  );
}
