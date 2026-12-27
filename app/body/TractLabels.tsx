import type { Camera } from "three";
import { targetAddress, type Study } from "./depth";
import { display, type Frame } from "./model";
import { openings } from "./lobularPaths";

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
          ) : (
            l
          )}
        </button>
      ))}
    </>
  );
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
  for (const tag of tags) {
    const p = points[labels.findIndex(([id]) => id === tag.dataset.tract)];
    const row = labels[rows.indexOf(p)][3];
    tag.hidden =
      Math.abs(p.x) > 0.96 ||
      Math.abs(p.y) > 0.95 ||
      Math.abs(p.z) > 1 ||
      camera.matrixWorld.elements[10] < 0.76;
    if (tag.hidden) continue;
    const left = Math.max(8, w * 0.5 - h * 0.58);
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
