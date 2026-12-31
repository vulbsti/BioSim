import { panelInset } from "./panelInset";
import type { Camera } from "three";
import { targetAddress, type Study } from "./depth";
import { display, timeLabel, type Frame } from "./model";
import { cargoAt, exchangeExample } from "./sinusoidCargo";
import { mg } from "./hepaticFuel";
import { sampleReading } from "./lobuleStudy";
import { openings, tractAt } from "./lobularPaths";

// The replay slider follows a red cell, so it replaces the meal clock.
// Leave the local clock and camera alone when comparing meal times.
export function LiverExchange({
  frame,
  frames,
  seek,
  back,
}: {
  frame: Frame;
  frames: Frame[];
  back?: number;
  seek: (n: number) => void;
}) {
  const other = back ?? exchangeExample(frames, frame);
  const example = frames[other];
  const interval = frame.liverFuel;
  const direction = cargoAt("glucose", frame).direction;
  const change = example ? cargoAt("glucose", example).direction : 0;
  return (
    <div
      className="liverFlux"
      role="group"
      aria-label="Glucose exchange across the whole liver"
      data-flow={direction}
    >
      <div>
        <span>
          Whole liver · {timeLabel(frame.time)}
          {interval ? " · last " + Math.round(interval.seconds) + " s" : ""}
        </span>
        <b>
          {direction === 1
            ? "Glucose in"
            : direction === -1
              ? "Glucose out"
              : interval
                ? "No net transfer"
                : "No interval yet"}
          {interval && direction !== 0 ? "  " + mg(Math.abs(interval.exchange)) : ""}
        </b>
        {interval && (
          <span>
            Glycogen {interval.net < 0 ? "−" : interval.net > 0 ? "+" : ""}
            {mg(Math.abs(interval.net))}
          </span>
        )}
      </div>
      {example && (
        <button type="button" onClick={() => seek(other)}>
          {back !== undefined ? "Return" : change === 1 ? "See uptake" : "See release"}
          <span>{timeLabel(example.time)}</span>
        </button>
      )}
    </div>
  );
}

export function tractNumber(zone: string) {
  return /^portal-tract-[1-5]$/.test(zone) ? Number(zone.at(-1)) : 0;
}
const labels = [
  ["bile", "Bile out", "#deef74", 0.18],
  ["portal", "Portal blood in", "#ffbc9a", 0.5],
  ["artery", "Arterial blood in", "#ff877a", 0.82],
] as const;
export function TractLabels({
  depth,
  study,
  frame,
}: {
  depth: Study;
  study: (s: string) => void;
  frame: Frame;
}) {
  return (
    <>
      {labels.map(([id, l, color]) => (
        <button
          key={id}
          data-tract={id}
          aria-label={l}
          className="axisSource"
          style={{ color }}
          onClick={() => study(targetAddress(depth, id))}
          aria-pressed={id === (depth.targetGroup ?? depth.target)}
          hidden
        >
          <i />
          {depth.insulinInflow && id !== "bile" ? (
            <>
              {id === "portal" ? "Portal" : "Artery"}
              <span>{display(frame, id === "portal" ? "portalInsulin" : "insulin")}×</span>
            </>
          ) : depth.portalCargo && id !== "bile" ? (
            <>
              {l}
              <span>{depth.portalCargo === "glucose" ? "Meal sugar" : "Meal amino acids"}</span>
              <span>{sampleReading(frame, tracer[depth.portalCargo][id])} mg/dL</span>
            </>
          ) : (
            l
          )}
        </button>
      ))}
    </>
  );
}
const bloodSites = [
  ["portal", "Portal in", "#ffcf9f"],
  ["artery", "Artery in", "#ff9e8a"],
  ["central", "Liver out", "#d2b1ff"],
] as const;
const tracer = {
  glucose: { portal: "taggedPortal", artery: "taggedArterial", central: "liverTracer" },
  amino: { portal: "proteinPortal", artery: "proteinArterial", central: "proteinHepatic" },
} as const;

