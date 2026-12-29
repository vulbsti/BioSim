import { Vector3 } from "three";

export const surfaceSamples = 780;

// Shared links store a point on the synthetic reference surface in mm.
// The regional names orient the viewer. They are not gland territories.
export const landmarksOnSkin = [
  { name: "Chest", point: new Vector3(-66, 1263, 124) },
  { name: "Forearm", point: new Vector3(230, 1013, 23) },
  { name: "Hand", point: new Vector3(282, 815, 53) },
  { name: "Lower leg", point: new Vector3(113, 337, 12) },
];
// One reproducible position on each side of the forehead. Keep the
// coordinates on the standing atlas so a held step can be restored.
export const browSkin = (left = true) => new Vector3(left ? 20 : -20, 1636, 81);
export function onForehead(p?: Vector3) {
  return !!p && p.y >= 1620 && p.y <= 1665 && Math.abs(p.x) < 57 && p.z > 48;
}
export function skinName(p: Vector3) {
  const side = p.x > 0 ? "Left " : "Right ",
    x = Math.abs(p.x);
  if (onForehead(p)) return "Forehead";
  if (p.y > 1490) return "Head";
  if (p.y > 1420 && x < 91) return "Neck";
  if (p.y > 675 && x >= (p.y < 1210 ? 192 : 163)) {
    if (p.y < 900) return side + "hand";
    if (p.y < 1110) return side + "forearm";
    return side + (p.y < 1340 ? "upper arm" : "shoulder");
  }
  if (p.y < 125) return side + "foot";
  if (p.y < 475) return side + "lower leg";
  if (p.y < 800) return side + "thigh";
  if (p.y < 963) return "Hip region";
  if (p.z < 0) return p.y > 1160 ? "Upper back" : "Lower back";
  return p.y > 1160 ? "Chest" : "Abdomen";
}
function decode(v?: string) {
  if (!v || !/^(-?\d{1,4},){2}-?\d{1,4}$/.test(v)) return;
  const p = new Vector3().fromArray(v.split(",").map(Number));
  if (Math.abs(p.x) <= 336 && p.y >= 0 && p.y <= 1720 && Math.abs(p.z) <= 147) return p;
}
export function chosenSkin(view: string) {
  const [mode, selected, near, trace, drop] = view.split("~");
  if (mode !== "surface" && mode !== "activity") return;
  const point = decode(selected),
    anchor = decode(near);
  if (!point && !anchor) return;
  const bead = anchor && /^bead-([0-9]|[1-5][0-9]|6[0-5])$/.test(trace) ? Number(trace.slice(5)) : undefined;
  // A tracked emission has an identity even before opening the patch.
  const source =
    point && /^site-[0-9]{1,3}$/.test(drop) && Number(drop.slice(5)) < surfaceSamples
      ? Number(drop.slice(5))
      : undefined;
  return { point, anchor, bead, source, activity: mode === "activity" };
}
const encode = (p?: Vector3) => (p ? p.toArray().map(Math.round).join(",") : "");
export function showSkin(view: string, point?: Vector3, anchor?: Vector3) {
  const active = view.split("~")[0] === "activity";
  if (!point && !anchor) return active ? "activity" : "";
  return (active ? "activity" : "surface") + "~" + encode(point) + (anchor ? "~" + encode(anchor) : "");
}
export function atEmission(point: Vector3, source: number, near = false) {
  return showSkin("surface", point, near ? point : undefined) + (near ? "~bead-0" : "~~") + "~site-" + source;
}
export function studyBead(view: string, bead?: number) {
  const site = chosenSkin(view);
  if (!site?.anchor) return view;
  return (
    showSkin(view, site.point, site.anchor) +
    (bead === undefined ? (site.source !== undefined ? "~" : "") : "~bead-" + bead) +
    (site.source !== undefined ? "~site-" + site.source : "")
  );
}

export function pickSkin(view: string, hit?: Vector3) {
  const now = chosenSkin(view);
  const clear = !hit || (!!now?.point && hit.distanceTo(now.point) < 32);
  return showSkin(view, clear ? undefined : hit, now?.anchor);
}
export function aboutSkin(view: string) {
  const chosen = chosenSkin(view);
  if (chosen?.source !== undefined && !chosen.anchor && chosen.point)
    return {
      name: skinName(chosen.point),
      text: "Follow this enlarged sweat sample back to a pore. The mist makes evaporation visible. It cools the skin. A wet trail shows water that runs off instead. The chance of either outcome comes from the whole-skin example.",
    };
  if (chosen?.bead !== undefined)
    return {
      name: "Sweat bead",
      text: "Water forms a bead at a pore. Evaporation draws heat from the skin. Water that runs off still leaves the body. The enlarged bead illustrates one possible path under the assumed evaporation rate.",
    };
  if (!chosen?.point) return;
  const name = skinName(chosen.point);
  const where =
    name === "Forehead"
      ? "The colour follows blood flow through the skin. The small drops show sweat. Open a patch to see one grow. The rate is for the whole body."
      : name.endsWith("forearm")
        ? "Compare two fictional forearm patches. Their salt readings belong to those samples alone."
        : name === "Upper back"
          ? "The temperature pathway starts on the upper back. Trace the signal to the brain and back to a gland."
          : "Use Close-up to see a bead form. Open Gland to see how fluid reaches the surface.";
  return {
    name,
    text: chosen.anchor
      ? "Beads grow against the surface. The mist represents water evaporating. Larger drops run down. The droplets are enlarged examples."
      : where,
  };
}
