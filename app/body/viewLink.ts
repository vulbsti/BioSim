import type { WetPick } from "./CoolingPair";
import { surfaceSamples } from "./skinSite";
import { cameraOrbit } from "./beat";

// A camera is relative to its fitted bounds. The same link can be opened
// on a taller screen without assuming the original canvas dimensions.
function bounded(params: URLSearchParams, name: string, max: number) {
  const raw = params.get(name)?.trim();
  if (!raw) return;
  const x = Number(raw);
  if (Number.isFinite(x) && x >= 0 && x <= max) return x;
}
export function readView(params: URLSearchParams) {
  // The two liver vessel stops offer a closer fit within a whole-body orbit.
  const at = Number(params.get("signalAt"));
  const portal = params.get("angle") === "insulin" && ((at >= 76 && at < 201) || (at >= 301 && at < 393));
  const pose = cameraOrbit(params.get("pose"), portal ? 0.05 : undefined);
  const frozen = params.get("still") === "1";
  const tubeSite = params.get("tubeSite");
  const skinPass = bounded(params, "skinPass", 1),
    poreAt = bounded(params, "poreAt", 1);
  const jetAt = bounded(params, "jetAt", 1);
  const coilAt = bounded(params, "coilAt", 1),
    sweatDuctAt = bounded(params, "sweatDuctAt", 1);
  const ureterAt = bounded(params, "ureterAt", 1),
    cupsAt = bounded(params, "cupsAt", 1);
  const bloodAt = bounded(params, "bloodAt", 1);
  const bloodFrom = bloodAt !== undefined ? params.get("bloodFrom") : undefined;
  const filterAt = bounded(params, "filterAt", 1);
  const moment = bounded(params, "phase", 1);
  const ring = bounded(params, "ring", 1999);
  const mixAt = bounded(params, "mixAt", 1e7);
  const wallFlow = bounded(params, "wallFlow", 1e7);
  const waveAt = bounded(params, "waveAt", 1),
    flakeAt = bounded(params, "flakeAt", 1),
    across = bounded(params, "across", 1),
    junctionAt = bounded(params, "junctionAt", 1);
  const airAt = bounded(params, "airAt", 1),
    fibreAt = bounded(params, "fibreAt", 1);
  const leg = params.get("leg");
  const legPass = bounded(params, "legPass", 1);
  const wall = params.get("legWall"),
    pull = params.get("pull");
  const cut = bounded(params, "cut", 100);
  // A moving scene may open expanded with the normal fitted camera.
  const expanded = params.get("full") === "1";
  // Keep rejecting a pose that was supplied but cannot be restored.
  if (!pose && (params.has("pose") || (!expanded && !frozen && moment === undefined && cut === undefined)))
    return;
  // Keep upstream travel separate from the local section slider. A
  // shared cell can be several levels below a named bronchial route.
  const kneeCut = bounded(params, "kneeCut", 100),
    branchAt = bounded(params, "branchAt", 100),
    airwayAt = bounded(params, "airwayAt", 100),
    ductAt = bounded(params, "ductAt", 100),
    rimAt = bounded(params, "rimAt", 48);
  const sacView = params.get("sacView");
  const sacCut = bounded(params, "sacCut", 100);
  const meals = params.get("meals"),
    mealSite = params.get("mealSite");
  const sweatPair = params.get("sweatPair"),
    trackedPore = bounded(params, "trackedPore", surfaceSamples - 1);
  const spot = /^([01])-(pore|drop|mist|trail)$/.exec(params.get("sweatSpot") ?? "");
  const effort = params.get("efforts");
  const muscleAt = params.get("matched");
  const ridePose = cameraOrbit(params.get("ridePose"));
  const rideCut = bounded(params, "rideCut", 100);
  const cellCut = bounded(params, "cellCut", 100);
  const globin = bounded(params, "globin", 14);
  const arm = params.get("arm");
  const armAt = bounded(params, "armAt", 100);
  return {
    ...(armAt !== undefined && (arm === "upper" || arm === "lower")
      ? { through: { arm: arm as "upper" | "lower", at: armAt } }
      : {}),
    ...(params.get("angle") === "urine-ride" && tubeSite && /^(urine|muscle|lining)$/.test(tubeSite)
      ? { tubeSite }
      : {}),
    ...(skinPass !== undefined ? { skinPass } : {}),
    ...(poreAt !== undefined ? { poreAt } : {}),
    ...(jetAt !== undefined ? { jetAt } : {}),
    ...(jetAt !== undefined && params.get("bladderWindow") === "filling" ? { bladderFilling: true } : {}),
    ...(coilAt !== undefined ? { coilAt } : {}),
    ...(sweatDuctAt !== undefined ? { sweatDuctAt } : {}),
    ...(ureterAt !== undefined ? { ureterAt } : {}),
    ...(cupsAt !== undefined ? { cupsAt } : {}),
    ...(bloodAt !== undefined ? { bloodAt } : {}),
    ...(bloodFrom?.startsWith("sinusoids~") ? { bloodFrom } : {}),
    ...(filterAt !== undefined ? { filterAt } : {}),
    ...(ring && Number.isInteger(ring)
      ? { ring, ...(params.get("ringLens") === "1" ? { ringLens: true } : {}) }
      : {}),
    ...(waveAt !== undefined ? { waveAt } : {}),
    ...(flakeAt !== undefined ? { flakeAt } : {}),
    ...(mixAt !== undefined ? { mixAt } : {}),
    ...(wallFlow !== undefined ? { wallFlow } : {}),
    ...(params.get("waterline") === "1" ? { waterline: true } : {}),
    ...(junctionAt !== undefined ? { junctionAt } : {}),
    ...(across !== undefined ? { across } : {}),
    ...(airAt !== undefined ? { airAt } : {}),
    ...(fibreAt !== undefined ? { fibreAt } : {}),
    ...(sacView && /^(?:gas-wall|cross-(?:wall|pair|sac)|aboard-(wall|sac)-(?:[1-9]|10|11))$/.test(sacView)
      ? { sacView }
      : {}),
    ...(sacCut !== undefined ? { sacCut } : {}),
    ...(meals === "carbs" || meals === "mixed"
      ? {
          meals: meals as "carbs" | "mixed",
          ...(mealSite === "stomach" || mealSite === "gut" || mealSite === "absorption"
            ? { mealSite: mealSite as "stomach" | "gut" | "absorption" }
            : {}),
        }
      : {}),
    ...(sweatPair === "limited" || sweatPair === "usual"
      ? {
          sweatPair: sweatPair as "limited" | "usual",
          ...(trackedPore !== undefined && Number.isInteger(trackedPore)
            ? {
                trackedPore,
                ...(spot && params.get("angle") === "skin-near"
                  ? { sweatSpot: { side: Number(spot[1]), part: spot[2] as WetPick["part"] } }
                  : {}),
              }
            : {}),
        }
      : {}),
    ...(effort === "flow" || effort === "use"
      ? {
          effort: effort as "flow" | "use",
          ...(muscleAt && /^FJ\d{4}M?$/.test(muscleAt) ? { matched: muscleAt } : {}),
        }
      : {}),
    ...(ridePose ? { ridePose } : {}),
    ...(rideCut !== undefined ? { rideCut } : {}),
    ...(cellCut
      ? { cellCut, ...(cellCut >= 38 && globin && Number.isInteger(globin) ? { globin } : {}) }
      : {}),
    ...(kneeCut !== undefined ? { kneeCut } : {}),
    ...(branchAt !== undefined ? { branchAt } : {}),
    ...(airwayAt !== undefined ? { airwayAt } : {}),
    ...(ductAt !== undefined ? { ductAt } : {}),
    ...(rimAt && Number.isInteger(rimAt) ? { rimAt } : {}),
    ...(leg === "supply" || leg === "return" ? { leg: leg as "supply" | "return" } : {}),
    ...(leg && wall && /^FJ\d{4}$/.test(wall) ? { legWall: wall } : {}),
    ...(pull && /^FJ\d{4}M?$/.test(pull) ? { pull } : {}),
    ...(legPass !== undefined && wall ? { legPass } : {}),
    ...(leg && wall && params.get("isolateRoom") === "1" ? { isolateRoom: true } : {}),
    pose,
    zone: params.get("angle") ?? "",
    cut,
    fade: bounded(params, "fade", 100),
    moment,
    ...(bounded(params, "stride", 1) !== undefined ? { stride: bounded(params, "stride", 1) } : {}),
    ...(params.get("csf") === "1" ? { csf: true } : {}),
    ...(params.get("pulseRate") === "heart" ? { normalCSF: true } : {}),
    wide: params.get("wide") === "1",
    expanded,
    ...(params.get("readings") === "brief" || params.get("readings") === "full"
      ? { showReadings: params.get("readings") === "full" }
      : {}),
    ...(expanded && params.get("windows") === "off" ? { noWindows: true } : {}),
    frozen,
    ...(params.get("stance") === "stand" ? { stand: true } : {}),
  };
}
export type ViewMark = NonNullable<ReturnType<typeof readView>>;
export function viewLink(url: string, mark: ViewMark) {
  const href = new URL(url);
  const q = href.searchParams;
  if (mark.through) {
    q.set("arm", mark.through.arm);
    q.set("armAt", String(mark.through.at));
  } else {
    q.delete("arm");
    q.delete("armAt");
  }
  if (mark.meals) q.set("meals", mark.meals);
  else q.delete("meals");
  if (mark.meals && mark.mealSite) q.set("mealSite", mark.mealSite);
  else q.delete("mealSite");
  if (mark.sweatPair) q.set("sweatPair", mark.sweatPair);
  else q.delete("sweatPair");
  if (mark.sweatPair && mark.trackedPore !== undefined) q.set("trackedPore", String(mark.trackedPore));
  else q.delete("trackedPore");
  if (mark.sweatPair && mark.zone === "skin-near" && mark.trackedPore !== undefined && mark.sweatSpot)
    q.set("sweatSpot", mark.sweatSpot.side + "-" + mark.sweatSpot.part);
  else q.delete("sweatSpot");
  if (mark.effort) q.set("efforts", mark.effort);
  else q.delete("efforts");
  if (mark.effort && mark.matched) q.set("matched", mark.matched);
  else q.delete("matched");
  if (mark.pose) q.set("pose", mark.pose.map((x) => Number(x.toFixed(8))).join(","));
  if (mark.ridePose) q.set("ridePose", mark.ridePose.map((x) => Number(x.toFixed(7))).join(","));
  else q.delete("ridePose");
  if (mark.zone) q.set("angle", mark.zone);
  if (mark.sacView) q.set("sacView", mark.sacView);
  else q.delete("sacView");
  if (mark.tubeSite) q.set("tubeSite", mark.tubeSite);
  else q.delete("tubeSite");
  if (mark.bladderFilling && mark.jetAt !== undefined) q.set("bladderWindow", "filling");
  else q.delete("bladderWindow");
  if (mark.ring && mark.ringLens) q.set("ringLens", "1");
  else q.delete("ringLens");
  if (mark.waterline) q.set("waterline", "1");
  else q.delete("waterline");
  if (mark.cut !== undefined) q.set("cut", String(mark.cut));
  if (mark.fade !== undefined && mark.fade !== 75) q.set("fade", String(mark.fade));
  if (mark.moment !== undefined) q.set("phase", String(Number(mark.moment.toFixed(6))));
  for (const name of ["kneeCut", "sacCut", "branchAt", "airwayAt", "ductAt", "rimAt"] as const) {
    if (mark[name] !== undefined) q.set(name, String(mark[name]));
  }
  for (const name of [
    "rideCut",
    "cellCut",
    "globin",
    "airAt",
    "fibreAt",
    "skinPass",
    "poreAt",
    "ring",
    "waveAt",
    "flakeAt",
    "mixAt",
    "wallFlow",
    "across",
    "junctionAt",
    "filterAt",
    "jetAt",
    "coilAt",
    "sweatDuctAt",
    "ureterAt",
    "cupsAt",
    "bloodAt",
  ] as const) {
    const value = mark[name];
    if (value === undefined) q.delete(name);
    else q.set(name, String(Number(value.toFixed(6))));
  }
  if (mark.bloodAt !== undefined && mark.bloodFrom) q.set("bloodFrom", mark.bloodFrom);
  else q.delete("bloodFrom");
  if (mark.stride !== undefined) q.set("stride", String(Number(mark.stride.toFixed(6))));
  if (mark.csf) q.set("csf", "1");
  else q.delete("csf");
  if (mark.normalCSF) q.set("pulseRate", "heart");
  else q.delete("pulseRate");
  if (mark.wide) q.set("wide", "1");
  if (mark.leg) q.set("leg", mark.leg);
  else q.delete("leg");
  if (mark.pull) q.set("pull", mark.pull);
  else q.delete("pull");
  if (mark.leg && mark.legWall) q.set("legWall", mark.legWall);
  else q.delete("legWall");
  if (mark.legPass !== undefined && mark.legWall) q.set("legPass", String(Number(mark.legPass.toFixed(6))));
  else q.delete("legPass");
  if (mark.leg && mark.legWall && mark.isolateRoom) q.set("isolateRoom", "1");
  else q.delete("isolateRoom");
  if (mark.stand) q.set("stance", "stand");
  if (mark.expanded) q.set("full", "1");
  if (mark.showReadings !== undefined) q.set("readings", mark.showReadings ? "full" : "brief");
  else q.delete("readings");
  if (mark.expanded && mark.noWindows) q.set("windows", "off");
  else q.delete("windows");
  if (mark.frozen) q.set("still", "1");
  return href.href;
}
