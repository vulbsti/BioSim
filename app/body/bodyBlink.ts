import * as T from "three";
import { smooth } from "./tissue";
import { tearAt } from "./tearModel";

// Use the blink shape from the slower tear replay, with a few seconds
// between examples. This animation makes no estimate of blink frequency.
export function headBlink(seconds: number) {
  return tearAt(Math.min(1, Math.max(0, (seconds % 4.7) - 1.1) * 0.56)).blink;
}

// Sample the actual boundary facing the pupil on each atlas plate.
// Offsets stay with the vertex when a selection is extracted mid-blink.
export function plateOffsets(g: T.BufferGeometry, upper: boolean) {
  const p = g.getAttribute("position");
  const origin = p.getX(0) < 0 ? -31.05 : 29.75;
  const side = Math.sign(origin),
    h = upper ? 1 : -1;
  const y0 = 1595.85,
    step = 0.2,
    count = 180;
  const edge = new Float32Array(count).fill(100);
  const x = (i: number) => (p.getX(i) - origin) * side;
  const y = (i: number) => (p.getY(i) - y0) * h;
  const f = g.index!;
  for (let i = 0; i < f.count; i += 3)
    for (let j = 0; j < 3; j++) {
      const a = f.getX(i + j),
        b = f.getX(i + ((j + 1) % 3));
      const left = x(a) / step + count / 2,
        right = x(b) / step + count / 2;
      if (right <= left) continue;
      for (let k = Math.ceil(left); k <= right; k++) {
        const weight = (k - left) / (right - left);
        edge[k] = Math.min(edge[k], y(a) + (y(b) - y(a)) * weight);
      }
    }
  const dy = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const u = x(i),
      q = u / step + count / 2,
      k = Math.floor(q);
    if (edge[k] > 50 || edge[k + 1] > 50) continue;
    const margin = edge[k] + (edge[k + 1] - edge[k]) * (q - k);
    const gap = y(i) - margin;
    const hinge = (1 - smooth(0.11, upper ? 8 : 6, gap)) * (1 - smooth(9.6, 12.6, Math.abs(u)));
    const shut = -2.28 + 0.037 * u;
    dy[i] = (shut - h * margin - 0.18 * h) * hinge;
  }
  return dy;
}

type Runs = { blocks: [number, number][]; at: number };
const seen = new WeakMap<T.BufferGeometry, Runs>();

// Update actual positions, including on the selected overlay. A ray then
// lands on the moving lid as soon as it covers the pupil. Other facial
// tissues keep their original normals and never enter the upload range.
export function moveLids(g: T.BufferGeometry, amount: number) {
  const p = g.getAttribute("position") as T.BufferAttribute;
  const n = g.getAttribute("normal") as T.BufferAttribute;
  const bind = g.getAttribute("faceTissue");
  let previous = seen.get(g);
  if (!previous) {
    previous = { blocks: [], at: -1 };
    for (let i = 0; i < p.count;) {
      if (bind.getY(i) === 0) {
        i++;
        continue;
      }
      const a = i;
      while (i < p.count && bind.getY(i) !== 0) i++;
      previous.blocks.push([a, i]);
    }
    seen.set(g, previous);
  }
  if (previous.at === amount) return;
  previous.at = amount;
  p.clearUpdateRanges();
  n.clearUpdateRanges();
  for (const [start, end] of previous.blocks) {
    for (let i = start; i < end; i++) {
      const x = p.getX(i) - (p.getX(i) < 0 ? -31.05 : 29.75);
      const y0 = bind.getY(i) - 1595.85,
        z0 = bind.getZ(i) - 51.3;
      const delta = bind.getW(i) * amount;
      const y = y0 + delta;
      // Move over the curved globe, including the extra height of the cornea.
      const arc = Math.sqrt(Math.max(0, z0 * z0 + y0 * y0 - y * y));
      const rim = 6.83 + Math.sqrt(Math.max(0, 7.96 * 7.96 - x * x - y * y));
      const z = delta === 0 ? z0 : Math.max(arc, z0 + (rim - z0) * smooth(0, 1.55, Math.abs(delta)));
      const a = Math.atan2(y, z) - Math.atan2(p.getY(i) - 1595.85, p.getZ(i) - 51.3);
      const cy = Math.cos(a),
        sy = Math.sin(a),
        ny = n.getY(i),
        nz = n.getZ(i);
      n.setY(i, ny * cy + nz * sy);
      n.setZ(i, nz * cy - ny * sy);
      p.setY(i, 1595.85 + y);
      p.setZ(i, 51.3 + z);
    }
    p.addUpdateRange(3 * start, 3 * (end - start));
    n.addUpdateRange(3 * start, 3 * (end - start));
  }
  if (previous.blocks.length) {
    p.needsUpdate = true;
    n.needsUpdate = true;
  }
}
