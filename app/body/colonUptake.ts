import * as T from "three";
import { type Section, scatter, smallBall, spot } from "./cells";
import { ridge } from "./colonCrypts";
import { capillaryLoop, loopRadius } from "./colonPerfusion";
import { noise, sheet, v3, tissue, smooth, sat, pi, cos, sin } from "./tissue";

// A slice through the foremost row, continuous with the surrounding surface.
// Both cell faces use the same crooked seam. The extracellular space is widened
// in section so the water cue can be distinguished from salt inside a cell.
const outer = [18.62, 23.94, 29.28, 34.66];
const top = (x: number) => ridge(x, 0);
const base = (x: number) => 12.26 + 0.26 * sin(x * 0.57) + 0.22 * cos(x * 1.76);
function border(i: number, h: number) {
  return outer[i] + 0.206 * sin(9 * h + i) + 0.104 * sin(17 * h + i * 0.42) + 0.08 * cos(27 * h);
}
function absorbingCells(d: Section) {
  const brush = scatter(
    d,
    "cells",
    new T.CapsuleGeometry(1, 6, 3, 7),
    tissue(0xf0a078, "vessel", 0.32, 1.1, 0.048),
    300,
  );
  const grains = scatter(d, "cells", smallBall(), tissue(0xde9780, "vessel", 0.34, 2.4, 0.061), 540);
  const packets = scatter(d, "cells", smallBall(), tissue(0xc9715c, "vessel", 0.33, 3.28, 0.067), 100);
  for (let i = 0; i < 3; i++) {
    const ring: T.Vector3[] = [];
    const edge = (j: number, h: number) => {
      const x = border(j, h) + (j === i ? 1 : -1) * (0.135 + 0.31 * (h ** 12 + (1 - h) ** 12));
      return v3(x, base(x) * (1 - h) + top(x) * h, 0.17);
    };
    for (let j = 0; j <= 38; j++) ring.push(edge(i, j / 38));
    for (let j = 1; j < 18; j++) {
      const x = edge(i, 1).lerp(edge(i + 1, 1), j / 18).x;
      ring.push(v3(x, top(x) + 0.22 * sin((pi * j) / 18), 0.17));
    }
    for (let j = 38; j >= 0; j--) ring.push(edge(i + 1, j / 38));
    for (let j = 1; j < 18; j++) {
      const x = edge(i + 1, 0).lerp(edge(i, 0), j / 18).x;
      ring.push(v3(x, base(x) - 0.23 * sin((pi * j) / 18), 0.17));
    }
    const shape = new T.Shape(ring.map(({ x, y }) => new T.Vector2(x, y)));
    const body = new T.ExtrudeGeometry(shape, { depth: 4.35, bevelEnabled: false }).translate(0, 0, -4.25);
    d.add("cells", new T.Mesh(body, tissue([0xa65646, 0x9f4c42, 0xb96557][i], "vessel", 0.41, 2.2, 0.082)));
    const rim = new T.TubeGeometry(new T.CatmullRomCurve3(ring, true), 147, 0.102, 7, true);
    d.add("cells", new T.Mesh(rim, tissue(0xe98863, "vessel", 0.3, 1.76)));
    const mid = (outer[i] + outer[i + 1]) * 0.5,
      seed = i * 178;
    const x0 = mid + 0.27 * cos(i * 3),
      y0 = base(mid) + 3.04;
    const nucleus = new T.SphereGeometry(1, 25, 19)
      .scale(1.34, 1.95, 0.58)
      .rotateZ(0.22 * sin(i * 6 + 1))
      .translate(x0, y0, 0.24);
    d.add("cells", new T.Mesh(nucleus, tissue(0x955072, "vessel", 0.4, 2.33, 0.126)));
    d.add(
      "cells",
      new T.Mesh(
        new T.SphereGeometry(0.44, 13, 10).translate(x0 + 0.24, y0 - 0.18, 0.747),
        tissue(0x653959, "vessel", 0.38),
      ),
    );
    for (let j = 0; j < 137; j++) {
      const x = mid + (noise(seed + j) - 0.5) * 4.22,
        y = base(x) + 0.36 + (top(x) - base(x) - 0.72) * noise(seed + j + 26);
      if (Math.hypot(x - x0, (y - y0) * 0.65) < 1.53) continue;
      grains.put(x, y, 0.148, 0.06 + 0.075 * noise(j + 26));
    }
    for (let j = 0; j < 17; j++) {
      const x = mid + (noise(seed + j) - 0.5) * 3.57;
      packets.put(
        x,
        top(x) - 0.91 - 3.8 * noise(seed + j + 83),
        0.164,
        0.201,
        0.284 + 0.39 * noise(j + 143),
        0.126,
        0.79 * sin(j * 12),
      );
    }
    for (let j = 0; j < 85; j++) {
      const x = mid + ((j % 17) - 8) * 0.265 + 0.045 * cos(j);
      brush.put(
        x,
        top(x) + 0.46 + 0.058 * sin(j),
        0.076 - 0.31 * Math.floor(j / 17),
        0.115,
        0.139 + 0.021 * noise(j),
        0.116,
        -0.095 * sin(j + 2),
      );
    }
  }
  brush.end();
  grains.end();
  packets.end();
}
const path = capillaryLoop(1);
const flowAt = (q: number) => 0.518 + 0.153 * sat((q - 0.74) / 0.26);
// The example joins plasma near the inner surface of the very same
// capillary. Moving red cells keep their own independent circulation.
function plasma(q: number) {
  const t = flowAt(q),
    p = path.getPoint(t),
    a = path.getTangent(t),
    r = loopRadius - 0.83;
  p.x -= r * a.y;
  p.y += r * a.x;
  p.z += 1.27;
  return p;
}
const entry = plasma(0.74);
export function waterPoint(q: number) {
  if (q >= 0.74) return plasma(q);
  if (q < 0.345) {
    const t = q / 0.345;
    return v3(30.84 + (border(2, 1) - 30.84) * t + 0.51 * sin(t * pi * 2), 32.55 - 8.96 * t, 0.47);
  }
  if (q < 0.616) {
    const h = 1 - (q - 0.345) / 0.271;
    return v3(border(2, h), 12.13 + 11.46 * h, 0.45);
  }
  const u = (q - 0.616) / 0.124;
  const settle = smooth(0, 1, u);
  return v3(
    border(2, 0) * (1 - settle) + entry.x * settle - 0.61 * sin(pi * u) * u,
    12.13 + (entry.y - 12.13) * (1 - (1 - u) ** 1.6),
    0.45 + settle * (entry.z - 0.45),
  );
}

