import type { PerspectiveCamera } from "three";
import { Vector3 } from "three";
import { CHAMBERS, atPhase, type Chamber, type HeartCycle, type Valve, VALVES } from "../simulation/heart";
import { valveOrigin, valveNormal } from "../pulse/valveSeat";
import { tipCentre, type Ventricle } from "./ventricularBlood";
import { inMovingHeart, heartCellAt } from "./ventricularPassage";
import {
  chamberCenters,
  fourChamberNormal,
  outletNormal,
  sectionDistance,
  viewForValve,
} from "../pulse/section";
import { pairedValve, viewsInHeart } from "./heartVisit";
import { pumpSteps, transport } from "./beat";
import { localHeartReading, chamberCut, valvePressure } from "./chamberSection";

// Inlet and outlet lie at different depths. Keep a named opening in
// view while the beat advances, even just after the leaflets close.
export function sectionValve(selected: string, opening: number) {
  const match = (id: Valve) =>
    opening >= 100 - viewForValve(id) - 5 &&
    opening <= 100 - viewForValve(id) + (id === "mitral" || id === "tricuspid" ? 7 : 5);
  // The outlets appear at different depths. Identify the one the
  // visitor has exposed, even before they know a valve's name.
  if (!selected) {
    return (["pulmonary", "aortic"] as const).find((id) => {
      const centre = 100 - viewForValve(id);
      return opening >= centre - 4 && opening <= centre + 1;
    });
  }
  const valve = VALVES.find((id) => id === selected);
  if (valve) return match(valve) ? valve : undefined;
  const chamber = CHAMBERS.find((id) => id === selected);
  if (!chamber) return;
  const inlet = chamber[0] === "l" ? "mitral" : "tricuspid";
  if (match(inlet)) return inlet;
  if (chamber[1] === "a") return;
  const outlet = chamber === "lv" ? "aortic" : "pulmonary";
  return match(outlet) ? outlet : undefined;
}

// The observer sits just behind the moving cell. Show the same position
// through the four-chamber plane, including shortening of the heart wall.
export function cellSection(cycle: HeartCycle, side: Ventricle, phase: number, tip = false) {
  const p = new Vector3();
  if (tip) tipCentre(p, side);
  else heartCellAt(p, cycle, side, phase);
  return {
    key: "cell-section",
    kind: "chambers",
    point: [0, 0, 0],
    mark: inMovingHeart(p, cycle, phase).toArray(),
    scale: 158,
    offset: [-2, -16, 3],
    direction: fourChamberNormal.toArray(),
    posed: true,
  } as const;
}

export function CellSection({ select, tip }: { select: () => void; tip?: Ventricle }) {
  const other = tip === "lv" ? "right" : "left";
  const action = "Compare the " + other + " ventricle at the same beat";
  return (
    <button
      type="button"
      className="cellSection"
      data-loupe="cell-section"
      data-tip={tip}
      aria-label={tip ? action : "Locate cell in the heart"}
      title={tip ? action : "Pause and see this cell in the four chambers"}
      onClick={select}
    >
      <i hidden />
      <span aria-hidden data-crosshair="" />
      <b>{tip ? (tip === "lv" ? "Right tip" : "Left tip") : "Show path"} ›</b>
    </button>
  );
}

export function HeartCellLabel({ side, enter }: { side: "lv" | "rv"; enter: () => void }) {
  return (
    <div className="heartCellPin" data-side={side} hidden>
      <svg aria-hidden="true">
        <line />
        <circle />
      </svg>
      <button type="button" onClick={enter} aria-label="Ride beside the marked cell">
        <span />
        <b>Ride inside ›</b>
      </button>
    </div>
  );
}

