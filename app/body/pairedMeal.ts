import * as T from "three";
import {
  deliverySeconds,
  sampleAtSite,
  sampleStage,
  finalSite,
  recruitment,
  glucoseSamples,
} from "./recruitment";
import type { Frame, Metric } from "./model";
import type { InteriorScene } from "./tissue";
import { metabolicStudy } from "./metabolism";
import { uptakeStudy } from "./uptakeStudy";
import { releaseCount } from "./isletSites";

export type Sample = "islet" | "reserve" | "uptake";
export function pairedStudy(kind: Sample, target = "") {
  return kind === "uptake"
    ? uptakeStudy("reserve~inside", target)
    : metabolicStudy(kind, "meal", kind === "reserve" ? "inside" : "", target);
}

// The same named structure in two illustrative sections. Only accept
// positions and sites offered by the corresponding full study.
export function matchTissue(key: string, membrane: boolean) {
  const [kind, id, extra] = key.split(".");
  if (!id || extra !== undefined || (kind !== "islet" && kind !== (membrane ? "uptake" : "reserve"))) return;
  const study = pairedStudy(kind, id);
  if (study.target !== id) return;
  return { kind, id, key, title: study.title, note: study.note };
}
export type TissueMatch = NonNullable<ReturnType<typeof matchTissue>>;
export type TissuePicker = (slot: HTMLElement, x: number, y: number) => string;

// Offer a site at which the two illustrative responses actually differ, if
// possible. An explicit selection always wins, even if both cells agree.
export function pairedRing(usual: Frame, half: Frame, match?: TissueMatch) {
  const a = recruitment(usual, 1),
    b = recruitment(half, 1);
  if (!a.sugar || !b.sugar) return;
  const selected = match?.kind === "uptake" ? sampleAtSite(match.id) : undefined;
  return selected ?? glucoseSamples[a.recruited === b.recruited ? 0 : Math.min(a.recruited, b.recruited)];
}

function frameSample(
  lens: T.PerspectiveCamera,
  kind: Sample,
  width: number,
  height: number,
  site = "",
  phase = 0,
  releasing = false,
) {
  const islet = kind === "islet",
    transport = kind === "uptake";
  lens.aspect = width / height;
  if (kind === "reserve" && site === "polymer") {
    const span = Math.max(37, 39 / lens.aspect);
    lens.position.set(0, 0, span / (2 * Math.tan((lens.fov * Math.PI) / 360)));
    lens.updateProjectionMatrix();
    return;
  }
  if (kind === "reserve" && site === "granule") {
    // Hold the middle core at a fixed scale, even before the first
    // glucose arrives. Its neighbours stay in the wider sample.
    const span = Math.max(57, 47 / lens.aspect);
    lens.position.set(-1, -19, 9 + span / (2 * Math.tan((lens.fov * Math.PI) / 360)));
    lens.updateProjectionMatrix();
    return;
  }
  const ring = transport && sampleAtSite(site);
  if (ring) {
    // This address is fixed in the membrane, independent of recruitment.
    const { x, z } = finalSite(ring);
    // Leave room above and below for a complete ring at either end.
    const span = Math.max(26, 11 / lens.aspect);
    lens.position.set(x, -1.45, z + span / (2 * Math.tan((lens.fov * Math.PI) / 360)));
    lens.updateProjectionMatrix();
    return;
  }
  // Both cameras follow the same fusion plane. At first leave room
  // under the surface for the vesicle. Follow it up with the replay.
  const opened = T.MathUtils.smoothstep(phase, 0.34, 0.795);
  const span = islet
    ? releasing
      ? Math.min(213 / lens.aspect, Math.max(62, 136 / lens.aspect))
      : 87
    : transport
      ? Math.max(70 - 33 * opened, 80 / lens.aspect)
      : releasing
        ? 104
        : Math.max(118, 215 / lens.aspect);
  lens.position.set(
    transport ? 1.5 : 0,
    islet ? 0 : transport ? -14 + 11 * opened : -6,
    span / (2 * Math.tan((lens.fov * Math.PI) / 360)),
  );
  lens.updateProjectionMatrix();
}

