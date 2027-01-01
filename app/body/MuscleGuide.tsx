import * as T from "three";
import { expressionCue } from "./expressionAtlas";
import { muscleAction } from "./muscleActions";
import { detailsFor, type Detail } from "./explore";

// These are shortcuts to atlas parts. The action describes a capability,
// not a claim about recruitment in the pictured step.
type Landmark = [code: string, label: string, action: string, height: number];
const front: Landmark[] = [
  ["FJ1464", "Pectoral", "Draws arm across", 0.214],
  ["FJ1467M", "Deltoid", "Raises arm", 0.148],
  ["FJ1478M", "Biceps", "Bends elbow", 0.303],
  ["FJ1487", "Forearm", "Bends elbow", 0.373],
  ["FJ1452M", "Oblique", "Turns trunk", 0.462],
  ["FJ1442", "Outer thigh", "Straightens knee", 0.565],
  ["FJ1433M", "Front thigh", "Lifts thigh", 0.646],
  ["FJ1439", "Shin", "Lifts foot", 0.794],
];
const back: Landmark[] = [
  ["FJ1521M", "Trapezius", "Shrugs shoulder", 0.124],
  ["FJ1513", "Deltoid", "Pulls arm back", 0.186],
  ["FJ1479M", "Triceps", "Straightens elbow", 0.315],
  ["FJ1452", "Oblique", "Turns trunk", 0.361],
  ["FJ1418M", "Gluteus", "Extends hip", 0.489],
  ["FJ1395", "Hamstring", "Bends knee", 0.611],
  ["FJ1394M", "Calf", "Lifts heel", 0.773],
];
const guides = [...front, ...back];
// These shortcut IDs occur in paired left and right meshes in this atlas.
export function muscleCue(part: Detail | null | undefined) {
  if (part?.key !== "muscle") return;
  const item = guides.find(([id]) => id.replace(/M$/, "") === part.id.replace(/M$/, ""));
  if (item) return { name: item[1], action: item[2] };
  const face = expressionCue(part.id);
  if (face) return face;
  const label = muscleAction(part.name);
  return label ? { name: label[2], action: label[3] } : undefined;
}

export function MuscleGuide({
  host,
  parts,
  choose,
}: {
  host: React.RefObject<HTMLDivElement | null>;
  parts: Detail[];
  choose: (id: string) => void;
}) {
  return (
    <div className="muscleGuide" role="group" aria-label="Muscles on the body" ref={host}>
      {guides.map(([id, label, action]) => {
        const part = parts.find((p) => p.id === id);
        if (!part) return null;
        return (
          <button
            key={id}
            hidden
            type="button"
            data-muscle={id}
            aria-label={"Select " + part.name}
            title={part.name + " · " + action}
            onClick={() => choose(id)}
          >
            <i aria-hidden="true" />
            <strong>{label}</strong>
            <small>{action}</small>
          </button>
        );
      })}
    </div>
  );
}

// Find an outward-facing point in the belly of this specific part. The
// label then follows the very same weighted vertex that the viewer picks.
function vertex(mesh: T.Mesh, entry: Detail, side: number) {
  const positions = mesh.geometry.getAttribute("position"),
    indices = mesh.geometry.index!;
  const c = entry.bounds.getCenter(new T.Vector3()),
    span = entry.bounds.getSize(new T.Vector3());
  let best = -Infinity,
    index = -1;
  for (let j = entry.start; j < entry.start + entry.count; j++) {
    const k = indices.getX(j);
    const x = (positions.getX(k) - c.x) / span.x;
    const y = (positions.getY(k) - c.y) / span.y;
    const z = (positions.getZ(k) - c.z) / span.z;
    const score = side * z - 1.12 * x * x - 4 * y * y;
    if (score > best) {
      best = score;
      index = k;
    }
  }
  return index;
}