export function ChamberLabels({
  selected,
  opening,
  choose,
}: {
  selected: string;
  opening: number;
  choose: (id: Chamber | Valve) => void;
}) {
  const valve = sectionValve(selected, opening);
  return (
    <>
      <div className="chamberLabels" aria-label="Blood in the chambers" role="group" hidden>
        {CHAMBERS.map((id) => (
          <div key={id} data-room={id}>
            <svg aria-hidden="true">
              <path />
              <circle r="2.6" />
            </svg>
            <button aria-pressed={selected === id} onClick={() => choose(id)}>
              <span>{pumpSteps[id].name}</span>
              <strong />
              <i aria-hidden="true" />
              <small />
            </button>
          </div>
        ))}
      </div>
      {valve && (
        <div className="valveLabel" data-valve={valve} data-selected={!!selected || undefined} hidden>
          <svg aria-hidden="true">
            <path />
            <circle r="5" />
          </svg>
          <button
            type="button"
            aria-pressed={selected === valve}
            aria-label={"Inspect " + valve + " valve"}
            data-loupe="seated-valve"
            onClick={() => choose(valve)}
          >
            <span>
              {valve[0].toUpperCase() + valve.slice(1)}
              <span> valve</span>
            </span>
            {(valve === "pulmonary" || valve === "aortic") && (
              <span>{valve === "pulmonary" ? "To lungs" : "To body"}</span>
            )}
            <small />
          </button>
        </div>
      )}
    </>
  );
}

function alignValve(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  cycle: HeartCycle,
  t: number,
  face: number,
  margin: number,
  size: number,
  offset?: Vector3,
) {
  const panel = board.querySelector<HTMLElement>(".valveLabel");
  if (!panel) return;
  const id = panel.dataset.valve as Valve;
  const point = inMovingHeart(valveOrigin(id), cycle, t);
  if (offset) point.add(offset);
  point.project(camera);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const x = (1 + point.x) * w * 0.5,
    y = (1 - point.y) * h * 0.5;
  const right = id === "aortic" || id === "mitral";
  const width = Math.min(133, Math.max(64, margin - 6));
  // On shallow screens the two chamber buttons leave too little room
  // between them. Use the space beyond the column when available.
  const outer = h < 280 && margin >= width + 151;
  const anteriorAngle = !!offset && face < 0.92 && -eye.dot(heartSurfaceEye) > 0.958;
  const tall = w < h * 0.96;
  const freeSide = margin > 304;
  const side = panel.hasAttribute("data-selected")
    ? Math.floor(
        Math.min(
          188,
          tall ? w * 0.205 : Math.max(0, margin - 10),
          freeSide ? h * 0.32 : tall ? h * 0.33 : h * 0.41 - 106,
        ),
      )
    : 0;
  const loupe = side >= 69;
  // Use the outer rail on wide screens. In portrait the opening
  // and the reading sit between the atrial and ventricular labels.
  const gap = loupe
    ? side + Math.max(6, Math.min(48, (margin - side) * 0.42))
    : Math.max(width + 4, margin - (outer ? 147 : 0));
  const edge = right ? w - gap : gap;
  const fromFront = anteriorAngle;
  if (
    (!fromFront && face < 0.92) ||
    h < 150 ||
    size < 127 ||
    w < 240 ||
    Math.abs(point.y) > 0.78 ||
    (right ? edge - x : x - edge) < 24
  ) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  panel.style.left = canvas.offsetLeft + "px";
  panel.style.top = canvas.offsetTop + "px";
  panel.style.width = w + "px";
  panel.style.height = h + "px";
  panel.dataset.small = String((loupe ? side : width) < 104);
  panel.toggleAttribute("data-window", loupe);
  panel.dataset.tight = String(!outer && h < 256);
  const live = !!cycle.open[id][Math.floor(t * cycle.samples) % cycle.samples];
  panel.dataset.open = String(live);
  const button = panel.querySelector("button")!;
  const tag = button.querySelector("small")!;
  const text = live ? "Open" : "Closed";
  if (tag.textContent !== text) tag.textContent = text;
  const startY = Math.round(h * (anteriorAngle && !tall ? 0.561 : 0.502) - (loupe ? 15 : 0));
  const space = loupe ? side : width;
  button.style.width = space + "px";
  button.style.left = Math.round(right ? edge : edge - space) + "px";
  button.style.top = (loupe ? Math.round(startY - side / 2) : startY) + "px";
  const end = panel.querySelector("circle")!;
  end.setAttribute("cx", String(x));
  end.setAttribute("cy", String(y));
  panel
    .querySelector("path")!
    .setAttribute("d", `M ${edge} ${startY} H ${0.68 * edge + 0.32 * x} L ${x} ${y}`);
  if (!loupe) return;
  // Look through the opening from upstream, even when the section
  // only exposes the edge of the moving leaflet.
  const from = id === "mitral" ? "la" : id === "tricuspid" ? "ra" : id === "aortic" ? "lv" : "rv";
  return {
    key: "seated-valve",
    slot: { cx: edge + ((right ? 1 : -1) * side) / 2, cy: startY, side },
    ...valveLens(id, from, cycle, t),
  } as const;
}

