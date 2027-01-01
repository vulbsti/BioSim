import { BeatSlider } from "./BeatSlider";
import { inletRoom } from "../pulse/atrialInlets";
import { heartBandAt } from "./heartBandStudy";
import { myocyteLabel } from "./myocyteStudy";
import { leafletGroup } from "../pulse/valveParts";
import { isHead, heads, supportedLeaves, type Head } from "../pulse/supports";
import { Play, Pause, ChevronDown } from "lucide-react";
import { returnViews, viewsInHeart } from "./heartVisit";
import { rideClock, rideRoom } from "./ventricularPassage";
import { showBeatTrace, rideReading } from "./beatTrace";
import type { RefObject } from "react";
import type { HeartCycle } from "../simulation/heart";
import type { Study } from "./depth";
import type { Breath } from "./breathing";
import { companion, pairSample } from "./lungNeighbours";
import { pulmonaryBranch } from "./pulmonaryBranches";
import { variant } from "./depth";
import { atrialFlow } from "./atrialView";
import { lungFlowAt } from "./pulmonaryFlow";
import { outflowAt } from "./arterialCycle";
import { across } from "../pulse/valveTiming";
import { localHeartReading, valveIn, valvePressure, carriesMeal } from "./chamberSection";
import type { MealBlood } from "./mealBlood";
import { atPhase } from "../simulation/heart";
import { bloodRoom, volumeStop, type Ventricle } from "./ventricularBlood";
import { transport } from "./beat";
import type { Valve } from "../simulation/heart";