// Show the same glucose in the two sections before the visitor
// magnifies a crossing. The two gold rings can move independently.
function locateSugar(
  slot: HTMLElement,
  group: T.Group,
  lens: T.PerspectiveCamera,
  frame: Frame,
  phase: number,
  width: number,
  height: number,
) {
  const tag = slot.querySelector<HTMLButtonElement>("[data-pair-probe]");
  if (!tag) return;
  const id = tag.dataset.pairProbe!;
  const sugar = group.children.find((c) => c.name === "glucose" && c.userData.sample === id);
  if (!sugar?.visible) {
    tag.hidden = true;
    return;
  }
  const p = sugar.getWorldPosition(new T.Vector3()).project(lens);
  tag.hidden = Math.abs(p.x) > 0.94 || Math.abs(p.y) > 0.94 || Math.abs(p.z) > 1;
  if (tag.hidden) return;
  tag.style.left = (0.5 + p.x * 0.5) * 100 + "%";
  tag.style.top = (0.5 - p.y * 0.5) * 100 + "%";
  const step = sampleStage(frame, phase, id);
  const label = tag.firstElementChild as HTMLElement;
  label.hidden = phase < 0.765 || width < 173 || height < 86;
  const word = step === "Inside cell" ? "Inside" : step === "Stays outside" ? "Outside" : step;
  if (label.textContent !== word) label.textContent = word;
  // In a short sample the caption must clear the entry and the
  // carrier count. Keep the pin itself on the sugar in either layout.
  const x = ((1 + p.x) * width) / 2,
    y = ((1 - p.y) * height) / 2;
  const picked = slot.dataset.focused === "true";
  const beside = height < 182 || Math.min(x, width - x, y, height - y) < 39 || (picked && x < 126);
  const position = beside ? (p.x >= 0 ? "left" : "right") : step === "Inside cell" ? "below" : "above";
  if (tag.dataset.position !== position) tag.dataset.position = position;
  if (beside)
    tag.style.setProperty(
      "--lift",
      T.MathUtils.clamp(
        y,
        slot.classList.contains("effectImage") ? 14 : picked ? 43 : 14,
        height - (slot.classList.contains("effectImage") ? 14 : 39),
      ) -
        y +
        "px",
    );
}

