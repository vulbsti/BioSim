import * as T from "three";
import { sheet, tissue, noise, smooth, pi, sin, cos, diorama, type InteriorScene } from "./tissue";
import { scatter, cell, smallBall, type Section } from "./cells";
import { clearCell, coilLift as coilBend } from "./clearCell";

const cavity = (x: number) =>
  1.06 + smooth(0.97, 3.3, Math.abs(x)) * (0.13 * cos(4 * x) + 0.062 * sin(6 * x));
const walls = [-6.25, -5.08, -3.81, -2.75, -1.86, -0.91, 0.91, 2.24, 3.4, 4.39, 5.52, 6.48];
const n = walls.length - 1;
const H = 2.81;
// The back half of a curved segment of secretory coil, opened down
// its axis. The two cut edges meet the same wall around its cavity.
function segment(d: Section) {
  const lining = sheet(190, 66),
    shell = sheet(190, 66);
  const inside = tissue(0xffffff, "mucosa", 0.36, 13, 0.012),
    coat = tissue(0xffffff, "edge", 0.34, 11, 0.013);
  const bands = Array.from({ length: 2 }, (_, k) => {
    const edge = sheet(190, 22);
    d.add("cell", new T.Mesh(edge.g, coat));
    return { edge, side: k ? 1 : -1 };
  });
  for (let i = 0; i <= 190; i++) {
    const x = walls[0] + ((walls[n] - walls[0]) * i) / 190,
      cy = coilBend(x),
      r = cavity(x);
    const u = walls.findIndex((v) => v >= x),
      j = Math.max(1, u);
    const turn = (pi * (x - walls[j - 1])) / (walls[j] - walls[j - 1]);
    for (let a = 0; a <= 66; a++) {
      const angle = (a * pi) / 66,
        k = i * 67 + a;
      const ring = sin(7 * angle + 0.41 * cos(6 * x)) ** 2;
      const relief = 0.032 * cos(x * 13 + angle * 3) * sin(angle) * cos(angle * 14);
      const swell = sin(turn) ** 2 * ring;
      const deep = r - 0.12 * swell + relief;
      const exterior = H + 0.103 * swell - relief;
      const shadow = 0.61 + 0.22 * (1 - sin(angle)) + 0.16 * ring - 0.22 * swell;
      lining.points.setXYZ(k, x, cy + deep * cos(angle), -deep * sin(angle));
      lining.color.setXYZ(k, 0.56 * shadow, 0.17 * shadow, 0.09 * shadow);
      shell.points.setXYZ(k, x, cy + exterior * cos(angle), -exterior * sin(angle));
      shell.color.setXYZ(k, 0.64 * shadow, 0.176 * shadow, 0.163 * shadow);
    }
    for (const { edge, side } of bands) {
      for (let l = 0; l <= 22; l++) {
        const t = l / 22,
          k = i * 23 + l,
          pos = r + (H - r) * t;
        edge.points.setXYZ(k, x, cy + side * pos, -0.05);
        edge.color.setXYZ(k, 0.55 + 0.16 * cos(4 * pi * t), 0.19, 0.125);
      }
    }
  }
  for (const g of [lining, shell, ...bands.map((b) => b.edge)]) g.finish();
  d.add("cell", new T.Mesh(lining.g, inside));
  d.add("cell", new T.Mesh(shell.g, coat));
  for (const x of [walls[0], walls[n]]) {
    const edge = sheet(9, 66);
    for (let i = 0; i <= 9; i++)
      for (let j = 0; j <= 66; j++) {
        const t = i / 9,
          a = (j * pi) / 66,
          k = 67 * i + j,
          r = cavity(x) * (1 - t) + H * t;
        edge.points.setXYZ(k, x, coilBend(x) + r * cos(a), -r * sin(a));
        const shade = 0.77 + 0.17 * cos(a * 14) - 0.17 * sin(2 * pi * t);
        edge.color.setXYZ(k, shade, 0.4 * shade, 0.26 * shade);
      }
    edge.finish();
    d.add("cell", new T.Mesh(edge.g, coat));
  }
}
function liningCells(d: Section) {
  const nuclei = scatter(d, "cell", cell(77), tissue(0x8d4969, "vessel", 0.4, 25, 0.004), 34);
  const chromatin = scatter(d, "cell", smallBall(), tissue(0x4f264c, "vessel", 0.55, 21, 0.005), 600);
  const granules = scatter(d, "cell", smallBall(), tissue(0x99304d, "vessel", 0.39, 13, 0.005), 780);
  const mito = scatter(d, "cell", smallBall(), tissue(0xb84c2d, "vessel", 0.37, 21, 0.003), 860);
  const sides = scatter(d, "cell", smallBall(), tissue(0xf3bb92, "vessel", 0.47, 15, 0.006), 1260);
  const paint = tissue(0xffffff, "mucosa", 0.39, 21, 0.005);
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const seed = i + (side > 0 ? 26 : 74);
      const clear = i === 5 && side > 0;
      const dark = !clear && (i + (side > 0 ? 1 : 2)) % 3 === 1;
      const center = (walls[i] + walls[i + 1]) * 0.5,
        rx = (walls[i + 1] - walls[i]) * 0.497;
      const r = (H - cavity(center)) * 0.5,
        cy = coilBend(center) + side * (H - r);
      const slice = cell(seed);
      const pos = slice.getAttribute("position"),
        color = slice.getAttribute("color");
      const hue = new T.Color(clear ? 0xffcca1 : dark ? 0xae5263 : 0xe99a73);
      for (let j = 0; j < pos.count; j++) {
        const x = pos.getX(j),
          y = pos.getY(j),
          z = pos.getZ(j),
          v = center + rx * x;
        const bend = clear ? 0 : 0.085 * sin(3.4 * y + seed) * (1 - y * y);
        const depth = z * 0.89 + 0.09;
        const round = (w: number) => Math.sign(w) * Math.pow(Math.abs(w), 0.7);
        pos.setXYZ(j, center + rx * round(x) + bend, coilBend(v) + side * (H - r) + r * round(y), depth);
        const scale = color.getX(j) * (0.75 + 0.21 * noise(seed) + 0.11 * cos(38 * y + cos(17 * x)));
        color.setXYZ(j, hue.r * scale, hue.g * scale, hue.b * scale);
      }
      slice.computeVertexNormals();
      d.add("cell", new T.Mesh(slice, paint));
      const nucX = center + (clear ? -0.49 : 0.29 * rx * cos(seed)),
        nucY = cy + side * (clear ? 0.12 : 0.28 * noise(seed + 0.7));
      const h = 0.179 + 0.056 * noise(seed * 0.31),
        width = clear ? 0.245 : 0.364 * rx;
      nuclei.put(nucX, nucY, 0.38, width, h, 0.125, 0.37 * sin(seed));
      for (let j = 0; j < 20; j++) {
        const a = j * 2.399,
          r = 0.73 * Math.sqrt(noise(j + seed));
        chromatin.put(nucX + width * r * cos(a), nucY + h * r * sin(a), 0.418, 0.018 + 0.013 * noise(a + 44));
      }
      for (let j = 0; j < 28; j++) {
        const x = (noise(seed * 77 + j * 2.61) - 0.5) * rx * 1.47,
          y = (noise(50 + seed + 7 * j) - 0.5) * r * 1.43;
        if (Math.hypot((center + x - nucX) / width, (cy + y - nucY) / h) < 1.3 || (clear && x > -0.21))
          continue;
        mito.put(center + x, cy + y, 0.355, 0.041, 0.078, 0.029, 0.63 * sin(j * 3.11 + seed));
      }
      if (dark)
        for (let j = 0; j < 93; j++) {
          const x = center + rx * (noise(j + seed) - 0.5) * 1.37,
            y = cy - side * (0.28 + 0.415 * noise(seed + 7 * j));
          granules.put(x, y, 0.357, 0.027 + 0.038 * noise(j * 15.73));
        }
      for (let j = 0; j < 40; j++) {
        const x = center + rx * (j / 20 - 0.975);
        sides.put(x, coilBend(x) + side * (H - 0.011 * sin(j * 0.58)), 0.02, 0.057, 0.071, 0.085);
      }
    }
  }
  for (const part of [nuclei, chromatin, mito, granules, sides]) part.end();
}
// Keep a fluid-filled lumen even when the enlarged cell is silenced.
// Tint the contribution of one response as it joins the stream.
function primarySweat(d: Section) {
  const screen = sheet(146, 36),
    water = tissue(0xffffff, "mucosa", 0.212, 12, 0.004);
  water.transparent = true;
  water.depthWrite = false;
  water.opacity = 0.89;
  d.add("water", new T.Mesh(screen.g, water)).renderOrder = 2;
  const ripples = scatter(d, "water", smallBall(), tissue(0x8eddda, "fluid", 0.18, 13, 0.005), 74);
  const entry = sheet(55, 38);
  // Broad influx across the clear cell. The tint is strongest at the
  // membrane, then spreads and dissipates within the moving fluid.
  const tint = new T.BufferAttribute(new Float32Array(entry.points.count * 4), 4);
  entry.g.setAttribute("color", tint);
  const blue = new T.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    side: T.DoubleSide,
    roughness: 0.21,
    emissive: 0x2383aa,
    opacity: 0.84,
    depthWrite: false,
  });
  const jet = d.add("water", new T.Mesh(entry.g, blue));
  jet.renderOrder = 3;
  return (t: number, drive: number, off: boolean) => {
    const begins = smooth(0.688, 0.763, t),
      exits = smooth(0.82, 0.98, t);
    const start = -0.28 + 4.54 * exits;
    const front = 0.4 + 6.35 * smooth(0.696, 0.949, t);
    for (let i = 0; i <= screen.rows; i++) {
      const x = walls[0] + ((walls[n] - walls[0]) * i) / screen.rows;
      const after = smooth(start - 0.89, start + 0.428, x) * smooth(front + 0.87, front - 0.11, x);
      const crest = off ? 0 : begins * after;
      for (let j = 0; j <= screen.columns; j++) {
        const a = (2 * j) / screen.columns - 1;
        const wave = 0.021 * cos(8.36 * x + 4.21 * a - 12 * t) + 0.019 * sin(x * 16 - 11 * a - 34 * t);
        const raised = smooth(-0.44, 0.7, a + 0.44 * exits + 0.24 * sin(2.62 * x - t * 15)) * crest;
        const y = coilBend(x) + a * (cavity(x) + 0.024);
        const z = wave + 0.042 * (1 - a * a) + 0.092 * raised;
        const k = i * (screen.columns + 1) + j;
        screen.points.setXYZ(k, x, y, z);
        const light = 0.64 + 0.18 * (1 - a * a) + 0.14 * cos(13 * a + wave * 12);
        screen.color.setXYZ(
          k,
          0.018 * light + 0.027 * raised,
          0.161 * light + 0.37 * raised,
          0.188 * light + 0.57 * raised,
        );
      }
    }
    screen.finish();
    for (let j = 0; j < 74; j++) {
      const x =
        -6.16 +
        12.47 * ((noise(j * 1.621 + 0.52) + t * (0.12 + 0.57 * drive) * (0.7 + 0.3 * noise(j + 67))) % 1);
      const o = (noise(j * 0.86) - 0.5) * 1.67;
      const slope = 50 * (coilBend(x + 0.01) - coilBend(x - 0.01));
      ripples.put(
        x,
        coilBend(x) + o,
        0.11,
        (0.033 + 0.093 * noise(j + 24)) * smooth(6.23, 5.65, Math.abs(x)),
        0.008,
        0.008,
        Math.atan(slope),
      );
    }
    ripples.end();
    const gain = off ? 0 : begins * smooth(0.954, 0.795, t);
    jet.visible = gain > 0.002;
    if (!jet.visible) return;
    for (let i = 0; i <= entry.rows; i++) {
      const u = i / entry.rows,
        w = smooth(0.028, 1, u),
        shift = 2.68 * u * u * (0.4 + 0.6 * begins);
      for (let j = 0; j <= entry.columns; j++) {
        const v = (j / entry.columns) * 2 - 1,
          k = i * (entry.columns + 1) + j;
        const ripple = sin(v * 9.6 + u * 16 - t * 26) * sin(u * 4.35 - t * 5.6 + v * 6.3);
        const x = shift + v * (0.545 + 0.18 * smooth(0.2, 0.64, u)) + 0.06 * ripple * w;
        const y = 1.087 - u * (1.108 - 0.134 * w) + v * 0.439 * w + coilBend(x) + 0.061 * ripple * u;
        const z = 0.244 - 0.066 * w + 0.042 * ripple + 0.027 * sin(26 * v + u * 9.3 + 12 * t);
        entry.points.setXYZ(k, x, y, z);
        const alpha =
          gain *
          smooth(1, 0.53, Math.abs(v)) *
          smooth(0.99, 0.1, u) *
          (0.62 + 0.19 * ripple + 0.163 * sin(14 * v + 5 * u));
        tint.setXYZW(k, 0.052, 0.724 + 0.163 * ripple, 0.983, alpha);
      }
    }
    tint.needsUpdate = true;
    entry.finish();
  };
}
export function sweatCoil(): InteriorScene {
  const d = diorama();
  segment(d);
  liningCells(d);
  const stream = primarySweat(d),
    nerve = clearCell(d);
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(f, _dt, _breath, target, _open, t = 0.51, _late, study) {
      const held = !!study?.blocked;
      stream(t, Math.min(1, f.sweat / 7), held);
      nerve(t, held);
      d.focus(target);
    },
  };
}
