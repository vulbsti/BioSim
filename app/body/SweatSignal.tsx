import { Play, Pause } from "lucide-react";
import { Vector3, type Camera } from "three";
import type { ReactNode, RefObject } from "react";
import type { Frame } from "./model";
import { heatControl, signalLeg } from "./heatControl";

export function HeatOutput({ f, other, children }: { f: Frame; other: Frame; children?: ReactNode }) {
  const state = heatControl(f);
  const parts = [
    { key: "Baseline", value: state.base, color: "#92a7bc" },
    { key: "Air", value: state.ambient, color: "#72e6fb" },
    { key: "Effort", value: state.effort, color: "#bb9df4" },
    { key: "Core", value: state.feedback, color: "#ffb36a" },
  ];
  return (
    <div className="part heatOutput">
      <div className="heading">
        <h3>Sweat production</h3>
        <strong>
          {state.total.toFixed(2)} <small>mL/min</small>
        </strong>
      </div>
      <div className="sweatContributions" aria-hidden="true">
        {parts.map((p) => (
          <i key={p.key} style={{ flex: p.value, background: p.color }} />
        ))}
      </div>
      <div className="sweatAmounts">
        {parts.map((p) => (
          <span key={p.key}>
            <i style={{ background: p.color }} />
            {p.key} <b>{p.value.toFixed(2)}</b>
          </span>
        ))}
      </div>
      <div className="heatRates">
        <span>
          Evaporates <b>{state.vapor.toFixed(2)} mL/min</b>
        </span>
        <span>
          Runs off <b>{state.runoff.toFixed(2)} mL/min</b>
        </span>
        <span>
          Cooling <b>{Math.round(state.watts)} W</b>
        </span>
      </div>
      <p>
        {!f.time
          ? "The first instant shows resting output. Move time forward to see the response."
          : other.efficiency !== f.efficiency
            ? "At " +
              Math.round(100 * other.efficiency) +
              "% evaporation, " +
              other.sweat.toFixed(2) +
              " mL/min of sweat would remove " +
              Math.round(other.cooling) +
              " W."
            : "The air setting stands in for surface warmth. Core feedback adds sweat as the body heats up."}
      </p>
      {children}
    </div>
  );
}
export function HeatProgress({
  moving,
  toggle,
  control,
  seek,
}: {
  moving: boolean;
  toggle: () => void;
  control: RefObject<HTMLDivElement | null>;
  seek: (t: number) => void;
}) {
  return (
    <div ref={control} className="heatProgress">
      <button
        className="playHeat"
        aria-label={moving ? "Pause sweat signal" : "Play sweat signal"}
        type="button"
        onClick={toggle}
      >
        {moving ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />} Signal
      </button>
      <input
        type="range"
        min="0"
        max="100"
        aria-label="Sweat signal sequence"
        onInput={(e) => seek(Number(e.currentTarget.value) / 100)}
      />
      <output>To the brain</output>
    </div>
  );
}
export function heatRead(node: HTMLDivElement | null, t: number) {
  if (!node) return;
  const at = signalLeg(t),
    slide = node.querySelector("input")!,
    out = node.querySelector("output")!;
  slide.value = String(Math.round(t * 100));
  if (at.key !== node.dataset.leg) {
    node.dataset.leg = at.key;
    slide.setAttribute("aria-valuetext", at.title);
    out.textContent = at.title;
  }
}

const pins = [
  { id: "inward", name: "To brain", anchor: new Vector3(2.2, -24, -30), left: true, y: 0.39 },
  { id: "control", name: "Core", anchor: new Vector3(-0.7, 100, 5), left: false, y: 0.204 },
  { id: "cord", name: "To skin", anchor: new Vector3(-4.2, -48, -31), left: false, y: 0.625 },
  { id: "gland", name: "All skin", anchor: new Vector3(-57, -137, -130), left: true, y: 0.718 },
];
export function SignalSites({
  f,
  target,
  choose,
}: {
  f: Frame;
  target: string;
  choose: (key: string) => void;
}) {
  return (
    <>
      {pins.map((p) => (
        <button
          key={p.id}
          className="axisSource heatPin"
          data-signal={p.id}
          aria-label={
            p.id === "inward"
              ? "Inspect sensory path"
              : p.id === "control"
                ? "Inspect temperature control"
                : p.id === "cord"
                  ? "Inspect return path"
                  : "Inspect sweat output"
          }
          aria-pressed={p.id === target}
          onClick={() => choose(p.id)}
        >
          <i />
          <b>{p.name}</b>
          {p.id === "control" ? (
            <span>{f.temp.toFixed(2)} °C</span>
          ) : p.id === "gland" ? (
            <span>{f.sweat.toFixed(1)} mL/min</span>
          ) : null}
        </button>
      ))}
    </>
  );
}
export function signalSites(board: HTMLElement, canvas: HTMLCanvasElement, camera: Camera, t: number) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const key = signalLeg(t).key;
  for (const tag of board.querySelectorAll<HTMLButtonElement>(".heatPin")) {
    const q = pins.find((p) => p.id === tag.dataset.signal)!;
    const a = q.anchor.clone().project(camera);
    const x = (w * (1 + a.x)) / 2,
      y = (h * (1 - a.y)) / 2;
    tag.hidden = h < 103 || Math.abs(a.x) > 0.91 || Math.abs(a.y) > 0.93 || Math.abs(a.z) > 1;
    if (tag.hidden) continue;
    tag.dataset.on = String(
      key === q.id || (key === "outward" && q.id === "cord") || (key === "skin" && q.id === "gland"),
    );
    const r = Math.min(w * 0.332, Math.max(94, h * 0.413));
    const left = q.left
      ? Math.max(5, w / 2 - r - tag.offsetWidth)
      : Math.min(w - tag.offsetWidth - 5, w / 2 + r);
    const top = q.y * h;
    tag.style.left = canvas.offsetLeft + left + "px";
    tag.style.top = canvas.offsetTop + top + "px";
    const l = tag.firstElementChild as HTMLElement;
    const from = left + (q.left ? tag.offsetWidth : 0);
    l.style.left = q.left ? "100%" : "0";
    l.style.width = Math.hypot(x - from, y - top) + "px";
    l.style.transform = "rotate(" + Math.atan2(y - top, x - from) + "rad)";
  }
}
