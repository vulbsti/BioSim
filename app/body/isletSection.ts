import { cut, type Seed, type CutCell as IsletCell } from "./cellSection";
export { insideCell, type CutCell as IsletCell } from "./cellSection";
import { noise, sin, cos, smooth, v3 } from "./tissue";
import { betaPerBank, betaNames } from "./isletSites";

// A representative contact surface. Work in coordinates straightened
// along the capillary. The same transform then bends cell faces,
// release sites and the moving contents onto the vessel.
export function isletVessel(u: number) {
  return v3((u - 0.5) * 224, 8.2 * sin(8.8 * u) + 1.53 * sin(19 * u + 1), 4 + 1.45 * sin(11 * u));
}
export function isletPoint(x: number, side: number, d: number) {
  const u = x / 224 + 0.5;
  const p = isletVessel(u);
  const r = 9.4 * (1 + 0.05 * sin(22 * u));
  p.y = p.y * (1 - 0.58 * smooth(0, 56, d)) + side * (r + 1.36 + d);
  p.z += 1.21 + 0.44 * sin(0.16 * x + 0.7 * side) * sin(0.27 * d) + 0.26 * cos(0.32 * x - 0.39 * d);
  return p;
}
export function isletCells() {
  const cells: IsletCell[] = [];
  for (const side of [1, -1]) {
    const centers: Seed[] = [];
    for (let row = 0; row < 2; row++) {
      const n = betaPerBank + row * 2;
      for (let i = 0; i < n; i++) {
        const seed = 91 * (side + 2) + i + row * 33;
        centers.push({
          seed,
          side,
          id: row ? "islet" : betaNames[i + (side < 0 ? betaPerBank : 0)],
          x: ((i + 0.5 + 0.32 * (noise(seed) - 0.5)) / n - 0.5) * 222,
          d: row ? 33 + 8 * noise(seed * 0.82) : 9.1 + 5 * noise(seed * 0.82),
        });
      }
    }
    for (const c of centers) {
      let boundary = [
        { x: -111, d: 0 },
        { x: 111, d: 0 },
        { x: 111, d: 46 },
        { x: -111, d: 46 },
      ];
      for (const other of centers) if (c !== other) boundary = cut(boundary, c, other);
      const edge = boundary.filter((p) => p.d < 0.001).map((p) => p.x);
      const contact: [number, number] | undefined =
        edge.length === 2 ? [Math.min(...edge), Math.max(...edge)] : undefined;
      cells.push({ ...c, boundary, contact });
    }
  }
  return cells;
}

export function betaDock(c: IsletCell, offset: number) {
  const [left, right] = c.contact!;
  // The outer fifth on either side rounds away from the vessel.
  return left + (right - left) * (0.5 + 0.28 * offset);
}