function valveLens(id: Valve, from: Chamber, cycle: HeartCycle, t: number) {
  const seat = viewsInHeart.find((v) => v.to === id && v.from === from)!;
  // A view all the way from the middle of the left ventricle
  // looks through the incoming mitral stream. Place the small
  // camera just below the moving aortic root instead.
  const outlet = id === "aortic";
  const fov = outlet ? 82 : seat.fov;
  return {
    kind: "chambers",
    from,
    id,
    fov,
    point: [0, 0, 0],
    axis: outlet ? valveNormal(id).negate() : seat.axis,
    center: outlet ? inMovingHeart(valveOrigin(id), cycle, t) : seat.center,
    scale: outlet ? 34 : 2 * seat.radius * Math.tan((fov * Math.PI) / 360),
    posed: true,
  } as const;
}

export function ValvePartner({ zone, turn }: { zone: string; turn: (zone: string) => void }) {
  const pair = pairedValve(zone);
  if (!pair) return null;
  const { id } = pair;
  const role = id === "aortic" || id === "pulmonary" ? "outlet" : "inlet";
  const action = "Face the " + id + " valve";
  return (
    <button
      type="button"
      className="pairedValve"
      data-loupe="paired-valve"
      data-paired={id}
      aria-label={action}
      title={action + " · " + role + " in this ventricle"}
      onClick={() => turn(pair.zone)}
    >
      <span>
        <strong>{id[0].toUpperCase() + id.slice(1)} ›</strong>
        <small />
      </span>
    </button>
  );
}

export function alignPartner(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  zone: string,
  cycle: HeartCycle,
  t: number,
) {
  const pair = pairedValve(zone);
  if (!pair) return;
  const button = board.querySelector<HTMLButtonElement>(".pairedValve");
  if (!button || button.dataset.paired !== pair.id) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const full = board.classList.contains("maximized");
  const top = full ? (h < 380 ? 49 : w < 1120 ? 88 : 65) : 8;
  const side = Math.floor(Math.min(209, w * 0.234, (h - top) * 0.354));
  button.hidden = side < 63;
  if (button.hidden) return;
  // The desktop experiment panel overlaps the outside of the canvas.
  const inset = !full && window.innerWidth >= 1120 ? 47 : Math.max(16, Math.round(w * 0.026));
  const x = w - side - inset;
  button.dataset.tight = String(side < 122);
  button.style.left = canvas.offsetLeft + x + "px";
  button.style.top = canvas.offsetTop + top + "px";
  button.style.width = button.style.height = side + "px";
  const { id, from, facing } = pair;
  const { open } = valvePressure(cycle, t, id);
  const flow = Math.round(transport(cycle, id, t).flux);
  const closed = !open && !valvePressure(cycle, t, facing).open;
  const state = open ? "Open" : closed ? "Both closed" : "Closed";
  const status = state + (open ? " · " + flow + " mL/s" : "");
  const label = button.querySelector("small")!;
  if (label.textContent !== status) {
    label.textContent = status;
    button.dataset.open = String(open);
    button.setAttribute("aria-description", status + " at this instant");
  }
  return {
    key: "paired-valve",
    slot: { cx: x + side / 2, cy: top + side / 2, side },
    ...valveLens(id, from, cycle, t),
  } as const;
}