type Site = {
  button: HTMLButtonElement;
  point: T.Vector3;
  part: Detail;
  index: number;
  rear: boolean;
  row: number;
};
export function muscleGuide(host: HTMLDivElement, mesh: T.Mesh) {
  const points: Site[] = [];
  const parts = detailsFor(mesh.geometry);
  for (const button of host.querySelectorAll<HTMLButtonElement>("button[data-muscle]")) {
    const part = parts.find((p) => p.id === button.dataset.muscle);
    if (!part) continue;
    const rear = back.some(([id]) => id === part.id),
      row = guides.find((l) => l[0] === part.id)![3];
    const index = vertex(mesh, part, rear ? -1 : 1);
    if (index >= 0) points.push({ button, point: new T.Vector3(), part, index, rear, row });
  }
  const facing = new T.Vector3();
  function align(camera: T.PerspectiveCamera, canvas: HTMLCanvasElement) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const ox = canvas.offsetLeft,
      oy = canvas.offsetTop;
    camera.getWorldDirection(facing);
    const rear = facing.z > 0;
    const narrow = w < 545 || h < 357;
    host.dataset.size = narrow ? "small" : "normal";
    host.dataset.face = rear ? "back" : "front";
    const indent = Math.min(w / 2 - (narrow ? 83 : 127), w * 0.255, h * 0.273);
    for (const { button, index, point, part, rear: behind, row } of points) {
      const visible = rear === behind && Math.abs(facing.z) > 0.57 && h > 179;
      if (!visible) {
        button.hidden = true;
        continue;
      }
      mesh.getVertexPosition(index, point);
      point.applyMatrix4(mesh.matrixWorld).project(camera);
      const side = (part.id.endsWith("M") ? 1 : -1) * (rear ? -1 : 1);
      const x = w * (0.5 + 0.5 * point.x),
        y = h * (0.5 - 0.5 * point.y);
      const left = w * 0.5 + side * indent;
      const top = h * row;
      button.hidden =
        point.z > 1 ||
        x < 0 ||
        y < 0 ||
        x > w ||
        y > h ||
        side * (left - x) < 3 ||
        Math.abs(y - top) > h * 0.255;
      if (button.hidden) continue;
      button.dataset.side = side < 0 ? "left" : "right";
      button.style.left = ox + left + "px";
      button.style.top = oy + top + "px";
      const leader = button.firstElementChild as HTMLElement;
      leader.style.width = Math.hypot(x - left, y - top) + "px";
      leader.style.transform = "rotate(" + Math.atan2(y - top, x - left) + "rad)";
      point.set(x, y, 0);
    }
  }
  function hit(x: number, y: number, radius: number) {
    let found: Detail | undefined;
    for (const { part, point, button } of points) {
      if (button.hidden) continue;
      const gap = Math.hypot(point.x - x, point.y - y);
      if (gap < radius) {
        radius = gap;
        found = part;
      }
    }
    return found;
  }
  return { host, mesh, align, hit };
}

// The full explanation already has a column on a large monitor.
// In compact layouts it floats from the toolbar. Keep the chosen
// muscle visible when the viewer opens it or turns the body.
export function placeMuscleNote(info: HTMLDetailsElement, canvas: HTMLCanvasElement, point: T.Vector3) {
  const panel = info.querySelector("section");
  const bar = info.parentElement;
  if (!panel || !bar) return;
  if (panel.offsetParent !== bar) {
    panel.removeAttribute("data-muscle-note");
    return;
  }
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const side = w >= 536 || h < 260;
  const edge = side ? (point.x < 0 ? "right" : "left") : point.y > 0 ? "bottom" : "top";
  const frame = canvas.getBoundingClientRect(),
    origin = bar.getBoundingClientRect();
  const width = Math.round(Math.min(360, w * (side ? 0.415 : 0.96)));
  const x = frame.left - origin.left + (edge === "right" ? w - width - 6 : side ? 6 : (w - width) / 2);
  const y = frame.top - origin.top + (edge === "bottom" ? h - 8 : 8);
  // Let the note use more space above a foot or below a shoulder.
  // Keep a margin around the ring, including on the smallest screens.
  const free = 0.5 + 0.05 * Math.floor(10 * Math.min(1, Math.abs(point.y)));
  const maxHeight = side ? h - 16 : h * free - 28;
  if (panel.dataset.muscleNote !== edge) panel.dataset.muscleNote = edge;
  const box = [x, y, width, maxHeight].map((n) => Math.round(n) + "px");
  const keys = ["--note-x", "--note-y", "--note-w", "--note-h"];
  for (const [i, key] of keys.entries()) {
    if (panel.style.getPropertyValue(key) !== box[i]) panel.style.setProperty(key, box[i]);
  }
}
