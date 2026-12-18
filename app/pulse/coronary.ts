import { radiusAt, type Circulation } from "./model";

export type Angle = "length" | "cross" | "inside";
export const captions = {
  lining: [
    "Lining",
    "Endothelium",
    "A thin layer of cells meets the blood. The opening changes where material gathers beneath this lining.",
  ],
  cap: [
    "Cap",
    "Fibrous cap",
    "A fibrous layer separates the lipid-rich plaque from the flowing blood. This section shows an intact cap.",
  ],
  plaque: [
    "Plaque",
    "Lipid-rich plaque",
    "A deposit in the inner wall takes space from the blood passage. This is a hypothetical location and shape.",
  ],
  muscle: [
    "Muscle",
    "Smooth muscle",
    "This muscular layer helps change the diameter of an artery. Here its resting outline stays fixed while the plaque changes.",
  ],
  outer: [
    "Outer wall",
    "Outer wall",
    "Connective tissue surrounds the muscle and supports the vessel. Turn the section or close the wall to inspect the outside.",
  ],
  blood: [
    "Blood",
    "Blood in the lumen",
    "Cells speed up through a smaller opening. Total flow can still fall when the segment offers more resistance.",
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
  const [page, percent, choice, key] = hash.replace(/^#/, "").split("/");
  const loss = /^\d{1,2}$/.test(percent ?? "") ? Math.min(80, Number(percent)) : 0;
  const angle: Angle = choice === "cross" || choice === "inside" ? choice : "length";
  const part: ArteryPart | null = Object.hasOwn(captions, key) ? (key as ArteryPart) : null;
  return { active: page === "artery", loss, angle, part };
}
