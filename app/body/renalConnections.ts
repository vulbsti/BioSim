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

// Labels sit on this atlas, in mm. The right kidney is on the viewer's
// left in the frontal view. Keep the same IDs when turning the camera.
type Link = readonly [string, string, number, number, number, undefined, { side: number; row: number }];
const taps = {
  "kidney-left": [69, 1120, -26],
  "kidney-right": [-63, 1100, -18],
  "renalA-left": [30, 1119, 4.6],
  "renalA-right": [-32, 1109, 2],
  "renalV-left": [15, 1111, 26],
  "renalV-right": [-26, 1104, 0],
  renalAorta: [9, 1135, 15],
  renalIVC: [-13, 1128, 17],
} as const;
export function renalLinks(id: string, rear = false): Link[] {
  const code = id.split("~")[1];
  if (!code || !Object.hasOwn(taps, code)) return [];
  const mark = (key: keyof typeof taps, title: string, side: number, row: number): Link => [
    key,
    title,
    ...taps[key],
    undefined,
    { side: rear ? -side : side, row },
  ];
  if (code === "renalIVC")
    return [
      mark("renalV-right", "From right kidney", -1, 0.84),
      mark("renalV-left", "From left kidney", 1, 0.82),
    ];
  if (code === "renalAorta")
    return [
      mark("renalA-right", "To right kidney", -1, 0.15),
      mark("renalA-left", "To left kidney", 1, 0.14),
    ];
  const left = code.endsWith("-left"),
    side = left ? 1 : -1;
  if (code.startsWith("kidney-"))
    return [
      mark(left ? "renalA-left" : "renalA-right", "Blood in", -side, 0.24),
      mark(left ? "renalV-left" : "renalV-right", "Blood out", -side, 0.7),
    ];
  const vein = code.startsWith("renalV-");
  return [
    vein ? mark("renalIVC", "To vena cava", -side, 0.29) : mark("renalAorta", "From aorta", -side, 0.24),
    mark(left ? "kidney-left" : "kidney-right", vein ? "From kidney" : "To kidney", side, left ? 0.72 : 0.25),
  ];
}
// The selected surface is drawn opaquely in its own pass. Indicate which
// attached, translucent vessels to keep lit behind it.
export function renalContext(key: Piece, id: string) {
  const code = id.split("~")[1];
  if (code === "kidney-right") return -3;
  if (code === "kidney-left") return 3;
  if (key === "renalA" ? code === "renalAorta" : code === "renalIVC") return 2;
  return code?.startsWith(key + "-") ? 1 : 0;
}
