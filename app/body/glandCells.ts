import { noise, pi, smooth, cos, sin } from "./tissue";

export const glandCenter = (y: number, side: number) =>
  side * (5.5 + 16.7 * smooth(14, -15, y) + 2.1 * sin(0.142 * y)) + 2 * sin(0.07 * y + 1.1);

export type GlandCell = {
  kind: "chief" | "parietal" | "mucus";
  id: string;
  number: number;
  side: number;
  i: number;
  j: number;
  front: boolean;
  closing: boolean;
  seed: number;
  a: number;
  x: number;
  y: number;
  z: number;
};

// One deterministic layout for the tissue, ray picks and keyboard choices.
// Cells on the near wall have their own seats, even as the cut passes through.
function layout() {
  const seats: GlandCell[] = [];
  const next = { chief: 0, parietal: 0, mucus: 0 };
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 15; i++) {
      const y = 9 - i * 4.65;
      const cx = glandCenter(y, side);
      const w =
        (8.8 + 1.1 * sin(i * 0.8 + side) + 1.5 * smooth(-30, -50, y)) * (1 - 0.78 * smooth(13, 16, i));
      const cols = i === 15 ? 5 : 9;
      for (let j = 0; j < 2 * (cols - 1); j++) {
        const a = (pi * j) / (cols - 1);
        const closing = j >= cols;
        const seed = 301 + 33 * (side + 2) + i * 47 + j,
          front = j === 0 || j === cols - 1;
        const main = noise(seed) > 0.24;
        const kind: GlandCell["kind"] =
          i < 2 && !main
            ? "mucus"
            : i > 10 || (i > 6 && main)
              ? "chief"
              : i < 2 || i > 6 || main
                ? "parietal"
                : "mucus";
        const x = cx + w * cos(a),
          z = 3.5 - w * 1.28 * sin(a);
        const number = ++next[kind];
        seats.push({
          id: kind === "mucus" ? "" : kind + "-" + number,
          number,
          side,
          i,
          j,
          front,
          closing,
          seed,
          a,
          x,
          y,
          z,
          kind,
        });
      }
    }
  }
  return seats;
}

export const glandSeats = layout();
const selected = new Map(glandSeats.filter((s) => s.id).map((s) => [s.id, s]));
export function glandCell(target: string) {
  return selected.get(target);
}
