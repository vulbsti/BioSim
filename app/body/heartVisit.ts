import { inlets, inletRoom } from "../pulse/atrialInlets";
import { isHead, heads, type Head } from "../pulse/supports";
import { leafletGroup } from "../pulse/valveParts";
import { arteryRoom } from "../pulse/section";
import { chaseDistance } from "./ventricularPassage";
import { address, unpackStudy } from "./studyAddress";
import { Vector3 } from "three";
import { valveNormal, valveOrigin } from "../pulse/valveSeat";
import type { Chamber, Valve } from "../simulation/heart";

// The cameras sit inside the atlas blood casts. Each pivot is
// close to its eye so turning the camera doesn't cross a moving wall.
const eyes: Record<Chamber, Vector3> = {
  lv: new Vector3(25, -47, 2),
  rv: new Vector3(-1, -39, 23),
  la: new Vector3(-6, -12, -35),
  ra: new Vector3(-38, -17, -2),
};
function look(from: Chamber, to: Valve | undefined, fov: number, lift: number) {
  // Stand beside the turn in the left ventricular current. From the
  // inlet, the cords and crossing cells can hide the aortic cusps.
  // Look up the right outflow tract so its far wall cannot pass for a
  // closed pulmonary valve.
  const eye =
    to === "aortic"
      ? new Vector3(17, -31, -5)
      : to === "pulmonary"
        ? new Vector3(2, -22, 34)
        : !to
          ? from === "lv"
            ? new Vector3(28, -47, 6)
            : new Vector3(3, -32, 34)
          : eyes[from];
  // Look back toward the muscular tip without ever moving the eye through a valve.
  const aim = !to
    ? from === "lv"
      ? new Vector3(39, -70, 22)
      : new Vector3(17, -47, 56)
    : valveOrigin(to).addScaledVector(valveNormal(to), to === "mitral" ? -4 : to === "tricuspid" ? -8 : 0);
  // Centre halfway between the two extreme movements of the ring.
  aim.y += lift;
  return position(from, to, fov, eye, aim);
}
function position(from: Chamber, to: Valve | undefined, fov: number, eye: Vector3, aim: Vector3, fan?: Head) {
  const axis = eye.clone().sub(aim).normalize();
  const radius = 0.9;
  const center = eye.clone().addScaledVector(axis, -radius);
  const name = { lv: "Left ventricle", rv: "Right ventricle", la: "Left atrium", ra: "Right atrium" }[from];
  return {
    fan,
    zone: fan ? "cord-" + fan : "in-" + from + "-" + (to ?? "apex"),
    from,
    to,
    name,
    eye,
    center,
    axis,
    radius,
    fov,
  };
}
// Preserve the width of the inlet or outlet in portrait. A cap on the
// vertical angle keeps the near walls readable. The camera itself and
// the valve pivot never move, even when the user hides the controls.
export function chamberSpread(zone: string, aspect: number, fov: number) {
  // A moving cell also needs room on both sides for the valve rim,
  // especially after turning around to see the leaflets close.
  const riding = zone === "cell-lv" || zone === "cell-rv";
  if ((!riding && !zone.startsWith("in-")) || aspect >= 1) return 1;
  // From the right atrium the tricuspid ring is particularly close.
  const limit = zone === "in-ra-tricuspid" ? 63 : 59;
  const cap = Math.tan((limit * Math.PI) / 180) / Math.tan((fov * Math.PI) / 360);
  const width = riding ? 0.947 : zone.endsWith("-apex") ? 0.82 : 1;
  return Math.max(1, Math.min(cap, width / aspect));
}
export const viewsInHeart = [
  look("lv", "mitral", 73, 5),
  look("lv", "aortic", 66, 1.8),
  look("lv", undefined, 73, 0),
  look("rv", "tricuspid", 78, 3.5),
  look("rv", "pulmonary", 72, 1.1),
  look("rv", undefined, 68, 0),
  look("la", "mitral", 86, 3),
  look("ra", "tricuspid", 95, 5.2),
];
// Only a fixed view of one valve has a partner in the same ventricle.
// Do not replace the section map during a cell ride or a visit to the tip.
export function pairedValve(zone: string) {
  const here = viewsInHeart.find((s) => s.zone === zone);
  if (!here?.to || (here.from !== "lv" && here.from !== "rv")) return;
  const other = viewsInHeart.find((s) => s.from === here.from && s.to && s.to !== here.to);
  if (other?.to) return { from: here.from, facing: here.to, id: other.to, zone: other.zone };
}

