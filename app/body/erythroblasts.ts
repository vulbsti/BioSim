import * as T from "three";
import {
  tissue,
  v3,
  noise,
  pi,
  sin,
  cos,
  smooth,
  bump,
  sheet,
  sat,
  diorama,
  type InteriorScene,
} from "./tissue";
import { scatter, cell, smallBall, type Section } from "./cells";
import { crossingX, marrowSinus } from "./marrowSinus";

// Stage positions describe a cutaway through one lineage. Development,
// removal of the nucleus and later circulation use different time scales.
export function formation(t: number) {
  const filling = smooth(0.045, 0.38, t);
  const compact = smooth(0.04, 0.29, t);
  const separate = smooth(0.285, 0.52, t);
  const enter = smooth(0.63, 0.9, t);
  const flatten = smooth(0.878, 1, t);
  const collect = smooth(0.49, 0.66, t);
  const x = 0.02 + 1.62 * separate + 11.78 * enter;
  const y = -6.25 * smooth(0.876, 1, t);
  const cx = 0.03 - 1.98 * smooth(0.19, 0.317, t) - 3.11 * separate - 2.88 * collect;
  const cy = 0.26 * collect;
  const nucleus = (3.34 - 1.76 * compact) * (1 - 0.67 * smooth(0.69, 0.86, t));
  const bend = bump((x - crossingX) / 3.35);
  const radius = 5.5 - 1.38 * filling - 0.21 * flatten;
  return {
    x,
    y,
    cx,
    cy,
    filling,
    nucleus,
    collect,
    flatten,
    radius,
    bend,
    aperture: 3.7 * smooth(0.628, 0.759, t) * (1 - smooth(0.8, 0.91, t)),
    detached: cx + nucleus + 0.31 < x - radius,
  };
}
type Step = ReturnType<typeof formation>;

function precursor(s: Section) {
  const skin = sheet(112, 54);
  const paint = tissue(0xffbcab, "edge", 0.31, 7.4, 0.019);
  const young = s.add("cell", new T.Mesh(skin.g, paint));
  const crimson = new T.Color(0xdd2725),
    early = new T.Color(0xe49fbe);
  const core = tissue(0x543077, "vessel", 0.41, 8.1, 0.059);
  const nucleus = s.add("nucleus", new T.Mesh(new T.SphereGeometry(1, 42, 28), core));
  const wrap = s.add("nucleus", new T.Mesh(cell(3.2), tissue(0xe1839b, "edge", 0.3, 6, 0.017)));
  const granules = scatter(s, "nucleus", smallBall(), tissue(0x321653, "vessel", 0.34, 8, 0.043), 280);
  const ribosomes = scatter(s, "cell", smallBall(), tissue(0x71385e, "vessel", 0.46, 9, 0.02), 460);
  const rim = tissue(0x93ccb1, "vessel", 0.34, 7, 0.022);
  const pocket = s.add("nurse", new T.Mesh(new T.TorusGeometry(1, 0.12, 12, 72), rim));
  const angles = Array.from({ length: skin.columns + 1 }, (_, i) => (i * 2 * pi) / skin.columns);
  return (t: number, d: Step) => {
    const { x, y, cx, cy, filling, nucleus: n, collect, flatten, radius, bend, detached } = d;
    paint.color
      .copy(early)
      .lerp(crimson, filling)
      .multiplyScalar(1 - 0.23 * flatten);
    const left = detached ? x - radius : Math.min(x - radius, cx - n - 0.31);
    const right = x + radius;
    // A single closed surface until the neck between the unequal lobes
    // pinches off. Reveal the near section, then restore the entire cell.
    const close = smooth(0.5, 0.66, t);
    for (let i = 0; i <= skin.rows; i++) {
      const u = 0.5 - 0.5 * cos((pi * i) / skin.rows),
        px = left + (right - left) * u;
      const r2 = radius ** 2 - (px - x) ** 2,
        cap = detached ? -999 : (n + 0.31) ** 2 - (px - cx) ** 2;
      const blend = Math.max(0, 1 - Math.abs(r2 - cap) / 2.5);
      const r = Math.sqrt(Math.max(0, Math.max(r2, cap) + 0.625 * blend ** 2));
      const dent = 1 - 0.42 * bend * bump((px - crossingX) / 1.26);
      for (let j = 0; j <= skin.columns; j++) {
        const a = angles[j];
        const dy = cos(a) * r;
        const q = Math.min(1, ((px - x) ** 2 + dy ** 2) / radius ** 2);
        const raw = sin(a) * r;
        const disc = (0.5 * (0.81 + q * (7.83 - 4.39 * q))) / 3.91;
        const radial = 0.03 * (1 - flatten) * (cos(a * 5 + px * 1.34) + 0.39 * sin(16 * a + px));
        const thin = thinAt(t);
        const face = raw > 0 ? 0.113 + 0.887 * close : 1;
        const z = raw * ((1 - flatten) * thin * face + flatten * disc);
        const grain = 0.9 + 0.18 * noise(i * 60 + j);
        const edge =
          (1 + 0.26 * bump(sin(a) / 0.18) * (1 - close)) *
          (1 - 0.39 * q * (1 - close)) *
          (1 - 0.47 * flatten * bump(q / 0.25));
        const dark = 1 - 0.39 * bump((px - cx) / (n + 0.15)) * bump(dy / (n + 0.15)) * (1 - close);
        const k = i * (skin.columns + 1) + j;
        const shade = grain * edge * dark;
        const turn = -0.42 * flatten;
        const pitch = dy * dent * (1 + radial) + 0.14 * bend * sin((px - x) * 1.4);
        skin.points.setXYZ(
          k,
          px,
          y + pitch * cos(turn) - z * sin(turn),
          z * (1 + radial) * cos(turn) + 0.46 + pitch * sin(turn),
        );
        skin.color.setXYZ(k, shade, shade, shade);
      }
    }
    skin.finish();
    young.position.z = 0.3 * flatten;
    nucleus.position.set(cx, cy, 1);
    nucleus.scale.set(n, 0.95 * n, 0.47 * n);
    wrap.visible = detached;
    wrap.position.set(cx, cy, 0.44);
    wrap.scale.set(n + 0.31, n + 0.27, n * 0.53);
    pocket.visible = collect > 0.055;
    pocket.position.set(cx, cy, 0.864);
    pocket.scale.setScalar(n + 0.37);
    for (let i = 0; i < 270; i++) {
      const a = pi * 2 * noise(i),
        r = 0.97 * Math.sqrt(noise(i + 0.7));
      const e = n * (0.022 + 0.11 * noise(i + 0.3) ** 3);
      granules.put(
        cx + n * r * cos(a),
        cy + 0.95 * n * r * sin(a),
        1 + 0.463 * n * Math.sqrt(1 - r * r),
        e,
        e * 0.83,
        e * 0.72,
        a,
      );
    }
    granules.end();
    if (t < 0.9)
      for (let i = 0; i < 450; i++) {
        const a = 2 * pi * noise(i + 3.2),
          r = radius * 0.937 * Math.sqrt(noise(3.8 + i));
        const px = x + r * cos(a),
          py = y + r * sin(a);
        if (
          (px - cx) ** 2 + (py - cy) ** 2 < (n + 0.35) ** 2 ||
          noise(41 + i) < 0.51 * filling + 0.5 * smooth(0.35, 0.72, t)
        )
          continue;
        const v = 0.036 + 0.073 * noise(i + 0.31) ** 3;
        ribosomes.put(
          px,
          py,
          0.48 + (0.113 + 0.885 * close) * Math.sqrt(radius ** 2 - r ** 2) * thinAt(t),
          v,
        );
      }
    ribosomes.end();
  };
}
const thinAt = (t: number) => 1 - 0.4 * smooth(0.27, 0.54, t);

