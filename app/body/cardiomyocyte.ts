import * as T from "three";
import { disc, scatter, spot, type Section } from "./cells";
import { coronaryMotion } from "./coronaryTiming";
import { myocyteShape, supplyShare } from "./myocyteStudy";
import { diorama, sheet, tissue, v3, pi, sin, cos, smooth, noise, bump, type InteriorScene } from "./tissue";

// Longitudinal example, with a removable near side. Axial positions
// are material coordinates. Contraction moves the entire section,
// including the two stepped joints and their neighbouring cells.
const half = 6.45;
const rise = (x: number) => 0.145 * sin(0.64 * x) + 0.065 * sin(x * 1.38);
const seam = (side: number, a: number) =>
  side * half +
  0.29 * Math.round(1.46 * sin(a + 0.86 * side)) +
  0.13 * cos(4 * a + side) +
  0.05 * sin(a * 13);
function casing(x: number, a: number) {
  return (
    1.68 +
    0.12 * bump(x / 2) +
    0.077 * sin(x * 0.86 + 2 * a) +
    0.051 * sin(a * 6 + 0.3 * x) +
    0.031 * sin(18 * a + x * 0.68)
  );
}
function addSleeve(
  s: Section,
  part: string,
  parent: T.Group,
  main: boolean,
  x0: number,
  x1: number,
  id: number,
  offset: number,
  z: number,
  tint: number,
) {
  const surface = sheet(main ? 96 : 36, main ? 286 : 138);
  for (let i = 0, k = 0; i <= surface.rows; i++) {
    const a = (2 * pi * i) / surface.rows;
    for (let j = 0; j <= surface.columns; j++, k++) {
      const t = j / surface.columns;
      const start = x0 === -half ? seam(-1, a) : x0 === half ? seam(1, a) : x0;
      const end = x1 === half ? seam(1, a) : x1 === -half ? seam(-1, a) : x1;
      const x =
        x0 + t * (x1 - x0) + (start - x0) * (1 - smooth(0, 0.19, t)) + (end - x1) * smooth(0.81, 1, t);
      const stripe = cos(2 * pi * (x * 3.27 + 0.064 * sin(2 * x + 3 * a) + 0.14 * cos(5 * a)));
      const rib = sin(x * 0.45 + a * 17) + 0.53 * cos(31 * a - 0.95 * x);
      const groove = 1 - smooth(0.012, 0.16, Math.min(x - start, end - x));
      const r =
        (main ? 1 : !id ? 1.01 : 0.86 + 0.12 * cos(x * 0.48 + id)) * casing(x, a) +
        0.015 * stripe +
        0.019 * fluidRidge(a, x) -
        0.105 * groove;
      const yc = rise(x) + offset + 0.32 * id * sin(0.48 * x + id) + 0.047 * id * x;
      surface.points.setXYZ(k, x, yc + sin(a) * r, z + cos(a) * r);
      const tone = 0.82 + 0.118 * stripe + 0.098 * rib + 0.05 * cos(2.1 * x + 4 * a) - 0.16 * groove;
      surface.color.setXYZ(k, tone, tone * (0.88 + 0.11 * sin(a * 4)), tone * (0.83 + 0.08 * stripe));
    }
  }
  surface.finish();
  const m = tissue(tint, "muscle", main ? 0.371 : 0.43, 1.43, main ? 0.068 : 0.036);
  s.add(part, new T.Mesh(surface.g, m), parent);
  return surface;
}
function fluidRidge(a: number, x: number) {
  return sin(21 * a + x * 0.37) + 0.41 * sin(7 * a - 0.8 * x);
}
function joint(s: Section, root: T.Group, side: number) {
  const plate = sheet(112, 16);
  for (let i = 0, k = 0; i <= plate.rows; i++) {
    const a = (i * 2 * pi) / plate.rows;
    for (let j = 0; j <= plate.columns; j++, k++) {
      const t = j / plate.columns;
      const x = seam(side, a) + 0.066 * sin(pi * 2 * t);
      const r = (casing(x, a) + 0.055) * Math.min(1, t * 1.52) + 0.049 * cos(4 * pi * t);
      plate.points.setXYZ(k, x, r * sin(a) + rise(x), r * cos(a));
      const tone = 0.82 + 0.26 * cos(5 * pi * t) + 0.13 * sin(5 * a);
      plate.color.setXYZ(k, tone, tone * 0.78, tone * 0.89);
    }
  }
  plate.finish();
  s.add("junction", new T.Mesh(plate.g, tissue(0x762c40, "edge", 0.28, 4, 0.12)), root);
}
function innerBands(s: Section, root: T.Group) {
  const mat = tissue(0xd57765, "muscle", 0.368, 1.75, 0.027);
  // Curving strands pass around the central nucleus. The bands on
  // neighbouring strands meet at nearly the same longitudinal station.
  for (let row = -3; row <= 3; row++) {
    const y = row * 0.413;
    const span = Math.sqrt(1.42 ** 2 - y * y);
    const count = Math.floor((2 * span) / 0.437);
    for (let track = 0; track < count; track++) {
      const z = 0.439 * (track - (count - 1) / 2);
      if (z > 0.66 && Math.abs(row) <= 1) continue;
      const g = sheet(274, 11);
      const offset = noise(168 + row * 19 + track);
      const d = Math.hypot(y, z);
      const angle = Math.atan2(y, z);
      const edge = seam(-1, angle),
        end = seam(1, angle);
      for (let j = 0, k = 0; j <= g.rows; j++) {
        const t = j / g.rows;
        const x = edge + t * (end - edge);
        const detour = bump(x / 1.58) * Math.max(0, 0.91 - d * 0.61);
        const yy = y + detour * (row > 0 ? 1 : row < 0 ? -1 : 0) + 0.047 * sin(1.68 * x + offset) + rise(x);
        const zz = z + (row === 0 ? -detour * 0.81 : 0) + 0.04 * sin(0.94 * x + 2 * offset);
        const line = x * 3.27 + 0.081 * sin(2.08 * x + y) + 0.07 * offset + 0.08 * z;
        const gate = Math.abs(line - Math.round(line));
        const border = bump(gate / 0.09),
          middle = bump((0.5 - gate) / 0.18);
        for (let l = 0; l <= g.columns; l++, k++) {
          const a = (2 * pi * l) / g.columns;
          const r =
            0.211 + 0.017 * cos(5 * a + x * 0.63) + 0.026 * border + 0.012 * sin(x * 0.97 + offset * 8);
          g.points.setXYZ(k, x, yy + r * cos(a), zz + r * sin(a));
          const tint =
            (0.74 + 0.18 * offset + 0.09 * sin(4 * a + 0.57 * x)) *
            (1 - 0.59 * border - 0.24 * middle + 0.24 * bump((gate - 0.18) / 0.09));
          g.color.setXYZ(k, tint, tint * (0.93 - 0.28 * border), tint * (0.9 + 0.21 * middle));
        }
      }
      g.finish();
      s.add("fibrils", new T.Mesh(g.g, mat), root);
    }
  }
}

