import * as T from "three";
import { cell, scatter, smallBall, type Section } from "./cells";
import { diorama, v3, tissue, sheet, sin, cos, noise, smooth, pi, sat } from "./tissue";
import { mucusPatch, type Cup } from "./gobletRelease";

// Reorient this cell, with its opening toward +Y. The slice exposes
// the granules front-on. Their packing and release are illustrative.
function outlineX(f: number, { r }: Cup, seed: number, side: number) {
  const center = 0.124 * sin(6 * f + seed) - 0.104 * cos(9 * f - 0.8 * seed);
  const radius =
    r *
    (0.92 - 0.139 * f + 0.12 * sin(5.2 * f) + 0.067 * sin(13 * f + seed) + 0.029 * cos(27 * f + seed * 0.43));
  return center + side * (radius + 0.039 * sin(f * 23 + seed + side));
}
const coatBase = (x: number, seed: number) =>
  0.208 * sin(0.71 * x + seed) + 0.071 * cos(2.19 * x + seed) - 0.026 * Math.abs(x);
function column(d: Section, site: Cup, seed: number) {
  const { len, r } = site;
  const offset = (f: number) => 0.124 * sin(6 * f + seed) - 0.104 * cos(9 * f - 0.8 * seed);
  const edge = (f: number) => outlineX(f, site, seed, 1) - offset(f);
  const cavity = (f: number) =>
    r * (0.39 + 0.381 * smooth(0, 0.145, f) - 0.061 * f) * Math.sqrt(1 - smooth(0.41, 0.69, f));
  function face(pocket: boolean) {
    const outline: T.Vector3[] = [];
    const point = (sign: number, f: number) => {
      const q = f * (pocket ? 0.69 : 1),
        radius = pocket ? cavity(q) : edge(q);
      return v3(
        offset(q) + sign * (radius + 0.039 * sin(q * 23 + seed + sign)),
        -q * len,
        pocket ? 0.116 : 0.027,
      );
    };
    for (let j = 0; j <= 60; j++) outline.push(point(-1, j / 60));
    if (!pocket)
      for (let i = 1; i < 20; i++) {
        const t = i / 20;
        const p = point(-1, 1).lerp(point(1, 1), t);
        p.y -= 0.38 * sin(t * pi);
        outline.push(p);
      }
    for (let j = pocket ? 59 : 60; j >= 0; j--) outline.push(point(1, j / 60));
    const shape = new T.Shape(outline.map((p) => new T.Vector2(p.x, p.y)));
    const depth = pocket ? 0.72 : site.span * 1.2;
    const flesh = new T.ExtrudeGeometry(shape, {
      depth,
      bevelSegments: 3,
      bevelThickness: 0.082,
      bevelSize: 0.068,
      curveSegments: 6,
    }).translate(0, 0, -depth + (pocket ? 0.085 : 0));
    d.add(
      pocket ? "granules" : "cells",
      new T.Mesh(flesh, tissue(pocket ? 0x50796f : 0xbc7064, "vessel", 0.4, 4.7, 0.056)),
    );
    const edgeBand = new T.TubeGeometry(
      new T.CatmullRomCurve3(outline),
      190,
      pocket ? 0.051 : 0.099,
      8,
      false,
    );
    d.add(
      pocket ? "granules" : "cells",
      new T.Mesh(edgeBand, tissue(pocket ? 0x7faba0 : 0xffa07f, "vessel", 0.31, 3.4, 0.065)),
    );
  }
  face(false);
  face(true);
  const dark = tissue(0x743f64, "vessel", 0.33, 4.82, 0.094);
  const nucleus = d.add("nucleus", new T.Mesh(cell(seed), dark));
  nucleus.position.set(offset(0.81), -0.817 * len, 0.21);
  nucleus.scale.set(0.495 * r, 0.118 * len, 0.93);
  nucleus.rotation.z = 0.17 * cos(seed);
  const grains = scatter(d, "nucleus", smallBall(), tissue(0x481f48, "vessel", 0.36, 3), 96);
  for (let i = 0; i < 74; i++) {
    const a = i * 2.4,
      w = 0.925 * Math.sqrt(i / 74),
      size = i === 0 ? 0.235 : 0.031 + noise(i + seed) * 0.048;
    grains.put(
      offset(0.81) + w * r * 0.472 * cos(a),
      -0.817 * len + w * len * 0.108 * sin(a),
      0.46 - 0.101 * w,
      size,
      size * 0.84,
      size * 0.58,
    );
  }
  grains.end();
  const specks = scatter(d, "cells", smallBall(), tissue(0xf6a489, "vessel", 0.33, 5.15), 480);
  for (let i = 0; i < 480; i++) {
    const f = noise(i + 3 * seed),
      x = edge(f) * (noise(4 * i + 2 * seed) - 0.5) * 1.98;
    if (Math.abs(x) < cavity(f) + 0.12 || (f > 0.67 && f < 0.955 && Math.abs(x) < r * 0.54)) continue;
    const q = 0.02 + 0.057 * noise(i * 7.2 + seed);
    specks.put(x + offset(f), -f * len, 0.094, q, q * 0.73, 0.67 * q);
  }
  specks.end();
  const rim = tissue(0xee956d, "vessel", 0.27, 3.2, 0.06);
  const lips = [-1, 1].map((side) => {
    const m = d.add("mouth", new T.Mesh(cell(seed + side), rim));
    m.position.set(side * r * 0.42, 0, 0.013);
    return m;
  });
  const packets = scatter(
    d,
    "granules",
    new T.SphereGeometry(1, 18, 13),
    tissue(0x9bd9bf, "fluid", 0.216, 4.6, 0.066),
    215,
  );
  packets.mesh.userData.store = true;
  // A compact irregular pack. Larger granules settle first. Resolve
  // positions once, so dragging backwards restores every neighbour.
  const pack: { x: number; y: number; size: number; start: number }[] = [];
  for (let i = 0; i < 1550 && pack.length < 210; i++) {
    const f = 0.026 + noise(i + 15 * seed) * 0.628;
    const size = r * (0.055 + 0.088 * (1 - i / 1550) * (0.5 + 0.5 * noise(i + 12)));
    const left = cavity(f) - size;
    if (left <= 0 || f * len < size) continue;
    const x = offset(f) + left * (2 * noise(i * 2 + 1.47 * seed) - 1),
      y = -f * len;
    if (!pack.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 0.91 * (p.size + size) ** 2))
      pack.push({ x, y, size, start: 0.225 + f * 0.78 + 0.058 * noise(i) });
  }
  return (t: number) => {
    const open = smooth(0.18, 0.3, t) * smooth(0.666, 0.47, t);
    for (const m of lips) {
      const dir = Math.sign(m.position.x);
      m.scale.set(r * (0.424 - 0.167 * open), 0.194 + 0.047 * open, 0.63);
      m.position.x = offset(0) + dir * r * (0.425 + 0.163 * open);
      m.rotation.z = dir * 0.37 * open;
    }
    for (const p of pack) {
      const stored = p.y < -0.346 * len;
      const q = stored ? 0 : smooth(p.start, p.start + 0.108, t);
      const size = p.size * (1 - q * q);
      if (size < 0.015) continue;
      const fall = stored ? smooth(0.4, 0.67, t) * 0.11 : 0;
      packets.put(
        p.x * (1 - 0.75 * q),
        p.y * (1 - q) + fall,
        0.17 + 0.23 * size,
        size,
        size * (1 + 0.398 * q),
        size * 0.894,
        0.18 * sin(p.x * 10),
      );
    }
    packets.end();
  };
}

