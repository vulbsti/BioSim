import { cos, sin, noise, pi, sheet } from "./tissue";

// A section through a packed field. Each pair of neighbours contributes
// the same separating plane. Round the corners inward, keeping a little
// space between the cell walls for the fine vessels and connective tissue.
type Centre = { x: number; y: number; z: number; seed: number };
const grid: Centre[] = [];
for (let row = -2; row <= 2; row++) {
  for (let col = -3; col <= 3; col++) {
    const seed = 32 + row * 7 + col;
    grid.push({
      x: col * 59 + (row % 2 === 0 ? 0 : 24) + 21 * (noise(seed * 6.23) - 0.5),
      y: -15 + row * 51 + 20 * (noise(seed * 1.63) - 0.5),
      z: 8 + 5.4 * (noise(seed * 4.25) - 0.5),
      seed,
    });
  }
}
// Smaller neighbouring sections keep the boundaries from repeating.
grid.push(
  { x: -36, y: 3, z: 6, seed: 61 },
  { x: 32, y: -38, z: 8, seed: 62 },
  { x: -123, y: 12, z: 10, seed: 63 },
);
const power = (seed: number) => (seed === 63 ? -44 : seed > 60 ? -125 : 490 * (noise(7.995 * seed) - 0.5));
export const adipocytes = grid.filter((c) => Math.abs(c.x) < 152 && c.y > -90 && c.y < 74);
const divisions = 80;
function radius(c: Centre, angle: number, neighbours: Centre[]) {
  const dx = cos(angle),
    dy = sin(angle);
  let r = 46;
  for (const p of neighbours) {
    const x = p.x - c.x,
      y = p.y - c.y;
    const forward = x * dx + y * dy;
    if (forward <= 0) continue;
    const t = (x * x + y * y + power(c.seed) - power(p.seed)) / (2 * forward);
    // Smooth minimum at the meeting of two planes.
    const overlap = Math.max(0, 1 - Math.abs(t - r) / 6);
    r = Math.min(r, t) - 1.5 * overlap * overlap;
  }
  return r - 0.91 + 0.15 * cos(13 * angle + c.seed) + 0.08 * sin(21 * angle - c.seed);
}

export function adipocyte(c: Centre, neighbours = grid) {
  const { seed } = c;
  const nucleus = 1.54 + 0.48 * seed + 1.87 * sin(seed);
  const wall = sheet(18, divisions);
  const oil = sheet(30, divisions);
  const oilUV = oil.g.getAttribute("uv");
  const rim = (theta: number) => {
    const r = radius(c, theta, neighbours);
    // Accommodate a flattened peripheral nucleus against the oil.
    const pocket = Math.exp(-15 * (1 - cos(theta - nucleus)));
    const height = 0.58 * sin(4 * theta + seed) + 0.31 * sin(9 * theta - 1.5 * seed);
    return { r, oilR: r - 1.9 - 2.85 * pocket, pocket, height };
  };
  for (let j = 0; j <= divisions; j++) {
    const a = (2 * pi * j) / divisions;
    const { r, oilR, pocket, height } = rim(a);
    const x = cos(a),
      y = sin(a);
    for (let i = 0; i <= wall.rows; i++) {
      const k = i * (divisions + 1) + j;
      // A hemisphere behind the section and a rolled lip on the cut.
      const u = Math.min(1, i / 11),
        t = (pi * u) / 2;
      const roll = pi * Math.max(0, (i - 11) / 7);
      const s = sin(t) * (r - (r - oilR + 0.62) * (1 - cos(roll)) * 0.5);
      const z = -cos(t) * 26 - 1.3 + sin(roll) * (2.6 + pocket) + height * u;
      const shade = 0.59 + 0.25 * sin(roll) + 0.14 * noise(k) + 0.08 * cos(a * 6 + seed);
      wall.points.setXYZ(k, s * x, s * y, z);
      wall.color.setXYZ(k, 1.03 * shade, shade * 0.88, 0.96 * shade);
    }
    for (let i = 0; i <= oil.rows; i++) {
      const k = i * (divisions + 1) + j;
      const t = (pi * i) / oil.rows;
      const d = sin(t);
      const s = d * (oilR + 0.22);
      const face = cos(t);
      const z = face > 0 ? 5.4 * face ** 0.73 : face * 22;
      oil.points.setXYZ(k, s * x, s * y, z - 0.88 + height * d + 0.075 * sin(7 * t + 5 * a + seed) * d);
      // The tag follows the real rim, including the nuclear indentation.
      oilUV.setXY(k, d, j / divisions);
    }
  }
  wall.finish();
  oil.finish();
  return { wall: wall.g, oil: oil.g, rim, nucleus };
}

export function dropletId(key: string) {
  const id = /^droplet-([1-9]\d*)$/.exec(key);
  return id && +id[1] <= adipocytes.length ? +id[1] : 0;
}