// Two runs of the same meal. Reuse the existing scenes, camera and GL
// context. Advance each scene's local movement once per rendered frame,
// not once per panel. The metabolic state comes from each run separately.
export function drawPairedMeal(
  renderer: T.WebGLRenderer,
  canvas: HTMLCanvasElement,
  board: HTMLElement,
  lens: T.PerspectiveCamera,
  usual: Frame,
  half: Frame,
  dt: number,
  metric: Metric,
  get: (kind: Sample) => InteriorScene,
  phase: number,
  match?: TissueMatch,
  site = "",
  pose?: { rotation: T.Quaternion; scale: number },
  drawLimb?: (frame: Frame, aspect: number) => void,
): TissuePicker {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  const bounds = canvas.getBoundingClientRect();
  const auto = renderer.autoClear;
  renderer.autoClear = false;
  // Direct links can start paused before the first normal scene draw.
  renderer.setClearColor(0, 0);
  renderer.clear();
  renderer.setScissorTest(true);
  const crossing =
    site && sampleAtSite(site) ? { ...uptakeStudy("reserve~inside", site), ridingGlucose: site } : undefined;
  const source =
    metric === "release"
      ? {
          ...pairedStudy("islet"),
          releaseFrom: site === "extra" ? releaseCount(Math.min(usual.release, half.release)) : 0,
        }
      : undefined;
  const stores =
    metric === "mealMuscle"
      ? {
          ...pairedStudy("reserve"),
          pairedStore: {
            sharedGrams: Math.min(usual.mealMuscle, half.mealMuscle),
            oneGranule: site === "granule" || site === "polymer",
          },
        }
      : undefined;
  // The camera relative to each matched section is identical. Use this
  // same projection for a later tap on either row, including after a turn.
  function frame(kind: Sample, width: number, height: number) {
    frameSample(lens, kind, width, height, site, phase, !!source);
    lens.quaternion.identity();
    if (!pose) return;
    const sugar = kind === "uptake" ? sampleAtSite(site) : undefined;
    const z = sugar ? finalSite(sugar).z : 0;
    const range = (lens.position.z - z) * pose.scale;
    lens.position.z = z;
    lens.quaternion.copy(pose.rotation);
    lens.translateZ(range);
  }
  const slots = board.querySelectorAll<HTMLElement>("[data-tissue-slot]");
  try {
    if (drawLimb) {
      for (const side of board.querySelectorAll<HTMLElement>(".pairedLimb")) {
        const box = side.getBoundingClientRect(),
          width = Math.round(box.width),
          height = Math.round(box.height);
        if (width <= 0 || height <= 0) continue;
        const left = Math.round(box.left - bounds.left),
          bottom = h - Math.round(box.bottom - bounds.top);
        renderer.setScissor(left, bottom, width, height);
        renderer.setViewport(left, bottom, width, height);
        drawLimb(side.dataset.added === "true" ? half : usual, width / height);
      }
    }
    for (const slot of slots) {
      const islet = slot.dataset.tissueSlot === "islet",
        second = slot.dataset.half === "true";
      const transport = slot.dataset.tissueSlot === "uptake";
      const kind = islet ? "islet" : transport ? "uptake" : "reserve";
      const detail = get(kind);
      const area = slot.getBoundingClientRect();
      const width = Math.round(area.width),
        height = Math.round(area.height);
      if (width <= 0 || height <= 0) continue;
      const left = Math.round(area.left - bounds.left),
        bottom = h - Math.round(area.bottom - bounds.top);
      renderer.setScissor(left, bottom, width, height);
      renderer.setViewport(left, bottom, width, height);
      frame(kind, width, height);
      if (transport && site) {
        const readout = slot.querySelector("strong");
        const stage = sampleStage(second ? half : usual, phase, site);
        if (readout && readout.textContent !== stage) readout.textContent = stage;
      }
      const visible = detail.group.visible;
      detail.group.visible = true;
      const highlight =
        !islet && metric === "mealMuscle" && site !== "polymer" && site !== "fibre" ? "glycogen" : "";
      detail.update(
        second ? half : usual,
        second ? 0 : dt,
        0,
        match ? (match.kind === kind ? match.id : "") : transport ? "" : highlight,
        1,
        transport ? phase * deliverySeconds : islet && source ? phase : undefined,
        false,
        transport ? crossing : islet ? source : stores,
      );
      renderer.render(detail.group, lens);
      if (transport) locateSugar(slot, detail.group, lens, second ? half : usual, phase, width, height);
      detail.group.visible = visible;
    }
  } finally {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
    renderer.autoClear = auto;
  }
  // Rendering reuses each scene for the second row. Reconstruct the
  // clicked row at the displayed phase without advancing any clocks.
  return (slot, x, y) => {
    const kind = slot.dataset.tissueSlot;
    if (kind !== "islet" && kind !== "uptake" && kind !== "reserve") return "";
    const area = slot.getBoundingClientRect();
    const detail = get(kind),
      record = slot.dataset.half === "true" ? half : usual;
    frame(kind, Math.round(area.width), Math.round(area.height));
    lens.updateMatrixWorld();
    detail.update(
      record,
      0,
      0,
      match?.kind === kind ? match.id : "",
      1,
      kind === "uptake" ? phase * deliverySeconds : kind === "islet" && source ? phase : undefined,
      false,
      kind === "uptake" ? crossing : kind === "reserve" ? stores : source,
    );
    detail.group.updateMatrixWorld(true);
    const point = new T.Vector2(
      ((x - area.left) * 2) / area.width - 1,
      1 - ((y - area.top) * 2) / area.height,
    );
    const ray = new T.Raycaster();
    ray.setFromCamera(point, lens);
    const hit = detail.pick(ray);
    return hit ? kind + "." + hit : "";
  };
}
