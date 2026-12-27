import * as T from "three";
import { plantRemnant } from "./plantRemnant";
import {
  diorama,
  tissue,
  sheet,
  pi,
  sin,
  cos,
  smooth,
  sat,
  noise,
  bump,
  v3,
  type InteriorScene,
} from "./tissue";
import { scatter, smallBall, spot } from "./cells";

// Cut across the surface of a representative colonic crypt field. The
// inner mucus is compressed and commensals and molecules enlarged so the
// viewer can see which side of the surface each one occupies.
const pits = [
  [-45, 5],
  [49, 1],
  [-78, -40],
  [4, -44],
  [90, -39],
];
const depth = (x: number, z: number) => Math.min(...pits.map(([a, b]) => Math.hypot(x - a, z - b)));
function height(x: number, z: number) {
  return (
    -22 +
    1.4 * sin(x * 0.128 + z * 0.083) +
    1.8 * cos(x * 0.077 - z * 0.09) +
    0.62 * sin(x * 0.32) * cos(z * 0.17)
  );
}
function rug(x: number, z: number) {
  const e = depth(x, z);
  return height(x, z) + 2.3 * bump((e - 14) / 4) - 36 * (1 - smooth(6, 13, e));
}

function epithelium(d: ReturnType<typeof diorama>) {
  const surface = sheet(184, 96);
  for (let i = 0, k = 0; i <= surface.rows; i++)
    for (let j = 0; j <= surface.columns; j++, k++) {
      const x = (256 * i) / surface.rows - 128,
        z = (133 * j) / surface.columns - 105;
      const y = rug(x, z);
      surface.points.setXYZ(k, x, y, z);
      const light = (0.44 + 0.18 * noise(k)) * smooth(-57, -19, y);
      surface.color.setXYZ(k, light, 0.85 * light, light);
    }
  surface.finish();
  d.add("cells", new T.Mesh(surface.g, tissue(0xaa5544, "mucosa", 0.37)));
  const column = scatter(
    d,
    "cells",
    new T.CapsuleGeometry(1, 2.5, 6, 12),
    tissue(0xcb7665, "vessel", 0.33, 2),
    990,
  );
  const nuclei = scatter(d, "cells", smallBall(), spot(0x8e485c, 0.04), 990);
  const goblet = scatter(
    d,
    "goblet",
    new T.SphereGeometry(1, 18, 12),
    tissue(0x9cc1b4, "vessel", 0.32, 2),
    240,
  );
  const necks = scatter(d, "goblet", smallBall(), spot(0x7da5a4, 0.01), 240);
  const packets = scatter(d, "goblet", smallBall(), spot(0xcaf1d7, 0.1), 3400);
  const brush = scatter(
    d,
    "cells",
    new T.IcosahedronGeometry(1, 0),
    tissue(0xe09885, "vessel", 0.32, 2),
    14000,
  );
  const sources: T.Vector3[] = [],
    tint = new T.Color();
  let nc = 0,
    np = 0;
  for (let i = -18; i <= 18; i++)
    for (let j = -13; j <= 4; j++) {
      const k = i * 91 + j + 9919;
      const x = i * 7.55 + (j % 2 === 0 ? 3.8 : 0) + noise(k) * 1.3,
        z = j * 6.6 + noise(k + 35) * 1.6;
      const a = depth(x, z);
      if (a < 11.6) continue;
      const y = rug(x, z),
        r = 4.05 + 0.44 * noise(k + 11);
      const shade = 0.67 + 0.38 * noise(k + 39);
      if (noise(k + 175) < 0.185) {
        const mouth = y + 1.1;
        goblet.put(x, y - 6, z, r, 7.8, r);
        necks.put(x, y - 15.6, z, 2.8, 8.4, 2.8);
        sources.push(v3(x, mouth, z));
        for (let n = 0; n < 14; n++) {
          const phi = 2.4 * n,
            rr = Math.sqrt(n / 14) * 3.17;
          packets.put(
            x + rr * cos(phi),
            mouth - (4 * rr * rr) / 16 + 0.38 * noise(k + n),
            z + rr * sin(phi),
            0.97,
          );
        }
      } else {
        column.mesh.setColorAt(nc++, tint.setRGB(shade, shade, shade));
        column.put(x, y - 11.6, z, r, 5.15, r, 0.04 * sin(i + j));
        nuclei.put(x, y - 15, z + 3.26, 1.99, 3.28, 1.38, 0.21 * sin(k));
        for (let n = 0; n < 17; n++) {
          const phi = 2.4 * n,
            rr = Math.sqrt(n / 17) * 3.73;
          brush.put(
            x + rr * cos(phi),
            y + 0.5 - rr * rr * 0.16,
            z + rr * sin(phi),
            0.48,
            0.87 + 0.42 * noise(n + k),
            0.47,
            0.03,
          );
        }
      }
    }
  for (const parts of [column, nuclei, goblet, necks, packets, brush]) parts.end();
  const crypt = scatter(
    d,
    "crypt",
    new T.CapsuleGeometry(1, 1.7, 4, 10),
    tissue(0xc36c61, "morsel", 0.32),
    720,
  );
  for (const [cx, cz] of pits) {
    for (let layer = 0; layer < 5; layer++)
      for (let i = 0; i < 16; i++) {
        const a = ((i + 0.5 * (layer % 2)) * 2 * pi) / 16,
          r = 10.2 - 0.33 * layer;
        const x = cx + r * cos(a),
          z = cz + r * sin(a);
        const light = 1 - 0.185 * layer;
        crypt.mesh.setColorAt(np++, tint.setRGB(light, light, light));
        crypt.put(x, height(x, z) - 2 - layer * 5.6, z, 2.7, 3.2, 2.8);
      }
  }
  crypt.end();
  const base = sheet(108, 32);
  for (let i = 0, k = 0; i <= base.rows; i++)
    for (let j = 0; j <= base.columns; j++, k++) {
      const x = (270 * i) / base.rows - 135,
        u = j / base.columns;
      const y = height(x, 27) - 18 - u * 56;
      const z = 27 + 3.8 * sin(0.11 * x + 0.13 * y) + 4.6 * cos(0.09 * y) + sin(0.43 * x);
      const light = (0.49 + 0.26 * sin(0.19 * x + 0.13 * y) + 0.14 * noise(k)) * (1 - u);
      base.points.setXYZ(k, x, y, z);
      base.color.setXYZ(k, light, light * 0.84, light * 0.87);
    }
  base.finish();
  d.add("cells", new T.Mesh(base.g, tissue(0xb26053, "muscle", 0.54, 1.1)));

  return sources;
}

