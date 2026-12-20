import { Vector3, type Camera } from "three";
import { lever, type KneePose } from "../simulation/knee";

export function CuffMeasure({ pose }: { pose: KneePose }) {
  return (
    <svg
      className="cuffMeasure"
      role="img"
      aria-label={"Horizontal reach " + (pose.arm * 100).toFixed(1) + " cm. Gravity pulls the cuff down."}
    >
      <path className="guide" />
      <path className="span" />
      <circle r="4.5" />
      <path className="gravity" />
      <text className="measure" textAnchor="middle">
        {(pose.arm * 100).toFixed(1)} cm reach
      </text>
      <text className="mass">{pose.cuff} kg</text>
    </svg>
  );
}

// Project the lever arm and the line of action of gravity. Screen distance
// varies with the camera but the dimension is always measured on the model.
export function trackCuff(board: HTMLElement, canvas: HTMLCanvasElement, camera: Camera, pose: KneePose) {
  const svg = board.querySelector<SVGSVGElement>(".cuffMeasure");
  if (!svg) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const screen = (x: number, y: number) => {
    const p = new Vector3(x, y, 0).project(camera);
    return {
      x: canvas.offsetLeft + ((1 + p.x) * w) / 2,
      y: canvas.offsetTop + ((1 - p.y) * h) / 2,
      inside: Math.abs(p.x) < 0.98 && Math.abs(p.y) < 0.99 && Math.abs(p.z) < 1,
    };
  };
  const x = 1000 * pose.arm,
    y = -1000 * lever * Math.sin(pose.angle);
  const knee = screen(0, 0),
    cuff = screen(x, y),
    left = screen(0, 129),
    right = screen(x, 129),
    down = screen(x, y - 187);
  const visible =
    Math.abs(camera.matrixWorld.elements[10]) > 0.66 &&
    knee.inside &&
    cuff.inside &&
    left.inside &&
    right.inside &&
    down.inside;
  svg.style.visibility = visible ? "visible" : "hidden";
  if (!visible) return;
  const point = (p: typeof knee) => p.x.toFixed(2) + " " + p.y.toFixed(2);
  const origin = svg.querySelector("circle")!;
  origin.setAttribute("cx", String(knee.x));
  origin.setAttribute("cy", String(knee.y));
  const path = (id: string, d: string) => svg.querySelector(id)!.setAttribute("d", d);
  path(".guide", "M" + point(knee) + "L" + point(left) + "M" + point(right) + "L" + point(cuff));
  path(
    ".span",
    "M" + point(left) + "L" + point(right) + " M" + point(left) + "v-4 8 M" + point(right) + "v-4 8",
  );
  const dx = down.x - cuff.x,
    dy = down.y - cuff.y,
    len = Math.hypot(dx, dy);
  const end = (side: number) =>
    [down.x - (dx * 8 + side * dy * 5) / len, down.y - (dy * 8 - side * dx * 5) / len].join(" ");
  path(".gravity", "M" + point(cuff) + "L" + point(down) + " M" + end(-1) + "L" + point(down) + " " + end(1));
  const label = (id: string, x: number, y: number, anchor: string) => {
    const text = svg.querySelector(id)!;
    text.setAttribute("x", String(x));
    text.setAttribute("y", String(y));
    text.setAttribute("text-anchor", anchor);
  };
  label(".measure", (left.x + right.x) / 2, Math.min(left.y, right.y) - 7, "middle");
  const placeLeft =
    down.x > canvas.offsetLeft + w - 55 ||
    (pose.flexion > 20 && right.x > left.x && down.x > canvas.offsetLeft + 55);
  label(".mass", down.x + (placeLeft ? -9 : 9), down.y - 3, placeLeft ? "end" : "start");
}