export function LobuleSamples({
  depth,
  study,
  frame,
}: {
  depth: Study;
  study: (s: string) => void;
  frame: Frame;
}) {
  const cargo = depth.portalCargo;
  if (
    !cargo ||
    depth.canal !== undefined ||
    depth.lobularCell ||
    depth.target === "bile" ||
    depth.target === "tissue"
  )
    return null;
  const what = cargo === "glucose" ? "Meal sugar" : "Meal amino acids";
  return (
    <>
      {bloodSites.map(([id, name, color]) => {
        const key = tracer[cargo][id];
        const value = sampleReading(frame, key) + " mg/dL";
        return (
          <button
            key={id}
            type="button"
            className="axisSource"
            style={{ color }}
            data-lobule-sample={id}
            aria-label={name + ", " + what + ", " + value}
            aria-pressed={depth.target === id}
            onClick={() => study(targetAddress(depth, id))}
            hidden
          >
            <i />
            {name}
            <span>{what}</span>
            <span>{value}</span>
          </button>
        );
      })}
    </>
  );
}
// Values come from the two whole-liver supplies and the mixed outflow.
// The two inlet leaders meet separate mouths of a single illustrated tract.
export function trackLobuleSamples(board: HTMLElement, canvas: HTMLCanvasElement, camera: Camera) {
  const tags = board.querySelectorAll<HTMLElement>("[data-lobule-sample]");
  if (!tags.length) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    wide = w > 1.4 * h && w >= 660;
  // Use the same pair as At the edge and One red cell.
  const tract = openings(0);
  const points = {
    portal: tract.portal.project(camera),
    artery: tract.artery.project(camera),
    central: tractAt(0, 0, 0).project(camera),
  };
  for (const tag of tags) {
    const id = tag.dataset.lobuleSample as keyof typeof points;
    const p = points[id],
      out = id === "central",
      upper = id === "portal";
    tag.hidden =
      w < 244 ||
      h < 166 ||
      Math.abs(p.x) > 0.96 ||
      Math.abs(p.y) > 0.95 ||
      Math.abs(p.z) > 1 ||
      camera.matrixWorld.elements[10] < 0.45;
    if (tag.hidden) continue;
    const width = tag.offsetWidth,
      height = tag.offsetHeight;
    const margin = Math.max(5, wide ? (w - h) / 2 - width - 8 : 6);
    const x = out ? margin : w - margin - width;
    const y = wide ? (out ? 0.52 : upper ? 0.21 : 0.79) * h : upper ? height / 2 + 5 : h - height / 2 - 5;
    const start = wide || out ? (out ? width : 0) : width * 0.5;
    const from = wide || out ? 0 : (upper ? 1 : -1) * height * 0.5;
    const dx = 0.5 * (1 + p.x) * w - x - start,
      dy = 0.5 * (1 - p.y) * h - y - from;
    const length = Math.hypot(dx, dy);
    if (length < 15 || (start === 0 ? dx > 0 : start === width ? dx < 0 : upper ? dy < 0 : dy > 0)) {
      tag.hidden = true;
      continue;
    }
    tag.style.left = canvas.offsetLeft + x + "px";
    tag.style.top = canvas.offsetTop + y + "px";
    const line = tag.firstElementChild as HTMLElement;
    line.style.left = start + "px";
    line.style.top = height * 0.5 + from + "px";
    line.style.width = Math.max(1, length - 3) + "px";
    line.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
  }
}
export function trackTract(board: HTMLElement, canvas: HTMLCanvasElement, camera: Camera, sector = 0) {
  const tract = openings(sector);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const tags = board.querySelectorAll<HTMLElement>("[data-tract]");
  if (!tags.length) return;
  // Keep the three leaders in projected order, including at the far edge.
  const points = labels.map(([id]) => tract[id].clone().project(camera));
  const rows = points.slice().sort((a, b) => b.y - a.y);
  const left = Math.max(8, w * 0.5 - h * 0.58, panelInset(canvas, "left"));
  for (const tag of tags) {
    const p = points[labels.findIndex(([id]) => id === tag.dataset.tract)];
    const row = labels[rows.indexOf(p)][3];
    tag.hidden =
      Math.abs(p.x) > 0.96 ||
      Math.abs(p.y) > 0.95 ||
      Math.abs(p.z) > 1 ||
      camera.matrixWorld.elements[10] < 0.76;
    if (tag.hidden) continue;
    const y = row * h,
      dx = (p.x + 1) * w * 0.5 - left - tag.offsetWidth,
      dy = (1 - p.y) * h * 0.5 - y;
    if (dx < 20) {
      tag.hidden = true;
      continue;
    }
    tag.style.left = canvas.offsetLeft + left + "px";
    tag.style.top = canvas.offsetTop + y + "px";
    const line = tag.firstElementChild as HTMLElement;
    line.style.left = "100%";
    line.style.width = Math.hypot(dx, dy) + "px";
    line.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
  }
}
export function trackInsulin(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: Camera,
  position?: import("three").Vector3,
) {
  const tag = board.querySelector<HTMLElement>("[data-signal-site]");
  if (!tag || !position) return;
  const p = position.clone().project(camera);
  tag.hidden =
    Math.abs(p.x) > 0.97 ||
    Math.abs(p.y) > 0.92 ||
    Math.abs(p.z) > 1 ||
    camera.matrixWorld.elements[10] < 0.4;
  if (tag.hidden) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    y = 0.73 * h;
  const left = Math.min(w - tag.offsetWidth - 7, w * 0.5 + 0.32 * h);
  const dx = 0.5 * (p.x + 1) * w - left;
  const dy = 0.5 * (1 - p.y) * h - y;
  if (dx > -14) {
    tag.hidden = true;
    return;
  }
  tag.style.left = canvas.offsetLeft + left + "px";
  tag.style.top = canvas.offsetTop + y + "px";
  const line = tag.firstElementChild as HTMLElement;
  line.style.width = Math.max(1, Math.hypot(dx, dy) - 6) + "px";
  line.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
}

export function trackLiverCell(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: Camera,
  position?: import("three").Vector3,
) {
  const tag = board.querySelector<HTMLElement>(".lobularMarker");
  if (!tag || !position) return;
  const p = position.clone().project(camera);
  tag.hidden = Math.abs(p.x) > 0.97 || Math.abs(p.y) > 0.95 || Math.abs(p.z) > 1;
  tag.style.left = canvas.offsetLeft + canvas.clientWidth * 0.5 * (1 + p.x) + "px";
  tag.style.top = canvas.offsetTop + canvas.clientHeight * 0.5 * (1 - p.y) + "px";
}
