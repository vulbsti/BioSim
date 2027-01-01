import * as T from "three";
import labels from "./heartRegions.json";
import { labelledSurface } from "./surfaceRanges";
import type { Site } from "./surfaceParts";
import type { Detail } from "./explore";
import type { PumpPick } from "./beat";
import { pulmonaryVeins } from "./veinSites";

const flow: Record<string, PumpPick> = {
  ra: "ra",
  la: "la",
  aortic: "aortic",
  toLeft: "toLeft",
  ...Object.fromEntries(pulmonaryVeins.map(({ id }) => [id, "toLeft" as const])),
  pulmonary: "pulmonary",
  svc: "toRight",
  ivc: "toRight",
  venous: "ra",
};
function part(code: string, name: string, text: string, action?: [string, string]): Site {
  return {
    name,
    text,
    scope: "Whole heart",
    action: action ?? ["See flow", "activity~" + flow[code] + "~" + code],
  };
}
const sites: Record<string, Site> = {
  wall: part(
    "wall",
    "Ventricular wall",
    "This muscle surrounds the two lower chambers. Watch it shorten and twist. Open the chambers to see what happens to the blood inside.",
    ["Chambers ↗", "#chambers"],
  ),
  la: part(
    "la",
    "Left atrial wall",
    "Blood from the lungs fills this upper chamber. Follow it through the mitral valve into the left ventricle.",
  ),
  ra: part(
    "ra",
    "Right atrial wall",
    "Veins from the body bring blood here. The tricuspid valve opens between this chamber and the right ventricle.",
  ),
  aortic: part(
    "aortic",
    "Aorta and branches",
    "Blood enters through the valve and leaves for the body. The arch stretches as it fills. Its elastic wall recoils and helps keep blood moving after the valve closes. In the chest, watch the light near the valve and on the descending branch.",
  ),
  toLeft: part(
    "toLeft",
    "Pulmonary veins",
    "These vessels bring blood back from the lungs to the left atrium. Only short sections are visible on this surface.",
  ),
  pulmonary: part(
    "pulmonary",
    "Pulmonary arteries",
    "The trunk divides on its way from the right ventricle to the two lungs. The blue flow view shows both routes.",
  ),
  svc: part(
    "svc",
    "Superior vena cava",
    "Blood returns from the head and upper body. Enter the atrium to look up at this opening. See flow combines both returning veins.",
  ),
  ivc: part(
    "ivc",
    "Inferior vena cava",
    "Blood from below the diaphragm enters the right atrium here. Enter to look down at this opening. See flow combines both returning veins.",
  ),
  coronary: part(
    "coronary",
    "Coronary arteries",
    "Two arteries supply the heart muscle. The glow shows the timing of blood flow along the main branches. During ejection, watch the left side slow as the muscle squeezes.",
    ["Front branch", "surface~lad"],
  ),
  "left-main": part(
    "left-main",
    "Left main coronary artery",
    "The glow splits at this short trunk. One branch runs down the front and the circumflex wraps around the left side. Both carry blood from the aorta.",
    ["See origin", "aorta~surface!left-main~left-main"],
  ),
  "right-coronary": part(
    "right-coronary",
    "Right coronary artery",
    "Follow this artery along the groove between the right atrium and ventricle. Blood enters it from a pocket just above the aortic valve.",
    ["See origin", "aorta~surface!right-coronary~right-coronary"],
  ),
  circumflex: part(
    "circumflex",
    "Circumflex artery",
    "At the fork of the left main, this branch turns around the left side of the heart. It runs in the groove between the left atrium and ventricle.",
    ["Left main", "surface~left-main"],
  ),
  venous: part(
    "venous",
    "Cardiac veins",
    "This network collects blood from the heart muscle itself. Much of it drains into the right atrium through the coronary sinus. See flow opens that chamber.",
  ),
  lad: part(
    "lad",
    "Front coronary artery",
    "The left anterior descending artery runs in the groove between the ventricles. It supplies part of the muscular wall and the partition inside the heart.",
    ["Heart lab ↗", "#artery"],
  ),
};

