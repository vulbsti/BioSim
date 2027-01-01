import type { VesselGraph } from "../physical/vessel-flow";
import type { Detail } from "./explore";
import { legSegments, upperAndRenalSegments } from "./legTrace";
import { connectedSegments } from "./vascular";

export type BodyVessel = {
  id: string;
  name: string;
  returning: boolean;
  role: string;
  position: [number, number, number];
  before: string[];
  after: string[];
};

// A route ends at the last connected wall shown in the body. Never
// connect an artery to a nearby vein to stand in for a capillary bed.
export function heartPaths(graph: VesselGraph, parts: readonly Pick<Detail, "id" | "name">[]) {
  const valid = connectedSegments(graph);
  const legs = legSegments(graph, valid),
    other = upperAndRenalSegments(graph, valid);
  const paths = new Map<string, BodyVessel>();
  const centers = new Map<string, number[]>();
  const names = new Map(parts.map((p) => [p.id, p.name]));
  for (const [i, s] of graph.segments.entries()) {
    if (!(legs[i] || other[i])) continue;
    const name = names.get(s.part);
    if (!name) continue;
    const returning = s.circuit === "venous";
    let wall = paths.get(s.part);
    if (!wall) {
      wall = {
        id: s.part,
        name,
        returning,
        role: purpose(name, returning),
        position: [0, 0, 0],
        before: [],
        after: [],
      };
      paths.set(s.part, wall);
      centers.set(s.part, []);
    }
    centers.get(s.part)!.push(...s.points);
    if (s.parent === null) continue;
    // At three forks the source gives the shared stretch the name
    // of one daughter vessel. Walk only through verified contacts to
    // the next named trunk. See the route notes in PHYSIOLOGY_MODEL.
    let p = graph.segments[s.parent];
    const fork =
      (s.part === "FJ2118" && p.part === "FJ2183") ||
      (s.part === "FJ2173" && p.part === "FJ2193") ||
      (s.part === "FJ3476" && p.part === "FJ3576");
    if (fork) {
      const junction = p.part;
      while (p.part === junction && p.parent !== null) {
        const next = graph.segments[p.parent];
        if (next.part !== junction && p.junction !== "contact") break;
        p = next;
      }
      if (p.part !== (s.part === "FJ2118" ? "FJ2117" : s.part === "FJ2173" ? "FJ2171" : "FJ1932")) continue;
    }
    if (s.junction !== "contact" || p.circuit !== s.circuit || s.part === p.part) continue;
    const up = paths.get(p.part);
    if (!up) continue;
    const [from, to] = returning ? [wall, up] : [up, wall];
    if (!from.after.includes(to.id)) from.after.push(to.id);
    if (!to.before.includes(from.id)) to.before.push(from.id);
  }
  // Point to a station on the highlighted vessel, never its box centre
  // (which can sit outside a bend). The graph stores tenths of a mm.
  for (const [id, wall] of paths) {
    const p = centers.get(id)!;
    const at = Math.floor(p.length / 6) * 3;
    wall.position = [p[at] / 10, p[at + 1] / 10, p[at + 2] / 10];
    // Adjacent pieces of one named vein still have distinct atlas IDs.
    if (wall.before.some((k) => paths.get(k)?.name === wall.name)) wall.name += " · nearer heart";
  }
  return paths;
}

function purpose(name: string, back: boolean) {
  if (/renal/i.test(name))
    return back ? "Returns blood from the kidney." : "Supplies the kidney for filtration.";
  if (/jugular/i.test(name)) return "Drains blood from the head and neck.";
  if (/carotid/i.test(name)) return "Supplies the head and neck.";
  if (/brachiocephalic/i.test(name))
    return back ? "Brings blood from the arm and neck." : "Feeds branches to the right arm and head.";
  if (/superior vena/i.test(name)) return "Returns blood from the upper body to the heart.";
  if (/inferior vena/i.test(name)) return "Returns blood from below the chest.";
  if (/aorta/i.test(name)) return "Carries blood pumped by the left ventricle.";
  if (/iliac/i.test(name))
    return back ? "Returns blood through the pelvis." : "Carries blood through the pelvis toward the leg.";
  if (/femoral|tibial|popliteal/i.test(name))
    return back ? "Drains blood from the leg." : "Carries blood down the leg.";
  if (/radial/i.test(name)) return "Supplies the forearm and hand.";
  if (/cephalic/i.test(name)) return "Drains the outer side of the arm.";
  return back ? "Carries blood back from the arm." : "Carries blood toward the arm.";
}

export function heartPathView(flow: boolean, id: string) {
  const base = flow ? "activity" : "surface";
  return id ? base + "~route~" + id : flow ? "activity" : "";
}

export function placeVesselNote(
  el: HTMLDivElement,
  canvas: HTMLCanvasElement,
  p: { x: number; y: number; z: number },
) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    cw = el.offsetWidth,
    ch = el.offsetHeight;
  const x = w * (p.x + 1) * 0.5,
    y = h * (1 - p.y) * 0.5;
  const visible = Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) <= 1;
  // At phone width put the description across the figure from the
  // vessel. On a wide screen it can sit on the same side.
  const right = w < 660 ? x < w * 0.5 : x >= w * 0.5;
  el.dataset.calf = String(w < 560 && x >= w * 0.5 && y > h - 100);
  const gap = Math.min(236, w * 0.27);
  const left = right ? Math.min(w - cw - 7, w / 2 + gap) : Math.max(7, w / 2 - gap - cw);
  const top = Math.max(10, Math.min(h - ch - 95, y - ch * 0.48));
  el.style.left = canvas.offsetLeft + left + "px";
  el.style.top = canvas.offsetTop + top + "px";
  const thread = el.querySelector("i")!;
  thread.hidden = !visible;
  if (!visible) return;
  const startX = right ? 0 : cw;
  const startY = Math.max(12, Math.min(ch - 12, y - top));
  const dx = x - left - startX,
    dy = y - top - startY;
  thread.style.left = startX + "px";
  thread.style.top = startY + "px";
  thread.style.width = Math.hypot(dx, dy) + "px";
  thread.style.transform = "rotate(" + Math.atan2(dy, dx) + "rad)";
}