export function ValvePressure({ valve }: { valve: Valve }) {
  const [, , before, after] = across[valve];
  return (
    <div
      className="valvePressure"
      data-pressure-at={valve}
      role="group"
      aria-label={"Pressure on either side of the " + valve + " valve in mmHg"}
    >
      <div>
        <span>{before}</span>
        <b>–</b>
        <i aria-hidden="true" />
      </div>
      <div className="pressureState">
        <span>mmHg</span>
        <strong />
      </div>
      <div>
        <span>{after}</span>
        <b>–</b>
        <i aria-hidden="true" />
      </div>
    </div>
  );
}
function updatePressures(el: HTMLElement, c: HeartCycle, t: number, k: Valve) {
  const { before, after, open } = valvePressure(c, t, k);
  const digits = Math.abs(before - after) < 0.1 ? 2 : 1;
  const peak = c.summary.peak;
  const full =
    k === "mitral" || k === "aortic"
      ? Math.max(peak.lv, peak.aorta)
      : Math.max(peak.rv, peak.pulmonaryArtery);
  const stage = open ? "Open" : "Closed";
  if (el.dataset.state !== stage) {
    el.dataset.state = stage;
    el.querySelector("strong")!.textContent = stage;
  }
  el.querySelectorAll("b").forEach((b, i) => {
    const v = i ? after : before;
    const text = v.toFixed(digits);
    if (b.textContent !== text) b.textContent = text;
    const style = b.parentElement!.style;
    const fraction = String(Math.min(1, Math.max(0, v / full)));
    if (style.getPropertyValue("--pressure-fill") !== fraction)
      style.setProperty("--pressure-fill", fraction);
  });
}
export function updateChamberControl(
  label: HTMLDivElement | null,
  cycle: HeartCycle,
  phase: number,
  key: string,
  air?: Breath,
) {
  if (!label) return;
  label.dataset.phase = String(phase);
  const slider = label.querySelector<HTMLInputElement>(".beatTrace input")!;
  const ride = rideRoom(label.dataset.ride ?? "");
  if (ride) {
    const { x, location, site } = rideClock(cycle, ride).at(phase);
    showBeatTrace(label, cycle, phase, site);
    label.dataset.arrived = String(site === "aorta" || site === "pulmonaryArtery");
    const place = label.querySelector(".cellPlace");
    if (place && place.textContent !== location) place.textContent = location;
    const info = rideReading(cycle, phase, site);
    const status = location + " · " + info.label + " · " + info.stage + " · " + info.amount;
    if (slider.getAttribute("aria-valuetext") !== status) {
      label.dataset.stage = info.stage;
      label.querySelector("small")!.textContent = info.label;
      label.querySelector("strong")!.textContent = info.stage;
      const value = label.querySelector("output")!;
      value.textContent = info.amount;
      value.title = status;
      slider.setAttribute("aria-valuetext", status);
    }
    slider.value = String(Math.round(x * 1000));
    return;
  }
  showBeatTrace(label, cycle, phase, key);
  const sample = valveIn(label.dataset.valve ?? "");
  let passing = "";
  if (sample) {
    const meter = label.closest(".bodyScene")?.querySelector<HTMLElement>(".valvePressure");
    if (meter && meter.dataset.pressureAt === sample) updatePressures(meter, cycle, phase, sample);
    const rate = Math.round(transport(cycle, sample, phase).flux);
    const num = label.querySelector(".valveRates b")!;
    if (num.textContent !== String(rate)) num.textContent = String(rate);
    passing = " · " + sample + " flow " + rate + " mL/s";
  }
  const held = label.querySelector<HTMLElement>(".insideVolume");
  if (held) {
    const side =
      held.dataset.side === "la" || held.dataset.side === "ra" || held.dataset.side === "rv"
        ? held.dataset.side
        : "lv";
    const volume = String(Math.round(atPhase(cycle.volume[side], phase)));
    const num = held.querySelector("em")!;
    if (num.textContent !== volume) num.textContent = volume;
    passing += " · " + volume + (side.endsWith("a") ? " mL in the atrium" : " mL in the ventricle");
  }
  const stops = label.querySelector<HTMLElement>(".ventricleStops");
  if (stops) {
    const side = stops.dataset.side === "rv" ? "rv" : "lv";
    stops.querySelectorAll<HTMLButtonElement>("button").forEach((button, index) => {
      const { amount, phase: at } = volumeStop(cycle, side, index === 0);
      const number = button.querySelector("b")!;
      const value = String(Math.round(amount));
      if (number.textContent !== value) {
        number.textContent = value;
        button.setAttribute("aria-description", value + " mL");
      }
      if (button.dataset.at !== String(at)) button.dataset.at = String(at);
      const active = Math.abs(phase - at) < 0.0007;
      if (button.getAttribute("aria-pressed") !== String(active))
        button.setAttribute("aria-pressed", String(active));
    });
    const label = stops.querySelector("[data-volume-change]") ?? stops.querySelector("i");
    if (label) {
      const pumped = Math.round(cycle.summary.endDiastolic[side] - cycle.summary.endSystolic[side]);
      const text =
        label.hasAttribute("data-ejected") ||
        stops.dataset.blood === "selected" ||
        Math.abs(phase - volumeStop(cycle, side, false).phase) < 0.0007
          ? pumped + " mL to " + (side === "lv" ? "body" : "lungs")
          : "Cells enlarged";
      if (label.textContent !== text) label.textContent = text;
    }
  }
  const flow = sample || stops ? null : label.querySelector(".flowRates");
  if (flow?.classList.contains("atriumRates")) {
    const { inflow, outflow, volume } = atrialFlow(cycle, phase, flow.hasAttribute("data-right"));
    const a = Math.round(inflow.flux),
      b = Math.round(outflow.flux),
      amount = Math.round(volume) + " mL";
    const stage =
      Math.abs(inflow.flux - outflow.flux) < 0.1
        ? "Holding"
        : inflow.flux > outflow.flux
          ? "Filling"
          : "Emptying";
    const status = stage + " · " + amount + " · In " + a + " mL/s · Out " + b + " mL/s";
    if (
      slider.getAttribute("aria-valuetext") !== status ||
      label.querySelector("small")!.textContent !== "Atrial volume"
    ) {
      label.dataset.stage = stage;
      label.querySelector("strong")!.textContent = stage;
      label.querySelector("output")!.textContent = amount;
      label.querySelector("small")!.textContent = "Atrial volume";
      slider.setAttribute("aria-valuetext", status);
      const numbers = flow.querySelectorAll("b");
      numbers[0].textContent = String(a);
      numbers[1].textContent = String(b);
    }
    slider.value = String(Math.round(phase * 1000));
    return;
  }
  if (flow?.classList.contains("lungRates")) {
    const { valve, lungs, returnFlow, pressure } = lungFlowAt(cycle, phase);
    const p = Math.round(pressure),
      stage = valve.flux > 0.1 ? "Ejecting" : "Closed";
    if (air && flow.hasAttribute("data-breath")) {
      flow.setAttribute("data-breath", String(air.phase));
      const name = flow.querySelector("em")!;
      const numbers = flow.querySelectorAll("b");
      const direction = air.label === "Inhale" ? "Air in" : air.label === "Exhale" ? "Air out" : "Air";
      if (name.textContent !== direction) name.textContent = direction;
      numbers[0].textContent = Math.abs(air.flow).toFixed(2);
      numbers[1].textContent = String(Math.round(lungs.flux));
      const status =
        air.label +
        " · " +
        numbers[0].textContent +
        " L/s · Pulmonary flow " +
        numbers[1].textContent +
        " mL/s";
      label.dataset.stage = stage;
      label.querySelector("strong")!.textContent = stage;
      label.querySelector("output")!.textContent = p + " mmHg";
      slider.setAttribute("aria-valuetext", status);
      slider.value = String(Math.round(phase * 1000));
      return;
    }
    const remaining = flow.hasAttribute("data-ventricle");
    const numbers = [
      Math.round(valve.flux),
      Math.round(lungs.flux),
      remaining ? Math.round(atPhase(cycle.volume.rv, phase)) : Math.round(returnFlow.flux),
    ];
    const status =
      stage +
      " · " +
      p +
      " mmHg · Valve " +
      numbers[0] +
      " mL/s · Lungs " +
      numbers[1] +
      " mL/s" +
      (remaining
        ? " · Right ventricle " + numbers[2] + " mL"
        : flow.hasAttribute("data-outlet")
          ? ""
          : " · Return " + numbers[2] + " mL/s");
    if (slider.getAttribute("aria-valuetext") !== status) {
      label.dataset.stage = stage;
      label.querySelector("strong")!.textContent = stage;
      label.querySelector("output")!.textContent = p + " mmHg";
      slider.setAttribute("aria-valuetext", status);
      flow.querySelectorAll("b").forEach((b, i) => (b.textContent = String(numbers[i])));
    }
    slider.value = String(Math.round(phase * 1000));
    return;
  }
  if (flow || label.hasAttribute("data-supply")) {
    const x = outflowAt(cycle, phase);
    const a = Math.round(x.valve.flux),
      b = Math.round(x.beds.flux),
      p = Math.round(x.pressure);
    const status = !flow
      ? x.state + " · " + p + " mmHg"
      : x.state + " · " + p + " mmHg · Valve " + a + " mL/s · To tissues " + b + " mL/s";
    if (slider.getAttribute("aria-valuetext") !== status) {
      slider.setAttribute("aria-valuetext", status);
      label.dataset.stage = x.state;
      label.querySelector("strong")!.textContent = x.state === "Stretching" ? "Stretch" : "Recoil";
      label.querySelector("output")!.textContent = p + " mmHg";
      if (flow) flow.querySelector("b")!.textContent = a + "";
      if (flow) flow.querySelectorAll("b")[1].textContent = b + "";
    }
    slider.value = String(Math.round(phase * 1000));
    return;
  }
  const { label: name, stage: cycleStage, detail, amount } = localHeartReading(cycle, phase, key);
  let stage: string = cycleStage;
  if (label.dataset.beatMode === "heart-band") {
    const b = heartBandAt(cycle, phase, key === "rv");
    const action =
      b.early < 0.49
        ? "Signal"
        : b.early < 1.09
          ? "Release"
          : b.e < 0.84
            ? "Pull"
            : b.uptake > 0.09
              ? "Recover"
              : "Rest";
    stage = action;
    const scene = label.closest(".bodyScene");
    const cue = scene?.querySelector(".bandCue");
    if (cue) {
      const captions = {
        Signal: "A signal travels down the blue tubes.",
        Release: "Calcium pours out of the green stores.",
        Pull: "Blue heads draw coral strands inward.",
        Recover: "Yellow pumps take calcium back.",
        Rest: "The strands slide apart as the heart fills.",
      };
      const target = label.dataset.bandTarget;
      const text =
        target === "atp" && action !== "Pull"
          ? "Choose Pull to find ATP on the heads."
          : target === "calcium" && (action === "Rest" || action === "Signal")
            ? "Choose Release to see calcium move."
            : captions[action];
      if (cue.textContent !== text) {
        cue.textContent = text;
        scene
          ?.querySelectorAll<HTMLElement>("[data-band-step]")
          .forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.bandStep === action)));
      }
    }
  }
  const status = name + " · " + stage + " · " + amount + " · " + detail + passing;
  if (slider.getAttribute("aria-valuetext") !== status) {
    label.dataset.stage = stage;
    label.querySelector("small")!.textContent = amount.includes("mmHg") ? "Pressure difference" : name;
    label.querySelector("strong")!.textContent = stage;
    const value = label.querySelector("output")!;
    value.textContent = amount;
    value.title = name + " · " + detail;
    slider.setAttribute("aria-valuetext", status);
  }
  slider.value = String(Math.round(phase * 1000));
}
// Stay in the same ventricle and turn toward its two valves or the
// contracting tip. The native menu also reaches the other chambers.
export function HeartViewpoint({
  visit,
  turn,
}: {
  visit: (typeof viewsInHeart)[number];
  turn: (zone: string) => void;
}) {
  const ride = rideRoom(visit.zone);
  const ventricle = (visit.from === "lv" || visit.from === "rv") && !visit.fan;
  const atrial = visit.from === "la" || visit.from === "ra";
  const inlet = visit.from === "lv" ? "mitral" : "tricuspid";
  const outlet = visit.from === "lv" ? "aortic" : "pulmonary";
  return (
    <div className="opening insideHeart" role="group" aria-label="Look around the heart">
      <div className="roomPosition">
        <span aria-hidden="true">
          {ride
            ? ride === "lv"
              ? "To aorta"
              : "To lungs"
            : visit.fan
              ? heads[visit.fan].short + " · attachments"
              : visit.name}{" "}
          <ChevronDown size={13} />
        </span>
        <select aria-label="Heart viewpoint" value={visit.zone} onChange={(e) => turn(e.target.value)}>
          {visit.fan && <option value={visit.zone}>{heads[visit.fan].short} · attachments</option>}
          <optgroup label="Look from a chamber">
            {viewsInHeart.map((v) => (
              <option key={v.zone} value={v.zone}>
                {v.name} → {v.to ?? "muscle ridges"}
              </option>
            ))}
          </optgroup>
          <optgroup label="Look towards returning veins">
            {returnViews.map((v) => (
              <option key={v.zone} value={v.zone}>
                {v.name} → {v.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Travel with a red cell">
            <option value="cell-lv">Ride a cell to the aorta</option>
            <option value="cell-rv">Ride a cell toward the lungs</option>
          </optgroup>
        </select>
      </div>
      {atrial && (
        <div className="roomTurns" role="group" aria-label={"View from the " + visit.name.toLowerCase()}>
          {returnViews
            .filter((v) => v.from === visit.from)
            .map((v) => (
              <button
                type="button"
                key={v.zone}
                aria-pressed={v.zone === visit.zone}
                onClick={() => turn(v.zone)}
              >
                {v.label}
              </button>
            ))}
          <button
            type="button"
            aria-pressed={!!visit.to}
            onClick={() => turn(visit.from === "la" ? "in-la-mitral" : "in-ra-tricuspid")}
          >
            Valve
          </button>
        </div>
      )}
      {ventricle && (
        <div className="roomTurns" role="group" aria-label={"View from the " + visit.name.toLowerCase()}>
          {(
            [
              ["Inlet", inlet],
              ["Muscle tip", "apex"],
              ["Outlet", outlet],
            ] as const
          ).map(([name, end]) => {
            const zone = "in-" + visit.from + "-" + end;
            const looking = end === "apex" ? "muscle ridges near the tip" : end + " valve";
            return (
              <button
                key={end}
                type="button"
                aria-pressed={zone === visit.zone}
                aria-description={"Look at the " + looking}
                title={"Look at the " + looking}
                onClick={() => turn(zone)}
              >
                {name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ChamberControls({
  panel,
  playing,
  toggle,
  depth,
  mealSample,
  change,
  seek,
  enter,
  valve,
  ride,
  tracing,
  cell,
  onward,
  ventricle,
  atrium,
  tip,
  initialPhase,
  fan,
  showEnds,
  entryName = "Enter",
}: {
  panel: RefObject<HTMLDivElement | null>;
  playing: boolean;
  toggle: () => void;
  depth: Study;
  mealSample?: MealBlood;
  change: (view: string) => void;
  seek: (phase: number) => void;
  enter?: () => void;
  entryName?: string;
  valve?: Valve;
  ride?: Ventricle;
  tracing?: boolean;
  cell?: { cut: number; sites: number; protein: number; open: (cut: number) => void };
  onward?: () => void;
  ventricle?: Ventricle;
  atrium?: "la" | "ra";
  tip?: Ventricle;
  initialPhase: number;
  fan?: Head;
  showEnds?: () => void;
}) {
  const playLabel = tracing
    ? playing
      ? "Pause trace"
      : "Play trace"
    : ride
      ? playing
        ? "Pause ride"
        : "Play ride"
      : playing
        ? "Pause beat"
        : "Play beat";
  const sample = bloodRoom(depth.target);
  const room = ventricle ?? atrium;
  const showBlood = room && (!depth.target || depth.target === room || sample === room);
  const place = showBlood && ventricle ? ventricle : valve;
  const carried =
    mealSample && place && depth.bloodNutrient
      ? carriesMeal(mealSample, place)
        ? depth.bloodNutrient
        : "empty"
      : undefined;
  const inspectBlood = !!(ventricle && carried && !showBlood && depth.target === valve);
  const marker = (
    <em
      style={{
        fontStyle: "normal",
        color: carried === "glucose" ? "#ffdc81" : carried === "aminoAcids" ? "#ff9cb3" : "inherit",
      }}
    >
      {carried === "glucose" ? "Glucose" : carried === "aminoAcids" ? "Amino acids" : "No tracer"}
    </em>
  );
  const caption = carried ? (
    <i
      className={showBlood ? "cellCaption" : undefined}
      style={showBlood ? { width: "auto", textAlign: "center" } : undefined}
      data-meal-sample={carried}
      title="The colour marks material carried in plasma. The red cells are enlarged."
    >
      {marker}
      {showBlood ? (
        <em style={{ fontStyle: "normal", display: "block" }} data-volume-change={tip ? "" : undefined}>
          Cells enlarged
        </em>
      ) : (
        " · Cells enlarged"
      )}
    </i>
  ) : (
    <i className="cellCaption">Cells enlarged</i>
  );
  const balance = atrium && (!valve || sample === atrium || inletRoom(depth.target) === atrium);
  const outflowWall = depth.kind === "lung-outlet" && depth.target === "rv";
  const right = depth.kind === "caval-mouths" || atrium === "ra";
  return (
    <div
      className="chamberDial"
      data-ride={ride ? "cell-" + ride : undefined}
      data-tracing={tracing || undefined}
      data-cell-cut={cell?.cut}
      data-protein={cell?.protein || undefined}
      data-beat-mode={depth.kind}
      data-band-target={depth.kind === "heart-band" ? depth.target : undefined}
      data-valve={balance ? undefined : valve}
      data-supply={depth.kind === "head-supply" ? true : undefined}
      ref={panel}
    >
      {ride && !tracing && (
        <div
          className="flowRates atriumRates valveRates ridePlaces"
          role="group"
          aria-label="Illustrative red cell passage"
        >
          <span className="cellPlace">Atrium</span>
          {cell && cell.cut > 0 ? (
            <>
              <button
                className="cordAction"
                type="button"
                aria-label="Close red cell"
                onClick={() => cell.open(0)}
              >
                Close
              </button>
              <input
                type="range"
                className="heartWindow"
                min="0"
                max="100"
                aria-label="Open red cell membrane"
                value={cell.cut}
                onChange={(e) => cell.open(Number(e.target.value))}
              />
              <span
                className="heldOxygen"
                aria-label={cell.sites + " of 4 sites occupied on the example hemoglobin"}
              >
                {cell.sites}/4 O₂
              </span>
            </>
          ) : (
            <>
              <i className="cellCaption">Enlarged cell</i>
              {onward && (
                <button
                  className="cordAction onward"
                  type="button"
                  onClick={onward}
                  aria-label={
                    ride === "lv" ? "Continue inside the aorta" : "Continue inside the pulmonary trunk"
                  }
                >
                  Continue inside ›
                </button>
              )}
              {cell ? (
                <button className="cordAction openHeartCell" type="button" onClick={() => cell.open(100)}>
                  Open cell
                </button>
              ) : (
                <button className="cordAction" type="button" onClick={() => seek(0.5)}>
                  At turn
                </button>
              )}
            </>
          )}
        </div>
      )}
      {tip && !valve && (
        <div
          className="flowRates atriumRates valveRates ventricleStops"
          data-side={tip}
          data-blood={depth.target === tip || sample === tip ? "selected" : undefined}
          role="group"
          aria-label="Compare blood in the ventricle"
        >
          <button
            className="cordAction"
            type="button"
            aria-label="When the ventricle is full"
            onClick={(e) => {
              if (e.currentTarget.dataset.at) seek(Number(e.currentTarget.dataset.at));
            }}
          >
            Full <b>–</b> mL
          </button>
          {showBlood && caption}
          {depth.target === "ridges" && (
            <i
              data-ejected=""
              title="Volume pumped in one beat · full volume minus the blood left after pumping"
            />
          )}
          <button
            className="cordAction"
            type="button"
            aria-label="Blood left after ejection"
            onClick={(e) => {
              if (e.currentTarget.dataset.at) seek(Number(e.currentTarget.dataset.at));
            }}
          >
            After pumping <b>–</b> mL
          </button>
        </div>
      )}
      {valve && !balance && (
        <div className="flowRates atriumRates valveRates">
          {showBlood ? (
            <>
              <button
                type="button"
                className="cordAction insideVolume"
                data-side={room}
                aria-label={atrium ? "Inspect blood in the atrium" : "Inspect blood in the ventricle"}
                aria-pressed={!!sample}
                title="Inspect the blood still inside. Red cells are enlarged."
                onClick={() =>
                  change(variant(depth, depth.surfaceWall ? "wall" : "", sample ? "" : room + "-blood"))
                }
              >
                Blood · <em>—</em> mL{sample ? " ×" : ""}
              </button>
              {caption}
            </>
          ) : inspectBlood ? (
            <button
              type="button"
              className="cordAction"
              data-meal-sample={carried}
              aria-label="Inspect blood in the ventricle"
              aria-pressed={false}
              title="Follow the plasma around the enlarged red cells"
              onClick={() => change(variant(depth, depth.surfaceWall ? "wall" : "", ventricle + "-blood"))}
            >
              {marker} · Blood ›
            </button>
          ) : showEnds ? (
            <button type="button" className="cordAction" onClick={showEnds}>
              See both ends
            </button>
          ) : fan && depth.target === fan ? (
            <div className="heldFlaps" role="group" aria-label="Flaps held by this muscle">
              Flaps
              {supportedLeaves(fan).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="cordAction"
                  aria-label={"Inspect " + label.toLowerCase() + " " + valve + " leaflet"}
                  onClick={() => change(variant(depth, depth.surfaceWall ? "wall" : "", id))}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <span>
              {leafletGroup(depth.target) ? (
                <i>
                  <em style={{ fontStyle: "normal", color: "#80e4d8" }}>Hinge</em> ·{" "}
                  <em style={{ fontStyle: "normal", color: "#ffd074" }}>Free edge</em>
                </i>
              ) : isHead(depth.target) ? (
                "Cord attachments"
              ) : depth.target === "supports" ? (
                "Valve supports"
              ) : carried ? (
                caption
              ) : (
                "Red cells enlarged"
              )}
            </span>
          )}
          <span>
            {valve[0].toUpperCase() + valve.slice(1)} <b key={valve}>—</b> mL/s
          </span>
        </div>
      )}
      {(balance || depth.kind === "vein-mouths" || depth.kind === "caval-mouths") && (
        <div
          role="group"
          className={balance ? "flowRates valveRates atriumRates" : "flowRates lungRates atriumRates"}
          data-right={right ? true : undefined}
          aria-label={"Blood flow into and out of the " + (right ? "right" : "left") + " atrium"}
        >
          <span>
            <i>{balance ? (right ? "From body" : "From lungs") : "In"}</i> <b>—</b> mL/s
          </span>
          <span>
            <i>{balance ? (right ? "Tricuspid" : "Mitral") : "Out"}</i> <b>—</b> mL/s
          </span>
        </div>
      )}
      {depth.airPair ? (
        <div
          className="flowRates lungRates pairRates"
          data-breath=""
          role="group"
          aria-label="Air and blood through both lungs"
        >
          <small>Both lungs</small>
          <button
            aria-label="Select companion bronchus"
            aria-pressed={depth.airPair.air}
            onClick={() => change(variant(depth, pairSample(true), depth.target))}
          >
            <em>Air</em> <b>—</b> L/s
          </button>
          <button
            aria-label="Select companion artery"
            aria-pressed={!depth.airPair.air}
            onClick={() => change(variant(depth, pairSample(false), depth.target))}
          >
            <em>Blood</em> <b>—</b> mL/s
          </button>
        </div>
      ) : (
        (depth.kind === "lung-loop" || depth.kind === "lung-outlet") && (
          <div
            className="flowRates lungRates"
            data-outlet={depth.kind === "lung-outlet" ? true : undefined}
            data-ventricle={outflowWall || undefined}
            aria-label={outflowWall ? "Right ventricle and pulmonary flow" : "Blood flow through both lungs"}
          >
            {(depth.kind === "lung-outlet" ? ["Valve", "Lungs"] : ["Valve", "Lungs", "Return"]).map((x) => (
              <span key={x}>
                <i>{x}</i> <b>—</b> mL/s
              </span>
            ))}
            {outflowWall && (
              <span>
                <i>In ventricle</i> <b>—</b> mL
              </span>
            )}
          </div>
        )
      )}
      {depth.kind === "aorta" && (
        <div className="flowRates">
          <span>
            <i>Valve</i> <b>—</b> mL/s
          </span>
          <span>
            <i>To tissues</i> <b>—</b> mL/s
          </span>
        </div>
      )}
      <div className="roomMenu">
        <button
          className="beatToggle"
          type="button"
          onClick={toggle}
          title={
            ride
              ? "Follow an enlarged red cell as the ventricle fills and pumps"
              : playing
                ? "Pause this beat"
                : "Replay one beat over four seconds at this experiment time"
          }
          aria-label={playLabel}
        >
          {playing ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
          {playLabel}
        </button>
        <select
          value={depth.airPair?.air ? "air" : depth.target}
          onChange={(e) =>
            change(
              variant(
                depth,
                depth.airPair && companion(e.target.value) ? "pair" : depth.surfaceWall ? "wall" : "",
                e.target.value,
              ),
            )
          }
          aria-label={
            depth.kind === "heart-band"
              ? "Inspect a sarcomere in the heart"
              : depth.kind === "myocyte"
                ? "Inspect a heart muscle cell"
                : depth.kind === "aorta"
                  ? "Inspect the aorta"
                  : depth.kind === "head-supply"
                    ? "Inspect head and arm supply"
                    : depth.kind === "lung-outlet"
                      ? "Inspect the pulmonary trunk"
                      : depth.kind === "lung-loop"
                        ? "Inspect pulmonary circulation"
                        : depth.kind === "vein-mouths" || depth.kind === "caval-mouths"
                          ? "Inspect the atrium"
                          : depth.kind === "caval-return"
                            ? "Inspect venous return"
                            : "Inspect a heart structure"
          }
        >
          <option value="">All structures</option>
          {depth.airPair?.air && (
            <option disabled value="air">
              {depth.title}
            </option>
          )}
          {depth.kind === "lung-loop"
            ? depth.sites
                .filter((p) => !p.id.startsWith("FJ"))
                .map((p) => {
                  const branches = depth.sites.filter(
                    (s) => pulmonaryBranch(s.id)?.group === p.id && s.id !== p.id,
                  );
                  return branches.length ? (
                    <optgroup label={p.name} key={p.id}>
                      <option value={p.id}>All · {p.name}</option>
                      {branches.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </optgroup>
                  ) : (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  );
                })
            : depth.sites.map((part) => (
                <option key={part.id} value={part.id}>
                  {depth.kind === "myocyte"
                    ? myocyteLabel(part.id, part.name)
                    : part.id === tip
                      ? "Blood here"
                      : isHead(part.id)
                        ? heads[part.id].short
                        : part.name}
                </option>
              ))}
        </select>
        {enter && (
          <button
            type="button"
            className={entryName === "Enter" && depth.target ? "depthBack primaryVisit" : "depthBack"}
            onClick={enter}
          >
            {entryName}
          </button>
        )}
      </div>
      <label>
        <small>
          {depth.kind === "lung-loop" || depth.kind === "lung-outlet"
            ? "Pulmonary pressure"
            : balance || depth.kind === "vein-mouths" || depth.kind === "caval-mouths"
              ? "Atrial volume"
              : depth.kind === "aorta" || depth.kind === "head-supply"
                ? "Arterial pressure"
                : depth.kind === "caval-return"
                  ? "Right atrium"
                  : (depth.kind === "myocyte" || depth.kind === "heart-band") &&
                      depth.parent.includes("right-coronary")
                    ? "Right ventricle"
                    : "Left ventricle"}
        </small>
        <strong>One beat</strong>
        <BeatSlider ride={!!ride} initialPhase={initialPhase} seek={seek} />
        <output>— mL</output>
      </label>
    </div>
  );
}