// Move a tapered patch of labelled water instead of illuminating all
// tissue at the same height. A cluster of enlarged molecules helps
// follow the leading edge through the three depth changes.
function labelledWater(d: Section) {
  const skin = sheet(42, 10);
  const material = new T.MeshStandardMaterial({
    color: 0x5de1fd,
    roughness: 0.19,
    emissive: 0x0d779e,
    emissiveIntensity: 0.39,
    transparent: true,
    depthWrite: false,
    opacity: 0.67,
    side: T.DoubleSide,
  });
  const patch = d.add("water", new T.Mesh(skin.g, material));
  patch.renderOrder = 5;
  const blue = scatter(d, "water", smallBall(), spot(0x2bc5ff, 0.52), 12);
  const white = scatter(d, "water", smallBall(), spot(0xe6faff, 0.31), 24);
  return (q: number, amount: number) => {
    patch.visible = amount > 0;
    if (patch.visible) {
      for (let i = 0; i <= skin.rows; i++) {
        const t = i / skin.rows;
        const s = q - Math.min(0.249, q + 0.023) * (1 - t);
        const p = waterPoint(s);
        const dir = waterPoint(s + 0.001)
          .sub(waterPoint(s - 0.001))
          .normalize();
        const r =
          (0.51 + 0.65 * (1 - smooth(0.18, 0.36, s)) - 0.12 * smooth(0.58, 0.72, s)) *
          (1 + 0.134 * sin(s * 56)) *
          sin(pi * t) ** 0.57 *
          amount;
        for (let j = 0; j <= skin.columns; j++) {
          const a = (2 * pi * j) / skin.columns;
          const span = r * cos(a) * (0.98 + 0.119 * cos(a * 3 + s * 37));
          skin.points.setXYZ(
            i * (skin.columns + 1) + j,
            p.x + dir.y * span,
            p.y - dir.x * span,
            p.z + 0.28 + 0.42 * r * sin(a),
          );
        }
      }
      skin.finish();
      for (let j = 0; j < 10; j++) {
        const s = q - 0.02 * j - (j ? 0.006 * noise(j) : 0);
        if (s < 0) continue;
        const p = waterPoint(s),
          a = j * 2.4 + q * 8;
        const r = amount * (j === 0 ? 0.553 : 0.201 + 0.121 * noise(j));
        const spread = j === 0 ? 0 : 1.05 - 0.82 * smooth(0.22, 0.37, s) + 0.19 * smooth(0.67, 0.82, s);
        p.x += spread * cos(a);
        p.y += spread * 0.64 * sin(a);
        p.z += 0.21 + 0.2 * cos(2 * a);
        blue.put(p.x, p.y, p.z, r);
        for (const dir of [-1, 1]) {
          white.put(
            p.x + r * 1.13 * cos(a + dir * 0.912),
            p.y + r * 1.13 * sin(a + dir * 0.912),
            p.z + 0.38 * r,
            0.55 * r,
          );
        }
      }
    }
    blue.end();
    white.end();
  };
}
// Follow the cytoplasm between the near-side nucleus and the basal exit.
export function saltPoint(h: number, j: number) {
  const t = sat(h);
  const y = 27.9 - 16.39 * t + 0.23 * sin(16 * h + 3 * j);
  const spread = smooth(0.86, 1.22, h);
  const x = 26.27 + 0.63 * sin(t * 7 + j * 0.4) + 0.98 * cos(2.4 * j);
  const around = smooth(18.94, 17.1, y) * smooth(11.99, 13.84, y);
  const side = 28.26 + 0.129 * sin(3 * j + 12 * h);
  return v3(x + (side - x) * around + spread * 1.3 * cos(j), y, 0.89 + 0.179 * cos(j + 6 * h));
}
export function uptakeSection(d: Section) {
  absorbingCells(d);
  const water = labelledWater(d);
  const ions = scatter(d, "salt", new T.IcosahedronGeometry(1, 2), spot(0xffb42b, 0.44), 22);
  const shell = scatter(
    d,
    "salt",
    new T.IcosahedronGeometry(1, 2),
    new T.MeshBasicMaterial({ color: 0xffde66, transparent: true, opacity: 0.23, depthWrite: false }),
    22,
  );
  return (q: number, strength: number) => {
    const amount = Math.sqrt(strength);
    water(q, amount);
    if (amount > 0)
      for (let j = 0; j < 18; j++) {
        const h = (q - 0.0108 * j + 0.052) / 0.355;
        if (h <= 0 || h >= 1.26) continue;
        const { x, y, z } = saltPoint(h, j);
        const r = (j % 2 === 0 ? 0.436 : 0.287) * amount * smooth(0, 0.1, h) * (1 - smooth(0.9, 1.26, h));
        ions.put(x, y, z, r);
        shell.put(x, y, z, r * 1.64);
      }
    ions.end();
    shell.end();
    return ions.mesh.count > 0;
  };
}