function organelles(s: Section, root: T.Group) {
  const shell = s.add(
    "nucleus",
    new T.Mesh(new T.SphereGeometry(1, 48, 30), tissue(0x8c4e78, "vessel", 0.29, 2.9, 0.033)),
    root,
  );
  shell.scale.set(1.4, 0.54, 0.42);
  shell.position.set(-0.1, 0, 0.59);
  shell.rotation.z = 0.124;
  const specks = scatter(s, "nucleus", new T.SphereGeometry(1, 9, 6), spot(0x7c385e, 0.07), 95);
  root.add(specks.mesh);
  for (let i = 0; i < 95; i++) {
    const r = Math.sqrt(noise(i + 124)) * 0.9;
    const a = 2 * pi * noise(i + 541);
    const x = 1.37 * r * cos(a);
    const y = 0.51 * r * sin(a);
    specks.put(
      x - 0.1,
      y + 0.124 * x,
      0.59 + 0.414 * Math.sqrt(1 - r * r),
      0.04 + 0.07 * noise(i + 11),
      0.049,
      0.033,
    );
  }
  specks.end();
  // The folded inner membrane is enlarged to distinguish mitochondria
  // from red cells passing in the vessel above.
  const bean = sheet(52, 19);
  for (let j = 0, k = 0; j <= bean.rows; j++) {
    const a = (j * pi) / bean.rows;
    const x = cos(a);
    for (let i = 0; i <= bean.columns; i++, k++) {
      const theta = (i * 2 * pi) / bean.columns;
      const creases = 0.5 + 0.5 * sin(x * 27 + 2.25 * sin(theta) + 0.84 * cos(x * 9 + theta));
      const r = Math.max(0, sin(a)) ** 0.73 * (1 - 0.17 * creases ** 3);
      const y = sin(theta) * r;
      const z = cos(theta) * r;
      bean.points.setXYZ(k, x, y + 0.26 * x * x, z);
      const tone = 0.99 - 0.5 * creases ** 3;
      bean.color.setXYZ(k, tone, tone * 0.86, tone);
    }
  }
  bean.finish();
  const stores = scatter(s, "mitochondria", bean.g, tissue(0xf0a34a, "edge", 0.37, 1.77, 0.024), 40);
  root.add(stores.mesh);
  for (let i = 0; i < 4; i++) {
    const y = [-1.09, -0.47, 0.47, 1.02][i];
    for (let j = 0; j < 10; j++) {
      const x = -5.49 + j * 1.2 + 0.27 * sin(i * 2 + j * 0.425);
      if (Math.abs(x) < 1.5 && Math.abs(y) < 1) continue;
      const z = Math.sqrt(1.285 ** 2 - y * y);
      stores.put(
        x,
        y + rise(x) + 0.052 * cos(4 * x + i),
        z + 0.04 * cos(i + 2 * x),
        0.35 + 0.23 * noise(89 + i * 11 + j),
        0.154 + 0.046 * noise(x),
        0.167,
        0.13 * cos(x * 1.3),
        x,
      );
    }
  }
  stores.end();
}
function bloodSupply(s: Section) {
  const path = (x: number) => v3(x, 2.46 + rise(x) * 0.9 + 0.113 * cos(x * 0.32), 0.46 + 0.23 * sin(0.6 * x));
  const shell = sheet(158, 30);
  for (let j = 0, k = 0; j <= shell.rows; j++) {
    const p = path((j / shell.rows - 0.5) * 23);
    for (let i = 0; i <= shell.columns; i++, k++) {
      const a = (0.37 + (1.26 * i) / shell.columns) * pi;
      const r =
        0.54 +
        0.057 * bump((i - 1) / 0.95) +
        0.059 * bump((i - shell.columns + 1) / 0.95) +
        0.036 * sin(1.33 * p.x + 3 * a);
      shell.points.setXYZ(k, p.x, p.y + sin(a) * r, p.z + cos(a) * r);
      const shade = 0.89 + 0.28 * cos(a) + 0.1 * cos(2 * p.x + 0.4 * a);
      shell.color.setXYZ(k, shade, shade * 0.85, shade * 0.9);
    }
  }
  shell.finish();
  const wall = s.add("capillary", new T.Mesh(shell.g, tissue(0xd16162, "edge", 0.26, 3, 0.08)));
  const red = scatter(s, "red", disc(24), tissue(0xcd1820, "fluid", 0.34, 1.5, 0.019), 23);
  return (t: number, shorten: number, share: number) => {
    const squeeze = 1 - 0.18 * shorten;
    wall.scale.set(1, squeeze, 1);
    wall.position.y = 2.46 * (1 - squeeze) + 0.29 * shorten;
    for (let i = 0; i < 23; i++) {
      // Illustrate delivery with a whole number of cell spacings so
      // both the narrowed and open examples wrap without a jump.
      const slot = (t * Math.round(13 * share) + i) % 23;
      const p = path(slot - 11.5 + 0.095 * sin(slot * 1.64));
      red.put(
        p.x,
        p.y * squeeze + wall.position.y,
        p.z,
        0.427,
        0.39,
        0.44,
        0.14 * sin(p.x),
        0.92 + 0.38 * sin(slot * 1.5),
        0.37 * cos(slot * 0.76),
      );
    }
    red.end();
  };
}

