import * as T from "three";
import { type Section, scatter } from "./cells";
import { tissue, noise, sheet, sin, cos, pi, smooth, v3 } from "./tissue";

// A slowed section of one exocytosis event. These are shape parameters
// for the illustration, not kinetic constants or a measurement of pH.
export function releaseAt(t: number) {
  const dock = smooth(0, 0.28, t),
    open = smooth(0.26, 0.51, t),
    spread = smooth(0.52, 0.965, t);
  const pore = (0.042 + 0.44 * open) * smooth(0.26, 0.32, t);
  const rise = smooth(0.295, 0.68, t);
  const top = -0.95 + 0.925 * dock + 2.16 * rise - 1.09 * spread;
  const floor = -2.11 + 0.84 * dock + 1.43 * smooth(0.419, 0.8, t);
  const pocket = 1 - smooth(0.67, 0.96, t);
  return { pore: pore * pocket, dock, spread, top, floor, pocket };
}

const fade = (m: T.MeshStandardMaterial, alpha: number) => {
  m.transparent = true;
  m.opacity = alpha;
  m.depthWrite = false;
  m.side = T.FrontSide;
  return m;
};
export function mucinRelease(scene: Section) {
  const group = new T.Group();
  scene.group.add(group);
  group.name = "mucin-release";
  const at: Section = { ...scene, group, add: (id, m, parent = group) => scene.add(id, m, parent) };
  const ball = new T.SphereGeometry(1, 26, 18);
  const vesicles = scatter(at, "stores", ball, tissue(0xe4ab86, "vessel", 0.43, 3.7, 0.015), 68);
  const seeds = scatter(
    at,
    "stores",
    new T.SphereGeometry(1, 9, 7),
    tissue(0xffdab2, "vessel", 0.45, 4, 0.005),
    680,
  );
  // Other packets give the section its scale, leaving the path to the
  // surface uncluttered. Little inclusions are bound to their packet.
  for (let i = 0; i < 68; i++) {
    const side = i % 2 ? 1 : -1;
    const u = Math.floor(i / 2);
    const x =
      side *
      (0.91 + (u % 5) * 0.71 + 0.29 * noise(i + 53) + 0.12 * cos(4 * i) - 0.84 * smooth(1.8, 3.4, u / 5));
    const y = -0.485 - 0.76 * Math.floor(u / 5) - 0.395 * noise(i + 21) + 0.13 * sin(1.4 * i);
    const z = -0.284 + 0.29 * sin(i * 4);
    const r = 0.21 + 0.18 * noise(i + 74);
    vesicles.put(x, y, z, r, r * (1.05 + 0.22 * sin(i)), r, 0.42 * cos(i));
    for (let k = 0; k < 10; k++) {
      const a = 2.4 * k + 0.82 * i,
        b = 0.92 * Math.sqrt(k / 10);
      const h = 0.016 + 0.035 * noise(k + 11 * i);
      seeds.put(
        x + r * b * cos(a),
        y + r * b * sin(a),
        z + r * 0.955 * Math.sqrt(1 - b * b),
        h,
        0.78 * h,
        h,
        2 * a,
      );
    }
  }
  vesicles.end();
  seeds.end();
  const body = sheet(48, 98);
  for (let i = 0, k = 0; i <= body.rows; i++) {
    for (let j = 0; j <= body.columns; j++, k++) {
      const x = 9 * (j / body.columns - 0.5),
        u = i / body.rows,
        y = -0.14 - 5 * u + 0.05 * sin(x * 5);
      const z = -0.58 + 0.087 * sin(x * 3 + y * 2) + 0.071 * cos(y * 7 - x * 4) - 0.16 * Math.exp(-x * x);
      body.points.setXYZ(k, x, y, z);
      const c = 0.46 + 0.049 * noise(k) + 0.053 * cos(x * 4 + y * 2) - 0.25 * u;
      body.color.setXYZ(k, c, 0.29 * c, 0.208 * c);
    }
  }
  body.finish();
  at.add("rim", new T.Mesh(body.g, tissue(0xf4beab, "edge", 0.53, 4.2, 0.021)));
  // A half-section through the apical membrane. Follow the surface into
  // the neck, then round the wall of the emptied granule below it.
  const membrane = sheet(66, 52);
  const lip = at.add("rim", new T.Mesh(membrane.g, tissue(0xffece3, "edge", 0.37, 3, 0.01)));
  lip.userData.pore = true;
  const fringe = scatter(
    at,
    "rim",
    new T.SphereGeometry(1, 12, 8),
    tissue(0xca735e, "vessel", 0.38, 3, 0.01),
    220,
  );
  for (let i = 0; i < 220; i++) {
    const x = (i % 2 ? 1 : -1) * (0.69 + noise(i + 183) * 3.6);
    const z = -0.32 - 1.24 * noise(i + 11),
      h = 0.118 + 0.118 * noise(i + 27);
    fringe.put(
      x,
      h * 0.36 + 0.043 * sin(5 * x),
      z,
      0.05 + 0.03 * noise(i),
      h,
      0.07,
      0.22 * sin(x * 4) + 0.21 * cos(i),
    );
  }
  fringe.end();
  const rim = scatter(
    at,
    "rim",
    new T.SphereGeometry(1, 12, 8),
    tissue(0xf39073, "fluid", 0.36, 3.6, 0.007),
    140,
  );
  function mouth(t: number, pore: number, dock: number, pocket: number) {
    const join = smooth(0.25, 0.28, t) * pocket;
    for (let i = 0, k = 0; i <= membrane.rows; i++) {
      const lip = i <= 35,
        u = i / 35,
        v = (i - 35) / (membrane.rows - 35);
      const a = Math.PI * v;
      const r = lip ? pore + 4.7 * (1 - u) ** 2 : pore * (1 - v) ** 2 + 0.62 * sin(a) * join;
      const y = lip
        ? -0.088 * u ** 9 + 0.083 * u ** 3
        : -0.022 - ((1.28 + 0.22 * (1 - dock)) * join * (1 - cos(a))) / 2;
      for (let j = 0; j <= membrane.columns; j++, k++) {
        const phi = (pi * j) / membrane.columns;
        const x = r * cos(phi),
          z = -r * sin(phi);
        const h = 0.04 * sin(5 * x + z * 3) + 0.052 * sin(z * 4 - x * 1.4) + 0.025 * cos(phi * 12);
        membrane.points.setXYZ(k, x, y + (lip ? h * (1 - u ** 7) : 0), z);
        const w =
          (lip ? 0.82 - 0.14 * u : 0.32 + 0.34 * Math.abs(cos(a))) + 0.04 * sin(17 * phi) + 0.09 * noise(k);
        membrane.color.setXYZ(k, w, 0.296 * w, 0.187 * w);
      }
    }
    membrane.finish();
    for (let j = 0; j < 90; j++) {
      const x = (j % 2 ? 1 : -1) * (pore + Math.floor(j / 2) * 0.094);
      rim.put(
        x,
        0.009 + 0.042 * sin(x * 5),
        0.01,
        0.084,
        0.085 + 0.023 * sin(8 * x),
        0.105,
        0.105 * sin(x * 4),
      );
    }
    for (let j = 0; j < 50; j++) {
      const v = Math.floor(j / 2) / 24;
      const x = (j % 2 ? 1 : -1) * (pore * (1 - v) ** 2 + 0.62 * sin(v * pi));
      const y = -0.022 - 0.64 * (1 - cos(v * pi));
      rim.put(x, y, 0.01, 0.062 * join, 0.092 * join, 0.072 * join, (j % 2 ? -1 : 1) * pi * (0.5 - v));
    }
    rim.end();
  }

  // A cross-section of the same folded volume moves through the aperture.
  // Constrain the waist at the rim, then let material above it fan out.
  const shell = sheet(56, 42);
  const payload = at.add(
    "packet",
    new T.Mesh(shell.g, fade(tissue(0xffefd8, "edge", 0.29, 2.6, 0.009), 0.46)),
  );
  payload.material.side = T.DoubleSide;
  payload.userData.mucinEnvelope = true;
  payload.renderOrder = 4;
  const milk = tissue(0xffe0a3, "vessel", 0.37, 3.6, 0.012);
  const silk = tissue(0xe5fffe, "fluid", 0.31, 2, 0.002);
  const grain = scatter(at, "packet", new T.SphereGeometry(1, 9, 6), milk, 148);
  const ropes = Array.from({ length: 21 }, (_, k) => {
    const g = sheet(55, 6);
    const thread = at.add(
      "strands",
      new T.Mesh(g.g, k % 3 ? silk : tissue(0xf3d499, "fluid", 0.31, 2, 0.002)),
    );
    thread.userData.fibre = k + 1;
    return g;
  });
  const p = v3(),
    tangent = v3(),
    right = v3(),
    up = v3(),
    axis = v3(0, 0, 1);
  const path = Array.from({ length: 56 }, () => v3());
  function draw(t: number) {
    const { pore, dock, top, floor, spread, pocket } = releaseAt(t);
    mouth(t, pore, dock, pocket);
    function volume(out: T.Vector3, u: number, a: number, b: number) {
      const y = floor + u * (top - floor),
        wet = smooth(-0.02, 0.53, y) + spread * (1 - smooth(-0.02, 0.53, y));
      const r = Math.sqrt(Math.max(0, 4 * u * (1 - u)));
      const angle = 0.29 * sin(3 * u + 2 * a + b) + 0.22 * cos(6 * u + 4 * b);
      const width = 0.54 * r * (1 + 0.12 * angle);
      const free = width + wet * r * (0.44 + 1.89 * spread + 0.13 * sin(7 * u + 2 * b));
      const limit = pore + Math.sqrt(Math.abs(y)) * (0.72 + 1.19 * wet + 4.62 * spread);
      const w = Math.min(free, limit);
      const shift = (0.131 * sin(5 * u - 0.4) + 0.16 * spread) * wet;
      return out.set(
        shift + w * a,
        y + wet * spread * r * (0.072 * b + 0.095 * sin(5 * a) - 0.135 * a * a),
        0.065 + b * w * (1 - 0.66 * wet),
      );
    }
    for (let i = 0, k = 0; i <= shell.rows; i++) {
      const u = i / shell.rows;
      for (let j = 0; j <= shell.columns; j++, k++) {
        const theta = (2 * pi * j) / shell.columns;
        volume(p, u, cos(theta), sin(theta));
        shell.points.setXYZ(k, p.x, p.y, p.z);
        const w = 0.69 + 0.27 * noise(k);
        shell.color.setXYZ(k, w, w * (0.76 + 0.21 * spread), w * (0.6 + 0.29 * spread));
      }
    }
    shell.finish();
    for (let i = 0; i < 148; i++) {
      const u = 0.036 + 0.925 * noise(i * 7 + 42);
      const radius = 0.71 * Math.sqrt(noise(i * 9 + 2));
      volume(p, u, radius * cos(i * 2.4), radius * sin(i * 2.4));
      const size = (0.045 + 0.09 * noise(i * 3 + 38)) * (1 - 0.89 * smooth(-0.1, 0.73, p.y));
      grain.put(p.x, p.y, p.z, size, size * 1.14, size, 2 * i);
    }
    grain.end();
    // Wind each strand around its neighbours *inside* the same volume.
    // Parallel cross-sections give the fibres thickness from the side.
    for (const [i, g] of ropes.entries()) {
      const a = 2.4 * i,
        turn = i % 2 ? 1 : -1;
      const r = 0.37 + 0.52 * noise(i + 8);
      for (let j = 0; j <= g.rows; j++) {
        const v = j / g.rows;
        const b = a + turn * (8.4 - 4.2 * spread) * v + 0.69 * sin(15 * v + a);
        const u = 0.072 + 0.837 * v + 0.061 * sin(21 * v + 2 * a);
        const radius = r + 0.1 * cos(v * 31 - 2 * a);
        volume(path[j], u, radius * cos(b), radius * sin(b));
      }
      for (let j = 0, k = 0; j <= g.rows; j++) {
        tangent.subVectors(path[Math.min(g.rows, j + 1)], path[Math.max(j - 1, 0)]).normalize();
        right.crossVectors(axis, tangent).normalize();
        up.crossVectors(tangent, right);
        const size =
          (0.015 + 0.008 * noise(i + 29)) * (0.72 + 0.23 * sin(0.72 * j + a) + 0.14 * cos(j * 1.83 + i));
        for (let m = 0; m <= g.columns; m++, k++) {
          const phi = (2 * pi * m) / g.columns;
          p.copy(path[j])
            .addScaledVector(right, size * cos(phi))
            .addScaledVector(up, size * sin(phi));
          g.points.setXYZ(k, p.x, p.y, p.z);
        }
      }
      g.finish();
    }
  }
  return {
    group,
    draw,
    show(visible: boolean) {
      if (group.visible !== visible)
        group.traverse((o) => {
          o.visible = visible;
        });
    },
  };
}
