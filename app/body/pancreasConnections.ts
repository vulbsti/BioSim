import type { Detail, Piece } from "./explore";
import type { Site } from "./surfaceParts";
import { address } from "./depth";

// Use the same fitted meshes, including the secondary outlet, for the
// connections layer, the exposed gland and the biliary view.
const attachments = {
  pancreaticBend: [
    "Duodenum",
    "This first bend of the small intestine wraps around the head of the pancreas. Digestive juice and bile enter its descending wall. Look for the small opening about halfway down.",
    "Open outlet",
    "outlet",
  ],
  pancreaticDuct: [
    "Pancreatic duct",
    "The teal branches carry enzymes and fluid into the bowel. A smaller branch reaches a second opening higher on the wall in this anatomy. Select Main duct in the section to see the two branches separately.",
    "Open duct",
    "juice",
  ],
  pancreaticBile: [
    "Bile passage",
    "The gallbladder joins the green passage from the liver. The lower part passes behind the head of the pancreas and meets the main pancreatic duct in this example.",
    "Follow bile",
    "bile",
  ],
  pancreaticPouch: [
    "Gallbladder",
    "This pouch stores bile between meals. Its narrow neck joins the duct just behind it. The model tracks the fraction of its store left after the meal.",
    "Watch release",
    "reservoir",
  ],
  pancreaticA: [
    "Arterial supply",
    "Arteries form arches around the head of the gland and the duodenum. Smaller branches run toward the body and tail. These carry oxygenated blood into the tissue.",
    "See arteries",
    "artery",
  ],
  pancreaticV: [
    "Venous drainage",
    "Blood from the head and adjacent intestine travels toward the liver. Insulin enters small vessels within islets and leaves in blood. Digestive enzymes travel in separate ducts.",
    "See veins",
    "vein",
  ],
} as const;
export type PancreasConnection = keyof typeof attachments;
export const pancreasConnection = (key: Piece): key is PancreasConnection => key in attachments;

export function pancreaticLink(key: PancreasConnection, id: string): Site {
  const [name, text, label, target] = attachments[key];
  if (key === "pancreaticBend")
    return {
      name,
      text,
      organ: "pancreas",
      scope: "Outlet and small intestine",
      action: [label, address("bend", id)],
    };
  const section = key === "pancreaticDuct" || key === "pancreaticA" || key === "pancreaticV";
  return {
    name,
    text,
    organ: "pancreas",
    scope: "Pancreas and upper intestine",
    action: [label, address(section ? "pancreas-cut" : "biliary", id, target)],
  };
}
export function pancreaticParts(key: PancreasConnection, items: Detail[]) {
  const id = "surface~" + key;
  const site = pancreaticLink(key, id);
  return items.map((p) => ({ ...p, site, name: site.name, id }));
}
export const pancreaticOrder = (item: Detail) => ["pancreas", ...Object.keys(attachments)].indexOf(item.key);

import type { BufferGeometry } from "three";

// Low relief in the outline itself. Sample the nearest two centers of
// irregular lobules once in atlas space. Keep the same vertices when
// highlighting a region or taking a curved section. The centers are
// illustrative, with submillimetre relief on the measured envelope.
export function glandRelief(g: BufferGeometry) {
  const a = g.getAttribute("position"),
    n = g.getAttribute("normal");
  if (!g.getAttribute("kind") || !n) return;
  const h = (i: number) => {
    let v = Math.imul(i ^ (i >>> 16), 0x21f0aaad);
    v = Math.imul(v ^ (v >>> 15), 0x735a2d97);
    return 0.1 + (0.8 * ((v ^ (v >>> 15)) >>> 0)) / 4294967296;
  };
  for (let j = 0; j < a.count; j++) {
    const x = a.getX(j) / 6,
      y = a.getY(j) / 5,
      z = a.getZ(j) / 5.5;
    const ix = Math.floor(x),
      iy = Math.floor(y),
      iz = Math.floor(z);
    let first = 10,
      second = 10;
    for (let i = ix - 1; i <= ix + 1; i++)
      for (let t = iy - 1; t <= iy + 1; t++)
        for (let k = iz - 1; k <= iz + 1; k++) {
          const id = i + 317 * t + 18589 * k;
          const d = (i - x + h(id)) ** 2 + (t - y + h(id + 839)) ** 2 + (k - z + h(id - 2374)) ** 2;
          if (d < first) {
            second = first;
            first = d;
          } else if (d < second) second = d;
        }
    const height = 0.45 - 0.48 * Math.min(1, first) - 0.71 / (1 + 33 * (second - first) ** 2);
    a.setXYZ(
      j,
      a.getX(j) + height * n.getX(j),
      a.getY(j) + height * n.getY(j),
      a.getZ(j) + height * n.getZ(j),
    );
  }
  g.computeVertexNormals();
  g.computeBoundingBox();
}

import type { Metric, Frame } from "./model";
export function pancreasReadings(view: string): Metric[] | undefined {
  const [mode, code] = view.split("~");
  const site = mode === "surface" ? code : mode;
  if (site === "pancreaticPouch") return ["bileStore", "bileRelease", "fatUptake"];
  if (site === "pancreaticBile") return ["bileRelease", "bileStore", "fatUptake"];
  if (site === "pancreaticDuct" || site === "body") return ["lipaseSupply", "lipase", "fatSplit"];
  if (site === "pancreaticBend") return ["emptying", "lipaseSupply", "bileRelease"];
  if (site === "pancreaticA") return ["content", "glucose", "release"];
  if (site === "pancreaticV" || site === "tail") return ["release", "portalInsulin", "insulin"];
  if (site === "activity" || site === "inside" || site === "head")
    return ["lipaseSupply", "bileRelease", "release"];
}

// Color index for the supply before enzymes act on food. This is
// independent of reduced activity in the intestinal comparison.
export const juiceSignal = (f: Frame) =>
  0.12 + 0.88 * Math.max(0, Math.min(1, (f.lipaseSupply - 0.62) / 1.39));
