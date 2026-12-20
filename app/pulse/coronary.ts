import { radiusAt, type Circulation } from "./model";

export type Angle = "length" | "cross" | "inside";
export const captions = {
  lining: [
    "Lining",
    "Endothelium",
    "Blood touches these cells. A deposit underneath can lift them into the passage.",
  ],
  cap: ["Cap", "Fibrous cap", "This fibrous layer keeps blood apart from the lipid-rich core below it."],
  plaque: [
    "Plaque",
    "Lipid-rich plaque",
    "A deposit under the lining narrows the opening. Its shape is an example.",
  ],
  muscle: [
    "Muscle",
    "Smooth muscle",
    "Muscle can change the artery’s width. Here it stays fixed as the plaque grows.",
  ],
  outer: [
    "Outer wall",
    "Outer wall",
    "Connective tissue supports the artery. Close the wall to see its outer surface.",
  ],
  blood: [
    "Blood",
    "Blood in the lumen",
    "Cells speed up at the gap even when the artery delivers less blood.",
  ],
} as const;
export type ArteryPart = keyof typeof captions;
export type Layer = Exclude<ArteryPart, "blood">;
export const shells: Layer[] = ["lining", "cap", "plaque", "muscle", "outer"];

// All contours share the point on the upper side of the original lumen,
// apart from their own wall thickness. The cap and plaque taper to zero.
export function contour(x: number, radius: number, edge: number) {
  const loss = 1 - radiusAt(x, radius);
  const y = edge < 2 ? loss : edge === 2 ? 0.87 * loss : 0;
  return { y, r: [1, 1.037, 1.037, 1.037, 1.275, 1.405][edge] - y };
}
export function throat(model: Circulation) {
  const area = model.radius ** 2;
  // Mean speed at equal volume flux. The proximal, unobstructed area is 1.
  return { area, speedRatio: 1 / area, delivered: model.supply / model.demand };
}
export function parseArtery(hash: string) {
  const [page, percent, choice, key, marker] = hash.replace(/^#/, "").split("/");
  const loss = /^\d{1,2}$/.test(percent ?? "") ? Math.min(80, Number(percent)) : 0;
  const angle: Angle = choice === "cross" || choice === "inside" ? choice : "length";
  const part: ArteryPart | null = Object.hasOwn(captions, key) ? (key as ArteryPart) : null;
  const depth = angle === "inside" && /^at(\d{1,3})$/.exec(marker ?? key ?? "");
  return {
    active: page === "artery",
    loss,
    angle,
    part,
    ...(depth ? { position: Math.min(100, Number(depth[1])) } : {}),
  };
}

// The centerline bends with the eccentric deposit. Look a short distance
// ahead and keep a shallow orbit centered within the fluid.
export function lumenView(position: number, radius: number) {
  const x = (position - 60) * 0.055;
  const width = radiusAt(x, radius);
  const y = 1 - width;
  const look = 0.33 + 0.7 * width;
  const angle = Math.atan2(width - radiusAt(x + look, radius), look);
  return { x, y, width, angle };
}