function nursery(s: Section) {
  const nurse = sheet(55, 140);
  for (let i = 0; i <= nurse.rows; i++) {
    const u = i / nurse.rows,
      angle = pi * u,
      rr = sin(angle);
    for (let j = 0; j <= nurse.columns; j++) {
      const a = (2 * pi * j) / nurse.columns;
      const arms =
        (2.2 + 0.5 * cos(14 * a - 1) + 1.43 * sin(5 * a)) *
        bump((cos(6 * a - 0.16 + 1.8 * sin(3 * a) + 0.64 * cos(8 * a)) + 1) / 0.64);
      const r =
        rr *
        (6.52 +
          arms +
          0.73 * sin(a * 3 + 1) +
          0.47 * cos(12 * a) +
          0.28 * cos(17 * a) +
          0.11 * cos(37 * a) +
          0.064 * sin(56 * a)) *
        (1 + 0.019 * sin(6 * a + u * 29));
      const k = i * (nurse.columns + 1) + j;
      const shade = 0.74 + 0.39 * rr + 0.08 * cos(u * 29) + 0.11 * noise(k);
      nurse.points.setXYZ(
        k,
        -11.39 + r * cos(a),
        1.06 * r * sin(a),
        -0.8 - cos(angle) * (u > 0.5 ? 1.05 : 5.2) + 0.24 * cos(a * 5) * rr + 0.08 * cos(43 * a) * rr,
      );
      nurse.color.setXYZ(k, shade, shade, shade);
    }
  }
  nurse.finish();
  s.add("nurse", new T.Mesh(nurse.g, tissue(0x478777, "edge", 0.38, 7, 0.017)));
  const strands = tissue(0x609a8c, "vessel", 0.36, 4, 0.021);
  for (let i = 1; i <= 18; i++) {
    const a = 0.25 + i * 0.307;
    const r = 7 + 3.8 * noise(i + 4.5);
    const branch = new T.CatmullRomCurve3(
      Array.from({ length: 13 }, (_, j) => {
        const u = j / 12;
        const theta = a + 0.16 * sin(i * 1.88 + u * 4) + 0.046 * cos(13 * u + i);
        const reach = 4.81 + (r - 4.81) * u;
        return v3(
          -11.39 + cos(theta) * reach,
          sin(theta) * reach,
          -0.55 + 0.52 * sin(pi * u) - 0.76 * u ** 3,
        );
      }),
    );
    const arbor = new T.TubeGeometry(branch, 32, 0.21 + 0.24 * noise(i), 8);
    const pos = arbor.getAttribute("position");
    for (let j = 0; j <= 32; j++) {
      const u = j / 32,
        c = branch.getPointAt(u);
      for (let n = 0; n <= 8; n++) {
        const k = j * 9 + n;
        const p = v3()
          .fromBufferAttribute(pos, k)
          .sub(c)
          .multiplyScalar(1.64 - 1.56 * u)
          .add(c);
        pos.setXYZ(k, p.x, p.y, p.z);
      }
    }
    s.add("nurse", new T.Mesh(arbor, strands));
  }
  const curve = new T.CatmullRomCurve3(
    Array.from({ length: 16 }, (_, i) => {
      const a = -1.78 + (3.81 * i) / 15;
      return v3(-11.6 - 1.44 * cos(a) + 0.2 * cos(6 * a), 2.33 * sin(a) - 0.13, 0.28);
    }),
  );
  const main = s.add(
    "nurse",
    new T.Mesh(new T.TubeGeometry(curve, 46, 1.18, 25), tissue(0x374360, "vessel", 0.41, 9, 0.04)),
  );
  const ends = scatter(s, "nurse", new T.SphereGeometry(1, 24, 15), main.material, 2);
  for (const u of [0, 1]) {
    const p = curve.getPoint(u);
    ends.put(p.x, p.y, p.z, 1.184);
  }
  ends.end();
  const sacs = scatter(s, "nurse", smallBall(), tissue(0xa7c398, "vessel", 0.32, 4, 0.04), 420);
  for (let i = 0; i < 390; i++) {
    const a = 2 * pi * noise(i),
      r = 6.18 * Math.sqrt(noise(i + 0.28));
    const x = -11.36 + r * cos(a),
      y = r * sin(a);
    if (x > -10.5 && Math.abs(y) < 2.3) continue;
    const w = 0.05 + 0.31 * noise(i + 0.6) ** 5;
    sacs.put(x, y, -0.62 + 1.06 * Math.sqrt(1 - (r / 6.53) ** 2), w, w * 0.9, w, 0.3);
  }
  sacs.end();
  const spots: [number, number, number, number][] = [
    [-20, 1.5, 4.15, 0.5],
    [-17.36, 9.4, 4.19, 0.67],
    [-8.74, 10.8, 5.24, 0.61],
    [-0.3, 9.73, 3.87, 0.5],
    [4.5, 15.19, 3.2, 0.57],
    [-1.6, -9.9, 4.59, 0.58],
    [-11, -10.26, 5.25, 0.56],
    [-18.64, -6.7, 3.4, 0.38],
    [-5.5, 16.83, 2.95, 0.41],
    [-17.9, -15.6, 4.81, 0.59],
    [5.1, -14.6, 3.62, 0.51],
  ];
  const cells = scatter(s, "island", cell(6), tissue(0xbd8fa7, "edge", 0.37, 14, 0.056), 92);
  const nuclei = scatter(
    s,
    "island",
    new T.SphereGeometry(1, 28, 20),
    tissue(0x482c5d, "vessel", 0.39, 14, 0.037),
    92,
  );
  const hue = new T.Color();
  function put(i: number, x: number, y: number, z: number, r: number, q: number, shade: number) {
    cells.mesh.setColorAt(i, hue.setRGB(1, 0.38 + 0.55 * q, 0.22 + 0.98 * q).multiplyScalar(shade));
    cells.put(x, y, z, r * 0.96, r, r * 0.75, i * 3.2);
    nuclei.mesh.setColorAt(i, hue.setRGB(shade, shade, shade));
    nuclei.put(x + 0.53 * cos(i), y + 0.76 * sin(i), z + 0.46, r * q, r * q * 0.92, r * q * 0.52, i);
  }
  spots.forEach(([x, y, r, q], i) => put(i, x, y, -1.65, r, q, 0.72));
  let k = spots.length;
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 7; j++) {
      const x = -25 + 5.03 * j + 2 * noise(k),
        y = -18 + 4.9 * i + 1.7 * noise(k + 0.4);
      put(
        k++,
        x,
        y,
        -6.72 + 0.51 * sin(y),
        2.6 + 0.83 * noise(k + 0.5),
        0.49 + 0.19 * noise(k + 4),
        0.086 + 0.115 * noise(k + 0.3),
      );
    }
  cells.end();
  nuclei.end();
}

export function islandScene(): InteriorScene {
  const scene = diorama();
  nursery(scene);
  const mature = precursor(scene),
    sinus = marrowSinus(scene);
  let last = -1;
  return {
    group: scene.group,
    pick: scene.pick,
    dispose: scene.dispose,
    update(_f, _dt, _breath, target, _opening, at = 0.23) {
      const t = sat(at);
      if (last !== t) {
        const d = formation(t);
        mature(t, d);
        sinus(t, d.aperture);
        last = t;
      }
      scene.focus(target);
    },
  };
}
