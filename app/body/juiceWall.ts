import * as T from "three";
import { type Section } from "./cells";
import { gastricSurface, top } from "./foveolar";
import { gelLevel } from "./juiceFlow";
import { colorBufferSection } from "./mucusBarrier";
import { barrierAt, bins } from "../simulation/gastricBarrier";
import { sheet, tissue, sin, cos, noise } from "./tissue";

// The top edge of the cut runs along the very same moving surface as the
// two examples above. The bottom is fixed to the tops of the surface cells.
export function exposedLining(s: Section) {
  const slice = new T.Group(),
    cells = new T.Group();
  s.group.add(slice);
  slice.add(cells);
  const radius = 94;
  const scale = 0.67,
    seat = -32;
  cells.scale.set(1, scale, 0.75);
  cells.position.y = seat;
  const surface = gastricSurface(
    {
      ...s,
      group: cells,
      add: (id, m, parent = cells) => s.add(id === "blood" ? "blood" : "lining", m, parent),
    },
    radius,
  );
  // Continue the cut down through folded connective tissue behind the vessel.
  const base = sheet(58, 153);
  for (let i = 0, k = 0; i <= base.rows; i++)
    for (let j = 0; j <= base.columns; j++, k++) {
      const x = radius * ((2 * j) / base.columns - 1),
        u = i / base.rows;
      const a =
        cos(0.31 * x - 0.72 * i + sin(0.33 * i)) + 0.6 * sin(0.82 * x + 0.48 * i + cos(0.13 * x + 0.11 * i));
      base.points.setXYZ(k, x, -48.5 - 75 * u + 0.39 * a, -2.9 + 0.63 * a);
      const tone = (0.39 + 0.051 * a + 0.14 * noise(k)) * (0.17 + 0.83 * Math.exp(-7 * u));
      base.color.setXYZ(k, tone, 0.25 * tone, 0.21 * tone);
    }
  base.finish();
  s.add("lining", new T.Mesh(base.g, tissue(0xd17d79, "edge", 0.48, 2.7, 0.22)), slice);
  const front = sheet(bins - 1, 168);
  const boundary = s.add("gel", new T.Mesh(front.g, tissue(0xffffff, "edge", 0.22, 2.23, 0.061)), slice);

  let visible = true;
  return (t: number, edge: number, show: boolean, limited = false, byGel = false) => {
    if (visible !== show) {
      visible = show;
      // Section.pick tests individual meshes even if an ancestor is hidden.
      slice.traverse((o) => {
        o.visible = show;
      });
    }
    if (!show) return;
    // Keep the comparison legible behind a selected passenger or cell.
    if (boundary.material.transparent) boundary.material.opacity = byGel ? 0.59 : 0.135;
    slice.position.z = edge;
    surface(t, limited);
    colorBufferSection(
      front,
      barrierAt(t, limited),
      radius,
      (x, d) => (gelLevel(x, edge, t) + 1.42) * (1 - d) + (seat + scale * top(x)) * d,
    );
  };
}