for (const { id, name, note } of pulmonaryVeins) sites[id] = part(id, name, note);

export function surfaceInlet(view: string) {
  if (view === "surface~svc") return "upper";
  if (view === "surface~ivc") return "cava";
  return pulmonaryVeins.find((v) => view === "surface~" + v.id)?.id;
}

// The circulation view shows total return. Keep its combined selection
// without assigning any single triangle to more than one vein.
export function heartChoices(parts: Detail[]) {
  const veins = parts.filter(
    (p) => p.key === "heart" && pulmonaryVeins.some((v) => p.id === "surface~" + v.id),
  );
  if (!veins.length) return parts;
  const all = heartGroup(
    { ...veins[0], id: "surface~toLeft", site: sites.toLeft, name: sites.toLeft.name },
    veins,
  );
  const i = parts.indexOf(veins[0]);
  return [...parts.slice(0, i), all, ...parts.slice(i)];
}

const coronaryBranches = new Set([
  "surface~coronary",
  "surface~left-main",
  "surface~right-coronary",
  "surface~lad",
  "surface~circumflex",
]);

// Keep each face assigned to one pick target. Only the displayed network
// spans the named trunks, so tapping one still selects that trunk alone.
export function heartNetwork(part: Detail, sites: Detail[]) {
  if (part.key !== "heart" || part.id !== "surface~coronary") return part;
  return heartGroup(
    part,
    sites.filter((p) => coronaryBranches.has(p.id)),
  );
}
function heartGroup(part: Detail, members: Detail[]) {
  const pieces = members.flatMap((p) => p.pieces ?? [p]);
  const bounds = new T.Box3();
  let count = 0;
  for (const p of pieces) {
    bounds.union(p.bounds);
    count += p.count;
  }
  return { ...part, bounds, count, pieces };
}
export function heartRanges(g: T.BufferGeometry) {
  return labelledSurface(g, "heart", labels, sites);
}
export function surfaceReading(id?: string) {
  return id?.startsWith("surface~") ? flow[id.split("~")[1]] : undefined;
}
export function pumpLink(view: string, activity: boolean) {
  const [, code, source] = view.split("~");
  if (activity) return code && flow[code] ? "activity~" + flow[code] + "~" + code : "activity";
  if (!view.startsWith("activity")) return view;
  // Return through the same vein when several feed one chamber.
  if (code && source && flow[source] === code) return "surface~" + source;
  return code && flow[code] === code ? "surface~" + code : "";
}

// The surface shader twists the small vessels with the adjacent wall.
// Raycast that same pose on a tap. Use the original triangle ordering and
// never rewrite a buffer currently on screen.
function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
export function onHeart(out: T.Vector3, squeeze: number) {
  const h = out.y - 1332,
    lower = 1 - smooth(-47, 22, h),
    lift = squeeze * lower,
    a = 0.115 * lift;
  const shrink = 1 - 0.092 * lift - 0.035 * (1 - squeeze) * (1 - lower) * (1 - smooth(-8, 45, h));
  const x = (out.x - 24) * shrink,
    z = (out.z - 29) * shrink;
  return out.set(
    24 + Math.cos(a) * x - Math.sin(a) * z,
    out.y + 9 * lift,
    29 + Math.sin(a) * x + Math.cos(a) * z,
  );
}
export function heartHit(ray: T.Raycaster, mesh: T.Mesh<T.BufferGeometry, T.ShaderMaterial>) {
  const g = mesh.geometry,
    p = g.getAttribute("position"),
    q = new T.Vector3();
  const out = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const beat = mesh.material.uniforms.beat.value;
  for (let i = 0; i < p.count; i++) {
    onHeart(q.fromBufferAttribute(p, i), beat);
    out.setXYZ(i, q.x, q.y, q.z);
  }
  const posed = new T.BufferGeometry();
  posed.setIndex(g.index);
  posed.setAttribute("position", out);
  const hits = ray.intersectObject(new T.Mesh(posed, mesh.material), false);
  for (const hit of hits) hit.object = mesh;
  posed.dispose();
  return hits;
}
