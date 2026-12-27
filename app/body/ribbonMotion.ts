import { traceProtein } from "./ferroportin";
import { v3 } from "./tissue";

// The circular ribbon sections in the two reference poses can have opposite
// normals at a bend. Match the half-turn before blending corresponding rows.
export function movingRibbon(
  run: { inward: number[][]; collapsed: number[][]; helices: number[][] },
  from: number,
  to: number,
  small: boolean,
) {
  const make = (trace: number[][]) =>
    traceProtein(
      [
        {
          trace: trace.slice(from, to + 1),
          helices: run.helices.map(([a, b]) => [a - from, b - from]),
        },
      ],
      small ? 1.73 : 1.21,
      small,
    );
  const shape = make(run.inward),
    other = make(run.collapsed);
  const columns = small ? 5 : 8;
  for (const attr of ["position", "normal"] as const) {
    const original = shape.getAttribute(attr),
      next = other.getAttribute(attr);
    const out = next.clone();
    const n = v3(),
      m = v3();
    for (let i = 0; i < next.count; i += columns + 1) {
      n.fromBufferAttribute(shape.getAttribute("normal"), i);
      m.fromBufferAttribute(other.getAttribute("normal"), i);
      if (n.dot(m) >= 0) continue;
      for (let j = 0; j <= columns; j++) {
        const k = i + ((j + Math.round(columns / 2)) % columns);
        out.setXYZ(i + j, next.getX(k), next.getY(k), next.getZ(k));
      }
    }
    if (original.count !== out.count) throw Error("Unpaired ribbon traces");
    shape.morphAttributes[attr] = [out];
  }
  other.dispose();
  return shape;
}
