import { isHead, heads } from "../pulse/supports";
import { leafletGroup } from "../pulse/valveParts";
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
  // Look along the ventricular outflow tract into the bend. From the
  // tricuspid seat the far wall can look like a closed valve.
  const eye =
    to === "pulmonary"
      ? new Vector3(2, -22, 34)
      : !to
        ? from === "lv"
          ? new Vector3(31, -45, 8)
          : new Vector3(5, -42, 33)
        : eyes[from];
  // Look back toward the muscular tip without ever moving the eye through a valve.
  const aim = !to
    ? from === "lv"
      ? new Vector3(42, -68, 24)
      : new Vector3(19, -38, 54)
    : valveOrigin(to).addScaledVector(valveNormal(to), to === "mitral" ? -4 : to === "tricuspid" ? -8 : 0);
  // Centre halfway between the two extreme movements of the ring.
  aim.y += lift;
  const axis = eye.clone().sub(aim).normalize();
  const radius = 0.9;
  const center = eye.clone().addScaledVector(axis, -radius);
  const name = { lv: "Left ventricle", rv: "Right ventricle", la: "Left atrium", ra: "Right atrium" }[from];
  return { zone: "in-" + from + "-" + (to ?? "apex"), from, to, name, eye, center, axis, radius, fov };
}
export const viewsInHeart = [
  look("lv", "mitral", 73, 5),
  look("lv", "aortic", 50, 1.8),
  look("lv", undefined, 86, 0),
  look("rv", "tricuspid", 78, 3.5),
  look("rv", "pulmonary", 72, 1.1),
  look("rv", undefined, 89, 0),
  look("la", "mitral", 86, 3),
  look("ra", "tricuspid", 95, 5.2),
];
export const heartSeat = (zone: string) => viewsInHeart.find((s) => s.zone === zone);
export const seatFor = (target: string) =>
  viewsInHeart.find((s) =>
    target === "ridges"
      ? !s.to
      : isHead(target)
        ? s.from === heads[target].room && s.to === heads[target].valve
        : s.from === target || s.to === (leafletGroup(target) ?? target),
  ) ?? viewsInHeart[0];
// Only offer selections in this blood space. A different valve or
// chamber remains one explicit viewpoint change away.
export function inSight(visit: (typeof viewsInHeart)[number], id: string) {
  if (!id || id === visit.from || id === "wall" || id === "supports") return true;
  if (isHead(id)) return heads[id].room[0] === visit.from[0];
  if (id === "ridges") return visit.from === "lv" || visit.from === "rv";
  return viewsInHeart.some((s) => s.from === visit.from && s.to === (leafletGroup(id) ?? id));
}