function mucus(d: ReturnType<typeof diorama>, sources: T.Vector3[]) {
  const coat = sheet(94, 56),
    veil = tissue(0x80ebde, "fluid", 0.24, 1.9, 0.06);
  veil.opacity = 0.19;
  veil.transparent = true;
  veil.depthWrite = false;
  const film = d.add("mucus", new T.Mesh(coat.g, veil));
  film.renderOrder = 3;
  const threads = scatter(
    d,
    "mucus",
    new T.CapsuleGeometry(0.15, 1, 2, 5),
    new T.MeshBasicMaterial({ color: 0xb2ebe6, opacity: 0.28, transparent: true, depthWrite: false }),
    1550,
  );
  const drops = scatter(
    d,
    "goblet",
    smallBall(),
    new T.MeshPhysicalMaterial({
      color: 0xabf7ee,
      transparent: true,
      opacity: 0.29,
      roughness: 0.16,
      depthWrite: false,
    }),
    600,
  );
  const surface = (x: number, z: number, t: number) =>
    -4.5 +
    1.6 * sin(0.093 * x + 0.06 * z + 0.5 * t) +
    1.15 * sin(0.147 * z + 0.7 * t) +
    0.45 * cos(0.21 * x - 0.2 * z + t);
  return function (t: number) {
    for (let i = 0, k = 0; i <= coat.rows; i++)
      for (let j = 0; j <= coat.columns; j++, k++) {
        const x = (248 * i) / coat.rows - 124;
        const z = (125 * j) / coat.columns - 94;
        coat.points.setXYZ(k, x, surface(x, z, t), z);
      }
    coat.finish();
    for (let i = 0; i < 32; i++) {
      const z = -82 + noise(i + 16) * 110;
      const phase = i * 0.85;
      for (let j = -22; j <= 22; j++) {
        const x = j * 5.3 + 0.9 * sin(phase + 0.45 * t);
        const curve = phase + 0.11 * x - 0.61 * t;
        const y = surface(x, z, t) - 2 - noise(i + 86) * 8 + 1.6 * sin(curve);
        threads.put(
          x,
          y,
          z + 1.2 * cos(curve),
          1,
          4.35,
          1,
          pi / 2 + 0.21 * cos(curve) + 0.13 * sin(i - 0.07 * x),
        );
      }
    }
    threads.end();
    sources.forEach(({ x, y, z }, i) => {
      for (let n = 0; n < 3; n++) {
        const u = (noise(i) * 4 + t * 0.16 + n / 9) % 1;
        if (u > 0.72) continue;
        const radius = 1.47 * (1 + 1.16 * u) * (1 - smooth(0.46, 0.72, u));
        drops.put(
          x + u * 2 * sin(i + t),
          y + ((surface(x, z, t) - y) * u) / 0.72,
          z + 1.6 * cos(i + u * 4),
          radius,
          radius * 1.55,
          radius,
        );
      }
    });
    drops.end();
  };
}