// Lay the two shoulders of the selected cell against the adjoining
// epithelium. Only the selected cell is resolved down to stored mucin.
function neighbours(d: Section, site: Cup, seed: number) {
  const { len, r } = site;
  const brush = scatter(
    d,
    "cells",
    new T.CapsuleGeometry(1, 4.4, 3, 6),
    tissue(0xde8f68, "vessel", 0.31, 3.5),
    4600,
  );
  const deep = tissue(0x69344e, "vessel", 0.37, 4.14, 0.055);
  const rim = tissue(0xcd7a62, "vessel", 0.39, 3.6, 0.067);
  const flecks = scatter(d, "cells", smallBall(), tissue(0xcf8062, "vessel", 0.38, 4.44), 5200);
  const tones = [0x944237, 0x91413b, 0x994a3f, 0xa44c43].map((color) =>
    tissue(color, "vessel", 0.4, 3.54, 0.059),
  );
  for (const side of [-1, 1]) {
    // Neighbours share a winding border all the way to their bases.
    // This avoids gaps between repeated rounded cells in section.
    const border = (i: number, h: number) => {
      if (!i) return outlineX(h, site, seed, side);
      const k = i * side * 1.227 + seed;
      return (
        side * (r + i * 4.46) + 0.29 * sin(k + 7 * h) + 0.106 * cos(16 * h - 2 * k) + 0.045 * cos(26 * h + k)
      );
    };
    for (let i = 0; i < 7; i++) {
      const k = i * side + seed;
      const xAt = (h: number, t: number) => T.MathUtils.lerp(border(i, h), border(i + 1, h), t);
      const at = (h: number, t: number) => {
        const x = xAt(h, t);
        const bottom = -len + 0.186 * sin(0.78 * x + seed);
        return v3(
          x,
          T.MathUtils.lerp(coatBase(x, seed), bottom, h) + 0.125 * sin(pi * t) * (1 - 2 * h) ** 8,
          -0.092,
        );
      };
      const ring: T.Vector3[] = [];
      for (let j = 0; j < 29; j++) ring.push(at(j / 29, 0));
      for (let j = 0; j < 14; j++) ring.push(at(1, j / 14));
      for (let j = 0; j < 29; j++) ring.push(at(1 - j / 29, 1));
      for (let j = 0; j < 14; j++) ring.push(at(0, 1 - j / 14));
      const outline = new T.Shape(ring.map((p) => new T.Vector2(p.x, p.y)));
      const body = new T.ExtrudeGeometry(outline, {
        depth: 11,
        bevelSize: 0.046,
        bevelThickness: 0.11,
        bevelSegments: 2,
      }).translate(0, 0, -11.24);
      d.add("cells", new T.Mesh(body, tones[Math.abs(k) % 4]));
      d.add(
        "cells",
        new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ring, true), 122, 0.061, 6, true), rim),
      );
      const n = d.add("cells", new T.Mesh(new T.SphereGeometry(1, 23, 17), deep));
      const h = 0.716 + 0.085 * noise(k);
      n.scale.set(1.08 + 0.14 * sin(k * 2), 0.146 * len, 0.3);
      n.rotation.z = 0.21 * sin(k * 1.4);
      n.position.copy(at(h, 0.5 + 0.053 * sin(k)));
      for (let j = 0; j < 349; j++) {
        const q = noise(j + 3 * k),
          p = at(q, noise(k * 2 + j * 4.2));
        if (Math.hypot(p.x - n.position.x, (p.y - n.position.y) * 0.73) < 1.17) continue;
        const size = 0.019 + 0.062 * noise(k + j * 3);
        flecks.put(p.x, p.y, p.z - 0.032, size, size * 1.67, size * 0.81, 0.14 * sin(k) + 0.2 * cos(j));
      }
      for (let j = 0; j < 311; j++) {
        const x = xAt(0, noise(j * 2 + k)),
          z = -10.7 * noise(j * 3 + k);
        brush.put(x, coatBase(x, seed) + 0.236, z, 0.071, 0.089 + 0.058 * noise(j), 0.065, 0.203 * sin(j));
      }
    }
  }
  brush.end();
  flecks.end();
  const bed = d.add(
    "cells",
    new T.Mesh(new T.BoxGeometry(70, 11, 15), tissue(0x763337, "vessel", 0.39, 2.95, 0.073)),
  );
  bed.position.set(0, -len - 5.19, -7.88);
  const threads = scatter(
    d,
    "cells",
    new T.CapsuleGeometry(1, 3.6, 2, 6),
    tissue(0x99514c, "vessel", 0.53),
    1300,
  );
  for (let i = 0; i < 1280; i++) {
    const x = 55 * (noise(i * 1.7) - 0.5),
      y = -len - 4 * noise(i + seed);
    threads.put(
      x,
      y,
      -0.39 + 0.12 * noise(i),
      0.033 + 0.04 * noise(i - 26),
      0.14 + 0.27 * noise(i * 3),
      0.063,
      1.5 + 0.71 * sin(1.34 * x + y) + 0.64 * noise(i),
    );
  }
  threads.end();
}
function coating(d: Section, seed: number) {
  const g = sheet(192, 28);
  const gel = tissue(0x539e99, "fluid", 0.219, 1.39, 0.048);
  gel.vertexColors = true;
  gel.transparent = true;
  gel.opacity = 0.32;
  gel.depthWrite = false;
  gel.forceSinglePass = true;
  const film = d.add("gel", new T.Mesh(g.g, gel));
  film.renderOrder = 3;
  // Look across an existing wet coat. The newly expanded patch joins it
  // at the end. The near side is open to keep the aperture accessible.
  return (t: number) => {
    for (let i = 0, k = 0; i <= g.rows; i++) {
      const x = 60 * (i / g.rows - 0.5),
        w = smooth(0.49, 0.869, t) * Math.exp(-0.046 * x * x);
      for (let j = 0; j <= g.columns; j++, k++) {
        const q = j / g.columns,
          z = -10 + Math.min(1, q * 2) * 10.09;
        const y =
          3.32 +
          0.25 * sin(0.66 * x + seed - 0.55 * z - 3 * t) +
          0.11 * cos(0.92 * x + 0.91 * z + 5 * t) +
          0.041 * sin(4 * x + z) +
          1.24 * w;
        const roll = sat(2 * q - 1);
        const bottom = coatBase(x, seed) + 0.13;
        g.points.setXYZ(
          k,
          x,
          T.MathUtils.lerp(y, bottom, roll),
          z + 0.28 * sin(roll * pi) + 0.067 * cos(x * 0.86 + roll * 3),
        );
        const shade = 0.79 + 0.11 * sin(roll * 11 + x * 0.2 + 2 * cos(x * 0.85 + z - 0.2 * t));
        g.color.setXYZ(k, shade, shade, shade);
      }
    }
    g.finish();
    g.g.boundingSphere = null;
  };
}