function neighbours(s: Section, root: T.Group) {
  // Branches extend behind the section. Leave space for the open
  // capillary above the selected cell and expose each stepped joint.
  for (const side of [-1, 1]) {
    addSleeve(s, "neighbours", root, false, side < 0 ? -15 : half, side < 0 ? -half : 15, 0, 0, 0, 0x883c3e);
    joint(s, root, side);
    addSleeve(s, "neighbours", root, false, -16, 16, side, 4.05 * side, -3.25, 0x542537);
    const band = sheet(138, 22);
    for (let j = 0, k = 0; j <= band.rows; j++) {
      const t = j / band.rows,
        x = (t - 0.5) * 32;
      const y = side * (2.46 + 0.055 * x + 0.37 * sin(x * 0.41));
      const z = -3.28 + 0.43 * sin(x * 0.56);
      for (let i = 0; i <= band.columns; i++, k++) {
        const a = (2 * pi * i) / band.columns;
        const r = 1.25 + 0.12 * sin(2 * a + 0.63 * x) + 0.076 * sin(5 * a + 1.13 * x);
        const c = 0.75 + 0.12 * sin(x * 12 + 2 * cos(a)) + 0.14 * sin(a * 7 + 0.29 * x);
        band.points.setXYZ(k, x, y + sin(a) * r, z + cos(a) * r);
        band.color.setXYZ(k, c, c * 0.78, c * 0.85);
      }
    }
    band.finish();
    s.add("neighbours", new T.Mesh(band.g, tissue(0x76333a, "muscle", 0.47, 1.2, 0.03)), root);
  }
}

export function cardiomyocyte(): InteriorScene {
  const s = diorama();
  const root = new T.Group();
  s.group.add(root);
  const membrane = addSleeve(s, "membrane", root, true, -half, half, 0, 0, 0, 0xc75e56);
  neighbours(s, root);
  innerBands(s, root);
  organelles(s, root);
  const move = bloodSupply(s);
  s.group.rotation.z = 0.086;
  return {
    ...s,
    update(frame, _seconds, _breath, target, opening, phase = 0.72, _delayed, d) {
      const right = !!d?.parent.includes("right-coronary");
      const { length, width } = d?.pulse ? myocyteShape(d.pulse, phase, right) : { length: 1, width: 1 };
      root.scale.set(length, width, width);
      const rows = Math.round(opening * membrane.rows * 0.314);
      const stride = 6 * membrane.columns;
      membrane.g.setDrawRange(rows * stride, (membrane.rows - 2 * rows) * stride);
      move(
        d?.pulse ? coronaryMotion(d.pulse, right ? 1 : 0, phase) : phase,
        Math.min(1, (1 - length) / 0.18),
        supplyShare(frame.output, !!d?.coronaryExample),
      );
      s.focus(target);
    },
  };
}
