import * as T from "three";
import { bodyFigures } from "./bodyFigures";
import type { BodyMeshes } from "./anatomy";
import type { transfers } from "./transfers";
import { beadPresent, beadStage, evaporates, emissionCount, surfaceAge, surfaceClock } from "./skinSurface";
import { skinName } from "./skinSite";
import { skinTint } from "./heatControl";
import { quantityLabel, type Frame } from "./model";

export type SweatView = { original: "usual" | "limited"; source?: number };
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
  hold,
  enter,
}: {
  reading: CoolingReading;
  frame: Frame;
  base: Frame;
  source?: number;
  age: number;
  hold: (age: number) => void;
  enter: (low: boolean) => void;
}) {
  const tracking = source !== undefined;
  const scale = Math.max(0.01, base[reading], frame[reading]);
  return (
    <section
      className="coolingPair bodyFigures"
      data-reading={reading}
      data-source={source}
      aria-label="Same air, different sweat evaporation"
    >
      <div className="effortHeading">
        <b>
          {coolingReadings[reading][0]} · {frame.air} °C air
        </b>
        <span>
          {tracking
            ? "Open either sample below to inspect the skin"
            : "Mist shows evaporation. Blue trails show runoff."}
        </span>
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
      {tracking && [0, 1].map((i) => <i className="beadRing" data-ring={i} key={i} />)}
      {tracking ? (
        <label className="sweatTime">
          <span data-bead-place>One bead</span>
          <input
            type="range"
            aria-label="Follow the same sweat bead"
            min={0}
            max={99}
            defaultValue={Math.round(age * 100)}
            onInput={(e) => hold(Number(e.currentTarget.value) / 100)}
          />
        </label>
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
  ) {
    const skin = pieces.get("skin"),
      panel = canvas.parentElement?.querySelector<HTMLElement>(".coolingPair");
    if (!skin || !panel) return hand;
    let example = hand;
    const tint = skin.material.uniforms.skinHeat.value as T.Vector3;
    const previous = tint.clone();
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
        tint.set(skinTint(f.skinFlow, rest.skinFlow), -2, Math.min(1, f.sweat / 7.5));
        water.update(elapsed, f.sweat, f.efficiency, undefined, undefined, source);
        renderer.render(scene, lens);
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
    }
    return example;
  }
  return { draw, pick };
}
