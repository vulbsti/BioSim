import { useEffect, useState } from "react";
import * as T from "three";
import { bodyFigures } from "./bodyFigures";
import type { BodyMeshes } from "./anatomy";
import type { transfers } from "./transfers";
import { beadPresent, beadStage, evaporates, emissionCount, surfaceAge, surfaceClock } from "./skinSurface";
import { skinName } from "./skinSite";
import { skinTint } from "./heatControl";
import { quantityLabel, type Frame } from "./model";

type SamplePart = "pore" | "drop" | "trail" | "mist";
export type WetPick = { part: SamplePart; side: number };
const parts = {
  pore: ["Pore", "Sweat reaches the skin through this opening."],
  drop: ["Bead", "Liquid collects at the pore before it moves."],
  trail: ["Wet trail", "The sliding bead leaves a thin film behind."],
  mist: ["Vapor", "The wisp shows water leaving as vapor."],
} as const;
const sampleName = (part: SamplePart, side: number) => parts[part][0] + " · " + (side ? "25%" : "75%");
function samples(f: Frame, source: number, age: number) {
  const visible: SamplePart[] = ["pore"];
  const fate = beadOutcome(f, source);
  if (fate === "absent") return visible;
  if (age > 0.033 && age < (fate === "mist" ? 0.935 : 0.983)) visible.push("drop");
  if (fate === "mist" && age > 0.42 && age < 0.9) visible.push("mist");
  if (fate === "runoff" && age > 0.48 && age < 0.982) visible.push("trail");
  return visible;
}
function inspectText(a: WetPick, f: Frame, source: number, at: number) {
  if (!samples(f, source, at).includes(a.part)) return "This feature is out of view at this instant.";
  if (a.part === "drop" && at > 0.38)
    return beadOutcome(f, source) === "mist"
      ? "The bead shrinks as water escapes."
      : "Liquid gathers at the head of the trail.";
  return parts[a.part][1];
}

