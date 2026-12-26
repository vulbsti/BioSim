import type { Camera } from "three";
import { targetAddress, type Study } from "./depth";
import { openings } from "./lobularPaths";

const tract = openings(0);
const labels = [
  ["bile", "Bile out", "#deef74", 0.18],
  ["portal", "Portal blood in", "#ffbc9a", 0.5],
  ["artery", "Arterial blood in", "#ff877a", 0.82],
] as const;
export function TractLabels({ depth, study }: { depth: Study; study: (s: string) => void }) {
  return (
    <>
      {labels.map(([id, l, color]) => (
        <button
          key={id}
          data-tract={id}
          className="axisSource"
          style={{ color }}
          onClick={() => study(targetAddress(depth, id))}
          aria-pressed={id === depth.target}
          hidden
        >
          <i />
          {l}
        </button>
      ))}
    </>
  );
}
export function trackTract(board: HTMLElement, canvas: HTMLCanvasElement, camera: Camera) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  for (const tag of board.querySelectorAll<HTMLElement>("[data-tract]")) {
    const [id, , , row] = labels.find((l) => l[0] === tag.dataset.tract)!;
    const p = tract[id].clone().project(camera);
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
