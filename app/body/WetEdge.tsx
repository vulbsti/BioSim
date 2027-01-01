import { Play } from "lucide-react";
import { useRef } from "react";
import { Mesh, Vector3, type Object3D, type PerspectiveCamera } from "three";
import { gutUptake, type Crossing } from "./absorptionStudy";
import { epithelialBase } from "./villusSite";
import type { Frame } from "./model";

const samples = {
  glucose: "Glucose",
  amino: "Amino acids",
  fat: "Packaged fat",
  water: "Water",
};

// A tap at the film explains the options in place. Only choosing a
// material enters the enlarged example. Rates belong to the entire gut.
export function WetEdge({
  frame,
  available,
  pause,
  follow,
}: {
  frame: Frame;
  available: Crossing[];
  pause: () => void;
  follow: (k: Crossing) => void;
}) {
  const summary = useRef<HTMLElement>(null);
  return (
    <details
      className="wetEdge"
      hidden
      onToggle={(e) => {
        if (e.currentTarget.open) pause();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && e.currentTarget.open) {
          e.preventDefault();
          e.stopPropagation();
          e.currentTarget.open = false;
          summary.current?.focus();
        }
      }}
    >
      <summary ref={summary} aria-label="What crosses the lining?">
        <svg aria-hidden>
          <line />
          <circle r="4" />
        </svg>
        <span>What crosses?</span>
      </summary>
      <section aria-label="Uptake across the whole intestine">
        <p>
          {available.length === 1 && available[0] === "water"
            ? "Water crosses the lining into blood."
            : "The flake stays in the gut. Smaller molecules can cross the lining."}
        </p>
        <small>Whole intestine · choose a crossing</small>
        {available.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => follow(k)}
            aria-label={"Follow " + samples[k].toLowerCase() + " into " + (k === "fat" ? "lymph" : "blood")}
          >
            <span>
              <Play size={11} fill="currentColor" aria-hidden /> {samples[k]} →{" "}
              {k === "fat" ? "lymph" : "blood"}
            </span>
            <strong>{gutUptake(frame, k)}</strong>
          </button>
        ))}
      </section>
    </details>
  );
}

// The pale edge on a closed villus is the zero contour of the signed
// clearances used by its shader. Interpolate across actual edges of that
// mesh. Never use a fixed position when the wave moves off the villus.
export function wetEdgePoint(group: Object3D, camera: PerspectiveCamera) {
  if (group.userData.contact !== "edge") return;
  const leaf = group.getObjectByName("selected-villus");
  if (!(leaf instanceof Mesh) || !leaf.visible) return;
  const { position, clearance, normal } = leaf.geometry.attributes;
  if (!clearance) return;
  const eye = leaf.worldToLocal(camera.position.clone());
  const p = new Vector3(),
    q = new Vector3(),
    view = new Vector3(),
    ndc = new Vector3(),
    winner = new Vector3();
  const idx = leaf.geometry.index!.array;
  let best = -Infinity;
  for (let i = 0; i < idx.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = idx[i + j],
        b = idx[i + ((j + 1) % 3)];
      const h = clearance.getX(a),
        t = clearance.getX(b);
      if (h < 0 || t >= 0) continue;
      const f = h / (h - t);
      p.fromBufferAttribute(position, a).lerp(q.fromBufferAttribute(position, b), f);
      if (p.z < epithelialBase) continue;
      // The sheet winds into the villus. Prefer the exposed near face.
      view.subVectors(p, eye).normalize();
      const face = view.dot(q.fromBufferAttribute(normal, a));
      if (face < 0.14) continue;
      ndc.copy(p).applyMatrix4(leaf.matrixWorld).project(camera);
      if (Math.abs(ndc.x) > 0.86 || Math.abs(ndc.y) > 0.55 || Math.abs(ndc.z) >= 1) continue;
      const score = face - 0.71 * Math.abs(p.z - 0.6) - 0.36 * Math.abs(ndc.x);
      if (score > best) {
        best = score;
        winner.copy(ndc);
      }
    }
  }
  if (best > -Infinity) return winner;
}

export function alignWetEdge(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  group: Object3D,
) {
  const menu = board.querySelector<HTMLDetailsElement>(".wetEdge");
  if (!menu) return;
  const point = wetEdgePoint(group, camera);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!point || w < 230 || h < 124) {
    menu.hidden = true;
    menu.open = false;
    return;
  }
  menu.hidden = false;
  const x = ((1 + point.x) * w) / 2,
    y = ((1 - point.y) * h) / 2;
  const width = Math.min(w - 18, 272);
  const cx = Math.min(w - width * 0.5 - 6, Math.max(width * 0.5 + 6, x + (point.x > 0.06 ? -50 : 50)));
  // The wall and wave sliders can occupy the lower third of a
  // phone. Keep the button above them without moving the actual dot.
  const bottom = board.querySelector<HTMLElement>("label.opening")?.getBoundingClientRect();
  const area = canvas.getBoundingClientRect();
  const ceiling =
    bottom && bottom.top > area.top && bottom.width > 0
      ? Math.min(h * 0.79, bottom.top - area.top - 23)
      : h * 0.76;
  const short = ceiling < 333;
  // Short non-immersed views can borrow the space over the header
  // for the open options, while the pin stays on the true wet edge.
  const cy =
    h < 215
      ? Math.min(h - 19, ceiling + 16)
      : Math.min(ceiling, Math.max(short ? 282 : 0, y + Math.min(0.117 * h, 64)));
  const shift = cy - y < 34 ? Math.min(w - 65, Math.max(65, x + (x > w * 0.5 ? -90 : 90))) - cx : 0;
  menu.dataset.short = String(short);
  menu.style.setProperty("--edge-side", shift + "px");
  // Leave the labelled tissue in view while there is room beside it.
  const beside = w >= 820 ? Math.max(0, Math.min(w - cx - width * 0.5 - 12, 259)) : 0;
  menu.style.setProperty("--edge-offset", beside + "px");
  menu.style.width = width + "px";
  menu.style.left = canvas.offsetLeft + cx + "px";
  menu.style.top = canvas.offsetTop + cy + "px";
  const line = menu.querySelector("line")!;
  const dot = menu.querySelector("circle")!;
  dot.setAttribute("cx", String(x - cx - shift));
  dot.setAttribute("cy", String(y - cy));
  line.setAttribute("x2", String(x - cx - shift));
  line.setAttribute("y2", String(y - cy));
}
