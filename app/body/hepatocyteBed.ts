import * as T from "three";
import type { Bank } from "./sinusoidalBed";
import { bed, centralRadius, openings } from "./lobularPaths";
import { sin, cos, pi, noise, v3 } from "./tissue";

const wallOpenings = [
  { x: 0, y: 0, radius: centralRadius },
  ...Array.from({ length: 6 }, (_, i) => {
    const { portal, artery, bile } = openings(i);
    return [
      { x: portal.x, y: portal.y, radius: 5.24 },
      { x: artery.x, y: artery.y, radius: 2.94 },
      { x: bile.x, y: bile.y, radius: 3.82 },
    ];
  }).flat(),
];

const reach = 2.78;
const sectors = 32;
const profile = [
  // radial position, height, value, amount of the cut face
  [0.36, 0.02, 0.96, 1],
  [0.78, -0.025, 1, 1],
  [0.922, -0.035, 0.97, 1],
  [0.974, -0.076, 1.12, 0.97],
  [0.989, -0.19, 0.65, 0.78],
  [0.995, -0.69, 0.46, 0.19],
  [0.99, -2.34, 0.32, 0],
] as const;

function centres(banks: Bank[]) {
  const cells = [];
  // Bin the bank samples once. Only vessels within reach can bound a cell.
  const bins = new Map<number, Bank[]>();
  const bin = (x: number, y: number) => Math.floor(x / 8) + 32 * Math.floor(y / 8);
  for (const b of [...wallOpenings, ...banks]) {
    const r = b.radius + 4;
    for (let j = Math.floor((b.y - r) / 8); j <= Math.floor((b.y + r) / 8); j++)
      for (let i = Math.floor((b.x - r) / 8); i <= Math.floor((b.x + r) / 8); i++) {
        const key = i + 32 * j;
        if (!bins.has(key)) bins.set(key, []);
        bins.get(key)!.push(b);
      }
  }
  // A staggered section through the plates. Move centres away from the
  // vessel margins before fitting the polygon shared with each neighbour.
  for (let row = -20; row <= 20; row++)
    for (let col = -18; col <= 18; col++) {
      const i = 119.52 * row + col;
      let x = (col + 0.34 * sin(0.7 * row) + 0.48 * (row % 2) + 0.47 * (noise(77 + i) - 0.5)) * 3.18;
      let y = (row + 0.42 * (noise(i + 12.6) - 0.5)) * 2.77 + 0.47 * cos(x * 0.59 + row * 0.3);
      const a = Math.atan2(y, x);
      const edge = 48.26 / cos(((a + pi * 2) % (pi / 3)) - pi / 6) + 0.81 * cos(a * 9) + 1.09 * sin(14 * a);
      if (Math.hypot(x, y) > edge || Math.hypot(x, y) < centralRadius) continue;
      const local = (bins.get(bin(x, y)) ?? []).filter(
        (p) => Math.abs(x - p.x) < p.radius + 4 && Math.abs(y - p.y) < p.radius + 4,
      );
      const gap = (b: Bank) => Math.hypot(b.x - x, b.y - y) - b.radius;
      let near = local.reduce<Bank | undefined>((a, b) => (!a || gap(a) > gap(b) ? b : a), undefined);
      if (near && gap(near) < 0.69) {
        if (gap(near) < -0.08) continue;
        const shift = (0.69 - gap(near)) / (near.radius + gap(near));
        x += (x - near.x) * shift;
        y += (y - near.y) * shift;
        near = local.reduce((a, b) => (gap(a) > gap(b) ? b : a));
        if (gap(near) < 0.42) continue;
      }
      const turn = near ? Math.atan2(near.y - y, near.x - x) : a;
      const uptake = near?.portal && gap(near) < 1.7 ? 1 - 0.26 * gap(near) : 0;
      cells.push({ x, y, turn, local, seed: i, progress: near?.progress ?? 0, uptake });
    }
  return cells;
}

export function fittedCells(banks: Bank[]) {
  const cells = centres(banks);
  const positions: number[] = [],
    colors: number[] = [],
    uv: number[] = [],
    contact: number[] = [],
    indices: number[] = [];
  const sites = cells.map(({ x, y, turn, seed, local, progress, uptake }, index) => {
    const first = positions.length / 3;
    // Halfway to the next centre is the shared cell border. Where
    // there is a channel, stop each radial spoke on its nearer wall.
    const borders = cells
      .filter((b) => Math.abs(x - b.x) < 2 * reach && Math.abs(y - b.y) < 2 * reach)
      .map((b) => ({ dx: b.x - x, dy: b.y - y, d2: (b.x - x) ** 2 + (b.y - y) ** 2 }))
      .filter((b) => b.d2 > 0);
    const banks = local.map((b) => ({
      channel: b.progress !== undefined,
      dx: b.x - x,
      dy: b.y - y,
      d2: (b.x - x) ** 2 + (b.y - y) ** 2 - b.radius * b.radius,
    }));
    const angle = (i: number) => turn + (2 * pi * i) / sectors;
    // Keep the blood-facing part of each polygon. A cell may border
    // two channels, or touch neighbours only. The corner ducts and vessels
    // are excluded from the exchange view.
    const facesBlood = new Uint8Array(sectors);
    const lengths = Array.from({ length: sectors }, (_, i) => {
      const u = cos(angle(i)),
        v = sin(angle(i));
      let r = reach;
      for (const { dx, dy, d2 } of borders) {
        const along = u * dx + v * dy;
        if (along > 0) r = Math.min(r, (0.5 * d2) / along);
      }
      for (const { dx, dy, d2, channel } of banks) {
        const along = u * dx + v * dy;
        if (along <= 0 || along * along <= d2) continue;
        const gap = along - Math.sqrt(along * along - d2);
        if (gap >= r) continue;
        r = gap;
        facesBlood[i] = channel ? 1 : 0;
      }
      return r;
    });
    const tone = 0.73 + 0.41 * noise(seed + 13.2),
      h = 0.32 + 0.24 * noise(357.9 + seed);
    function point(i: number, fraction: number, height: number, shade: number, face: number) {
      const a = angle(i),
        u = cos(a),
        v = sin(a),
        r = lengths[i] * fraction;
      const px = x + u * r,
        py = y + v * r;
      positions.push(
        px,
        py,
        bed(px, py) +
          h +
          height +
          (0.04 * sin(px * 4.7 + py * 2.1) + 0.037 * cos(px * 1.1 - py * 3.6)) * fraction,
      );
      const c = shade * tone;
      colors.push(c * 1.05, c * (0.87 + 0.25 * noise(144 + seed)), c);
      uv.push(fraction * cos(a - turn), fraction * sin(a - turn));
      contact.push(progress, uptake, face, fraction === 0 ? 0 : facesBlood[i]);
    }
    point(0, 0, 0.046, 1, 1);
    for (const [layer, params] of profile.entries()) {
      for (let i = 0; i < sectors; i++) {
        point(i, params[0], params[1], params[2], params[3]);
        const a = first + 1 + layer * sectors + i,
          b = i === sectors - 1 ? a - sectors + 1 : a + 1;
        if (layer === 0) indices.push(first, a, b);
        else indices.push(a - sectors, a, b, b, b - sectors, a - sectors);
      }
    }
    return { index, uptake, point: v3(x, y, bed(x, y) + h), turn, seed, lengths };
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("contactAt", new T.Float32BufferAttribute(contact, 4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return { geometry, sites };
}