export type SweatView = { original: "usual" | "limited"; source?: number; close?: boolean; picked?: WetPick };
export const coolingReadings = {
  cooling: ["Sweat cooling", "Cooling"],
  sweat: ["Sweat made per minute", "Sweat"],
  runoff: ["Sweat that ran off so far", "Runoff"],
  temp: ["Core temperature", "Core"],
} as const;
export type CoolingReading = keyof typeof coolingReadings;
export function beadOutcome(f: Frame, source: number) {
  return !beadPresent(0, f.sweat, source)
    ? "absent"
    : evaporates(0, f.efficiency, source)
      ? "mist"
      : "runoff";
}
function beadLabel(f: Frame, source: number, age: number) {
  const kind = beadOutcome(f, source);
  return kind === "absent" ? "No bead" : beadStage(age, kind === "mist");
}
const fraction = (f: Frame) => Math.round(f.efficiency * 100) + "%";
export function CoolingPair({
  reading,
  frame,
  base,
  source,
  age,
  close,
  toggle,
  play,
  moving,
  picked,
  inspect,
  hold,
  enter,
}: {
  reading: CoolingReading;
  frame: Frame;
  base: Frame;
  source?: number;
  age: number;
  picked?: WetPick;
  inspect: (sample?: WetPick) => void;
  close?: boolean;
  toggle: () => void;
  play: () => void;
  moving: boolean;
  hold: (age: number) => void;
  enter: (low: boolean) => void;
}) {
  const tracking = source !== undefined;
  // The GPU clock lives outside React. Refresh the picker locally on a
  // scrub so newly visible features work even while playback is paused.
  const [held, setHeld] = useState(age);
  useEffect(() => setHeld(age), [age, moving, source]);
  const scale = Math.max(0.01, base[reading], frame[reading]);
  return (
    <section
      className="coolingPair bodyFigures"
      data-reading={reading}
      data-source={source}
      data-picked={picked ? picked.side + "-" + picked.part : undefined}
      data-sweat-scale={close ? "skin" : "body"}
      aria-label="Same air, different sweat evaporation"
    >
      {close && (
        <>
          <i className="sweatAperture" />
          <i className="sweatAperture" />
        </>
      )}
      {close && <i className="wetFeature" hidden aria-hidden="true" />}
      <div className="effortHeading">
        {close && picked && tracking ? (
          <span role="status">{inspectText(picked, picked.side ? frame : base, source, age)}</span>
        ) : (
          <b>
            {coolingReadings[reading][0]} · {frame.air} °C air
          </b>
        )}
        {tracking ? (
          <div className="beadActions">
            <button
              className="bothPores"
              type="button"
              onClick={toggle}
              aria-label={close ? "Back to both bodies" : "Magnify both sweat beads"}
            >
              {close ? "Both bodies" : "Magnify both"}
            </button>
            {close && (
              <select
                aria-label="Inspect the paired skin"
                className="bothPores"
                value={picked ? picked.side + "-" + picked.part : ""}
                onFocus={() => {
                  if (moving) inspect();
                }}
                onChange={(e) => {
                  const raw = e.currentTarget.value;
                  if (!raw) inspect();
                  else {
                    const [i, part] = raw.split("-");
                    inspect({ side: Number(i), part: part as SamplePart });
                  }
                }}
              >
                <option value="">{picked ? "Clear" : "Inspect"}</option>
                {[base, frame].flatMap((f, i) =>
                  samples(f, source, held).map((part) => (
                    <option value={i + "-" + part} key={i + part}>
                      {sampleName(part, i)}
                    </option>
                  )),
                )}
              </select>
            )}
          </div>
        ) : (
          <span>Mist shows evaporation. Blue trails show runoff.</span>
        )}
      </div>
      <div className="effortAmounts">
        {[base, frame].map((f, i) => (
          <div key={i} data-current={!!i} data-outcome={tracking ? beadOutcome(f, source) : undefined}>
            <span>{fraction(f)} evaporates</span>
            <b>{quantityLabel(f, reading)}</b>
            {tracking ? (
              <button
                type="button"
                disabled={!beadPresent(0, f.sweat, source)}
                aria-label={"Inspect bead at " + fraction(f)}
                onClick={() => enter(!!i)}
              >
                <span data-stage={i}>{beadLabel(f, source, age)}</span> ›
              </button>
            ) : reading !== "temp" ? (
              <i aria-hidden="true">
                <i style={{ width: (100 * f[reading]) / scale + "%" }} />
              </i>
            ) : null}
          </div>
        ))}
      </div>
      {tracking && !close && [0, 1].map((i) => <i className="beadRing" data-ring={i} key={i} />)}
      {tracking ? (
        <div className="sweatTime">
          <span data-bead-place>One bead</span>
          <input
            type="range"
            aria-label="Follow the same sweat bead"
            min={0}
            max={99}
            defaultValue={Math.round(age * 100)}
            onInput={(e) => {
              const t = Number(e.currentTarget.value) / 100;
              setHeld(t);
              hold(t);
            }}
          />
          <button
            className="bothPores"
            type="button"
            aria-label={moving ? "Pause these beads" : "Play these beads"}
            onClick={play}
          >
            {moving ? "Pause" : "Play"}
          </button>
        </div>
      ) : (
        <div className="effortResult">
          <b>
            {reading === "cooling"
              ? frame.cooling < base.cooling
                ? "Less evaporation means less cooling"
                : "Cooling is the same at this minute"
              : reading === "sweat"
                ? "Compare what the glands release"
                : reading === "runoff"
                  ? "The trail stays liquid as it moves down"
                  : "Redder skin shows higher skin blood flow"}
          </b>
          <span>Tap either body to follow a bead</span>
        </div>
      )}
    </section>
  );
}
type Effects = ReturnType<typeof transfers>;
// One deterministic pore field. Draw both histories with exactly the same
// clock and samples. For a held pore advance from its own birth on both sides.
export function coolingLens() {
  const panels = bodyFigures(),
    p = new T.Vector3(),
    eye = new T.Vector3();
  // Each side repacks the same droplet buffers. Project its hit locations
  // immediately, before the other side replaces the trail or vapor.
  const grab = new T.Matrix4(),
    centre = new T.Vector3(),
    drift = new T.Vector3();
  type Spot = WetPick & { x: number; y: number; radius: number };
  const marks: Spot[] = [];
  function sampleAt(x: number, y: number, touch: boolean) {
    let best = Infinity,
      target: Spot | undefined;
    for (const mark of marks) {
      const d = Math.hypot(x - mark.x, y - mark.y);
      if (d > mark.radius + (touch ? 10 : 5)) continue;
      const score = d - 0.62 * mark.radius;
      if (score < best) {
        best = score;
        target = mark;
      }
    }
    if (target) return { name: sampleName(target.part, target.side), part: target.part, side: target.side };
  }
  function pinSample(
    side: number,
    lens: T.PerspectiveCamera,
    rect: { left: number; top: number; width: number; height: number },
    effects: Effects,
    f: Frame,
    source: number,
    at: number,
  ) {
    const { point, normal } = effects.water.sites[source];
    if (eye.subVectors(lens.position, point).dot(normal) <= 0) return;
    const { film, water, mist, marker } = effects.near;
    const px = (0.5 * rect.height * lens.zoom) / Math.tan((lens.fov * Math.PI) / 360) / eye.length();
    const add = (part: SamplePart, pt: T.Vector3, r: number) => {
      p.copy(pt).project(lens);
      if (p.x * p.x + p.y * p.y > 1 || Math.abs(p.z) > 1) return;
      marks.push({
        side,
        part,
        x: rect.left + rect.width * (1 + p.x) * 0.5,
        y: rect.top + rect.height * (1 - p.y) * 0.5,
        radius: Math.max(3, r * px),
      });
    };
    for (const part of samples(f, source, at)) {
      if (part === "pore") add(part, point, 0.39);
      if (part === "drop" && water.count) {
        water.getMatrixAt(0, grab);
        const w = drift.setFromMatrixColumn(grab, 0).length();
        add(part, marker, w);
        // Include the elongated lower end of a sliding drop.
        drift.setFromMatrixColumn(grab, 1);
        if (drift.length() > w * 1.32)
          for (const d of [-0.6, 0.6]) add(part, centre.copy(marker).addScaledVector(drift, d), w * 0.65);
      }
      if (part === "trail")
        for (let i = 0; i < film.count; i++) {
          film.getMatrixAt(i, grab);
          centre.setFromMatrixPosition(grab);
          drift.setFromMatrixColumn(grab, 1);
          add(part, centre, 0.7);
          add(part, centre.addScaledVector(drift, 0.55), 0.6);
        }
      if (part === "mist" && mist.count) {
        mist.getMatrixAt(0, grab);
        const t = grab.elements[4],
          seed = grab.elements[5];
        for (let i = 1; i <= 5; i++) {
          const a = i * 0.12 * t;
          centre.copy(point).addScaledVector(normal, 0.46 + a * (7 + 5 * seed));
          centre.y += a * a * 18;
          add(part, centre, 1.18 + a);
        }
      }
    }
  }

  function pick(
    ray: T.Raycaster,
    pieces: BodyMeshes,
    effects: Effects,
    x: number,
    y: number,
    frame: Frame,
    reference: Frame,
    at: number,
    touch: boolean,
    sourceId?: number,
  ) {
    const hit = panels.hit(ray, x, y),
      coat = pieces.get("skin");
    if (!hit || !coat) return;
    const f = hit.side ? frame : reference;
    const skin = ray.intersectObject(coat, false)[0];
    const { water } = effects;
    water.update(at, f.sweat, f.efficiency, undefined, undefined, sourceId);
    const event = water.pick(ray.ray, hit.lens, hit.height, touch ? 5 : 2.4, skin?.distance);
    if (event) return { source: event.source, age: event.age };
    if (!skin) return;
    // In the gaps between drawn droplets, pick the closest emitting site
    // on this side of the skin. Never jump across the hand or through the body.
    let best = 115 * 115,
      source = -1;
    for (let i = 0; i < emissionCount(f.sweat); i++) {
      const { point, normal } = water.sites[i];
      const d = point.distanceToSquared(skin.point);
      if (d < best && normal.dot(ray.ray.direction) < 0) {
        best = d;
        source = i;
      }
    }
    if (source >= 0) return { source, age: surfaceAge(source, at) };
  }
  function draw(
    renderer: T.WebGLRenderer,
    scene: T.Scene,
    camera: T.PerspectiveCamera,
    canvas: HTMLCanvasElement,
    pieces: BodyMeshes,
    effects: Effects,
    frame: Frame,
    reference: Frame,
    rest: Frame,
    at: number,
    hand: number,
    source?: number,
    close = false,
    picked?: WetPick,
  ) {
    const skin = pieces.get("skin"),
      panel = canvas.parentElement?.querySelector<HTMLElement>(".coolingPair");
    if (!skin || !panel) return hand;
    let example = hand;
    const tint = skin.material.uniforms.skinHeat.value as T.Vector3;
    const spot = skin.material.uniforms.skinSpot.value as T.Vector4;
    const previous = tint.clone(),
      savedSpot = spot.clone();
    marks.length = 0;
    const wasVisible = effects.near.group.visible;
    const depth = skin.material.depthWrite,
      auto = renderer.autoClear;
    const { water } = effects;
    const elapsed = source === undefined ? at : surfaceClock(source, at);
    if (source !== undefined) {
      const place = panel.querySelector<HTMLElement>("[data-bead-place]"),
        bar = panel.querySelector<HTMLInputElement>("input");
      if (place) place.textContent = skinName(water.sites[source].point);
      if (bar) bar.value = String(Math.min(99, Math.round(at * 100)));
    }
    try {
      panels.draw(renderer, camera, canvas, (side, lens, rect) => {
        const f = side ? frame : reference;
        tint.set(skinTint(f.skinFlow, rest.skinFlow), close ? 2 : -2, Math.min(1, f.sweat / 7.5));
        if (close && source !== undefined) {
          const { point } = water.sites[source];
          spot.set(point.x, point.y, point.z, 39);
          effects.near.update(point, at, f.sweat, f.efficiency, 0, source, true);
          skin.material.depthWrite = true;
          renderer.render(skin, lens);
          renderer.autoClear = false;
          renderer.render(effects.near.group, lens);
          pinSample(side, lens, rect, effects, f, source, at);
          renderer.autoClear = auto;
        } else {
          water.update(elapsed, f.sweat, f.efficiency, undefined, undefined, source);
          renderer.render(scene, lens);
        }
        if (source === undefined) {
          if (side === 0) {
            // Prefer a familiar landmark. When the hand is out of view or
            // there are very few sites, offer a front-facing active sample.
            let best = -Infinity;
            const n = emissionCount(Math.min(frame.sweat, reference.sweat));
            for (let i = 0; i < n; i++) {
              if (evaporates(0, frame.efficiency, i) === evaporates(0, reference.efficiency, i)) continue;
              const { point, normal } = water.sites[i];
              p.copy(point).project(lens);
              const facing = eye.subVectors(lens.position, point).normalize().dot(normal);
              if (facing <= 0 || Math.abs(p.x) > 0.94 || Math.abs(p.y) > 0.96) continue;
              const score = facing - Math.abs(p.y) * 0.25 + (i === hand ? 2 : 0);
              if (score > best) {
                example = i;
                best = score;
              }
            }
          }
          return;
        }
        const ring = panel.querySelector<HTMLElement>('[data-ring="' + side + '"]');
        const text = panel.querySelector<HTMLElement>('[data-stage="' + side + '"]');
        if (text) text.textContent = beadLabel(f, source, at);
        if (!ring) return;
        const site = water.sites[source];
        const visible =
          beadPresent(0, f.sweat, source) && eye.subVectors(lens.position, site.point).dot(site.normal) > 0;
        p.copy(water.marker).project(lens);
        ring.hidden = !visible || Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) > 1;
        ring.style.left = rect.left + (rect.width * (1 + p.x)) / 2 + "px";
        ring.style.top = rect.top + (rect.height * (1 - p.y)) / 2 + "px";
      });
    } finally {
      tint.copy(previous);
      spot.copy(savedSpot);
      skin.material.depthWrite = depth;
      effects.near.group.visible = wasVisible;
      renderer.autoClear = auto;
    }
    if (close) {
      const pin = panel.querySelector<HTMLElement>(".wetFeature");
      if (pin) {
        const selected = picked ? marks.filter((m) => m.side === picked.side && m.part === picked.part) : [];
        const target = picked?.part === "drop" ? selected[0] : selected[Math.floor(selected.length / 2)];
        pin.hidden = !target;
        if (target) {
          pin.style.left = target.x + "px";
          pin.style.top = target.y + "px";
          pin.style.width = pin.style.height = Math.max(22, target.radius * 2 + 14) + "px";
        }
      }
    }
    return example;
  }
  return { draw, pick, sampleAt };
}