export function gobletDetail(site: Cup, seed: number) {
  const d = diorama(0.176);
  neighbours(d, site, seed);
  const fill = column(d, site, seed),
    spread = mucusPatch(d, true),
    film = coating(d, seed);
  const mouth = { apex: v3(0.04, 0, 0.18), inward: v3(0, 1, 0), inner: false };
  const cover = tissue(0x75cfba, "fluid", 0.22, 2.6, 0.045);
  cover.transparent = true;
  cover.opacity = 0.77;
  cover.depthWrite = false;
  const strands = Array.from({ length: 12 }, () => {
    const g = sheet(38, 6);
    d.add("gel", new T.Mesh(g.g, cover)).renderOrder = 6;
    return g;
  });
  return {
    ...d,
    update(t: number, target: string) {
      d.focus(target);
      fill(t);
      film(t);
      const u = sat((t - 0.265) / 0.849);
      spread(mouth, u, !!target && target !== "gel");
      const rise = smooth(0.258, 0.571, t),
        wide = smooth(0.454, 0.917, t);
      cover.opacity = (target && target !== "gel" ? 0.11 : 0.68) * rise;
      for (let i = 0; i < strands.length; i++) {
        const g = strands[i],
          angle = 2.399 * i,
          scale = 0.64 + 0.42 * noise(i + seed);
        for (let j = 0, k = 0; j <= g.rows; j++) {
          const f = j / g.rows,
            wind = sin(f * 7 + angle + 9 * t) * 0.204;
          const x = (0.695 + wide * 4.9 * scale) * cos(angle) * f + wind;
          const y = f * (2.92 + wide + 0.298 * sin(angle)) * rise + 0.11 + wide * (1 - f) * 2.12;
          const z = 0.18 + (0.57 + wide * 1.09) * sin(angle) * f + 0.071 * cos(14 * f + angle);
          const width = (0.016 + 0.091 * (1 - wide)) * (0.16 + sin(f * pi)) * rise;
          for (let a = 0; a <= g.columns; a++, k++) {
            const b = (2 * pi * a) / g.columns;
            g.points.setXYZ(k, x + width * cos(b), y, z + width * sin(b));
          }
        }
        g.finish();
        g.g.boundingSphere = null;
      }
    },
  };
}