// Curved rods with a small variation in width and an occasional waist.
function rodShape(short: boolean) {
  const surface = sheet(19, 13);
  for (let i = 0, k = 0; i <= surface.rows; i++) {
    const u = i / surface.rows,
      theta = u * pi;
    const y = cos(theta) * (short ? 1.42 : 2.32);
    const r = Math.min(1, Math.sin(theta) * 1.75) ** 0.8 * (1 - (short ? 0.05 : 0.19) * bump(y / 0.19));
    for (let j = 0; j <= surface.columns; j++, k++) {
      const a = (j * 2 * pi) / surface.columns;
      surface.points.setXYZ(k, r * cos(a) + y * y * 0.067, y, r * sin(a));
      const c = 0.96 - 0.25 * bump(y / 0.2) + 0.025 * cos(4 * a + 0.17 * i);
      surface.color.setXYZ(k, c, c, c);
    }
  }
  surface.finish();
  return surface.g;
}
function community(d: ReturnType<typeof diorama>, morsel: ReturnType<typeof plantRemnant>) {
  const cells = scatter(d, "flora", rodShape(false), tissue(0x3dc5b7, "mucosa", 0.29, 5, 0.14), 150);
  const small = scatter(d, "flora", rodShape(true), tissue(0xcf8874, "mucosa", 0.33, 6, 0.11), 130);
  const pairs = scatter(
    d,
    "flora",
    new T.SphereGeometry(1, 14, 10),
    tissue(0x9483cf, "vessel", 0.32, 5),
    180,
  );
  return function (t: number, fraction: number) {
    for (let i = 0; i < 218; i++) {
      const a = 2 * pi * noise(i + 32),
        b = 2 * pi * noise(i + 543);
      // A few enlarged cells ride the torn edges. The rest are further
      // back in the contents, including when the substrate is absent.
      const ride = i < 26 ? smooth(0.025, 0.196 + 0.42 * noise(79 + i), fraction) : 0;
      const edge = ride ? morsel.onEdge(i) : null;
      const x =
        (noise(i + 773) * 254 - 127 + 4.2 * sin(t * 0.46 + a)) * (1 - ride) +
        ride * ((edge?.x ?? 0) + 1.18 * sin(a + t * 0.57));
      const y =
        (8 + noise(i + 144) * 76 + 2.9 * cos(0.74 * t + a)) * (1 - ride) +
        ride * ((edge?.y ?? 0) + 0.87 * cos(0.69 * t + a));
      const z =
        (noise(i + 614) * 96 - 91) * (1 - ride) + ride * ((edge?.z ?? 0) + 1.31 + 0.28 * sin(i + t * 0.37));
      const size = (1.06 + 0.85 * noise(i + 992)) * (1 - 0.08 * ride);
      const angle = a + (0.47 - 0.31 * ride) * sin(t * 0.74 + b);
      (i % 3 === 0 ? small : cells).put(
        x,
        Math.max(8, y),
        z,
        size,
        size,
        size,
        angle,
        b,
        0.7 * sin(0.39 * t + a),
      );
    }
    for (let i = 0; i < 44; i++) {
      const x = noise(i + 49) * 232 - 116 + 2.2 * sin(i + t * 0.5);
      const y = 16 + noise(i + 50) * 64,
        z = noise(i + 20) * 81 - 82;
      const turn = i + 0.55 * sin(0.33 * t + i),
        size = 1.11 + 0.22 * noise(553 + i);
      for (let n = 0; n < 4; n++)
        pairs.put(
          x + size * 1.88 * n * cos(turn),
          y + size * 1.83 * n * sin(turn) + 0.71 * cos(n + i + 0.7 * t),
          z + sin(i + n),
          size,
        );
    }
    cells.end();
    small.end();
    pairs.end();
  };
}