// Face across the valve toward the selected muscle and the moving
// margin of the leaflets. The ordinary inlet views look along the flow.
function facingCord(id: Head, eye: [number, number, number], aim: [number, number, number], fov: number) {
  const { room, valve } = heads[id];
  return position(room, valve, fov, new Vector3(...eye), new Vector3(...aim), id);
}
export const fansInHeart = [
  facingCord("mitral-inner", [25, -47, 2], [19, -30, -17], 74),
  facingCord("mitral-outer", [31, -44, 0], [10, -38, -8], 80),
  facingCord("tricuspid-septal", [1, -41, 30], [-11, -26, 14], 62),
  facingCord("tricuspid-front", [1, -32, 21], [-16, -41, 23], 94),
  facingCord("tricuspid-back", [2, -41, 32], [-10, -45, 12], 84),
];
const rides = (["lv", "rv"] as const).map((side) => {
  const eye = new Vector3(0, 0, chaseDistance);
  return {
    ...position(side, undefined, 76, eye, new Vector3()),
    radius: chaseDistance,
    center: new Vector3(),
    zone: "cell-" + side,
  };
});
// Hold the beat on the cell route independently of any later
// scrubbing inside the artery, including after reopening a link.
export function heldRide(value: string) {
  if (!value.startsWith("chambers~")) return;
  const { sample, parent, target } = unpackStudy(value);
  const match = /^(cell-(?:lv|rv))-at-(\d{1,7})(-wall)?$/.exec(sample ?? "");
  if (!match || +match[2] > 1e6) return;
  return {
    zone: match[1],
    phase: +match[2] / 1e6,
    view: address("chambers", parent, target) + (match[3] && target ? "~wall" : ""),
  };
}
// Turn from the valve toward the incoming blood without leaving the
// atrium. Face both openings of a lung or a single large body vein.
function faceReturn(from: "la" | "ra", end: string, name: string, ids: string[]) {
  const eye = eyes[from],
    aim = new Vector3();
  for (const inlet of inlets)
    if (ids.includes(inlet.id)) aim.add(new Vector3().fromArray(inlet.center).sub(eye).normalize());
  const view = position(from, undefined, from === "la" ? 73 : 63, eye, eye.clone().add(aim));
  return { ...view, zone: "in-" + from + "-" + end, ids, label: name };
}
export const returnViews = [
  faceReturn("la", "left", "Left veins", ["leftUpper", "leftLower"]),
  faceReturn("la", "right", "Right veins", ["rightUpper", "rightLower"]),
  faceReturn("ra", "above", "Above", ["upper"]),
  faceReturn("ra", "below", "Below", ["cava"]),
];
const allSeats = [...viewsInHeart, ...returnViews, ...fansInHeart, ...rides];
export const heartSeat = (zone: string) => allSeats.find((s) => s.zone === zone);
export const seatFor = (target: string) =>
  returnViews.find((s) => s.ids.includes(target)) ??
  viewsInHeart.find((s) =>
    target === "ridges"
      ? !s.to
      : isHead(target)
        ? s.from === heads[target].room && s.to === heads[target].valve
        : s.from === (inletRoom(target) ?? target) || s.to === (leafletGroup(target) ?? target),
  ) ??
  viewsInHeart[0];
// Only offer selections in this blood space. A different valve or
// chamber remains one explicit viewpoint change away.
export function inSight(visit: (typeof viewsInHeart)[number], id: string) {
  if (inletRoom(id)) return visit.from === inletRoom(id);
  if (arteryRoom(id)) return visit.from === arteryRoom(id);
  if (id === visit.from + "-cell") return visit.zone === "cell-" + visit.from;
  if (!id || id === visit.from || id === visit.from + "-blood" || id === "wall" || id === "supports")
    return true;
  if (isHead(id)) return heads[id].room[0] === visit.from[0];
  if (id === "ridges") return visit.from === "lv" || visit.from === "rv";
  return viewsInHeart.some((s) => s.from === visit.from && s.to === (leafletGroup(id) ?? id));
}