// Use the centre of each cast near the plane through the four rooms.
// Restrict callouts to views where all four are still exposed, in frame
// and on the expected sides. Orbit and zoom remain unrestricted.
// The surface slider cuts through the same casts from a more oblique
// angle. Limit callouts to the neighbourhood of the anterior camera
// where all four openings remain visible.
export const heartSurfaceEye = new Vector3(0.49, 0.83, 1).normalize();
const sliceNormal = new Vector3(),
  anchor = new Vector3(),
  eye = new Vector3();
// A visible marker belongs to its chamber label, even when a thin
// supporting cord crosses behind it. Keep the rest of the leader clear.
export function chamberAtMarker(board: HTMLElement, x: number, y: number) {
  const panel = board.querySelector<HTMLElement>(".chamberLabels");
  if (!panel || panel.hidden) return;
  for (const id of CHAMBERS) {
    const dot = panel.querySelector<SVGCircleElement>('[data-room="' + id + '"] circle');
    if (dot && Math.hypot(x - dot.cx.baseVal.value, y - dot.cy.baseVal.value) <= dot.r.baseVal.value + 1)
      return id;
  }
}

export function alignChambers(
  board: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera,
  cycle: HeartCycle,
  t: number,
  opening: number,
  offset?: Vector3,
) {
  const pin = board.querySelector<HTMLElement>(".heartCellPin");
  if (pin) {
    const side = pin.dataset.side === "rv" ? "rv" : "lv";
    const { location } = heartCellAt(anchor, cycle, side, t);
    inMovingHeart(anchor, cycle, t);
    if (offset) anchor.add(offset);
    anchor.project(camera);
    const x = (1 + anchor.x) * 0.5 * canvas.clientWidth,
      y = (1 - anchor.y) * 0.5 * canvas.clientHeight;
    pin.hidden = Math.abs(anchor.z) > 1 || Math.abs(anchor.x) > 1 || Math.abs(anchor.y) > 1;
    if (pin.hidden) return;
    const text = pin.querySelector("span")!;
    if (text.textContent !== location) text.textContent = location;
    // The disc moves, but the action stays still under the visitor's
    // pointer. Pin to a free corner on taller screens.
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    pin.style.left = canvas.offsetLeft + "px";
    pin.style.top = canvas.offsetTop + "px";
    pin.style.width = w + "px";
    pin.style.height = h + "px";
    const wide = w > h * 0.82 + 268;
    const short = h < 290;
    const edge = wide ? side === "rv" : side === "lv";
    const button = pin.querySelector("button")!,
      ring = pin.querySelector("circle")!,
      line = pin.querySelector("line")!;
    const width = short ? 106 : 129;
    const pad = wide ? Math.max(4, w * 0.5 - h * 0.42 - width) : 4;
    const left = edge ? pad : w - pad - width;
    const cy = wide ? h * 0.4 : short ? 26 : 33;
    pin.dataset.short = String(short);
    button.style.top = cy + "px";
    button.style.left = left + "px";
    button.style.width = width + "px";
    const bx = left + (wide ? (edge ? width : 0) : width * 0.5),
      by = cy;
    const dist = Math.hypot(bx - x, by - y);
    const radius = Math.max(11, Math.min(21, h * 0.037));
    const f = radius / Math.max(dist, radius);
    ring.setAttribute("cx", String(x));
    ring.setAttribute("cy", String(y));
    ring.setAttribute("r", String(radius));
    line.setAttribute("x1", String(bx));
    line.setAttribute("y1", String(by));
    line.setAttribute("x2", String(x + (bx - x) * f));
    line.setAttribute("y2", String(y + (by - y) * f));
    return;
  }
  const panel = board.querySelector<HTMLElement>(".chamberLabels");
  if (!panel) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const face = -camera.getWorldDirection(eye).dot(fourChamberNormal);
  anchor.set(0, -12, 0);
  if (offset) anchor.add(offset);
  const size = camera.position.distanceTo(anchor) * 2 * Math.tan((camera.fov * Math.PI) / 360);
  const reference = (h * 161) / size;
  const margin = Math.max(0.5 * w - 0.373 * reference, Math.min(84, 0.5 * w - 0.318 * reference));
  // A portrait screen has room for the labels above and below the cast.
  const insetValve = alignValve(board, canvas, camera, cycle, t, face, margin, size, offset);
  const corners = margin < 85 && h >= 238 && reference <= w * 1.2 && (size * w) / h < 194;
  const edge = corners ? Math.min(w * (h < 335 ? 0.244 : 0.32), 121) : margin;
  const inset = corners ? w * 0.13 : edge + 6;
  const fromSurface =
    offset && face < 0.92 && face > 0.49 && opening >= 82 && -eye.dot(heartSurfaceEye) > 0.958;
  if (
    opening < 74 ||
    (!fromSurface && face < 0.92) ||
    h < 135 ||
    edge < 65 ||
    size < 127 ||
    (size > 232 && !corners)
  ) {
    panel.hidden = true;
    return insetValve;
  }
  const height = chamberCut(100 - opening);
  const plane = outletNormal(height, sliceNormal);
  const full = Math.max(...Object.values(cycle.summary.endDiastolic));
  const labelWidth = Math.min(139, edge - 7);
  const positions = CHAMBERS.map((id) => {
    const left = id.startsWith("l"),
      vent = id.endsWith("v");
    // Use the same shortening and twist as the exposed blood.
    inMovingHeart(anchor.copy(chamberCenters[id]), cycle, t);
    anchor.addScaledVector(fourChamberNormal, -sectionDistance(anchor, plane, height));
    if (offset) anchor.add(offset);
    anchor.project(camera);
    const x = (1 + anchor.x) * w * 0.5,
      y = (1 - anchor.y) * h * 0.5;
    return { id, x, y, left, vent };
  });
  if (
    positions.some(
      ({ x, y, left, vent }) =>
        x < inset ||
        x > w - inset ||
        y < 10 ||
        y > h - 10 ||
        (left ? x < w * 0.5 : x > w * 0.5) ||
        (vent ? y < h * (fromSurface ? 0.43 : 0.48) : y > h * (fromSurface ? 0.67 : 0.53)),
    )
  ) {
    panel.hidden = true;
    return insetValve;
  }
  panel.hidden = false;
  panel.style.left = canvas.offsetLeft + "px";
  panel.style.top = canvas.offsetTop + "px";
  panel.style.width = w + "px";
  panel.style.height = h + "px";
  panel.dataset.small = String(labelWidth < 112);
  panel.dataset.corners = String(corners);
  panel.dataset.actions = String((!corners || h > 384) && h >= 282 && labelWidth >= 93);
  for (const { id, x, y, left, vent } of positions) {
    const node = panel.querySelector<HTMLElement>('[data-room="' + id + '"]')!;
    const button = node.querySelector("button")!;
    const startY =
        (corners
          ? vent
            ? h < 324
              ? 0.84
              : 0.895
            : h < 324
              ? 0.16
              : 0.105
          : fromSurface
            ? vent
              ? 0.795
              : 0.36
            : vent
              ? h < 256
                ? 0.812
                : 0.755
              : h < 256
                ? 0.188
                : 0.266) * h,
      startX = left ? w - edge : edge;
    button.style.width = labelWidth + "px";
    button.style.left = (left ? startX : startX - labelWidth) + "px";
    button.style.top = startY + "px";
    // A filling atrium and an ejecting ventricle can share a beat.
    // Use the same local reading as the dial on selection.
    const amount = atPhase(cycle.volume[id], t);
    const { amount: text, stage } = localHeartReading(cycle, t, id);
    const action = node.querySelector("small")!;
    const what = stage === "Ejection" ? "Ejecting" : stage;
    if (action.textContent !== what) {
      action.textContent = what;
      button.title = pumpSteps[id].name + " · " + what;
    }
    const strong = node.querySelector("strong")!;
    if (strong.textContent !== text) strong.textContent = text;
    button.style.setProperty("--fill", String(amount / full));
    const line = node.querySelector("path")!,
      dot = node.querySelector("circle")!;
    const direction = left ? -1 : 1;
    const knee = startX + (x - startX) * 0.48;
    line.setAttribute("d", `M ${startX + direction * 3} ${startY} L ${knee} ${startY} ${x} ${y}`);
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
  }
  return insetValve;
}
