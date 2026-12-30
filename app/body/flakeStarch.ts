import { Vector3, type Group, type Camera } from "three";
import { ductPhase, endPhase } from "./outletPortion";
import { unpackStudy } from "./studyAddress";

// This is an illustrative chain at the flake, not a measurement of the
// flake's composition. Stage the encounter between duct and downstream
// folds. Use just one phase in the lens and the opened enzyme.
const atDuct = Math.round((1e6 * ductPhase) / endPhase);
export function flakeMoment(portion: number) {
  if (!Number.isFinite(portion) || portion < 0 || portion > 1) return;
  const mark = Math.round(portion * 1e6);
  // A saved trip is rounded to a thousandth by the portion slider.
  if (mark < atDuct - 500) return;
  const u = Math.max(0, mark - atDuct) / (1e6 - atDuct);
  return { phase: Math.round((0.23 + 0.66 * u) * 100) / 100, mark };
}
export function flakeOrigin(view: string) {
  const { name, target, sample } = unpackStudy(view);
  const match = /^starch-(\d{1,7})$/.exec(sample ?? "");
  if (name !== "bend" || target !== "flake" || !match) return;
  return flakeMoment(Number(match[1]) / 1e6);
}

export function flakeLens(group: Group, camera: Camera, width: number, height: number) {
  // Riding the food moves all cut surfaces and fragments into a common frame.
  const flake = group.getObjectByName("flake");
  if (!flake?.visible || !flake.userData.passage) return;
  const p = flake.getWorldPosition(new Vector3());
  const eye = p.clone().project(camera);
  if (![eye.x, eye.y, eye.z].every((v) => Math.abs(v) < 1)) return;
  const side = Math.floor(Math.min(width * 0.335, height * 0.255, 199));
  if (side < 65) return;
  const cx = width - Math.max(width * 0.178, side / 2 + 12);
  const cy = height * (height > 610 && width < 620 ? 0.61 : height < 370 ? 0.46 : 0.535);
  return {
    key: "starch",
    kind: "pan-amylase",
    slot: { side, cx, cy },
    point: p.toArray(),
    scale: 4.46,
    center: new Vector3(0.014, 0.27, 0.53),
    axis: new Vector3(0.22, 0.55, 1),
  };
}