export function floraScene(): InteriorScene {
  const d = diorama();
  const sources = epithelium(d);
  const coat = mucus(d, sources),
    fibre = plantRemnant(d),
    microbes = community(d, fibre);
  // Groups of beads distinguish products from the many times larger cells.
  // The short-chain acid is a representative product, not a measured yield.
  const acids = scatter(d, "fuel", smallBall(), spot(0xffe681, 0.57), 144);
  const tips = scatter(d, "fuel", smallBall(), spot(0xff9953, 0.48), 90);
  const activity = scatter(
    d,
    "fuel",
    new T.SphereGeometry(1, 14, 10),
    new T.MeshBasicMaterial({
      color: 0xffaf32,
      blending: T.AdditiveBlending,
      opacity: 0.34,
      transparent: true,
      depthWrite: false,
    }),
    30,
  );
  const backdrop = sheet(128, 46);
  for (let i = 0, k = 0; i <= backdrop.rows; i++)
    for (let j = 0; j <= backdrop.columns; j++, k++) {
      const x = (350 * i) / backdrop.rows - 175,
        y = (190 * j) / backdrop.columns - 70;
      const r = sin(0.1 * x + 0.1 * y) + sin(0.052 * x + 0.024 * y);
      const light = 0.32 + 0.1 * r;
      backdrop.points.setXYZ(k, x, y, -113 + 0.002 * x * x + 4 * r);
      backdrop.color.setXYZ(k, light, light, light);
    }
  backdrop.finish();
  const background = d.add("", new T.Mesh(backdrop.g, tissue(0xa64c44, "mucosa", 0.71, 1, 0.15)));
  background.renderOrder = -5;
  return {
    ...d,
    update(_f, _dt, _breath, target, _opening, t = 0, _, study) {
      const f = study?.colon;
      if (!f) return;
      const fraction = Math.sqrt(f.fibre / 8);
      coat(t);
      fibre.draw(t, fraction);
      microbes(t, fraction);
      for (let i = 0; i < 14 * sat(f.breakdown * 1.72); i++) {
        const u = (noise(39 + i) + t * 0.18) % 1;
        const point = fibre.onEdge(i);
        const x0 = point.x;
        const x1 = [-20, -13, 2, 18, 26][i % 5];
        const x = x0 + (x1 - x0) * smooth(0, 1, u) + 3 * sin(7 * u + i) * sin(pi * u);
        const y0 = point.y - 0.2,
          z = point.z + 2.63 + (23 - point.z - 2.63) * u + 5.3 * sin(pi * u);
        const y = y0 + (height(x1, z) - 4 - y0) * u;
        const r = 1.03 * smooth(0, 0.08, u) * (1 - smooth(0.87, 1, u));
        for (let j = 0; j < 4; j++)
          acids.put(x + 1.23 * (j - 1.5) * r, y + 0.42 * cos(pi * j) * r, z + 0.25 * sin(j + t), r * 0.85);
        for (let k = -1; k <= 1; k += 2) tips.put(x + 2.91 * r, y + 0.85 * k * r, z, r * 0.9);
        const pulse = sin(pi * sat((u - 0.75) * 4));
        if (pulse > 0) activity.put(x1, height(x1, 23) - 3, 27, 5.2 * pulse, 7 * pulse, 3 * pulse);
      }
      tips.end();
      acids.end();
      activity.end();
      d.focus((target === "fuel" || target === "fibre") && !fraction ? "" : target);
    },
  };
}
