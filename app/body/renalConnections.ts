import type { Piece } from "./explore";
import type { Metric } from "./model";

// The display and the main circulation share the same atlas coordinates.
// FJ2038/2046 duplicate the arterial trunks. FJ2042/2043/2045/2053/2054
// extend beyond the displayed kidneys. The ureteric arteries terminate
// separately. Keep them all in the vascular atlas, outside this cut.
export const renalVeins = ["FJ3477", "FJ3478", "FJ3577", "FJ3578"];
export const renalWall = (k: Piece) => k === "renalA" || k === "renalV";
const skip = new Set([
  "FJ2038",
  "FJ2046",
  "FJ2042",
  "FJ2043",
  "FJ2045",
  "FJ2053",
  "FJ2054",
  "FJ3481",
  "FJ3581",
  "FJ3582",
]);
export function renalGroup(id: string, name: string) {
  if (id === "FJ1932" || (/\brenal artery$/i.test(name) && !skip.has(id))) return "renalA";
  if (id === "FJ3659" || renalVeins.includes(id)) return "renalV";
}
export function renalReadings(view: string): Metric[] | undefined {
  const key = view.split("~")[1] ?? "";
  if (key.startsWith("ureter-")) return ["urine", "bladder", "reclaimed"];
  if (key === "renalIVC" || key === "renalAorta") return ["kidneyFlow", "output", "gfr"];
  if (/^renal[AV]-/.test(key)) return ["kidneyFlow", "gfr", "reclaimed"];
}
